-- Ejecutar en el SQL Editor de Supabase
-- Habilitar extensión UUID
create extension if not exists "uuid-ossp";

-- =============================================
-- TABLA: profiles
-- Extiende auth.users de Supabase
-- =============================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  role text not null default 'teacher' check (role in ('admin', 'teacher', 'student')),
  plan text not null default 'free' check (plan in ('free', 'maestro', 'escuela', 'institucion')),
  exams_used_this_month integer not null default 0,
  billing_period_start date,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- TABLA: exams
-- =============================================
create table public.exams (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  subject text not null,
  grade text not null,
  topic text not null,
  instructions text,
  question_count integer not null default 10,
  settings jsonb not null default '{}',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =============================================
-- TABLA: questions
-- Banco de preguntas individual del maestro
-- =============================================
create table public.questions (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  type text not null check (type in ('multiple_choice', 'true_false', 'open', 'fill_blank')),
  options jsonb,
  correct_answer text,
  explanation text,
  subject text not null,
  grade text not null,
  topic text,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  created_at timestamptz not null default now()
);

-- =============================================
-- TABLA: exam_questions
-- =============================================
create table public.exam_questions (
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  position integer not null,
  unique(exam_id, question_id)
);

-- =============================================
-- TABLA: exam_versions
-- =============================================
create table public.exam_versions (
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  version_label text not null,
  question_order jsonb not null,
  pdf_url text,
  created_at timestamptz not null default now()
);

-- =============================================
-- TABLA: groups
-- =============================================
create table public.groups (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  subject text not null,
  grade text not null,
  access_code text unique,
  created_at timestamptz not null default now()
);

-- =============================================
-- TABLA: group_students
-- =============================================
create table public.group_students (
  id uuid primary key default uuid_generate_v4(),
  group_id uuid not null references public.groups(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(group_id, student_id)
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.questions enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_versions enable row level security;
alter table public.groups enable row level security;
alter table public.group_students enable row level security;

-- profiles: solo tu propio perfil
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- exams: solo los tuyos
create policy "exams_all_own" on public.exams
  for all using (auth.uid() = teacher_id);

-- questions: solo las tuyas
create policy "questions_all_own" on public.questions
  for all using (auth.uid() = teacher_id);

-- exam_questions: a través del examen
create policy "exam_questions_own" on public.exam_questions
  for all using (
    exists (
      select 1 from public.exams
      where exams.id = exam_questions.exam_id
      and exams.teacher_id = auth.uid()
    )
  );

-- exam_versions: a través del examen
create policy "exam_versions_own" on public.exam_versions
  for all using (
    exists (
      select 1 from public.exams
      where exams.id = exam_versions.exam_id
      and exams.teacher_id = auth.uid()
    )
  );

-- groups: solo los tuyos
create policy "groups_own" on public.groups
  for all using (auth.uid() = teacher_id);

-- group_students: si eres el maestro del grupo
create policy "group_students_own" on public.group_students
  for all using (
    exists (
      select 1 from public.groups
      where groups.id = group_students.group_id
      and groups.teacher_id = auth.uid()
    )
  );

-- =============================================
-- TRIGGER: crear perfil al registrarse
-- =============================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- TRIGGER: actualizar updated_at automáticamente
-- =============================================
create or replace function public.handle_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at_profiles
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger set_updated_at_exams
  before update on public.exams
  for each row execute procedure public.handle_updated_at();

-- =============================================
-- STRIPE: columnas adicionales
-- =============================================
alter table public.profiles
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  add column if not exists subscription_status text default 'inactive',
  add column if not exists current_period_end timestamptz;

-- =============================================
-- FUNCIÓN: increment_exams_used
-- =============================================
create or replace function increment_exams_used(user_id uuid)
returns void language plpgsql security definer
as $$
begin
  update public.profiles
  set exams_used_this_month = exams_used_this_month + 1
  where id = user_id;
end;
$$;

-- =============================================
-- FUNCIÓN: reset_monthly_exam_count
-- =============================================
create or replace function reset_monthly_exam_count()
returns void language plpgsql security definer
as $$
begin
  update public.profiles
  set exams_used_this_month = 0,
      billing_period_start = now()
  where billing_period_start < now() - interval '30 days'
    or billing_period_start is null;
end;
$$;

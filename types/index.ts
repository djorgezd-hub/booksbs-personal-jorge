export type UserRole = 'admin' | 'teacher' | 'student'
export type UserPlan = 'free' | 'maestro' | 'escuela' | 'institucion'
export type QuestionType = 'multiple_choice' | 'true_false' | 'open' | 'fill_blank'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  plan: UserPlan
  exams_used_this_month: number
  billing_period_start: string | null
  avatar_url: string | null
  stripe_customer_id: string | null
  subscription_status: string | null
  current_period_end: string | null
  created_at: string
  updated_at: string
}

export interface Exam {
  id: string
  teacher_id: string
  title: string
  subject: string
  grade: string
  topic: string
  instructions: string | null
  question_count: number
  settings: Record<string, unknown>
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface Question {
  id: string
  teacher_id: string
  content: string
  type: QuestionType
  options: string[] | null
  correct_answer: string | null
  explanation: string | null
  subject: string
  grade: string
  topic: string | null
  difficulty: Difficulty | null
  created_at: string
}

export interface ExamQuestion {
  id: string
  exam_id: string
  question_id: string
  position: number
}

export interface ExamVersion {
  id: string
  exam_id: string
  version_label: string
  question_order: string[]
  pdf_url: string | null
  created_at: string
}

export interface Group {
  id: string
  teacher_id: string
  name: string
  subject: string
  grade: string
  access_code: string | null
  created_at: string
}

export interface ExamAssignment {
  id: string
  exam_id: string
  group_id: string
  teacher_id: string
  time_limit_minutes: number | null
  available_from: string | null
  available_until: string | null
  max_attempts: number
  show_results_to_students: boolean
  is_active: boolean
  created_at: string
}

export interface ExamAttempt {
  id: string
  assignment_id: string
  student_id: string
  started_at: string
  submitted_at: string | null
  score: number | null
  total_questions: number | null
  correct_answers: number | null
  status: 'in_progress' | 'submitted' | 'abandoned' | 'paused'
  tab_switches: number
  created_at: string
}

export interface StudentAnswer {
  id: string
  attempt_id: string
  question_id: string
  answer: string | null
  is_correct: boolean | null
  answered_at: string
}

export const PLAN_LIMITS: Record<UserPlan, { exams_per_month: number; versions_per_exam: number }> = {
  free: { exams_per_month: 5, versions_per_exam: 1 },
  maestro: { exams_per_month: Infinity, versions_per_exam: 5 },
  escuela: { exams_per_month: Infinity, versions_per_exam: 10 },
  institucion: { exams_per_month: Infinity, versions_per_exam: Infinity },
}

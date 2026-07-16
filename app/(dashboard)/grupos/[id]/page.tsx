import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EliminarButton } from './EliminarButton'

export default async function GrupoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', id)
    .eq('teacher_id', user!.id)
    .single()

  if (!group) notFound()

  const { data: students } = await supabase
    .from('group_students')
    .select('*, profiles(full_name, email)')
    .eq('group_id', id)

  const { data: assignments } = await supabase
    .from('exam_assignments')
    .select('*, exams(title, subject)')
    .eq('group_id', id)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
          <p className="mt-1 text-gray-500">
            {group.subject} &middot; {group.grade}
          </p>
        </div>
        <Link
          href={`/grupos/${id}/asignar`}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Asignar examen
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">Código de acceso</h2>
        <p className="mt-1 text-sm text-gray-500">
          Comparte este código con tus alumnos para que se unan al grupo.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className="rounded-lg bg-indigo-50 px-4 py-2 font-mono text-2xl font-bold tracking-widest text-indigo-700">
            {group.access_code}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">
          Alumnos ({students?.length || 0})
        </h2>
        {(!students || students.length === 0) && (
          <p className="mt-3 text-sm text-gray-500">
            No hay alumnos inscritos aún. Comparte el código de acceso para que se unan.
          </p>
        )}
        {students && students.length > 0 && (
          <ul className="mt-3 divide-y divide-gray-100">
            {students.map((s: any) => (
              <li key={s.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{s.profiles?.full_name || '—'}</p>
                  <p className="text-xs text-gray-500">{s.profiles?.email}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">
          Exámenes asignados ({assignments?.length || 0})
        </h2>
        {(!assignments || assignments.length === 0) && (
          <p className="mt-3 text-sm text-gray-500">
            Aún no has asignado exámenes a este grupo.
          </p>
        )}
        {assignments && assignments.length > 0 && (
          <ul className="mt-3 divide-y divide-gray-100">
            {assignments.map((a: any) => (
              <li key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{a.exams?.title}</p>
                  <p className="text-xs text-gray-500">
                    {a.exams?.subject} &middot; {a.time_limit_minutes ? `${a.time_limit_minutes} min` : 'Sin límite'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/resultados/${a.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    Ver resultados
                  </Link>
                  <EliminarButton assignmentId={a.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

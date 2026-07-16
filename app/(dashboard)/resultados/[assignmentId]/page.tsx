import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { RespuestaRow } from './RespuestaRow'

export default async function ResultadosPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>
}) {
  const { assignmentId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: assignment } = await supabase
    .from('exam_assignments')
    .select('*, exams!inner(title, subject, grade, question_count), groups!inner(id, name, access_code)')
    .eq('id', assignmentId)
    .eq('teacher_id', user!.id)
    .single()

  if (!assignment) notFound()

  async function desactivarExamen() {
    'use server'
    const supabase = await createClient()
    await supabase
      .from('exam_assignments')
      .update({ is_active: false })
      .eq('id', assignmentId)
    redirect(`/grupos/${(assignment as any).groups.id}`)
  }

  async function activarExamen() {
    'use server'
    const supabase = await createClient()
    await supabase
      .from('exam_assignments')
      .update({ is_active: true })
      .eq('id', assignmentId)
    redirect(`/grupos/${(assignment as any).groups.id}`)
  }

  const { data: attempts } = await supabase
    .from('exam_attempts')
    .select('*, profiles!inner(full_name, email)')
    .eq('assignment_id', assignmentId)
    .order('submitted_at', { ascending: false })

  const examTitle = (assignment as any).exams?.title
  const groupName = (assignment as any).groups?.name
  const isActive = (assignment as any).is_active
  const questionCount = (assignment as any).exams?.question_count || 0

  const submittedAttempts = (attempts || []).filter(a => a.status === 'submitted')
  const avgScore = submittedAttempts.length > 0
    ? submittedAttempts.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / submittedAttempts.length
    : 0
  const maxScore = submittedAttempts.length > 0
    ? Math.max(...submittedAttempts.map((a: any) => a.score || 0))
    : 0
  const minScore = submittedAttempts.length > 0
    ? Math.min(...submittedAttempts.map((a: any) => a.score || 0))
    : 0

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{examTitle}</h1>
          <p className="mt-1 text-gray-500">
            Grupo: {groupName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!isActive && (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
              Desactivado
            </span>
          )}
          <form action={isActive ? desactivarExamen : activarExamen}>
            <button
              type="submit"
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                isActive
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isActive ? 'Desactivar examen' : 'Activar examen'}
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Promedio</p>
          <p className="text-2xl font-bold text-gray-900">{avgScore.toFixed(1)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Calificación más alta</p>
          <p className="text-2xl font-bold text-green-600">{maxScore.toFixed(1)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Calificación más baja</p>
          <p className="text-2xl font-bold text-red-600">{minScore.toFixed(1)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-900">
            Resultados por alumno ({attempts?.length || 0})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                <th className="px-6 py-3 font-medium">Alumno</th>
                <th className="px-6 py-3 font-medium">Calificación</th>
                <th className="px-6 py-3 font-medium">Correctas</th>
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 font-medium">Cambios de pestaña</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {attempts && attempts.length > 0 ? (
                attempts.map((a: any) => (
                  <RespuestaRow key={a.id} attempt={a} />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                    Nadie ha iniciado este examen aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

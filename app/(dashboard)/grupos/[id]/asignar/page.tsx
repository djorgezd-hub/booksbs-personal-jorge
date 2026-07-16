import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AsignarExamenPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: groupId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', groupId)
    .eq('teacher_id', user!.id)
    .single()

  if (!group) redirect('/grupos')

  const { data: examenes } = await supabase
    .from('exams')
    .select('id, title, subject, grade')
    .eq('teacher_id', user!.id)
    .eq('is_archived', false)
    .order('created_at', { ascending: false })

  async function asignar(formData: FormData) {
    'use server'

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const examId = formData.get('examId') as string
    const timeLimitMinutes = formData.get('timeLimitMinutes') as string
    const availableFromRaw = formData.get('availableFrom') as string
    const availableUntilRaw = formData.get('availableUntil') as string
    const maxAttempts = formData.get('maxAttempts') as string
    const showResults = formData.get('showResults') === 'on'

    const availableFrom = availableFromRaw
      ? new Date(availableFromRaw).toISOString()
      : null

    const availableUntil = availableUntilRaw
      ? new Date(availableUntilRaw).toISOString()
      : null

    const { error } = await supabase
      .from('exam_assignments')
      .insert({
        exam_id: examId,
        group_id: groupId,
        teacher_id: user.id,
        time_limit_minutes: timeLimitMinutes ? parseInt(timeLimitMinutes) : null,
        available_from: availableFrom,
        available_until: availableUntil,
        max_attempts: parseInt(maxAttempts) || 1,
        show_results_to_students: showResults,
      })

    if (error) throw new Error(error.message)
    redirect(`/grupos/${groupId}`)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Asignar examen</h1>
        <p className="mt-1 text-gray-500">
          Grupo: {group.name} ({group.subject})
        </p>
      </div>

      <form action={asignar} className="space-y-6 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <label htmlFor="examId" className="block text-sm font-medium text-gray-700">
            Examen
          </label>
          <select
            name="examId"
            id="examId"
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Selecciona un examen</option>
            {examenes?.map((examen) => (
              <option key={examen.id} value={examen.id}>
                {examen.title} ({examen.subject} - {examen.grade})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="timeLimitMinutes" className="block text-sm font-medium text-gray-700">
            Tiempo límite (minutos)
          </label>
          <input
            type="number"
            name="timeLimitMinutes"
            id="timeLimitMinutes"
            min="1"
            placeholder="Dejar vacío para sin límite"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="availableFrom" className="block text-sm font-medium text-gray-700">
              Disponible desde
            </label>
            <input
              type="datetime-local"
              name="availableFrom"
              id="availableFrom"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="availableUntil" className="block text-sm font-medium text-gray-700">
              Disponible hasta
            </label>
            <input
              type="datetime-local"
              name="availableUntil"
              id="availableUntil"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="maxAttempts" className="block text-sm font-medium text-gray-700">
            Máximo de intentos
          </label>
          <input
            type="number"
            name="maxAttempts"
            id="maxAttempts"
            min="1"
            defaultValue="1"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="showResults"
            id="showResults"
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="showResults" className="text-sm text-gray-700">
            Mostrar resultados al alumno al terminar
          </label>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Asignar examen
        </button>
      </form>
    </div>
  )
}

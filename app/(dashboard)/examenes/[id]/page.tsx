import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import ExamenDetalleClient from '@/components/examenes/ExamenDetalleClient'

interface PageProps {
  params: Promise<{ id: string }>
}

const typeLabels: Record<string, string> = {
  multiple_choice: 'Opción múltiple',
  true_false: 'Verdadero o Falso',
  open: 'Abierta',
  fill_blank: 'Completar',
}

const typeBadgeColors: Record<string, string> = {
  multiple_choice: 'bg-indigo-100 text-indigo-700',
  true_false: 'bg-amber-100 text-amber-700',
  open: 'bg-teal-100 text-teal-700',
  fill_blank: 'bg-purple-100 text-purple-700',
}

const typeBorderColors: Record<string, string> = {
  multiple_choice: 'border-l-indigo-400',
  true_false: 'border-l-amber-400',
  open: 'border-l-teal-400',
  fill_blank: 'border-l-purple-400',
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: exam } = await supabase.from('exams').select('title').eq('id', id).single()
  return { title: exam?.title || 'Examen' }
}

export default async function ExamenDetallePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: exam } = await supabase
    .from('exams')
    .select(`
      *,
      exam_questions (
        position,
        questions (*)
      )
    `)
    .eq('id', id)
    .eq('teacher_id', user.id)
    .single()

  if (!exam) notFound()

  const questions = exam.exam_questions
    ?.sort((a: { position: number }, b: { position: number }) => a.position - b.position)
    .map((eq: { questions: unknown }) => eq.questions) || []

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link href="/examenes" className="text-sm text-gray-500 hover:text-gray-700">
          &larr; Volver a mis exámenes
        </Link>
      </div>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{exam.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
              {exam.subject}
            </span>
            <span>{exam.grade}</span>
            <span>&middot;</span>
            <span>{exam.topic}</span>
            <span>&middot;</span>
            <span>{exam.question_count} preguntas</span>
          </div>
        </div>
        <ExamenDetalleClient examId={exam.id} examTitle={exam.title} />
      </div>

      {exam.instructions && (
        <div className="mb-8 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          {exam.instructions}
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q: {
          id: string
          content: string
          type: string
          options: string[] | null
          correct_answer: string | null
          explanation: string | null
        }, index: number) => (
          <div
            key={q.id}
            className={`rounded-xl border border-gray-200 bg-white border-l-4 ${typeBorderColors[q.type] || 'border-l-gray-400'} p-5`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-900">Pregunta {index + 1}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeBadgeColors[q.type] || 'bg-gray-100 text-gray-700'}`}>
                {typeLabels[q.type] || q.type}
              </span>
            </div>
            <p className="mt-3 text-sm text-gray-900">{q.content}</p>

            {(q.type === 'multiple_choice' || q.type === 'true_false') && q.options && (
              <ul className="mt-3 space-y-1.5">
                {q.options.map((opt: string, oi: number) => (
                  <li
                    key={oi}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                      opt === q.correct_answer
                        ? 'bg-green-50 text-green-800'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${opt === q.correct_answer ? 'bg-green-500' : 'bg-gray-300'}`} />
                    {opt}
                    {opt === q.correct_answer && (
                      <svg className="ml-auto h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {(q.type === 'open' || q.type === 'fill_blank') && (
              <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">
                Respuesta: <span className="font-medium text-gray-700">{q.correct_answer}</span>
              </div>
            )}

            {q.explanation && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-medium text-gray-400 hover:text-gray-600">
                  Explicación
                </summary>
                <p className="mt-2 text-sm text-gray-500">{q.explanation}</p>
              </details>
            )}
          </div>
        ))}
      </div>

    </div>
  )
}

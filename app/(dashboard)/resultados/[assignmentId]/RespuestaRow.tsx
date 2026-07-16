'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface RespuestaRowProps {
  attempt: any
}

export function RespuestaRow({ attempt }: RespuestaRowProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [respuestas, setRespuestas] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [cancelando, setCancelando] = useState(false)

  async function toggleRespuestas() {
    if (open) {
      setOpen(false)
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('student_answers')
      .select(`*, questions (content, type, correct_answer, options)`)
      .eq('attempt_id', attempt.id)
      .order('answered_at')

    setRespuestas(data || [])
    setLoading(false)
    setOpen(true)
  }

  async function handleCancelar() {
    if (!confirm('¿Cancelar el examen de este alumno? Se marcará como abandonado.')) return
    setCancelando(true)
    try {
      await fetch('/api/examenes/intentos/cancelar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId: attempt.id }),
      })
      router.refresh()
    } catch {
      setCancelando(false)
    }
  }

  return (
    <>
      <tr className="hover:bg-gray-50">
        <td className="px-6 py-4">
          <p className="font-medium text-gray-900">{attempt.profiles?.full_name || '—'}</p>
          <p className="text-xs text-gray-500">{attempt.profiles?.email}</p>
        </td>
        <td className="px-6 py-4">
          {attempt.status === 'submitted' ? (
            <span className="font-semibold text-gray-900">{attempt.score?.toFixed(1)}</span>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </td>
        <td className="px-6 py-4">
          {attempt.status === 'submitted' ? (
            <span className="text-gray-600">{attempt.correct_answers}/{attempt.total_questions}</span>
          ) : (
            <span className="text-gray-400">—</span>
          )}
        </td>
        <td className="px-6 py-4">
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            attempt.status === 'submitted' ? 'bg-green-100 text-green-700' :
            attempt.status === 'in_progress' ? 'bg-amber-100 text-amber-700' :
            'bg-gray-100 text-gray-500'
          }`}>
            {attempt.status === 'submitted' ? 'Entregado' :
             attempt.status === 'in_progress' ? 'En progreso' :
             attempt.status === 'abandoned' ? 'Cancelado' : attempt.status}
          </span>
        </td>
        <td className="px-6 py-4">
          <span className={`flex items-center gap-1 ${
            (attempt.tab_switches || 0) > 2 ? 'text-red-600 font-medium' : 'text-gray-500'
          }`}>
            {(attempt.tab_switches || 0) > 2 && (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            )}
            {attempt.tab_switches || 0}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            {(attempt.status === 'submitted' || attempt.status === 'in_progress') && (
              <button
                onClick={toggleRespuestas}
                disabled={loading}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Cargando...' : open ? 'Ocultar respuestas' : 'Ver respuestas'}
              </button>
            )}
            {attempt.status === 'in_progress' && (
              <button
                onClick={handleCancelar}
                disabled={cancelando}
                className="text-sm font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
              >
                {cancelando ? 'Cancelando...' : 'Cancelar intento'}
              </button>
            )}
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={6} className="px-6 pb-6">
            <div className="space-y-3 border-t border-gray-100 pt-4">
              {respuestas.map((r: any) => {
                const question = r.questions as any
                const esCorrecta = r.is_correct === true
                const esIncorrecta = r.is_correct === false

                return (
                  <div key={r.id} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{question?.content}</p>
                        {question?.type === 'multiple_choice' || question?.type === 'true_false' ? (
                          <p className="mt-1 text-sm text-gray-500">
                            Respuesta: <span className="font-medium text-gray-700">{r.answer || '—'}</span>
                          </p>
                        ) : (
                          <p className="mt-1 text-sm text-gray-500">
                            Respuesta: <span className="font-medium text-gray-700">{r.answer || '—'}</span>
                          </p>
                        )}
                        {esIncorrecta && question?.correct_answer && (
                          <p className="mt-0.5 text-sm text-green-600">
                            Correcta: {question.correct_answer}
                          </p>
                        )}
                      </div>
                      <div className="flex-shrink-0">
                        {esCorrecta && (
                          <span className="text-lg text-green-600">✓</span>
                        )}
                        {esIncorrecta && (
                          <span className="text-lg text-red-600">✗</span>
                        )}
                        {r.is_correct === null && (
                          <span className="text-xs text-gray-400">Sin evaluar</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              {respuestas.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">Sin respuestas registradas.</p>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

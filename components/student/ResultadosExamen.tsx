'use client'

interface ResultadosExamenProps {
  attempt: any
}

export default function ResultadosExamen({ attempt }: ResultadosExamenProps) {
  const showResults = attempt.exam_assignments?.show_results_to_students

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h2 className="mt-4 text-xl font-bold text-gray-900">Examen entregado</h2>
        <p className="mt-1 text-sm text-gray-500">
          Entregado el {new Date(attempt.submitted_at || attempt.created_at).toLocaleDateString('es-MX', {
            day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
          })}
        </p>

        {showResults && attempt.score !== null ? (
          <div className="mt-6">
            <p className="text-5xl font-bold text-indigo-600">{attempt.score?.toFixed(1)}</p>
            <p className="text-sm text-gray-500">de 10.0</p>
            <p className="mt-2 text-sm text-gray-600">
              {attempt.correct_answers} de {attempt.total_questions} respuestas correctas
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">
            Tu maestro revisará tus respuestas.
          </p>
        )}

        <div className="mt-6 text-xs text-gray-400">
          {attempt.tab_switches > 0 && (
            <p>Cambios de pestaña: {attempt.tab_switches}</p>
          )}
        </div>
      </div>
    </div>
  )
}

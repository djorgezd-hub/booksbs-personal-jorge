'use client'

import type { Question, QuestionType } from '@/types'

interface PreguntaDigitalProps {
  pregunta: Question
  index: number
  total: number
  selectedAnswer: string | null
  onAnswer: (answer: string) => void
}

export function PreguntaDigital({ pregunta, index, total, selectedAnswer, onAnswer }: PreguntaDigitalProps) {
  const typeLabels: Record<QuestionType, string> = {
    multiple_choice: 'Opción múltiple',
    true_false: 'Verdadero o falso',
    open: 'Respuesta abierta',
    fill_blank: 'Completar',
  }

  if (pregunta.type === 'multiple_choice' && pregunta.options) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F']
    return (
      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
          {typeLabels[pregunta.type]}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{pregunta.content}</h3>
        <div className="mt-4 space-y-2">
          {pregunta.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => onAnswer(opt)}
              className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                selectedAnswer === opt
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                selectedAnswer === opt
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {letters[i] || i + 1}
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (pregunta.type === 'true_false') {
    return (
      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
          {typeLabels[pregunta.type]}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{pregunta.content}</h3>
        <div className="mt-4 flex gap-3">
          {['Verdadero', 'Falso'].map((opt) => (
            <button
              key={opt}
              onClick={() => onAnswer(opt)}
              className={`flex-1 rounded-lg border px-6 py-4 text-center text-sm font-medium transition-colors ${
                selectedAnswer === opt
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (pregunta.type === 'open') {
    return (
      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
          {typeLabels[pregunta.type]}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{pregunta.content}</h3>
        <textarea
          value={selectedAnswer || ''}
          onChange={e => onAnswer(e.target.value)}
          rows={4}
          className="mt-4 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          placeholder="Escribe tu respuesta..."
        />
      </div>
    )
  }

  if (pregunta.type === 'fill_blank') {
    const parts = pregunta.content.split('___')
    return (
      <div>
        <div className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
          {typeLabels[pregunta.type]}
        </div>
        <div className="text-lg font-semibold text-gray-900">
          {parts[0]}
          <input
            type="text"
            value={selectedAnswer || ''}
            onChange={e => onAnswer(e.target.value)}
            className="mx-1 inline-block w-40 border-b-2 border-indigo-300 px-2 py-0.5 text-center text-lg outline-none focus:border-indigo-600"
            placeholder="..."
          />
          {parts[1] || ''}
        </div>
      </div>
    )
  }

  return <p className="text-gray-500">Tipo de pregunta no soportado.</p>
}

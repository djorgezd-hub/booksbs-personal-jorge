'use client'

import { useState } from 'react'
import type { GeneratedQuestion } from '@/lib/ai/generateExam'
import type { QuestionType } from '@/types'

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: 'Opción múltiple',
  true_false: 'V o F',
  open: 'Abierta',
  fill_blank: 'Completar',
}

const typeColors: Record<QuestionType, string> = {
  multiple_choice: 'border-l-indigo-400',
  true_false: 'border-l-amber-400',
  open: 'border-l-teal-400',
  fill_blank: 'border-l-purple-400',
}

const typeBadgeColors: Record<QuestionType, string> = {
  multiple_choice: 'bg-indigo-100 text-indigo-700',
  true_false: 'bg-amber-100 text-amber-700',
  open: 'bg-teal-100 text-teal-700',
  fill_blank: 'bg-purple-100 text-purple-700',
}

interface PreguntaCardProps {
  pregunta: GeneratedQuestion
  index: number
  onUpdate: (index: number, pregunta: GeneratedQuestion) => void
  onDelete: (index: number) => void
}

export default function PreguntaCard({ pregunta, index, onUpdate, onDelete }: PreguntaCardProps) {
  const [editando, setEditando] = useState(false)
  const [expandida, setExpandida] = useState(false)
  const [editContent, setEditContent] = useState(pregunta.content)
  const [editOptions, setEditOptions] = useState<string[]>(pregunta.options || [])
  const [editCorrect, setEditCorrect] = useState(pregunta.correct_answer)
  const [editExplanation, setEditExplanation] = useState(pregunta.explanation)

  function handleGuardar() {
    onUpdate(index, {
      ...pregunta,
      content: editContent,
      options: pregunta.type === 'multiple_choice' || pregunta.type === 'true_false' ? editOptions : null,
      correct_answer: editCorrect,
      explanation: editExplanation,
    })
    setEditando(false)
  }

  function handleCancelar() {
    setEditContent(pregunta.content)
    setEditOptions(pregunta.options || [])
    setEditCorrect(pregunta.correct_answer)
    setEditExplanation(pregunta.explanation)
    setEditando(false)
  }

  if (editando) {
    return (
      <div className={`rounded-xl border border-gray-200 bg-white border-l-4 ${typeColors[pregunta.type]} p-5`}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">Pregunta {index + 1}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeBadgeColors[pregunta.type]}`}>
              {typeLabels[pregunta.type]}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500">Contenido de la pregunta</label>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {(pregunta.type === 'multiple_choice' || pregunta.type === 'true_false') && (
            <div>
              <label className="text-xs font-medium text-gray-500">Opciones</label>
              <div className="mt-1 space-y-2">
                {editOptions.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${index}`}
                      checked={editCorrect === opt}
                      onChange={() => setEditCorrect(opt)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...editOptions]
                        newOpts[oi] = e.target.value
                        setEditOptions(newOpts)
                      }}
                      className="h-9 flex-1 rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {pregunta.type === 'open' && (
            <div>
              <label className="text-xs font-medium text-gray-500">Respuesta esperada</label>
              <input
                type="text"
                value={editCorrect}
                onChange={(e) => setEditCorrect(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          )}

          {pregunta.type === 'fill_blank' && (
            <div>
              <label className="text-xs font-medium text-gray-500">Respuesta correcta (lo que va en ___)</label>
              <input
                type="text"
                value={editCorrect}
                onChange={(e) => setEditCorrect(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-gray-500">Explicación</label>
            <textarea
              value={editExplanation}
              onChange={(e) => setEditExplanation(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleGuardar}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Guardar cambios
            </button>
            <button
              onClick={handleCancelar}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-xl border border-gray-200 bg-white border-l-4 ${typeColors[pregunta.type]} p-5`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">Pregunta {index + 1}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeBadgeColors[pregunta.type]}`}>
            {typeLabels[pregunta.type]}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setEditando(true)}
            className="rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            Editar
          </button>
          <button
            onClick={() => onDelete(index)}
            className="rounded-lg px-2 py-1 text-sm text-red-500 hover:bg-red-50 hover:text-red-700"
          >
            Eliminar
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-900">{pregunta.content}</p>

      {(pregunta.type === 'multiple_choice' || pregunta.type === 'true_false') && pregunta.options && (
        <ul className="mt-3 space-y-1.5">
          {pregunta.options.map((opt, oi) => (
            <li
              key={oi}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                opt === pregunta.correct_answer
                  ? 'bg-green-50 text-green-800'
                  : 'bg-gray-50 text-gray-700'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${opt === pregunta.correct_answer ? 'bg-green-500' : 'bg-gray-300'}`} />
              {opt}
              {opt === pregunta.correct_answer && (
                <svg className="ml-auto h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}

      {(pregunta.type === 'open' || pregunta.type === 'fill_blank') && (
        <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500">
          Respuesta: <span className="font-medium text-gray-700">{pregunta.correct_answer}</span>
        </div>
      )}

      {pregunta.explanation && (
        <div className="mt-3">
          <button
            onClick={() => setExpandida(!expandida)}
            className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600"
          >
            <svg className={`h-3 w-3 transition-transform ${expandida ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
            Explicación
          </button>
          {expandida && (
            <p className="mt-2 text-sm text-gray-500">{pregunta.explanation}</p>
          )}
        </div>
      )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import PreguntaCard from './PreguntaCard'
import { Button } from '@/components/ui/Button'
import type { ExamConfig, GeneratedExam, GeneratedQuestion } from '@/lib/ai/generateExam'

interface ExamenPreviewProps {
  examen: GeneratedExam
  config: ExamConfig
  onDiscard: () => void
  onSave: (examen: GeneratedExam) => Promise<void>
  isSaving: boolean
}

export default function ExamenPreview({ examen, config, onDiscard, onSave, isSaving }: ExamenPreviewProps) {
  const [titulo, setTitulo] = useState(examen.title)
  const [instrucciones, setInstrucciones] = useState(examen.instructions)
  const [editandoTitulo, setEditandoTitulo] = useState(false)
  const [editandoInst, setEditandoInst] = useState(false)
  const [preguntas, setPreguntas] = useState(examen.questions)
  const [saveError, setSaveError] = useState('')

  function handleUpdatePregunta(index: number, updated: GeneratedQuestion) {
    const nuevas = [...preguntas]
    nuevas[index] = updated
    setPreguntas(nuevas)
  }

  function handleDeletePregunta(index: number) {
    setPreguntas(preguntas.filter((_, i) => i !== index))
  }

  function handleAgregarPregunta() {
    const nueva: GeneratedQuestion = {
      content: '',
      type: 'multiple_choice',
      options: ['', '', '', ''],
      correct_answer: '',
      explanation: '',
    }
    setPreguntas([...preguntas, nueva])
  }

  async function handleSave() {
    setSaveError('')
    const examenFinal: GeneratedExam = {
      title: titulo,
      instructions: instrucciones,
      questions: preguntas,
    }
    try {
      await onSave(examenFinal)
    } catch {
      setSaveError('Error al guardar. Intenta de nuevo.')
    }
  }

  const currentExamen: GeneratedExam = { title: titulo, instructions: instrucciones, questions: preguntas }

  return (
    <div className="mx-auto max-w-3xl pb-24">
      {saveError && (
        <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-600">{saveError}</div>
      )}

      {/* Título editable */}
      <div className="mb-2">
        {editandoTitulo ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="h-10 flex-1 rounded-lg border border-gray-200 px-3 text-lg font-bold outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              autoFocus
            />
            <button
              onClick={() => setEditandoTitulo(false)}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Listo
            </button>
          </div>
        ) : (
          <h1
            onClick={() => setEditandoTitulo(true)}
            className="cursor-pointer text-2xl font-bold text-gray-900 hover:text-indigo-600"
          >
            {titulo}
            <span className="ml-2 text-sm font-normal text-gray-400">(clic para editar)</span>
          </h1>
        )}
      </div>

      {/* Instrucciones editables */}
      <div className="mb-8">
        {editandoInst ? (
          <div className="flex items-start gap-2">
            <textarea
              value={instrucciones}
              onChange={(e) => setInstrucciones(e.target.value)}
              rows={2}
              className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              autoFocus
            />
            <button
              onClick={() => setEditandoInst(false)}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Listo
            </button>
          </div>
        ) : (
          <p
            onClick={() => setEditandoInst(true)}
            className="cursor-pointer text-sm text-gray-500 hover:text-indigo-600"
          >
            {instrucciones}
            <span className="ml-2 text-xs text-gray-400">(clic para editar)</span>
          </p>
        )}
      </div>

      {/* Preguntas */}
      <div className="space-y-4">
        {preguntas.map((p, i) => (
          <PreguntaCard
            key={i}
            pregunta={p}
            index={i}
            onUpdate={handleUpdatePregunta}
            onDelete={handleDeletePregunta}
          />
        ))}
      </div>

      {/* Agregar pregunta */}
      <button
        onClick={handleAgregarPregunta}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-4 text-sm font-medium text-gray-500 transition-colors hover:border-indigo-300 hover:text-indigo-600"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Agregar pregunta manual
      </button>

      {/* Barra de acciones fija inferior */}
      <div className="fixed bottom-0 left-60 right-0 border-t border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <span className="text-sm text-gray-500">
            <strong className="text-gray-900">{preguntas.length}</strong> preguntas
          </span>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={onDiscard} disabled={isSaving}>
              Descartar
            </Button>
            <Button onClick={handleSave} loading={isSaving}>
              Guardar examen
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

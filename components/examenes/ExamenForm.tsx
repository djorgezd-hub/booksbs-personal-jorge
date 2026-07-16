'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { ExamConfig } from '@/lib/ai/generateExam'
import type { UserPlan } from '@/types'

const materias = [
  'Matemáticas', 'Español', 'Ciencias Naturales', 'Historia',
  'Geografía', 'Biología', 'Química', 'Física', 'Inglés',
  'Educación Cívica', 'Otra',
]

const grados = [
  '1° Primaria', '2° Primaria', '3° Primaria', '4° Primaria',
  '5° Primaria', '6° Primaria', '1° Secundaria', '2° Secundaria',
  '3° Secundaria', '1° Preparatoria', '2° Preparatoria',
  '3° Preparatoria', 'Universidad',
]

const questionTypeLabels: Record<string, string> = {
  multiple_choice: 'Opción múltiple',
  true_false: 'Verdadero o Falso',
  open: 'Pregunta abierta',
  fill_blank: 'Completar el espacio',
}

const questionCounts = [5, 10, 15, 20, 25, 30]

const PLAN_LIMITS_DISPLAY: Record<UserPlan, number> = {
  free: 5,
  maestro: Infinity,
  escuela: Infinity,
  institucion: Infinity,
}

interface ExamenFormProps {
  onGenerate: (config: ExamConfig) => void
  isGenerating: boolean
  userPlan: UserPlan
  examsUsed: number
}

export default function ExamenForm({ onGenerate, isGenerating, userPlan, examsUsed }: ExamenFormProps) {
  const [paso, setPaso] = useState(1)
  const [subject, setSubject] = useState('')
  const [grade, setGrade] = useState('')
  const [topic, setTopic] = useState('')
  const [instructions, setInstructions] = useState('')
  const [questionCount, setQuestionCount] = useState(10)
  const [questionTypes, setQuestionTypes] = useState<string[]>(['multiple_choice'])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const planLimit = PLAN_LIMITS_DISPLAY[userPlan] || 5
  const remaining = planLimit === Infinity ? '∞' : Math.max(0, planLimit - examsUsed)

  function validatePaso1() {
    const errs: Record<string, string> = {}
    if (!subject) errs.subject = 'Selecciona una materia'
    if (!grade) errs.grade = 'Selecciona un grado'
    if (!topic.trim()) errs.topic = 'Ingresa el tema específico'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function validatePaso2() {
    const errs: Record<string, string> = {}
    if (questionTypes.length === 0) errs.questionTypes = 'Selecciona al menos un tipo de pregunta'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function toggleQuestionType(type: string) {
    setQuestionTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  function handleGenerate() {
    onGenerate({
      subject,
      grade,
      topic,
      questionCount,
      questionTypes: questionTypes as ExamConfig['questionTypes'],
      instructions: instructions || undefined,
    })
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Steps indicator */}
      <div className="mb-10 flex items-center justify-center gap-2">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                paso === step
                  ? 'bg-indigo-600 text-white'
                  : paso > step
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {paso > step ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              ) : (
                step
              )}
            </div>
            {step < 3 && (
              <div className={`h-0.5 w-12 transition-colors ${paso > step ? 'bg-indigo-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Error banner */}
      {Object.keys(errors).length > 0 && (
        <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          Corrige los errores antes de continuar.
        </div>
      )}

      {/* Paso 1 */}
      {paso === 1 && (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700">Materia</label>
            <select
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setErrors(prev => { const { subject, ...rest } = prev; return rest }) }}
              className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
                errors.subject ? 'border-red-400' : 'border-gray-200'
              }`}
            >
              <option value="">Selecciona una materia</option>
              {materias.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Grado escolar</label>
            <select
              value={grade}
              onChange={(e) => { setGrade(e.target.value); setErrors(prev => { const { grade, ...rest } = prev; return rest }) }}
              className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
                errors.grade ? 'border-red-400' : 'border-gray-200'
              }`}
            >
              <option value="">Selecciona un grado</option>
              {grados.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            {errors.grade && <p className="mt-1 text-xs text-red-600">{errors.grade}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Tema específico</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => { setTopic(e.target.value); setErrors(prev => { const { topic, ...rest } = prev; return rest }) }}
              placeholder="Ej: Fracciones, La Revolución Mexicana, Fotosíntesis..."
              className={`mt-1.5 h-10 w-full rounded-lg border px-3 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 placeholder:text-gray-400 ${
                errors.topic ? 'border-red-400' : 'border-gray-200'
              }`}
            />
            {errors.topic && <p className="mt-1 text-xs text-red-600">{errors.topic}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Instrucciones adicionales</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Ej: Incluir preguntas de aplicación práctica, evitar preguntas de memoria..."
              rows={3}
              className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 placeholder:text-gray-400"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => validatePaso1() && setPaso(2)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Paso 2 */}
      {paso === 2 && (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-700">Número de preguntas</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {questionCounts.map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  className={`h-10 min-w-[3rem] rounded-lg px-3 text-sm font-medium transition-colors ${
                    questionCount === n
                      ? 'bg-indigo-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Tipos de preguntas</label>
            <div className="mt-2 space-y-2">
              {Object.entries(questionTypeLabels).map(([type, label]) => (
                <label
                  key={type}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    questionTypes.includes(type)
                      ? 'border-indigo-200 bg-indigo-50'
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={questionTypes.includes(type)}
                    onChange={() => toggleQuestionType(type)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-gray-900">{label}</span>
                </label>
              ))}
            </div>
            {errors.questionTypes && <p className="mt-1 text-xs text-red-600">{errors.questionTypes}</p>}
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="ghost" onClick={() => setPaso(1)}>Anterior</Button>
            <Button onClick={() => validatePaso2() && setPaso(3)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Paso 3 */}
      {paso === 3 && (
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-gray-900">Resumen de configuración</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Materia</dt>
                <dd className="font-medium text-gray-900">{subject}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Grado</dt>
                <dd className="font-medium text-gray-900">{grade}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Tema</dt>
                <dd className="font-medium text-gray-900">{topic}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Preguntas</dt>
                <dd className="font-medium text-gray-900">{questionCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Tipos</dt>
                <dd className="font-medium text-gray-900">
                  {questionTypes.map(t => questionTypeLabels[t]).join(', ')}
                </dd>
              </div>
              {instructions && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Instrucciones adicionales</dt>
                  <dd className="max-w-[50%] text-right font-medium text-gray-900">{instructions}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-600">
            Te quedan <strong>{remaining}</strong> exámenes de tu plan{' '}
            <span className="capitalize">{userPlan}</span>
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="ghost" onClick={() => setPaso(2)}>Anterior</Button>
            <Button onClick={handleGenerate} loading={isGenerating} className="gap-2">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
              </svg>
              Generar examen con IA
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

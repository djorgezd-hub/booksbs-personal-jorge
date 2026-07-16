'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Temporizador } from './Temporizador'
import { PreguntaDigital } from './PreguntaDigital'
import type { Question } from '@/types'

interface ExamenDigitalProps {
  attemptId: string
  questions: Question[]
  timeLimitMinutes: number | null
  savedAnswers: Record<string, string>
}

export default function ExamenDigital({ attemptId, questions, timeLimitMinutes, savedAnswers }: ExamenDigitalProps) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>(savedAnswers)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [showWarning, setShowWarning] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults] = useState<any>(null)
  const savingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentQuestion = questions[currentIndex]
  const answeredCount = questions.filter(q => answers[q.id]).length

  const handleTimeUp = useCallback(async () => {
    await submitExam()
  }, [])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !submitted) {
        setTabSwitches(prev => prev + 1)
        fetch('/api/examenes/intentos/abandono', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ attemptId }),
        }).catch(() => {})
      } else {
        if (tabSwitches > 0) {
          setShowWarning(true)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [attemptId, tabSwitches, submitted])

  function handleAnswer(questionId: string, answer: string) {
    setAnswers(prev => ({ ...prev, [questionId]: answer }))

    if (savingTimeoutRef.current) clearTimeout(savingTimeoutRef.current)
    savingTimeoutRef.current = setTimeout(() => {
      fetch('/api/examenes/intentos/responder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId, questionId, answer }),
      }).catch(() => {})
    }, 500)
  }

  async function submitExam() {
    if (submitting) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/examenes/intentos/entregar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId }),
      })
      const data = await res.json()
      setResults(data)
      setSubmitted(true)
    } catch (err) {
      console.error('Error al entregar:', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted && results) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-bold text-gray-900">Examen entregado</h2>
          {results.showResults ? (
            <div className="mt-4">
              <p className="text-4xl font-bold text-indigo-600">{results.score?.toFixed(1)}</p>
              <p className="text-sm text-gray-500">de 10.0</p>
              <p className="mt-2 text-sm text-gray-600">
                {results.correctAnswers} de {results.totalQuestions} respuestas correctas
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-500">Tu maestro revisará tus respuestas.</p>
          )}
          <button
            onClick={() => router.push('/mis-examenes')}
            className="mt-6 bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 text-sm font-medium"
          >
            Volver a mis exámenes
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {answeredCount} de {questions.length} respondidas
          </span>
          {tabSwitches > 0 && (
            <span className="text-xs text-amber-600">
              {tabSwitches} cambio{tabSwitches !== 1 ? 's' : ''} de pestaña
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Temporizador
            timeLimitMinutes={timeLimitMinutes}
            onTimeUp={handleTimeUp}
          />
          <button
            onClick={() => setShowConfirm(true)}
            className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
          >
            Entregar examen
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {questions.map((q, i) => (
          <button
            key={q.id}
            onClick={() => setCurrentIndex(i)}
            className={`h-8 w-8 rounded-full text-xs font-medium transition-colors ${
              i === currentIndex
                ? 'bg-indigo-600 text-white'
                : answers[q.id]
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <PreguntaDigital
          pregunta={currentQuestion}
          index={currentIndex}
          total={questions.length}
          selectedAnswer={answers[currentQuestion.id] || null}
          onAnswer={(answer) => handleAnswer(currentQuestion.id, answer)}
        />

        <div className="mt-6 flex justify-between">
          <button
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Anterior
          </button>
          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Siguiente
            </button>
          ) : (
            <button
              onClick={() => setShowConfirm(true)}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              Entregar examen
            </button>
          )}
        </div>
      </div>

      {showWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 max-w-md rounded-xl bg-white p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Saliste del examen</h3>
            <p className="mt-2 text-sm text-gray-500">
              El profesor ha sido notificado. Has cambiado de pestaña {tabSwitches} vez{tabSwitches !== 1 ? 'es' : ''}.
            </p>
            <button
              onClick={() => setShowWarning(false)}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Continuar examen
            </button>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 max-w-md rounded-xl bg-white p-6">
            <h3 className="text-lg font-semibold text-gray-900">¿Entregar examen?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Respondiste {answeredCount} de {questions.length} preguntas.
              No podrás cambiar tus respuestas después de entregar.
            </p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={submitExam}
                disabled={submitting}
                className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {submitting ? 'Entregando...' : 'Sí, entregar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

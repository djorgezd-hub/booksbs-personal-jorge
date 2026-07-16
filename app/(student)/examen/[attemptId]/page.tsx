'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ExamenDigital from '@/components/student/ExamenDigital'
import ResultadosExamen from '@/components/student/ResultadosExamen'

export default function TomarExamenPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const [examData, setExamData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = (await import('@/lib/supabase/client')).createClient()

      const { data: attempt } = await supabase
        .from('exam_attempts')
        .select('*, exam_assignments!inner(exam_id, time_limit_minutes, show_results_to_students)')
        .eq('id', attemptId)
        .single()

      if (!attempt) { setLoading(false); return }

      if (attempt.status === 'submitted') {
        setExamData({ type: 'results', attempt })
        setLoading(false)
        return
      }

      const examAssignment = attempt.exam_assignments as any

      const { data: examQuestions } = await supabase
        .from('exam_questions')
        .select('question_id, position')
        .eq('exam_id', examAssignment.exam_id)
        .order('position')

      if (!examQuestions) { setLoading(false); return }

      const questionIds = examQuestions.map(eq => eq.question_id)
      const { data: questions } = await supabase
        .from('questions')
        .select('*')
        .in('id', questionIds)

      if (!questions) { setLoading(false); return }

      const orderedQuestions = questionIds.map(id => questions.find(q => q.id === id)!).filter(Boolean)

      const { data: savedAnswers } = await supabase
        .from('student_answers')
        .select('*')
        .eq('attempt_id', attemptId)

      const answersMap: Record<string, string> = {}
      savedAnswers?.forEach((sa: any) => {
        answersMap[sa.question_id] = sa.answer || ''
      })

      setExamData({
        type: 'exam',
        attempt: { ...attempt, exam_assignments: examAssignment },
        questions: orderedQuestions,
        savedAnswers: answersMap,
      })
      setLoading(false)
    }

    load()
  }, [attemptId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <svg className="h-8 w-8 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    )
  }

  if (!examData) {
    return <p className="text-center text-gray-500">Examen no encontrado.</p>
  }

  if (examData.type === 'results') {
    return <ResultadosExamen attempt={examData.attempt} />
  }

  return (
    <ExamenDigital
      attemptId={attemptId}
      questions={examData.questions}
      timeLimitMinutes={examData.attempt.exam_assignments.time_limit_minutes}
      savedAnswers={examData.savedAnswers}
    />
  )
}

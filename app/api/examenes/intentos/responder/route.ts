import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { attemptId, questionId, answer } = await request.json()

  console.log('Guardando respuesta:', { attemptId, questionId, answer })

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('id, status')
    .eq('id', attemptId)
    .eq('student_id', user.id)
    .single()

  if (!attempt || attempt.status !== 'in_progress') {
    return NextResponse.json({ error: 'Intento no válido' }, { status: 403 })
  }

  const { data: question } = await supabase
    .from('questions')
    .select('correct_answer, type')
    .eq('id', questionId)
    .single()

  const isCorrect = question?.type !== 'open'
    ? answer.toLowerCase().trim() === question?.correct_answer?.toLowerCase().trim()
    : null

  const { error } = await supabase
    .from('student_answers')
    .upsert({
      attempt_id: attemptId,
      question_id: questionId,
      answer,
      is_correct: isCorrect,
      answered_at: new Date().toISOString(),
    }, {
      onConflict: 'attempt_id,question_id',
      ignoreDuplicates: false,
    })

  if (error) {
    console.error('Error guardando respuesta:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ saved: true, isCorrect })
}

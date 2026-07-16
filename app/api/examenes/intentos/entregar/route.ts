import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

async function evaluarRespuestaAbierta(
  pregunta: string,
  respuestaEsperada: string,
  respuestaAlumno: string
): Promise<boolean> {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `Eres un evaluador de exámenes escolares. Tu única tarea es determinar si la respuesta del alumno es correcta comparándola con la respuesta esperada. 
            
Considera correcta la respuesta si:
- El concepto principal es correcto aunque las palabras sean diferentes
- Hay errores de ortografía menores pero la idea es correcta
- La respuesta es más corta pero contiene lo esencial

Responde ÚNICAMENTE con "true" o "false", sin ningún texto adicional.`,
          },
          {
            role: 'user',
            content: `Pregunta: ${pregunta}
Respuesta esperada: ${respuestaEsperada}
Respuesta del alumno: ${respuestaAlumno}

¿Es correcta la respuesta del alumno?`,
          },
        ],
        max_tokens: 10,
        temperature: 0.1,
      }),
    })

    const data = await response.json()
    const resultado = data.choices[0].message.content.trim().toLowerCase()
    return resultado === 'true'
  } catch (error) {
    console.error('Error evaluando respuesta:', error)
    return false
  }
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { attemptId } = await request.json()

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('*, exam_assignments!inner(exam_id, show_results_to_students)')
    .eq('id', attemptId)
    .eq('student_id', user.id)
    .single()

  if (!attempt) return NextResponse.json({ error: 'Intento no encontrado' }, { status: 404 })

  const examAssignment = attempt.exam_assignments as unknown as { exam_id: string; show_results_to_students: boolean }

  const { data: answers } = await supabase
    .from('student_answers')
    .select('*')
    .eq('attempt_id', attemptId)

  const openAnswers = answers?.filter(a => a.is_correct === null) || []

  if (openAnswers.length > 0) {
    for (const answer of openAnswers) {
      if (!answer.answer) continue

      const { data: question } = await supabase
        .from('questions')
        .select('content, correct_answer, type')
        .eq('id', answer.question_id)
        .single()

      if (!question?.correct_answer || !answer.answer) continue
      if (question.type !== 'open' && question.type !== 'fill_blank') continue

      const isCorrect = await evaluarRespuestaAbierta(
        question.content,
        question.correct_answer,
        answer.answer
      )

      await supabase
        .from('student_answers')
        .update({ is_correct: isCorrect })
        .eq('attempt_id', attemptId)
        .eq('question_id', answer.question_id)
    }
  }

  const { data: updatedAnswers } = await supabase
    .from('student_answers')
    .select('is_correct')
    .eq('attempt_id', attemptId)

  const totalQuestions = updatedAnswers?.length || 0
  const correctAnswers = updatedAnswers?.filter(a => a.is_correct === true).length || 0
  const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 10 : 0

  await supabase
    .from('exam_attempts')
    .update({
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      score: Math.round(score * 100) / 100,
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
    })
    .eq('id', attemptId)

  return NextResponse.json({
    score: Math.round(score * 100) / 100,
    correctAnswers,
    totalQuestions,
    showResults: examAssignment.show_results_to_students,
  })
}

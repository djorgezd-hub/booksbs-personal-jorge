'use server'

import { createClient } from '@/lib/supabase/server'
import type { ExamConfig, GeneratedExam } from '@/lib/ai/generateExam'

export async function guardarExamen(
  config: ExamConfig,
  examen: GeneratedExam
): Promise<{ examId: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const { data: examData, error: examError } = await supabase
    .from('exams')
    .insert({
      teacher_id: user.id,
      title: examen.title,
      subject: config.subject,
      grade: config.grade,
      topic: config.topic,
      instructions: examen.instructions,
      question_count: examen.questions.length,
      settings: { questionTypes: config.questionTypes },
    })
    .select('id')
    .single()

  if (examError || !examData) throw new Error('Error al guardar el examen')

  const questionsToInsert = examen.questions.map(q => ({
    teacher_id: user.id,
    content: q.content,
    type: q.type,
    options: q.options,
    correct_answer: q.correct_answer,
    explanation: q.explanation,
    subject: config.subject,
    grade: config.grade,
    topic: config.topic,
  }))

  const { data: questionsData, error: questionsError } = await supabase
    .from('questions')
    .insert(questionsToInsert)
    .select('id')

  if (questionsError || !questionsData) throw new Error('Error al guardar las preguntas')

  const relations = questionsData.map((q, index) => ({
    exam_id: examData.id,
    question_id: q.id,
    position: index + 1,
  }))

  const { error: relationsError } = await supabase
    .from('exam_questions')
    .insert(relations)

  if (relationsError) throw new Error('Error al guardar relaciones')

  const { error: rpcError } = await supabase.rpc('increment_exams_used', {
    user_id: user.id,
  })

  if (rpcError) console.error('Error al incrementar contador:', rpcError)

  return { examId: examData.id }
}

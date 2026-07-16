import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

function garantizarOrdenDiferente(
  original: { id: string }[],
  intentos: number = 0
): { id: string }[] {
  if (intentos > 20) return original

  const shuffled = [...original]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const mismoOrden = shuffled.every((item, index) => item.id === original[index].id)
  if (mismoOrden && original.length > 1) {
    return garantizarOrdenDiferente(original, intentos + 1)
  }

  return shuffled
}

function shuffleOpciones(options: string[], correctAnswer: string): {
  options: string[]
  correct_answer: string
} {
  const shuffled = [...options]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return {
    options: shuffled,
    correct_answer: correctAnswer,
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { versionCount = 2 } = await request.json()

    const { data: exam, error } = await supabase
      .from('exams')
      .select(`
        *,
        exam_questions (
          position,
          questions (*)
        )
      `)
      .eq('id', id)
      .eq('teacher_id', user.id)
      .single()

    if (error || !exam) {
      return NextResponse.json({ error: 'Examen no encontrado' }, { status: 404 })
    }

    const originalQuestions = exam.exam_questions
      .sort((a: any, b: any) => a.position - b.position)
      .map((eq: any) => eq.questions)

    await supabase
      .from('exam_versions')
      .delete()
      .eq('exam_id', id)

    const VERSION_LABELS = ['A', 'B', 'C', 'D', 'E']
    const versions = []

    for (let i = 0; i < Math.min(versionCount, 5); i++) {
      const label = VERSION_LABELS[i]

      const shuffledQuestions = garantizarOrdenDiferente(originalQuestions).map((q: any) => {
        if (q.type === 'multiple_choice' && q.options && q.options.length > 1) {
          const { options, correct_answer } = shuffleOpciones(q.options, q.correct_answer)
          return { ...q, options, correct_answer }
        }
        return { ...q }
      })

      const questionOrderData = shuffledQuestions.map(q => ({
        id: q.id,
        options: q.options,
        correct_answer: q.correct_answer,
      }))

      const { data: versionData, error: versionError } = await supabase
        .from('exam_versions')
        .insert({
          exam_id: id,
          version_label: label,
          question_order: questionOrderData,
        })
        .select('id')
        .single()

      if (versionError) {
        console.error('Error guardando versión:', versionError)
      }

      versions.push({
        id: versionData?.id,
        label,
        questions: shuffledQuestions,
      })
    }

    return NextResponse.json({ versions })
  } catch (error) {
    console.error('Error generando versiones:', error)
    return NextResponse.json(
      { error: 'Error al generar versiones' },
      { status: 500 }
    )
  }
}

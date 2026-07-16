import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { ExamenPDF } from '@/components/examenes/ExamenPDF'
import React from 'react'

export async function GET(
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

    const url = new URL(request.url)
    const versionLabel = url.searchParams.get('version') || undefined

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

    let questions = exam.exam_questions
      .sort((a: any, b: any) => a.position - b.position)
      .map((eq: any) => eq.questions)

    if (versionLabel) {
      const { data: versionData } = await supabase
        .from('exam_versions')
        .select('question_order')
        .eq('exam_id', id)
        .eq('version_label', versionLabel)
        .single()

      if (versionData?.question_order) {
        const savedOrder = versionData.question_order as Array<{
          id: string
          options: string[] | null
          correct_answer: string
        }>

        questions = savedOrder
          .map(savedQ => {
            const originalQ = questions.find((q: any) => q.id === savedQ.id)
            if (!originalQ) return null
            return {
              ...originalQ,
              options: savedQ.options ?? originalQ.options,
              correct_answer: savedQ.correct_answer ?? originalQ.correct_answer,
            }
          })
          .filter(Boolean)
      }
    }

    const pdfBuffer = await renderToBuffer(
      React.createElement(ExamenPDF, {
        exam,
        questions,
        versionLabel,
      }) as any
    )

    const filename = versionLabel
      ? `${exam.title}-Version${versionLabel}.pdf`
      : `${exam.title}.pdf`

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
      },
    })
  } catch (error) {
    console.error('Error generando PDF:', error)
    return NextResponse.json(
      { error: 'Error al generar el PDF' },
      { status: 500 }
    )
  }
}

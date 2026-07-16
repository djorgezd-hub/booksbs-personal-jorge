import React from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import { ExamenPDF } from '@/components/examenes/ExamenPDF'
import type { Exam, Question } from '@/types'

export async function generateExamPDF(
  exam: Exam,
  questions: Question[],
  versionLabel?: string
): Promise<Uint8Array> {
  const buffer = await renderToBuffer(
    React.createElement(ExamenPDF, {
      exam,
      questions,
      versionLabel,
    }) as any
  )
  return new Uint8Array(buffer)
}

import type { QuestionType } from '@/types'

export interface ExamConfig {
  subject: string
  grade: string
  topic: string
  questionCount: number
  questionTypes: QuestionType[]
  instructions?: string
}

export interface GeneratedQuestion {
  content: string
  type: QuestionType
  options: string[] | null
  correct_answer: string
  explanation: string
}

export interface GeneratedExam {
  title: string
  instructions: string
  questions: GeneratedQuestion[]
}

export async function generateExam(config: ExamConfig): Promise<GeneratedExam> {
  const response = await fetch('/api/examenes/generar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })

  if (!response.ok) {
    const error = await response.json()
    if (error.error === 'limit_reached') {
      throw new Error('LIMIT_REACHED')
    }
    throw new Error('Error al generar el examen. Intenta de nuevo.')
  }

  return response.json()
}

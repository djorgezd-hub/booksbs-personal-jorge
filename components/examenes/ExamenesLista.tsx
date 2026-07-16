'use client'

import Link from 'next/link'
import type { Exam } from '@/types'

const subjectColors: Record<string, string> = {
  Matemáticas: 'bg-blue-100 text-blue-700',
  Español: 'bg-green-100 text-green-700',
  'Ciencias Naturales': 'bg-teal-100 text-teal-700',
  Historia: 'bg-amber-100 text-amber-700',
  Geografía: 'bg-cyan-100 text-cyan-700',
  Biología: 'bg-emerald-100 text-emerald-700',
  Química: 'bg-purple-100 text-purple-700',
  Física: 'bg-indigo-100 text-indigo-700',
  Inglés: 'bg-pink-100 text-pink-700',
  'Educación Cívica': 'bg-orange-100 text-orange-700',
  Otra: 'bg-gray-100 text-gray-700',
}

function getSubjectColor(subject: string): string {
  return subjectColors[subject] || 'bg-gray-100 text-gray-700'
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'
  if (diffDays < 7) return `hace ${diffDays} días`
  if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} semanas`

  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

interface ExamenesListaProps {
  exams: Exam[]
}

export default function ExamenesLista({ exams }: ExamenesListaProps) {
  if (exams.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-gray-300 p-16 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">Aún no hay exámenes</h2>
        <p className="mt-2 text-sm text-gray-500">
          Crea tu primer examen con inteligencia artificial.
        </p>
        <Link
          href="/examenes/nuevo"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Crear tu primer examen
        </Link>
      </div>
    )
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {exams.map((exam) => (
        <Link
          key={exam.id}
          href={`/examenes/${exam.id}`}
          className="group rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getSubjectColor(exam.subject)}`}>
              {exam.subject}
            </span>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-gray-900 group-hover:text-indigo-600">
            {exam.title}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {exam.grade} &middot; {exam.topic}
          </p>
          <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
            <span>{exam.question_count} preguntas</span>
            <span>{formatDate(exam.created_at)}</span>
          </div>
        </Link>
      ))}
    </div>
  )
}

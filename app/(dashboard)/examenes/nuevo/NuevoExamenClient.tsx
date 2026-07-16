'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ExamenForm from '@/components/examenes/ExamenForm'
import ExamenPreview from '@/components/examenes/ExamenPreview'
import { generateExam, type ExamConfig, type GeneratedExam } from '@/lib/ai/generateExam'
import { guardarExamen } from '@/lib/actions/examenes'
import UpgradeModal from '@/components/billing/UpgradeModal'
import type { UserPlan } from '@/types'

type Estado = 'form' | 'generating' | 'preview' | 'saving'

interface NuevoExamenClientProps {
  userPlan: UserPlan
  examsUsed: number
}

export default function NuevoExamenClient({ userPlan, examsUsed }: NuevoExamenClientProps) {
  const router = useRouter()
  const [estado, setEstado] = useState<Estado>('form')
  const [examenGenerado, setExamenGenerado] = useState<GeneratedExam | null>(null)
  const [configActual, setConfigActual] = useState<ExamConfig | null>(null)
  const [error, setError] = useState('')
  const [showUpgrade, setShowUpgrade] = useState(false)

  async function handleGenerate(config: ExamConfig) {
    setError('')
    setEstado('generating')
    try {
      const examen = await generateExam(config)
      setExamenGenerado(examen)
      setConfigActual(config)
      setEstado('preview')
    } catch (err) {
      setEstado('form')
      const message = err instanceof Error ? err.message : ''
      if (message === 'LIMIT_REACHED') {
        setShowUpgrade(true)
      } else {
        setError('Error al generar el examen. Intenta de nuevo.')
      }
    }
  }

  async function handleSave(examen: GeneratedExam) {
    if (!configActual) return
    setEstado('saving')
    setError('')
    try {
      const { examId } = await guardarExamen(configActual, examen)
      router.push(`/examenes/${examId}`)
    } catch {
      setEstado('preview')
      setError('Error al guardar. Intenta de nuevo.')
    }
  }

  function handleDiscard() {
    setExamenGenerado(null)
    setConfigActual(null)
    setEstado('form')
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Crear nuevo examen</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configura tu examen y genera preguntas con inteligencia artificial.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      {estado === 'form' && (
        <ExamenForm
          onGenerate={handleGenerate}
          isGenerating={false}
          userPlan={userPlan}
          examsUsed={examsUsed}
        />
      )}

      {estado === 'generating' && (
        <div className="flex flex-col items-center justify-center py-24">
          <svg className="h-12 w-12 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <h2 className="mt-6 text-lg font-semibold text-gray-900">Generando tu examen con IA...</h2>
          <p className="mt-2 text-sm text-gray-500">Esto puede tomar unos segundos</p>
        </div>
      )}

      {estado === 'preview' && examenGenerado && configActual && (
        <ExamenPreview
          examen={examenGenerado}
          config={configActual}
          onDiscard={handleDiscard}
          onSave={handleSave}
          isSaving={false}
        />
      )}

      {estado === 'saving' && (
        <div className="flex flex-col items-center justify-center py-24">
          <svg className="h-12 w-12 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <h2 className="mt-6 text-lg font-semibold text-gray-900">Guardando examen...</h2>
        </div>
      )}

      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        showOnLimit
      />
    </div>
  )
}

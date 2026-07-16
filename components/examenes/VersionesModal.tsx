'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

interface VersionesModalProps {
  examId: string
  examTitle: string
  isOpen: boolean
  onClose: () => void
}

interface Version {
  id: string
  label: string
}

export default function VersionesModal({ examId, isOpen, onClose }: VersionesModalProps) {
  const [versionCount, setVersionCount] = useState(2)
  const [generando, setGenerando] = useState(false)
  const [versiones, setVersiones] = useState<Version[]>([])

  if (!isOpen) return null

  async function generarVersiones() {
    setGenerando(true)
    setVersiones([])
    try {
      const response = await fetch(`/api/examenes/${examId}/versiones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionCount }),
      })
      const data = await response.json()
      setVersiones(data.versions || [])
    } catch {
      console.error('Error al generar versiones')
    } finally {
      setGenerando(false)
    }
  }

  function descargarVersion(label: string) {
    window.open(`/api/examenes/${examId}/pdf?version=${label}`, '_blank')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Generar versiones del examen</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Cada versión tiene las mismas preguntas en diferente orden para evitar que los alumnos se copien.
        </p>

        {versiones.length === 0 && !generando && (
          <div className="mt-6">
            <label className="text-sm font-medium text-gray-700">Número de versiones</label>
            <div className="mt-2 flex gap-2">
              {[2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setVersionCount(n)}
                  className={`h-10 w-12 rounded-lg text-sm font-medium transition-colors ${
                    versionCount === n
                      ? 'bg-indigo-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <Button onClick={generarVersiones} className="mt-6 w-full">
              Generar versiones
            </Button>
          </div>
        )}

        {generando && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <svg className="h-8 w-8 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-sm text-gray-500">Generando versiones...</p>
          </div>
        )}

        {versiones.length > 0 && !generando && (
          <div className="mt-6 space-y-2">
            {versiones.map((v) => (
              <button
                key={v.label}
                onClick={() => descargarVersion(v.label)}
                className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50"
              >
                <span className="font-medium text-gray-900">Versión {v.label}</span>
                <span className="text-indigo-600">Descargar PDF</span>
              </button>
            ))}
          </div>
        )}

        {versiones.length > 0 && (
          <Button variant="ghost" onClick={onClose} className="mt-4 w-full">
            Cerrar
          </Button>
        )}
      </div>
    </div>
  )
}

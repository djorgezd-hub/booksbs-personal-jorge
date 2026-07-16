'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  showOnLimit?: boolean
}

export default function UpgradeModal({ isOpen, onClose, showOnLimit }: UpgradeModalProps) {
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  async function handleUpgrade() {
    setLoading(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval }),
      })
      const { url } = await response.json()
      if (url) window.location.href = url
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="mx-4 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Actualiza tu plan</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {showOnLimit && (
          <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Has alcanzado el límite de tu plan Free. Actualiza para seguir creando exámenes.
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <h3 className="text-sm font-semibold text-gray-900">Free</h3>
            <p className="mt-1 text-2xl font-bold text-gray-400">$0</p>
            <ul className="mt-4 space-y-2 text-sm text-gray-500">
              <li className="flex items-center gap-2">
                <span className="text-gray-300">✓</span> 5 exámenes por mes
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gray-300">✓</span> 1 versión por examen
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gray-300">✓</span> PDF con marca de agua
              </li>
            </ul>
          </div>

          <div className="rounded-xl border-2 border-indigo-500 bg-indigo-50 p-5">
            <h3 className="text-sm font-semibold text-indigo-900">Maestro</h3>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              ${interval === 'monthly' ? '12' : '99'}
              <span className="text-sm font-normal text-gray-500">
                /{interval === 'monthly' ? 'mes' : 'año'}
              </span>
            </p>
            {interval === 'yearly' && (
              <p className="mt-1 text-xs font-medium text-green-600">Ahorra 27%</p>
            )}
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> Exámenes ilimitados
              </li>
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> 5 versiones por examen
              </li>
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> PDF sin marca de agua
              </li>
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> Estadísticas por grupo
              </li>
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> Reportes para padres
              </li>
              <li className="flex items-center gap-2 text-gray-900">
                <span className="text-indigo-600">✓</span> Soporte prioritario
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 flex justify-center gap-2">
          <button
            onClick={() => setInterval('monthly')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              interval === 'monthly'
                ? 'bg-indigo-600 text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Mensual
          </button>
          <button
            onClick={() => setInterval('yearly')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              interval === 'yearly'
                ? 'bg-indigo-600 text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Anual <span className="text-xs opacity-80">(ahorra 27%)</span>
          </button>
        </div>

        <Button onClick={handleUpgrade} loading={loading} className="mt-4 w-full">
          Comenzar con Maestro
        </Button>
      </div>
    </div>
  )
}

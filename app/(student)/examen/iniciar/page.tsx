'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

export default function IniciarExamenPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const assignmentId = searchParams.get('assignmentId')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!assignmentId) {
      setError('ID de asignación no encontrado')
      return
    }

    async function iniciar() {
      try {
        const response = await fetch('/api/examenes/intentos/iniciar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assignmentId }),
        })

        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Error al iniciar el examen')
          return
        }

        router.push(`/examen/${data.attemptId}`)
      } catch (err) {
        setError('Error de conexión. Intenta de nuevo.')
      }
    }

    iniciar()
  }, [assignmentId])

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => router.push('/mis-examenes')}
          className="text-indigo-600 underline"
        >
          Volver a mis exámenes
        </button>
      </div>
    )
  }

  return (
    <div className="text-center py-12">
      <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
      <p className="text-gray-600">Iniciando examen...</p>
    </div>
  )
}

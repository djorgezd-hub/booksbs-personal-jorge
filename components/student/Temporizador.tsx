'use client'

import { useState, useEffect } from 'react'

interface TemporizadorProps {
  timeLimitMinutes: number | null
  onTimeUp: () => void
  startTime?: string
}

export function Temporizador({ timeLimitMinutes, onTimeUp, startTime }: TemporizadorProps) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [isLow, setIsLow] = useState(false)

  useEffect(() => {
    if (!timeLimitMinutes) return

    const endTime = startTime
      ? new Date(startTime).getTime() + timeLimitMinutes * 60 * 1000
      : Date.now() + timeLimitMinutes * 60 * 1000

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000))
      setTimeLeft(remaining)
      setIsLow(remaining < 300 && remaining > 0)

      if (remaining <= 0) {
        clearInterval(interval)
        onTimeUp()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [timeLimitMinutes, startTime, onTimeUp])

  if (!timeLimitMinutes) return null

  const minutes = Math.floor((timeLeft || 0) / 60)
  const seconds = (timeLeft || 0) % 60

  return (
    <div className={`rounded-lg px-3 py-1.5 text-sm font-bold tabular-nums ${
      isLow ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-100 text-gray-700'
    }`}>
      {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
    </div>
  )
}

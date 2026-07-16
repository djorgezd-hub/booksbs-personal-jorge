'use client'

import { useState } from 'react'
import UpgradeModal from '@/components/billing/UpgradeModal'

export function UpgradeButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Actualizar a Maestro
      </button>
      <UpgradeModal isOpen={open} onClose={() => setOpen(false)} />
    </>
  )
}

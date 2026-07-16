'use client'

import { usePathname } from 'next/navigation'
import type { Profile } from '@/types'

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/examenes': 'Mis exámenes',
  '/banco': 'Banco de preguntas',
  '/cuenta': 'Mi cuenta',
}

export function Header({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const title = titles[pathname] || 'EduGen'

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-100 bg-white px-6">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-700">
          {profile?.full_name?.charAt(0).toUpperCase() || '?'}
        </div>
      </div>
    </header>
  )
}

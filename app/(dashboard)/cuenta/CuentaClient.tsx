'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { UsageBar } from '@/components/billing/UsageBar'
import { SignOutButton } from '@/components/layout/SignOutButton'
import UpgradeModal from '@/components/billing/UpgradeModal'
import type { User } from '@supabase/supabase-js'
import type { Profile } from '@/types'

interface CuentaClientProps {
  user: User
  profile: Profile | null
}

export default function CuentaClient({ user, profile }: CuentaClientProps) {
  const searchParams = useSearchParams()
  const success = searchParams.get('success')
  const canceled = searchParams.get('canceled')
  const [upgradeOpen, setUpgradeOpen] = useState(false)

  const plan = (profile?.plan || 'free') as Profile['plan']
  const isMaestro = plan === 'maestro'
  const used = profile?.exams_used_this_month || 0

  async function handleManageSubscription() {
    try {
      const response = await fetch('/api/stripe/portal', { method: 'POST' })
      const { url } = await response.json()
      if (url) window.location.href = url
    } catch (error) {
      console.error('Error:', error)
    }
  }

  async function handleChangePassword() {
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(
      user.email!,
      { redirectTo: `${window.location.origin}/cuenta` }
    )
    if (!error) alert('Te enviamos un enlace para cambiar tu contraseña.')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Mi cuenta</h1>

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
          ¡Tu plan fue actualizado exitosamente! Ya tienes exámenes ilimitados.
        </div>
      )}

      {canceled && (
        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          El pago fue cancelado. Tu plan no fue modificado.
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Tu plan actual</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
              isMaestro
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {plan}
          </span>
        </div>
        <div className="mt-4">
          <UsageBar plan={plan} used={used} />
        </div>
        <div className="mt-4">
          {!isMaestro ? (
            <button
              onClick={() => setUpgradeOpen(true)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Actualizar a Maestro
            </button>
          ) : (
            <div className="space-y-3">
              {profile?.current_period_end && (
                <p className="text-sm text-gray-500">
                  Tu plan se renueva el{' '}
                  <strong>
                    {new Date(profile.current_period_end).toLocaleDateString('es-MX', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </strong>
                </p>
              )}
              <button
                onClick={handleManageSubscription}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Gestionar suscripción
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">Información de tu cuenta</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between border-b border-gray-100 pb-3">
            <span className="text-gray-500">Nombre</span>
            <span className="font-medium text-gray-900">{profile?.full_name || '—'}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-3">
            <span className="text-gray-500">Correo</span>
            <span className="font-medium text-gray-900">{user.email}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">Seguridad</h2>
        <p className="mt-1 text-sm text-gray-500">
          Recibirás un enlace para cambiar tu contraseña.
        </p>
        <button
          onClick={handleChangePassword}
          className="mt-3 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cambiar contraseña
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">Cerrar sesión</h2>
        <p className="mt-1 text-sm text-gray-500">Cierra tu sesión en todos los dispositivos.</p>
        <SignOutButton />
      </div>

      <UpgradeModal isOpen={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  )
}

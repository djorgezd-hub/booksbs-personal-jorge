import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { type UserPlan } from '@/types'
import { UsageBar } from '@/components/billing/UsageBar'
import { UpgradeButton } from '@/components/billing/UpgradeButton'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  const planName = (profile?.plan || 'free') as UserPlan
  const used = profile?.exams_used_this_month || 0

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Buen día, {profile?.full_name?.split(' ')[0] || 'maestro'}
        </h1>
        <p className="mt-1 text-gray-500">
          Aquí tienes un resumen de tu actividad
        </p>
      </div>

      {planName === 'free' && (
        <div className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800">
          <span>
            Estás usando el plan <strong>Free</strong>. Actualiza para crear exámenes ilimitados.
          </span>
          <UpgradeButton />
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">Uso del plan</h2>
        <div className="mt-3">
          <UsageBar plan={planName} used={used} />
        </div>
        {planName === 'free' && (
          <div className="mt-4">
            <UpgradeButton />
          </div>
        )}
      </div>

      <Link
        href="/examenes"
        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 p-6 text-white transition-colors hover:bg-indigo-700"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span className="text-lg font-semibold">Crear nuevo examen</span>
      </Link>

      <div>
        <h3 className="text-lg font-semibold text-gray-900">Exámenes recientes</h3>
        <div className="mt-4 rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          <p className="mt-4 text-sm text-gray-500">
            Aún no has creado ningún examen. ¡Empieza ahora!
          </p>
        </div>
      </div>
    </div>
  )
}

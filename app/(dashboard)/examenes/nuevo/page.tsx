import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NuevoExamenClient from './NuevoExamenClient'

export default async function NuevoExamenPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, exams_used_this_month')
    .eq('id', user.id)
    .single()

  return (
    <NuevoExamenClient
      userPlan={profile?.plan || 'free'}
      examsUsed={profile?.exams_used_this_month || 0}
    />
  )
}

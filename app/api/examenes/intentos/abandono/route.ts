import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { attemptId } = await request.json()

  await supabase.rpc('increment_tab_switches', { attempt_id: attemptId })

  return NextResponse.json({ registered: true })
}

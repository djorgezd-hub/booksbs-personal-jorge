import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { attemptId } = await request.json()

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .select('assignment_id')
    .eq('id', attemptId)
    .single()

  if (!attempt) return NextResponse.json({ error: 'Intento no encontrado' }, { status: 404 })

  await supabase
    .from('exam_attempts')
    .update({
      status: 'abandoned',
      submitted_at: new Date().toISOString(),
    })
    .eq('id', attemptId)

  revalidatePath(`/resultados/${attempt.assignment_id}`)
  return NextResponse.json({ success: true })
}

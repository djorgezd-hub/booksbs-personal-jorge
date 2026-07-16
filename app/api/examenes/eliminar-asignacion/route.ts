import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const formData = await request.formData()
  const assignmentId = formData.get('assignmentId') as string

  const { data: assignment } = await supabase
    .from('exam_assignments')
    .select('group_id')
    .eq('id', assignmentId)
    .eq('teacher_id', user.id)
    .single()

  if (!assignment) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await supabase
    .from('exam_assignments')
    .delete()
    .eq('id', assignmentId)

  revalidatePath(`/grupos/${assignment.group_id}`)
  return NextResponse.redirect(new URL(`/grupos/${assignment.group_id}`, request.url))
}

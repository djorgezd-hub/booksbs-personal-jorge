import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { assignmentId } = await request.json()

  const { data: assignment } = await supabase
    .from('exam_assignments')
    .select('*, groups(id)')
    .eq('id', assignmentId)
    .single()

  if (!assignment) return NextResponse.json({ error: 'Asignación no encontrada' }, { status: 404 })

  const { data: membership } = await supabase
    .from('group_students')
    .select('id')
    .eq('group_id', assignment.group_id)
    .eq('student_id', user.id)
    .single()

  if (!membership) return NextResponse.json({ error: 'No perteneces a este grupo' }, { status: 403 })

  const { data: previousAttempts } = await supabase
    .from('exam_attempts')
    .select('id, status')
    .eq('assignment_id', assignmentId)
    .eq('student_id', user.id)

  const completedAttempts = previousAttempts?.filter(a => a.status === 'submitted').length || 0
  if (completedAttempts >= assignment.max_attempts) {
    return NextResponse.json({ error: 'Ya agotaste tus intentos' }, { status: 403 })
  }

  const { data: attempt } = await supabase
    .from('exam_attempts')
    .insert({
      assignment_id: assignmentId,
      student_id: user.id,
      status: 'in_progress',
    })
    .select('id')
    .single()

  return NextResponse.json({ attemptId: attempt!.id })
}

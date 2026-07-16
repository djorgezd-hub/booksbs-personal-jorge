import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const { assignmentId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { data: assignment } = await supabase
    .from('exam_assignments')
    .select('*, exams!inner(title, subject, grade), groups!inner(name)')
    .eq('id', assignmentId)
    .eq('teacher_id', user.id)
    .single()

  if (!assignment) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  const { data: attempts } = await supabase
    .from('exam_attempts')
    .select(`
      *,
      profiles!inner(full_name, email)
    `)
    .eq('assignment_id', assignmentId)
    .order('submitted_at', { ascending: false })

  const students = await supabase
    .from('group_students')
    .select('profiles!inner(id, full_name, email)')
    .eq('group_id', assignment.group_id)

  return NextResponse.json({
    assignment,
    attempts: attempts || [],
    students: students.data || [],
  })
}

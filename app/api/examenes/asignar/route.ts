import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const {
    examId,
    groupId,
    timeLimitMinutes,
    availableFrom,
    availableUntil,
    maxAttempts,
    showResultsToStudents,
  } = await request.json()

  const { data, error } = await supabase
    .from('exam_assignments')
    .insert({
      exam_id: examId,
      group_id: groupId,
      teacher_id: user.id,
      time_limit_minutes: timeLimitMinutes || null,
      available_from: availableFrom || null,
      available_until: availableUntil || null,
      max_attempts: maxAttempts || 1,
      show_results_to_students: showResultsToStudents || false,
    })
    .select('id')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ assignmentId: data.id })
}

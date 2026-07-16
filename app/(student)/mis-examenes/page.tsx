'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function MisExamenesPage() {
  const [examenes, setExamenes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function cargarExamenes() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data } = await supabase
        .from('exam_assignments')
        .select(`
          *,
          exams (title, subject, grade, question_count),
          groups (name)
        `)
        .eq('is_active', true)
        .in('group_id', 
          (await supabase
            .from('group_students')
            .select('group_id')
            .eq('student_id', user.id)
          ).data?.map((g: any) => g.group_id) || []
        )

      setExamenes(data || [])
      setLoading(false)
    }

    cargarExamenes()
  }, [])

  function getEstado(assignment: any) {
    const now = new Date()
    if (assignment.available_until) {
      const until = new Date(assignment.available_until)
      if (until < now) return 'vencido'
    }
    if (assignment.available_from) {
      const from = new Date(assignment.available_from)
      if (from > now) return 'no_disponible'
    }
    return 'disponible'
  }

  if (loading) return <div className="text-center py-8">Cargando...</div>

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Mis exámenes</h1>
      <div className="space-y-4">
        {examenes.map((assignment) => {
          const estado = getEstado(assignment)
          return (
            <div key={assignment.id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">{assignment.exams?.title}</h2>
                  <p className="text-sm text-gray-500">{assignment.exams?.subject} · {assignment.exams?.grade}</p>
                  <p className="text-sm text-gray-400">Grupo: {assignment.groups?.name}</p>
                  <div className="flex gap-3 mt-2 text-sm text-gray-500">
                    {assignment.time_limit_minutes && <span>{assignment.time_limit_minutes} min</span>}
                    {assignment.exams?.question_count && <span>{assignment.exams.question_count} preguntas</span>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {estado === 'disponible' && (
                    <>
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">Disponible</span>
                      <button
                        onClick={() => router.push(`/examen/iniciar?assignmentId=${assignment.id}`)}
                        className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
                      >
                        Iniciar examen
                      </button>
                    </>
                  )}
                  {estado === 'vencido' && (
                    <span className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-full">Vencido</span>
                  )}
                  {estado === 'no_disponible' && (
                    <span className="text-xs bg-gray-50 text-gray-500 px-2 py-1 rounded-full">No disponible aún</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
        {examenes.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            No tienes exámenes asignados aún.
          </div>
        )}
      </div>
    </div>
  )
}

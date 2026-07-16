import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ExamenesLista from '@/components/examenes/ExamenesLista'

export const metadata: Metadata = {
  title: 'Mis exámenes',
}

export default async function ExamenesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: exams } = await supabase
    .from('exams')
    .select('*')
    .eq('teacher_id', user.id)
    .eq('is_archived', false)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis exámenes</h1>
          <p className="mt-1 text-sm text-gray-500">
            {exams?.length || 0} exámenes creados
          </p>
        </div>
        <Link
          href="/examenes/nuevo"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Crear examen
        </Link>
      </div>

      <ExamenesLista exams={exams || []} />
    </div>
  )
}

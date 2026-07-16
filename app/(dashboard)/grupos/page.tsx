import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function GruposPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: groups } = await supabase
    .from('groups')
    .select('*')
    .eq('teacher_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis grupos</h1>
          <p className="mt-1 text-gray-500">
            Crea grupos para asignar exámenes digitales a tus alumnos.
          </p>
        </div>
        <Link
          href="/grupos/nuevo"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Nuevo grupo
        </Link>
      </div>

      {(!groups || groups.length === 0) && (
        <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
          </svg>
          <p className="mt-4 text-sm text-gray-500">
            Aún no tienes grupos. Crea tu primer grupo para asignar exámenes digitales.
          </p>
        </div>
      )}

      {groups && groups.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.map((group) => (
            <div key={group.id} className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{group.name}</h3>
                  <p className="text-sm text-gray-500">
                    {group.subject} &middot; {group.grade}
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <span className="inline-block rounded-md bg-indigo-50 px-3 py-1 font-mono text-lg font-bold tracking-wider text-indigo-700">
                  {group.access_code}
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/grupos/${group.id}`}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Ver grupo
                </Link>
                <Link
                  href={`/grupos/${group.id}/asignar`}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Asignar examen
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { createClient } from '@/lib/supabase/server'

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-indigo-600">EduGen</span>
        </div>
        {user && (
          <span className="text-sm text-gray-600">{user.email}</span>
        )}
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {children}
      </main>
    </div>
  )
}

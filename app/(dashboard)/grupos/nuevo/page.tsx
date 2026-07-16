import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

async function crearGrupo(formData: FormData) {
  'use server'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  const name = formData.get('name') as string
  const subject = formData.get('subject') as string
  const grade = formData.get('grade') as string

  const { data: group, error } = await supabase
    .from('groups')
    .insert({
      teacher_id: user.id,
      name,
      subject,
      grade,
      access_code: await generateAccessCode(supabase),
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  revalidatePath('/grupos')
  redirect(`/grupos/${group!.id}`)
}

async function generateAccessCode(supabase: any): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = Array.from({ length: 6 }, () =>
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)]
    ).join('')

    const { data: existing } = await supabase
      .from('groups')
      .select('id')
      .eq('access_code', code)
      .maybeSingle()

    if (!existing) return code
  }
  throw new Error('No se pudo generar un código único')
}

export default function NuevoGrupoPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Crear nuevo grupo</h1>
        <p className="mt-1 text-gray-500">
          Los alumnos usarán el código de acceso para unirse al grupo.
        </p>
      </div>

      <form action={crearGrupo} className="space-y-6 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Nombre del grupo
          </label>
          <input
            type="text"
            name="name"
            id="name"
            required
            placeholder="Ej. 3°A Matemáticas"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
            Materia
          </label>
          <input
            type="text"
            name="subject"
            id="subject"
            required
            placeholder="Ej. Matemáticas"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="grade" className="block text-sm font-medium text-gray-700">
            Grado
          </label>
          <input
            type="text"
            name="grade"
            id="grade"
            required
            placeholder="Ej. 3° Secundaria"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Crear grupo
        </button>
      </form>
    </div>
  )
}

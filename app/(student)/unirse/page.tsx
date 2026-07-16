'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function UnirsePage() {
  const router = useRouter()
  const [step, setStep] = useState<'code' | 'register' | 'login'>('code')
  const [code, setCode] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const supabase = createClient()

  async function handleContinue() {
    setError('')
    if (code.length !== 6) {
      setError('El código debe tener 6 caracteres')
      return
    }

    const { data: group } = await supabase
      .from('groups')
      .select('id')
      .eq('access_code', code.toUpperCase())
      .maybeSingle()

    if (!group) {
      setError('Código inválido. Verifica e intenta de nuevo.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await joinGroup(group.id)
    } else {
      setStep('register')
    }
  }

  async function joinGroup(groupId: string) {
    setLoading(true)
    setError('')
    try {
      const { error: joinError } = await supabase
        .from('group_students')
        .insert({ group_id: groupId, student_id: (await supabase.auth.getUser()).data.user!.id })

      if (joinError && !joinError.message.includes('already exists')) {
        setError(joinError.message)
        return
      }
      router.push('/mis-examenes')
    } catch {
      setError('Error al unirse al grupo')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data: group } = await supabase
      .from('groups')
      .select('id')
      .eq('access_code', code.toUpperCase())
      .maybeSingle()
    if (!group) { setError('Código inválido'); setLoading(false); return }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })

    if (signUpError) { setError(signUpError.message); setLoading(false); return }
    if (!authData.user) { setError('Error al crear cuenta'); setLoading(false); return }

    await supabase.from('profiles').upsert({
      id: authData.user.id,
      email,
      full_name: name,
      role: 'student',
    })

    await supabase.from('group_students').insert({
      group_id: group.id,
      student_id: authData.user.id,
    })

    router.push('/mis-examenes')
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data: group } = await supabase
      .from('groups')
      .select('id')
      .eq('access_code', code.toUpperCase())
      .maybeSingle()
    if (!group) { setError('Código inválido'); setLoading(false); return }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) { setError(signInError.message); setLoading(false); return }

    await joinGroup(group.id)
  }

  if (step === 'register') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Crear cuenta</h1>
          <p className="mt-1 text-gray-500">
            Código del grupo: <strong className="font-mono">{code.toUpperCase()}</strong>
          </p>
        </div>
        <form onSubmit={handleRegister} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre completo</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'Creando cuenta...' : 'Crear cuenta y unirse'}
          </button>
          <p className="text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <button type="button" onClick={() => setStep('login')} className="text-indigo-600 hover:underline">
              Inicia sesión
            </button>
          </p>
        </form>
      </div>
    )
  }

  if (step === 'login') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Iniciar sesión</h1>
          <p className="mt-1 text-gray-500">
            Código del grupo: <strong className="font-mono">{code.toUpperCase()}</strong>
          </p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión y unirse'}
          </button>
          <p className="text-center text-sm text-gray-500">
            <button type="button" onClick={() => setStep('register')} className="text-indigo-600 hover:underline">
              Crear cuenta nueva
            </button>
          </p>
        </form>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Unirse a un grupo</h1>
        <p className="mt-1 text-gray-500">
          Ingresa el código que te proporcionó tu maestro.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <label htmlFor="code" className="block text-sm font-medium text-gray-700">
          Código de acceso
        </label>
        <input
          type="text"
          id="code"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase().slice(0, 6))}
          placeholder="AB3K9F"
          maxLength={6}
          className="mt-2 block w-full text-center font-mono text-3xl tracking-[0.5em] text-gray-900 placeholder:text-gray-300 rounded-lg border border-gray-300 px-3 py-4 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <button
          onClick={handleContinue}
          disabled={code.length !== 6}
          className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Continuar
        </button>
      </div>
    </div>
  )
}

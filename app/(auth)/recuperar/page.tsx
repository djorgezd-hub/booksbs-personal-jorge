import type { Metadata } from 'next'
import RecuperarForm from '@/components/auth/RecuperarForm'

export const metadata: Metadata = {
  title: 'Recuperar contraseña',
}

export default function RecuperarPage() {
  return <RecuperarForm />
}

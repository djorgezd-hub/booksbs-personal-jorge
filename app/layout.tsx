import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'EduGen — Exámenes con IA para maestros',
    template: '%s — EduGen',
  },
  description: 'Genera exámenes profesionales con inteligencia artificial en segundos. Ahorra tiempo y enfócate en enseñar.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={inter.className}>{children}</body>
    </html>
  )
}

import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Harmony - Bilan Carbone Associatif',
  description: 'Calculez l\'empreinte carbone de votre association avec Harmony',
  keywords: ['bilan carbone', 'association', 'environnement', 'développement durable', 'harmony'],
  authors: [{ name: 'Association Harmony' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <div id="app">
          {children}
        </div>
      </body>
    </html>
  )
}
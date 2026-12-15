import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Sora, JetBrains_Mono } from 'next/font/google'
import { SiteNav } from '@/components/shell/site-nav'
import { SiteFooter } from '@/components/shell/site-footer'
import './globals.css'

const sora = Sora({ subsets: ['latin'], variable: '--font-sora' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: {
    default: 'Smart Campus — Integrated Cyber-Physical Systems',
    template: '%s · Smart Campus',
  },
  description:
    'A command center for an intelligent university campus: traffic control, smart parking, elevator control and climate control working as one cyber-physical system.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0B1628',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark bg-background ${sora.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh antialiased">
        <SiteNav />
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 md:px-8">{children}</main>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

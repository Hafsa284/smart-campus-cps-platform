'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { Hexagon } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/systems'
import { cn } from '@/lib/utils'
import { LiveClock } from './live-clock'

export function SiteNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Smart Campus overview">
          <span className="relative flex size-9 items-center justify-center rounded-lg bg-secondary text-primary glow-primary">
            <Hexagon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="absolute size-1.5 rounded-full bg-primary" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-[0.22em] text-foreground">SMART CAMPUS</span>
            <span className="mt-1 font-mono text-xs text-muted-foreground">CPS · Command Center</span>
          </span>
        </Link>

        <nav aria-label="Systems" className="hidden lg:block">
          <NavLinks pathname={pathname} />
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted-foreground">
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-signal-green animate-ping-soft" />
              <span className="relative size-2 rounded-full bg-signal-green" />
            </span>
            4/4 online
          </span>
          <LiveClock />
        </div>
      </div>

      <nav aria-label="Systems" className="overflow-x-auto border-t border-border px-4 py-2 lg:hidden">
        <NavLinks pathname={pathname} />
      </nav>
    </header>
  )
}

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <ul className="flex items-center gap-1">
      {NAV_ITEMS.map((item) => {
        const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors',
                active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-lg border border-primary/30 bg-secondary/60"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className={cn('relative size-4', active && 'text-primary')} aria-hidden="true" />
              <span className="relative">{item.label}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

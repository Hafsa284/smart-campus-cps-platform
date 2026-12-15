import Image from 'next/image'
import type { SystemInfo } from '@/lib/systems'

type SystemHeaderProps = {
  system: SystemInfo
  status: React.ReactNode
}

export function SystemHeader({ system, status }: SystemHeaderProps) {
  const Icon = system.icon
  return (
    <header className="relative mb-6 overflow-hidden rounded-3xl border border-border bg-card">
      <Image
        src={system.image}
        alt=""
        fill
        priority
        sizes="(min-width: 1280px) 1280px, 100vw"
        className="object-cover object-center opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/10" />
      <div className="relative flex flex-col gap-4 px-6 py-8 md:px-10 md:py-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary glow-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{system.code}</span>
          {status}
        </div>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
          {system.name}
        </h1>
        <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">{system.description}</p>
      </div>
    </header>
  )
}

import { cn } from '@/lib/utils'

type PanelProps = {
  title?: string
  eyebrow?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, eyebrow, action, children, className, bodyClassName }: PanelProps) {
  return (
    <section className={cn('flex flex-col rounded-2xl border border-border bg-card/80 backdrop-blur-sm', className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div className="flex flex-col gap-1">
            {eyebrow && (
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary/80">{eyebrow}</p>
            )}
            {title && <h2 className="text-sm font-semibold text-foreground">{title}</h2>}
          </div>
          {action}
        </header>
      )}
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

type StatProps = {
  label: string
  value: React.ReactNode
  unit?: string
  hint?: React.ReactNode
  className?: string
}

export function Stat({ label, value, unit, hint, className }: StatProps) {
  return (
    <div className={cn('flex flex-col gap-1 rounded-xl border border-border bg-muted/40 p-4', className)}>
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold tabular-nums text-foreground">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  )
}

export function StatusPill({
  tone = 'green',
  children,
}: {
  tone?: 'green' | 'amber' | 'red' | 'blue'
  children: React.ReactNode
}) {
  const dot = {
    green: 'bg-signal-green',
    amber: 'bg-signal-amber',
    red: 'bg-signal-red',
    blue: 'bg-primary',
  }[tone]
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-xs text-foreground">
      <span className="relative flex size-2">
        <span className={cn('absolute inset-0 rounded-full animate-ping-soft', dot)} />
        <span className={cn('relative size-2 rounded-full', dot)} />
      </span>
      {children}
    </span>
  )
}

'use client'

type TooltipPayload = { name?: string | number; value?: number | string; color?: string }

export function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string | number
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 shadow-xl backdrop-blur">
      {label !== undefined && <p className="mb-1 font-mono text-xs text-muted-foreground">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.name)} className="flex items-center gap-2 text-sm text-foreground">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto font-mono tabular-nums">
            {typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : p.value}
            {unit}
          </span>
        </p>
      ))}
    </div>
  )
}

export const axisProps = {
  stroke: 'var(--muted-foreground)',
  tick: { fill: 'var(--muted-foreground)', fontSize: 12, fontFamily: 'var(--font-mono)' },
  tickLine: false,
  axisLine: false,
} as const

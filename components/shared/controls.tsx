
'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

type RangeFieldProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  format?: (value: number) => string
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  format,
}: RangeFieldProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm text-muted-foreground">
          {label}
        </label>

        <div className="flex items-center gap-2">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              if (e.target.value === '') return
              const next = Number(e.target.value)
              if (Number.isFinite(next)) {
                onChange(Math.min(max, Math.max(min, next)))
              }
            }}
            className="w-20 rounded-md border border-border bg-background px-2 py-1 text-right font-mono text-sm text-foreground outline-none focus:border-primary"
          />
          {unit && (
            <span className="text-sm text-muted-foreground">{unit}</span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer"
      />
    </div>
  )
}

type SegmentedProps<T extends string | number> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>

      <div
        role="radiogroup"
        aria-label={label}
        className="flex gap-1 rounded-lg border border-border bg-muted/50 p-1"
      >
        {options.map((option) => {
          const active = option.value === value

          return (
            <button
              key={String(option.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'flex-1 rounded-md px-2 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                active
                  ? 'bg-secondary text-foreground glow-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

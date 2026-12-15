'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUpRight } from 'lucide-react'
import { SYSTEMS } from '@/lib/systems'
import { clamp, pushCapped, useInterval } from '@/lib/sim'
import { Panel, StatusPill } from '@/components/shared/panel'
import { ChartTooltip, axisProps } from '@/components/shared/chart-tooltip'

type ActivityPoint = { t: string; traffic: number; parking: number; elevator: number }

const INITIAL_ACTIVITY: ActivityPoint[] = Array.from({ length: 24 }, (_, i) => ({
  t: `T-${24 - i}`,
  traffic: 42 + Math.round(Math.sin(i / 3) * 14 + (i % 4) * 2),
  parking: 58 + Math.round(Math.cos(i / 5) * 10),
  elevator: 24 + Math.round(Math.sin(i / 2) * 9 + (i % 3) * 3),
}))

type Metrics = {
  vehicles: number
  occupancy: number
  trips: number
  temperature: number
}

export function CampusOverview() {
  const [activity, setActivity] = useState(INITIAL_ACTIVITY)
  const [tick, setTick] = useState(0)
  const [metrics, setMetrics] = useState<Metrics>({ vehicles: 38, occupancy: 72, trips: 214, temperature: 21.4 })

  useInterval(() => {
    const next = tick + 1
    setTick(next)
    setMetrics((m) => ({
      vehicles: clamp(m.vehicles + Math.round((Math.random() - 0.5) * 6), 12, 70),
      occupancy: clamp(m.occupancy + Math.round((Math.random() - 0.48) * 4), 30, 100),
      trips: m.trips + (Math.random() > 0.4 ? 1 : 0),
      temperature: clamp(Math.round((m.temperature + (Math.random() - 0.5) * 0.3) * 10) / 10, 19, 23.5),
    }))
    setActivity((list) => {
      const last = list[list.length - 1]
      return pushCapped(
        list,
        {
          t: `+${next}`,
          traffic: clamp(last.traffic + Math.round((Math.random() - 0.5) * 12), 15, 90),
          parking: clamp(last.parking + Math.round((Math.random() - 0.5) * 6), 30, 95),
          elevator: clamp(last.elevator + Math.round((Math.random() - 0.5) * 10), 5, 60),
        },
        24,
      )
    })
  }, 2000)

  const readings: Record<string, { value: string; label: string }> = {
    traffic: { value: `${metrics.vehicles}`, label: 'vehicles in network' },
    parking: { value: `${metrics.occupancy}%`, label: 'Lot A occupancy' },
    elevator: { value: `${metrics.trips}`, label: 'trips today' },
    climate: { value: `${metrics.temperature.toFixed(1)}°C`, label: 'Hall B indoor' },
  }

  return (
    <section id="overview" aria-labelledby="overview-title" className="scroll-mt-28">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Campus overview</p>
          <h2 id="overview-title" className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            One campus. Four systems. A single loop.
          </h2>
        </div>
        <StatusPill tone="green">All systems nominal</StatusPill>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Campus activity index"
          eyebrow="Live · 2s sample"
          className="lg:col-span-2"
          action={<span className="font-mono text-xs text-muted-foreground">normalized load %</span>}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  {(['chart-1', 'chart-2', 'chart-3'] as const).map((c) => (
                    <linearGradient key={c} id={`fill-${c}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={`var(--${c})`} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={`var(--${c})`} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="t" {...axisProps} interval={5} />
                <YAxis {...axisProps} domain={[0, 100]} />
                <Tooltip content={<ChartTooltip unit="%" />} cursor={{ stroke: 'var(--primary)', strokeOpacity: 0.3 }} />
                <Area type="monotone" dataKey="parking" name="Parking" stroke="var(--chart-2)" fill="url(#fill-chart-2)" strokeWidth={1.5} isAnimationActive={false} />
                <Area type="monotone" dataKey="traffic" name="Traffic" stroke="var(--chart-1)" fill="url(#fill-chart-1)" strokeWidth={2} isAnimationActive={false} />
                <Area type="monotone" dataKey="elevator" name="Elevator" stroke="var(--chart-3)" fill="url(#fill-chart-3)" strokeWidth={1.5} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="System status" eyebrow="Subsystems">
          <ul className="flex flex-col gap-2">
            {SYSTEMS.map((system) => {
              const Icon = system.icon
              const reading = readings[system.id]
              return (
                <li key={system.id}>
                  <Link
                    href={system.href}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3 transition-colors hover:border-primary/40 hover:bg-secondary/40"
                  >
                    <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                        {system.name}
                        <span className="size-1.5 rounded-full bg-signal-green" aria-label="online" />
                      </span>
                      <span className="truncate text-xs text-muted-foreground">{reading.label}</span>
                    </span>
                    <span className="font-mono text-lg tabular-nums text-foreground">{reading.value}</span>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </section>
  )
}

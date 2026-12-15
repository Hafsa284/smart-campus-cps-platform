
'use client'

import { useCallback, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LogIn, LogOut, RotateCcw, ArrowLeftRight } from 'lucide-react'

import {
  makeEvent,
  prependCapped,
  pushCapped,
  type TimelineEvent,
} from '@/lib/sim'

import { Panel, Stat } from '@/components/shared/panel'
import { RangeField } from '@/components/shared/controls'
import { EventTimeline } from '@/components/shared/event-timeline'
import { ChartTooltip, axisProps } from '@/components/shared/chart-tooltip'
import { ParkingLot, type Bay, type GateState } from './parking-lot'

const CAR_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--foreground)',
  'var(--chart-4)',
]

let plateSeq = 100

function newPlate() {
  plateSeq += 1
  return `SC-${plateSeq}`
}

function createEmptyBays(capacity: number): Bay[] {
  return Array.from({ length: capacity }, (_, i) => ({
    id: i,
    label: `${String.fromCharCode(65 + Math.floor(i / 12))}${String(
      (i % 12) + 1,
    ).padStart(2, '0')}`,
    car: null,
  }))
}

type HistoryPoint = {
  t: string
  occupancy: number
  entries: number
  exits: number
}

export function ParkingConsole() {
  const [capacity, setCapacity] = useState(36)
  const [bays, setBays] = useState<Bay[]>(() => createEmptyBays(36))

  const [entryGate, setEntryGate] = useState<GateState>('closed')
  const [exitGate, setExitGate] = useState<GateState>('closed')

  const [lastBay, setLastBay] = useState<number | null>(null)

  const [stats, setStats] = useState({
    entries: 0,
    exits: 0,
    rejected: 0,
  })

  const [history, setHistory] = useState<HistoryPoint[]>([])

  const [events, setEvents] = useState<TimelineEvent[]>([
    makeEvent(
      'Parking system initialized',
      'success',
      'All parking bays are empty and ready',
    ),
  ])

  const occupied = bays.filter((bay) => bay.car !== null).length
  const available = bays.length - occupied

  const occupancy = bays.length
    ? Math.round((occupied / bays.length) * 100)
    : 0

  const log = useCallback((event: TimelineEvent) => {
    setEvents((list) => prependCapped(list, event))
  }, [])

  const updateHistory = useCallback(
    (nextOccupied: number, entries: number, exits: number) => {
      const now = new Date()

      const point: HistoryPoint = {
        t: `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes(),
        ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
        occupancy: capacity
          ? Math.round((nextOccupied / capacity) * 100)
          : 0,
        entries,
        exits,
      }

      setHistory((list) => pushCapped(list, point, 50))
    },
    [capacity],
  )

  const pulseGate = (
    setter: (gate: GateState) => void,
    gate: GateState,
  ) => {
    setter(gate)

    setTimeout(() => {
      setter('closed')
    }, 1400)
  }

  // Manual vehicle entry.
  const admit = useCallback(() => {
    const freeBay = bays.find((bay) => bay.car === null)

    if (!freeBay) {
      setStats((current) => ({
        ...current,
        rejected: current.rejected + 1,
      }))

      pulseGate(setEntryGate, 'denied')

      log(
        makeEvent(
          'Entry denied — lot full',
          'danger',
          'No available parking bays',
        ),
      )

      return
    }

    const plate = newPlate()
    const color = CAR_COLORS[plateSeq % CAR_COLORS.length]
    const nextOccupied = occupied + 1

    setBays((current) =>
      current.map((bay) =>
        bay.id === freeBay.id
          ? { ...bay, car: { plate, color } }
          : bay,
      ),
    )

    setLastBay(freeBay.id)

    setStats((current) => ({
      ...current,
      entries: current.entries + 1,
    }))

    updateHistory(nextOccupied, 1, 0)
    pulseGate(setEntryGate, 'open')

    log(
      makeEvent(
        `Vehicle ${plate} entered`,
        'success',
        `Assigned to parking bay ${freeBay.label}`,
      ),
    )
  }, [bays, occupied, log, updateHistory])

  // Manual vehicle exit.
  const release = useCallback(
    (bayId?: number) => {
      const candidates = bays.filter((bay) => bay.car !== null)

      if (candidates.length === 0) {
        pulseGate(setExitGate, 'denied')

        log(
          makeEvent(
            'Exit denied — lot empty',
            'warn',
            'There are no vehicles to remove',
          ),
        )

        return
      }

      const target =
        bayId !== undefined
          ? bays.find((bay) => bay.id === bayId && bay.car !== null)
          : candidates[0]

      if (!target?.car) return

      const plate = target.car.plate
      const nextOccupied = occupied - 1

      setBays((current) =>
        current.map((bay) =>
          bay.id === target.id ? { ...bay, car: null } : bay,
        ),
      )

      setLastBay(target.id)

      setStats((current) => ({
        ...current,
        exits: current.exits + 1,
      }))

      updateHistory(nextOccupied, 0, 1)
      pulseGate(setExitGate, 'open')

      log(
        makeEvent(
          `Vehicle ${plate} exited`,
          'info',
          `Parking bay ${target.label} is now available`,
        ),
      )
    },
    [bays, occupied, log, updateHistory],
  )

  // Entry and exit happen in the same state update.
  const simultaneousEntryExit = () => {
    const freeBay = bays.find((bay) => bay.car === null)
    const occupiedBay = bays.find((bay) => bay.car !== null)

    if (!freeBay && !occupiedBay) {
      log(
        makeEvent(
          'Simultaneous operation rejected',
          'danger',
          'No free or occupied bays are available',
        ),
      )
      return
    }

    const enteringPlate = freeBay ? newPlate() : null
    const enteringColor = enteringPlate
      ? CAR_COLORS[plateSeq % CAR_COLORS.length]
      : null

    const exitingPlate = occupiedBay?.car?.plate ?? null

    setBays((current) =>
      current.map((bay) => {
        if (freeBay && bay.id === freeBay.id && enteringPlate) {
          return {
            ...bay,
            car: {
              plate: enteringPlate,
              color: enteringColor!,
            },
          }
        }

        if (occupiedBay && bay.id === occupiedBay.id) {
          return {
            ...bay,
            car: null,
          }
        }

        return bay
      }),
    )

    if (freeBay && enteringPlate) {
      setStats((current) => ({
        ...current,
        entries: current.entries + 1,
      }))

      pulseGate(setEntryGate, 'open')

      log(
        makeEvent(
          `Vehicle ${enteringPlate} entered`,
          'success',
          `Simultaneous entry at bay ${freeBay.label}`,
        ),
      )
    } else {
      setStats((current) => ({
        ...current,
        rejected: current.rejected + 1,
      }))

      pulseGate(setEntryGate, 'denied')

      log(
        makeEvent(
          'Entry denied',
          'danger',
          'No free parking bay available',
        ),
      )
    }

    if (occupiedBay && exitingPlate) {
      setStats((current) => ({
        ...current,
        exits: current.exits + 1,
      }))

      pulseGate(setExitGate, 'open')

      log(
        makeEvent(
          `Vehicle ${exitingPlate} exited`,
          'info',
          `Simultaneous exit from bay ${occupiedBay.label}`,
        ),
      )
    } else {
      log(
        makeEvent(
          'Exit skipped',
          'warn',
          'No occupied parking bay available',
        ),
      )
    }

    setLastBay(freeBay?.id ?? occupiedBay?.id ?? null)

    const nextOccupied =
      occupied + (freeBay ? 1 : 0) - (occupiedBay ? 1 : 0)

    updateHistory(
      nextOccupied,
      freeBay ? 1 : 0,
      occupiedBay ? 1 : 0,
    )
  }

  const changeCapacity = (next: number) => {
    const occupiedCount = bays.filter(
      (bay) => bay.car !== null,
    ).length

    if (next < occupiedCount) {
      log(
        makeEvent(
          'Capacity change rejected',
          'warn',
          `Cannot set capacity below ${occupiedCount} occupied bays`,
        ),
      )
      return
    }

    setCapacity(next)

    setBays((current) => {
      if (next <= current.length) {
        return current.slice(0, next)
      }

      const extra = createEmptyBays(next).slice(current.length)
      return [...current, ...extra]
    })

    log(
      makeEvent(
        'Capacity reconfigured',
        'info',
        `Parking capacity changed to ${next} bays`,
      ),
    )
  }

  const reset = () => {
    setBays(createEmptyBays(capacity))
    setStats({ entries: 0, exits: 0, rejected: 0 })
    setHistory([])
    setLastBay(null)
    setEntryGate('closed')
    setExitGate('closed')

    setEvents([
      makeEvent(
        'Lot state reset',
        'info',
        'All bays are empty and ready',
      ),
    ])
  }

  const tone =
    occupancy >= 90
      ? 'var(--signal-red)'
      : occupancy >= 70
        ? 'var(--signal-amber)'
        : 'var(--signal-green)'

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total capacity" value={bays.length} unit="bays" />

        <Stat
          label="Available"
          value={available}
          unit="free"
          hint={
            available === 0
              ? 'Lot full'
              : `Next: bay ${bays.find((bay) => !bay.car)?.label ?? '—'}`
          }
        />

        <Stat
          label="Occupancy"
          value={
            <span className="flex items-center gap-2">
              {occupancy}%
              <span
                className="size-2.5 rounded-full"
                style={{ background: tone }}
              />
            </span>
          }
          hint={<OccupancyBar value={occupancy} color={tone} />}
        />

        <Stat
          label="Turnover"
          value={`${stats.entries}/${stats.exits}`}
          unit="in/out"
          hint={`${stats.rejected} rejected`}
        />
      </div>

      <Panel
        title="Lot A · Engineering Quarter"
        eyebrow="Top view · Live occupancy"
        action={
          <button
            type="button"
            onClick={reset}
            className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Reset lot"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        }
      >
        <ParkingLot
          bays={bays}
          entryGate={entryGate}
          exitGate={exitGate}
          highlight={lastBay}
          available={available}
          onBayClick={(bay) =>
            bay.car ? release(bay.id) : admit()
          }
        />

        <p className="mt-3 text-xs text-muted-foreground">
          Select an occupied bay to remove its vehicle. Select an empty bay
          to add a vehicle.
        </p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Gate control" eyebrow="Manual control">
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={admit}
                className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <LogIn className="size-4" aria-hidden="true" />
                Vehicle entry
              </button>

              <button
                type="button"
                onClick={() => release()}
                className="flex items-center justify-center gap-2 rounded-lg border border-primary/40 bg-secondary px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Vehicle exit
              </button>
            </div>

            <button
              type="button"
              onClick={simultaneousEntryExit}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/40 bg-muted px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
              Simultaneous Entry & Exit
            </button>

            <RangeField
              label="Parking capacity"
              value={capacity}
              min={12}
              max={60}
              step={6}
              unit="bays"
              onChange={changeCapacity}
            />

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Guidance display
              </p>

              <p
                className="mt-2 font-mono text-3xl font-semibold tabular-nums"
                style={{
                  color:
                    available === 0
                      ? 'var(--signal-red)'
                      : 'var(--signal-green)',
                }}
              >
                {available === 0 ? 'FULL' : `${available} FREE`}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {occupied} occupied out of {capacity} bays
              </p>
            </div>
          </div>
        </Panel>

        <Panel
          title="Occupancy trend"
          eyebrow="Real simulation data"
          className="lg:col-span-2"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={history}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="occ-fill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--chart-1)"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--chart-1)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="t" {...axisProps} />
                  <YAxis {...axisProps} domain={[0, 100]} />

                  <ReferenceLine
                    y={90}
                    stroke="var(--signal-red)"
                    strokeDasharray="4 4"
                  />

                  <Tooltip
                    content={<ChartTooltip unit="%" />}
                    cursor={{
                      stroke: 'var(--primary)',
                      strokeOpacity: 0.3,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="occupancy"
                    name="Occupancy"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fill="url(#occ-fill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={history}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="t" {...axisProps} />
                  <YAxis {...axisProps} allowDecimals={false} />

                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: 'var(--muted)' }}
                  />

                  <Bar
                    dataKey="entries"
                    name="Entries"
                    fill="var(--signal-green)"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={false}
                  />

                  <Bar
                    dataKey="exits"
                    name="Exits"
                    fill="var(--chart-2)"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {history.length === 0 && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              No activity yet. Add or remove a vehicle to generate chart data.
            </p>
          )}
        </Panel>
      </div>

      <EventTimeline
        events={events}
        title="Parking activity timeline"
      />
    </div>
  )
}

function OccupancyBar({
  value,
  color,
}: {
  value: number
  color: string
}) {
  return (
    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted">
      <span
        className="block h-full rounded-full transition-all duration-500"
        style={{
          width: `${value}%`,
          background: color,
        }}
      />
    </span>
  )
}

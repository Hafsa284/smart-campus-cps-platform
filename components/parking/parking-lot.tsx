'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export type Bay = {
  id: number
  label: string
  car: { plate: string; color: string } | null
}

export type GateState = 'closed' | 'open' | 'denied'

const PER_ROW = 12

export function ParkingLot({
  bays,
  entryGate,
  exitGate,
  highlight,
  available,
  onBayClick,
}: {
  bays: Bay[]
  entryGate: GateState
  exitGate: GateState
  highlight: number | null
  available: number
  onBayClick: (bay: Bay) => void
}) {
  const rows: Bay[][] = []
  for (let i = 0; i < bays.length; i += PER_ROW) rows.push(bays.slice(i, i + PER_ROW))
  const blocks: Bay[][][] = []
  for (let i = 0; i < rows.length; i += 2) blocks.push(rows.slice(i, i + 2))

  return (
    <div className="overflow-x-auto">
      <div className="relative flex min-w-[680px] gap-4 rounded-2xl border border-border bg-deep/25 p-4">
        <div className="flex w-20 shrink-0 flex-col justify-between gap-6 py-2">
          <Gate label="Entry" state={entryGate} />
          <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-background/80 px-2 py-3 text-center">
            <span className="font-mono text-xs text-muted-foreground">FREE</span>
            <span className={cn('font-mono text-xl font-semibold tabular-nums', available === 0 ? 'text-signal-red' : 'text-signal-green')}>
              {available}
            </span>
          </div>
          <Gate label="Exit" state={exitGate} />
        </div>

        <div className="flex flex-1 flex-col gap-0">
          {blocks.map((block, bi) => (
            <div key={bi} className="flex flex-col">
              {bi > 0 && <Aisle />}
              {block.map((row, ri) => (
                <div key={ri} className="flex flex-col">
                  {ri === 1 && <Aisle />}
                  <ul className="grid grid-cols-12 gap-1.5">
                    {row.map((bay) => (
                      <li key={bay.id}>
                        <BayCell bay={bay} facing={ri === 0 ? 'down' : 'up'} highlighted={highlight === bay.id} onClick={() => onBayClick(bay)} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm border border-signal-green/60 bg-signal-green/15" />
          Available
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm border border-border bg-muted" />
          Occupied
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm border border-primary bg-primary/30" />
          Last change
        </span>
      </div>
    </div>
  )
}

function Aisle() {
  return (
    <div className="relative my-2 flex h-10 items-center" aria-hidden="true">
      <div
        className="h-0.5 w-full animate-dash-flow opacity-60"
        style={{ backgroundImage: 'linear-gradient(90deg, var(--signal-amber) 50%, transparent 50%)', backgroundSize: '24px 2px' }}
      />
      <span className="absolute left-2 font-mono text-xs text-muted-foreground">→ DRIVE AISLE</span>
    </div>
  )
}

function BayCell({
  bay,
  facing,
  highlighted,
  onClick,
}: {
  bay: Bay
  facing: 'up' | 'down'
  highlighted: boolean
  onClick: () => void
}) {
  const occupied = Boolean(bay.car)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={occupied ? `Bay ${bay.label}, occupied by ${bay.car?.plate}. Release vehicle.` : `Bay ${bay.label}, available. Admit vehicle.`}
      className={cn(
        'relative flex aspect-[3/5] w-full flex-col items-center justify-between overflow-hidden rounded-md border p-1 transition-colors focus-visible:outline-2 focus-visible:outline-ring',
        occupied ? 'border-border bg-muted/80 hover:border-primary/50' : 'border-signal-green/50 bg-signal-green/10 hover:bg-signal-green/20',
        highlighted && 'border-primary glow-primary',
      )}
    >
      <span className={cn('font-mono text-[10px] text-muted-foreground', facing === 'up' && 'order-last')}>{bay.label}</span>
      <AnimatePresence mode="popLayout">
        {bay.car ? (
          <motion.span
            key={bay.car.plate}
            className="relative block h-[70%] w-[72%] rounded-[30%] shadow-lg"
            style={{ background: bay.car.color }}
            initial={{ y: facing === 'down' ? 60 : -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: facing === 'down' ? 60 : -60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
          >
            <span className={cn('absolute inset-x-[16%] h-[16%] rounded-sm bg-background/70', facing === 'down' ? 'bottom-[20%]' : 'top-[20%]')} />
            <span className={cn('absolute inset-x-[16%] h-[12%] rounded-sm bg-background/45', facing === 'down' ? 'top-[16%]' : 'bottom-[16%]')} />
          </motion.span>
        ) : (
          <motion.span key="free" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="font-mono text-xs font-semibold text-signal-green">
            P
          </motion.span>
        )}
      </AnimatePresence>
      <span />
    </button>
  )
}

function Gate({ label, state }: { label: string; state: GateState }) {
  const color = state === 'open' ? 'var(--signal-green)' : state === 'denied' ? 'var(--signal-red)' : 'var(--signal-amber)'
  return (
    <div className="flex flex-col items-center gap-2" aria-label={`${label} gate ${state}`} role="img">
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
      <div className="relative h-14 w-16">
        <span className="absolute bottom-0 left-1 h-6 w-3 rounded-sm border border-border bg-card" />
        <motion.span
          className="absolute bottom-5 left-2.5 h-1.5 w-12 origin-left rounded-full"
          style={{
            background: `repeating-linear-gradient(90deg, ${color} 0 8px, var(--foreground) 8px 16px)`,
          }}
          animate={{ rotate: state === 'open' ? -75 : 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        />
        <span className="absolute bottom-0 left-2 size-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
      <span className="font-mono text-[11px] uppercase" style={{ color }}>
        {state}
      </span>
    </div>
  )
}

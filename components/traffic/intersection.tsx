'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { PersonStanding } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  axisOf,
  lightFor,
  type Approach,
  type Light,
  type TrafficAction,
  type TrafficState,
} from './traffic-model'

const VISIBLE_QUEUE = 4

function queuePosition(approach: Approach, index: number) {
  const offset = 25.5 - index * 7
  switch (approach) {
    case 'N':
      return { left: 42.5, top: offset }
    case 'S':
      return { left: 57.5, top: 100 - offset }
    case 'W':
      return { left: offset, top: 57.5 }
    case 'E':
      return { left: 100 - offset, top: 42.5 }
  }
}

function spawnPosition(approach: Approach) {
  return queuePosition(approach, VISIBLE_QUEUE + 1)
}

function exitPosition(approach: Approach) {
  switch (approach) {
    case 'N':
      return { left: 42.5, top: 112 }
    case 'S':
      return { left: 57.5, top: -12 }
    case 'W':
      return { left: 112, top: 57.5 }
    case 'E':
      return { left: -12, top: 42.5 }
  }
}

const pct = (p: { left: number; top: number }) => ({ left: `${p.left}%`, top: `${p.top}%` })

export function Intersection({
  state,
  dispatch,
}: {
  state: TrafficState
  dispatch: (action: TrafficAction) => void
}) {
  const pedActive = state.phase === 'PED_CROSSING'

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-deep/30"
      role="img"
      aria-label={`Intersection, current phase ${state.phase}. Queues: north ${state.queues.N.length}, south ${state.queues.S.length}, east ${state.queues.E.length}, west ${state.queues.W.length}.`}
    >
      <CornerBlocks />

      <div className="absolute inset-x-0 top-[35%] h-[30%] bg-muted" />
      <div className="absolute inset-y-0 left-[35%] w-[30%] bg-muted" />
      <div className="absolute left-[35%] top-[35%] h-[30%] w-[30%] bg-muted" />

      <LaneMarkings />
      <Crosswalks active={pedActive} />

      <div className="absolute left-[35%] top-[29%] h-[0.6%] w-[15%] bg-foreground/80" />
      <div className="absolute left-[50%] top-[70.4%] h-[0.6%] w-[15%] bg-foreground/80" />
      <div className="absolute left-[29%] top-[50%] h-[15%] w-[0.6%] bg-foreground/80" />
      <div className="absolute left-[70.4%] top-[35%] h-[15%] w-[0.6%] bg-foreground/80" />

      {(['N', 'S', 'E', 'W'] as const).map((approach) => (
        <QueueLane key={approach} approach={approach} cars={state.queues[approach]} />
      ))}

      <AnimatePresence>
        {state.transit.map((car) => {
          const vertical = axisOf(car.approach) === 'NS'
          return (
            <motion.div
              key={car.id}
              className={cn('absolute -translate-x-1/2 -translate-y-1/2', vertical ? 'h-[6%] w-[3.6%]' : 'h-[3.6%] w-[6%]')}
              initial={pct(queuePosition(car.approach, 0))}
              animate={pct(exitPosition(car.approach))}
              transition={{ duration: 1.8, ease: [0.4, 0, 0.6, 1] }}
              onAnimationComplete={() => dispatch({ type: 'removeTransit', id: car.id })}
            >
              <CarShape color={car.color} vertical={vertical} />
            </motion.div>
          )
        })}
      </AnimatePresence>

      <SignalHead light={lightFor(state.phase, 'NS')} className="left-[30%] top-[20%]" label="North signal" />
      <SignalHead light={lightFor(state.phase, 'NS')} className="left-[70%] top-[80%]" label="South signal" />
      <SignalHead light={lightFor(state.phase, 'EW')} className="left-[20%] top-[70%]" label="West signal" />
      <SignalHead light={lightFor(state.phase, 'EW')} className="left-[80%] top-[30%]" label="East signal" />

      <AnimatePresence>
        {pedActive && (
          <>
            <Walker from={{ left: 36, top: 32 }} to={{ left: 64, top: 32 }} />
            <Walker from={{ left: 64, top: 68 }} to={{ left: 36, top: 68 }} delay={0.4} />
            <Walker from={{ left: 32, top: 64 }} to={{ left: 32, top: 36 }} delay={0.8} />
            <Walker from={{ left: 68, top: 36 }} to={{ left: 68, top: 64 }} delay={0.2} />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-signal-green/50 bg-background/85 px-3 py-1.5 font-mono text-xs text-signal-green backdrop-blur"
            >
              <PersonStanding className="size-4" aria-hidden="true" />
              WALK
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <span className="absolute left-[2%] top-[2%] font-mono text-xs text-muted-foreground">N ↓</span>
      <span className="absolute bottom-[2%] right-[2%] font-mono text-xs text-muted-foreground">S ↑</span>
      <span className="absolute bottom-[2%] left-[2%] font-mono text-xs text-muted-foreground">W →</span>
      <span className="absolute right-[2%] top-[2%] font-mono text-xs text-muted-foreground">E ←</span>
    </div>
  )
}

function CornerBlocks() {
  const blocks = ['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0']
  return (
    <>
      {blocks.map((pos) => (
        <div key={pos} className={cn('absolute h-[35%] w-[35%] p-[3%]', pos)}>
          <div className="size-full rounded-xl border border-border bg-card/70">
            <div
              className="size-full rounded-xl opacity-60"
              style={{
                backgroundImage: 'radial-gradient(circle, rgb(110 180 227 / 0.25) 1px, transparent 1px)',
                backgroundSize: '12px 12px',
              }}
            />
          </div>
        </div>
      ))}
    </>
  )
}

function LaneMarkings() {
  const dash = { backgroundSize: '100% 100%' }
  return (
    <>
      <div
        className="absolute left-[49.75%] top-0 h-[29%] w-[0.5%]"
        style={{ ...dash, backgroundImage: 'repeating-linear-gradient(to bottom, var(--signal-amber) 0 10px, transparent 10px 20px)' }}
      />
      <div
        className="absolute bottom-0 left-[49.75%] h-[29%] w-[0.5%]"
        style={{ ...dash, backgroundImage: 'repeating-linear-gradient(to bottom, var(--signal-amber) 0 10px, transparent 10px 20px)' }}
      />
      <div
        className="absolute left-0 top-[49.75%] h-[0.5%] w-[29%]"
        style={{ ...dash, backgroundImage: 'repeating-linear-gradient(to right, var(--signal-amber) 0 10px, transparent 10px 20px)' }}
      />
      <div
        className="absolute right-0 top-[49.75%] h-[0.5%] w-[29%]"
        style={{ ...dash, backgroundImage: 'repeating-linear-gradient(to right, var(--signal-amber) 0 10px, transparent 10px 20px)' }}
      />
    </>
  )
}

function Crosswalks({ active }: { active: boolean }) {
  const stripeColor = active ? 'var(--signal-green)' : 'rgb(245 248 252 / 0.55)'
  const vertical = `repeating-linear-gradient(to right, ${stripeColor} 0 6px, transparent 6px 12px)`
  const horizontal = `repeating-linear-gradient(to bottom, ${stripeColor} 0 6px, transparent 6px 12px)`
  return (
    <>
      <div className="absolute left-[35%] top-[30%] h-[4%] w-[30%] transition-all" style={{ backgroundImage: vertical }} />
      <div className="absolute left-[35%] top-[66%] h-[4%] w-[30%] transition-all" style={{ backgroundImage: vertical }} />
      <div className="absolute left-[30%] top-[35%] h-[30%] w-[4%] transition-all" style={{ backgroundImage: horizontal }} />
      <div className="absolute left-[66%] top-[35%] h-[30%] w-[4%] transition-all" style={{ backgroundImage: horizontal }} />
    </>
  )
}

function QueueLane({ approach, cars }: { approach: Approach; cars: TrafficState['queues'][Approach] }) {
  const vertical = axisOf(approach) === 'NS'
  const visible = cars.slice(0, VISIBLE_QUEUE)
  const overflow = cars.length - visible.length
  const badgePos = queuePosition(approach, VISIBLE_QUEUE - 0.4)
  return (
    <>
      <AnimatePresence>
        {visible.map((car, i) => (
          <motion.div
            key={car.id}
            className={cn('absolute -translate-x-1/2 -translate-y-1/2', vertical ? 'h-[6%] w-[3.6%]' : 'h-[3.6%] w-[6%]')}
            initial={{ ...pct(spawnPosition(approach)), opacity: 0 }}
            animate={{ ...pct(queuePosition(approach, i)), opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          >
            <CarShape color={car.color} vertical={vertical} />
          </motion.div>
        ))}
      </AnimatePresence>
      {overflow > 0 && (
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-amber px-1.5 py-0.5 font-mono text-xs font-semibold text-background"
          style={pct(badgePos)}
        >
          +{overflow}
        </span>
      )}
    </>
  )
}

function CarShape({ color, vertical }: { color: string; vertical: boolean }) {
  return (
    <div className="relative size-full rounded-[30%] shadow-lg" style={{ background: color }}>
      <div
        className={cn(
          'absolute rounded-sm bg-background/70',
          vertical ? 'inset-x-[18%] top-[22%] h-[18%]' : 'inset-y-[18%] left-[22%] w-[18%]',
        )}
      />
      <div
        className={cn(
          'absolute rounded-sm bg-background/50',
          vertical ? 'inset-x-[18%] bottom-[18%] h-[14%]' : 'inset-y-[18%] right-[18%] w-[14%]',
        )}
      />
    </div>
  )
}

const lampColor: Record<Light, string> = {
  red: 'var(--signal-red)',
  yellow: 'var(--signal-amber)',
  green: 'var(--signal-green)',
}

function SignalHead({ light, className, label }: { light: Light; className: string; label: string }) {
  return (
    <div
      className={cn(
        'absolute flex -translate-x-1/2 -translate-y-1/2 flex-col gap-1 rounded-md border border-border bg-background p-1 shadow-xl',
        className,
      )}
      aria-label={`${label}: ${light}`}
      role="img"
    >
      {(['red', 'yellow', 'green'] as const).map((lamp) => {
        const on = lamp === light
        return (
          <span
            key={lamp}
            className="size-2.5 rounded-full transition-all duration-300 sm:size-3"
            style={{
              background: on ? lampColor[lamp] : 'rgb(180 206 215 / 0.12)',
              boxShadow: on ? `0 0 12px 2px ${lampColor[lamp]}` : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

function Walker({
  from,
  to,
  delay = 0,
}: {
  from: { left: number; top: number }
  to: { left: number; top: number }
  delay?: number
}) {
  return (
    <motion.span
      className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-green shadow-[0_0_8px_var(--signal-green)]"
      initial={{ ...pct(from), opacity: 0 }}
      animate={{ ...pct(to), opacity: [0, 1, 1, 0] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3, delay, repeat: Infinity, ease: 'linear' }}
    />
  )
}


'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  getFloorLabel,
  getFloorName,
  type ElevatorAction,
  type ElevatorState,
} from './elevator-model'

export function ElevatorShaft({
  state,
  dispatch,
}: {
  state: ElevatorState
  dispatch: (a: ElevatorAction) => void
}) {
  const floors = Array.from(
    { length: state.floorCount },
    (_, i) => state.floorCount - 1 - i,
  )

  const doorGap = state.doorProgress * 50
  const currentFloor = Math.min(
    state.floorCount - 1,
    Math.max(0, Math.round(state.position)),
  )

  return (
    <div className="flex gap-4">
      <ol className="flex flex-1 flex-col" aria-label="Floors">
        {floors.map((floor) => {
          const called = state.calls.includes(floor)

          const here =
            currentFloor === floor &&
            Math.abs(state.position - floor) < 0.05

          return (
            <li
              key={floor}
              className={cn(
                'flex h-16 items-center justify-between gap-3 border-b border-border px-3 transition-colors',
                here && 'bg-secondary/40',
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-sm',
                    here
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {getFloorLabel(floor)}
                </span>

                <span className="hidden truncate text-sm text-muted-foreground sm:block">
                  {getFloorName(floor)}
                </span>
              </div>

              <div className="flex gap-1">
                {floor < state.floorCount - 1 && (
                  <HallButton
                    label={`Call up from floor ${getFloorLabel(floor)}`}
                    active={called}
                    onClick={() =>
                      dispatch({
                        type: 'call',
                        floor,
                        source: 'hall',
                      })
                    }
                  >
                    <ChevronUp className="size-4" aria-hidden="true" />
                  </HallButton>
                )}

                {floor > 0 && (
                  <HallButton
                    label={`Call down from floor ${getFloorLabel(floor)}`}
                    active={called}
                    onClick={() =>
                      dispatch({
                        type: 'call',
                        floor,
                        source: 'hall',
                      })
                    }
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </HallButton>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <div
        className="relative w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-deep/30 sm:w-36"
        style={{ height: `${state.floorCount * 4}rem` }}
        role="img"
        aria-label={`Elevator cabin at floor ${getFloorLabel(currentFloor)}, ${state.direction}, doors ${state.door}`}
      >
        {floors.map((floor, i) => (
          <span
            key={floor}
            className="absolute inset-x-0 border-b border-dashed border-border"
            style={{ top: `${(i + 1) * 4}rem` }}
          />
        ))}

        <span className="absolute inset-y-0 left-3 w-px bg-surface/30" />
        <span className="absolute inset-y-0 right-3 w-px bg-surface/30" />

        <span
          className="absolute left-1/2 top-0 w-0.5 -translate-x-1/2 bg-surface/50"
          style={{
            height: `calc(${(state.floorCount - 1 - state.position) * 4}rem + 0.25rem)`,
          }}
        />

        <div
          className={cn(
            'absolute inset-x-2 h-14 overflow-hidden rounded-lg border-2 bg-card shadow-2xl transition-[bottom] duration-100 ease-linear',
            state.emergency
              ? 'border-signal-red'
              : 'border-primary glow-primary',
          )}
          style={{
            bottom: `calc(${state.position * 4}rem + 0.25rem)`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-signal-amber/20 to-transparent" />

          <div className="absolute inset-x-0 top-1 flex justify-center">
            <span className="font-mono text-[10px] text-signal-amber">
              {getFloorLabel(currentFloor)}
            </span>
          </div>

          <div
            className="absolute inset-y-0 left-0 border-r border-border bg-secondary"
            style={{ width: `${50 - doorGap}%` }}
          />

          <div
            className="absolute inset-y-0 right-0 border-l border-border bg-secondary"
            style={{ width: `${50 - doorGap}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function HallButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'flex size-8 items-center justify-center rounded-full border transition-all',
        active
          ? 'border-signal-amber bg-signal-amber/20 text-signal-amber shadow-[0_0_10px_var(--signal-amber)]'
          : 'border-border bg-muted text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

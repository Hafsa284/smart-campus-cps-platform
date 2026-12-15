
'use client'

import { useReducer } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowDown,
  ArrowUp,
  ChevronsLeftRight,
  ChevronsRightLeft,
  Minus,
  OctagonX,
  Pause,
  Play,
  UserPlus,
  UserMinus,
} from 'lucide-react'

import { useInterval } from '@/lib/sim'
import { cn } from '@/lib/utils'
import { Panel, Stat } from '@/components/shared/panel'
import { RangeField } from '@/components/shared/controls'
import { EventTimeline } from '@/components/shared/event-timeline'
import { ChartTooltip, axisProps } from '@/components/shared/chart-tooltip'
import { ElevatorShaft } from './elevator-shaft'

import {
  TICK,
  getFloorLabel,
  createElevatorState,
  elevatorReducer,
  isMoving,
} from './elevator-model'

export function ElevatorConsole() {
  const [state, dispatch] = useReducer(
    elevatorReducer,
    undefined,
    createElevatorState,
  )

  useInterval(() => dispatch({ type: 'tick' }), TICK * 1000)

  const moving = isMoving(state)

  const floor = Math.min(
    state.floorCount - 1,
    Math.max(0, Math.round(state.position)),
  )

  const statusLabel = state.emergency
    ? 'Emergency stop'
    : moving
      ? `Moving ${state.direction}`
      : state.door === 'closed'
        ? 'Idle · doors closed'
        : `Doors ${state.door}`

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel
          title="Elevator A · Engineering Tower"
          eyebrow="Shaft view · Hall calls"
        >
          <ElevatorShaft state={state} dispatch={dispatch} />
        </Panel>

        <div className="flex flex-col gap-4">
          <section
            aria-label="Floor indicator"
            className="rounded-2xl border border-border bg-deep/40 p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary/80">
                  Current floor
                </span>

                <span className="font-mono text-7xl font-semibold tabular-nums text-signal-amber [text-shadow:0_0_24px_rgb(245_181_68/0.45)]">
                  {getFloorLabel(floor)}
                </span>
              </div>

              <div
                className="flex flex-col items-center gap-1"
                aria-label={`Direction ${state.direction}`}
              >
                <ArrowUp
                  className={cn(
                    'size-10 transition-colors',
                    state.direction === 'up' && moving
                      ? 'text-signal-amber'
                      : 'text-muted',
                  )}
                  aria-hidden="true"
                />

                {state.direction === 'idle' || !moving ? (
                  <Minus
                    className="size-6 text-muted-foreground"
                    aria-hidden="true"
                  />
                ) : null}

                <ArrowDown
                  className={cn(
                    'size-10 transition-colors',
                    state.direction === 'down' && moving
                      ? 'text-signal-amber'
                      : 'text-muted',
                  )}
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
              <span
                className={cn(
                  'flex items-center gap-2 text-sm',
                  state.emergency
                    ? 'text-signal-red'
                    : 'text-foreground',
                )}
              >
                <span
                  className={cn(
                    'size-2 rounded-full',
                    state.emergency
                      ? 'bg-signal-red'
                      : moving
                        ? 'bg-signal-amber'
                        : 'bg-signal-green',
                  )}
                />
                {statusLabel}
              </span>

              <span className="font-mono text-xs text-muted-foreground">
                pos {state.position.toFixed(2)}
              </span>
            </div>
          </section>

          <Panel title="Car operating panel" eyebrow="Inside cabin">
            <div className="grid grid-cols-4 gap-2">
              {Array.from(
                { length: state.floorCount },
                (_, i) => state.floorCount - 1 - i,
              ).map((f) => {
                const active = state.calls.includes(f)

                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'call',
                        floor: f,
                        source: 'car',
                      })
                    }
                    aria-pressed={active}
                    aria-label={`Go to floor ${getFloorLabel(f)}`}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-full border-2 font-mono text-lg font-semibold transition-all',
                      active
                        ? 'border-primary bg-primary/20 text-primary glow-primary'
                        : floor === f
                          ? 'border-surface/40 bg-secondary text-foreground'
                          : 'border-border bg-muted text-muted-foreground hover:border-primary/50 hover:text-foreground',
                    )}
                  >
                    {getFloorLabel(f)}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: 'openDoor' })}
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 py-2.5 text-sm text-foreground transition-colors hover:border-primary/50"
              >
                <ChevronsLeftRight
                  className="size-4"
                  aria-hidden="true"
                />
                Open doors
              </button>

              <button
                type="button"
                onClick={() => dispatch({ type: 'closeDoor' })}
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 py-2.5 text-sm text-foreground transition-colors hover:border-primary/50"
              >
                <ChevronsRightLeft
                  className="size-4"
                  aria-hidden="true"
                />
                Close doors
              </button>
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-3">
            <Stat label="Stops" value={state.trips} />
            <Stat
              label="Distance"
              value={state.distance.toFixed(1)}
              unit="fl"
            />
            <Stat label="Queue" value={state.calls.length} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Motion simulation" eyebrow="Configuration">
          <div className="flex flex-col gap-5">
            <RangeField
              label="Travel speed"
              value={state.speed}
              min={0.3}
              max={2}
              step={0.1}
              unit="fl/s"
              format={(v) => v.toFixed(1)}
              onChange={(v) =>
                dispatch({ type: 'speed', value: v })
              }
            />

            <RangeField
              label="Door dwell time"
              value={state.dwellTime}
              min={1}
              max={6}
              step={0.5}
              unit="s"
              format={(v) => v.toFixed(1)}
              onChange={(v) =>
                dispatch({ type: 'dwell', value: v })
              }
            />

            <RangeField
              label="Number of floors"
              value={state.floorCount}
              min={4}
              max={12}
              step={1}
              unit="floors"
              onChange={(v) =>
                dispatch({
                  type: 'configure',
                  key: 'floorCount',
                  value: v,
                })
              }
            />

            <RangeField
              label="Passenger capacity"
              value={state.capacity}
              min={1}
              max={30}
              step={1}
              unit="people"
              onChange={(v) =>
                dispatch({
                  type: 'configure',
                  key: 'capacity',
                  value: v,
                })
              }
            />

            <RangeField
              label="Maximum pending stops"
              value={state.maxStops}
              min={1}
              max={Math.min(11, state.floorCount - 1)}
              step={1}
              unit="stops"
              onChange={(v) =>
                dispatch({
                  type: 'configure',
                  key: 'maxStops',
                  value: v,
                })
              }
            />

            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Passengers inside
                </span>
                <span className="font-mono text-sm font-semibold">
                  {state.passengers}/{state.capacity}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${(state.passengers / state.capacity) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={state.door !== 'open' || state.emergency}
                onClick={() =>
                  dispatch({ type: 'board', count: 1 })
                }
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 py-2.5 text-sm text-foreground transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserPlus className="size-4" />
                Board 1
              </button>

              <button
                type="button"
                disabled={
                  state.door !== 'open' ||
                  state.emergency ||
                  state.passengers === 0
                }
                onClick={() =>
                  dispatch({ type: 'alight', count: 1 })
                }
                className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 py-2.5 text-sm text-foreground transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserMinus className="size-4" />
                Exit 1
              </button>
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'auto' })}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              {state.auto ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}

              {state.auto
                ? 'Stop passenger demand'
                : 'Simulate passenger demand'}
            </button>

            <button
              type="button"
              onClick={() => dispatch({ type: 'emergency' })}
              aria-pressed={state.emergency}
              className={cn(
                'flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
                state.emergency
                  ? 'border-signal-red bg-signal-red text-background'
                  : 'border-signal-red/50 text-signal-red hover:bg-signal-red/10',
              )}
            >
              <OctagonX className="size-4" aria-hidden="true" />
              {state.emergency
                ? 'Release emergency stop'
                : 'Emergency stop'}
            </button>
          </div>
        </Panel>

        <Panel
          title="Cabin position"
          eyebrow="Last 20s"
          className="lg:col-span-2"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={state.history}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  vertical={false}
                />

                <XAxis dataKey="t" {...axisProps} interval={9} />

                <YAxis
                  {...axisProps}
                  domain={[0, state.floorCount - 1]}
                  ticks={Array.from(
                    { length: state.floorCount },
                    (_, i) => i,
                  )}
                  tickFormatter={(v: number) => getFloorLabel(v)}
                />

                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{
                    stroke: 'var(--primary)',
                    strokeOpacity: 0.3,
                  }}
                />

                <Line
                  type="stepAfter"
                  dataKey="floor"
                  name="Floor"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <EventTimeline
        events={state.events}
        title="Elevator activity timeline"
      />
    </div>
  )
}

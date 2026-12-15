
'use client'

import { useEffect, useMemo, useReducer, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Pause, Play, RotateCcw, Footprints, StepForward } from 'lucide-react'

import { useInterval } from '@/lib/sim'
import { Panel, Stat } from '@/components/shared/panel'
import { Intersection } from './intersection'

import {
  createInitialState,
  trafficReducer,
  PHASE_ORDER,
  PHASE_LABEL,
  type TrafficConfig,
  type TrafficPhase,
} from './traffic-model'

const PHASE_VALUE: Record<TrafficPhase, number> = {
  NS_GREEN: 1,
  NS_YELLOW: 2,
  PED_CROSSING: 3,
  EW_GREEN: 4,
  EW_YELLOW: 5,
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}

function NumberSetting({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  onChange: (value: number) => void
}) {
  return (
    <label className="flex flex-col gap-2 text-xs text-muted-foreground">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(event) => {
            if (event.target.value === '') return
            const next = Number(event.target.value)
            if (Number.isFinite(next)) {
              onChange(Math.min(max, Math.max(min, next)))
            }
          }}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-primary"
        />
        <span className="min-w-12 text-xs">{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-primary"
      />
    </label>
  )
}

export function TrafficConsole() {
  const [state, dispatch] = useReducer(
    trafficReducer,
    undefined,
    () => createInitialState(),
  )

  const [draft, setDraft] = useState<TrafficConfig>(state.config)

  useEffect(() => {
    setDraft(state.config)
  }, [state.config])

  useInterval(
    () => dispatch({ type: 'tick' }),
    state.running ? state.config.speedMs : null,
  )

  const timelineData = useMemo(
    () =>
      state.history.map((record) => ({
        time: record.time,
        value: PHASE_VALUE[record.state],
      })),
    [state.history],
  )

  const pedestrianData = useMemo(
    () =>
      state.history.map((record) => ({
        time: record.time,
        pending: record.pedestrian_pending ? 1 : 0,
      })),
    [state.history],
  )

  const stateTimeData = PHASE_ORDER.map((phase) => ({
    state: PHASE_LABEL[phase],
    seconds: state.timeInState[phase],
  }))

  const applySettings = () => {
    dispatch({ type: 'config', config: draft })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Simulation Time" value={formatTime(state.time)} />
        <Stat label="Current State" value={PHASE_LABEL[state.state]} />
        <Stat label="State Elapsed" value={`${state.stateElapsed}s`} />
        <Stat
          label="Pedestrian Request"
          value={state.pedestrianPending ? 'Pending' : 'Clear'}
          hint={state.pedestrianPending ? 'Waiting for safe crossing' : 'No pending request'}
        />
      </div>

      <Panel title="Ring Road × Faculty Avenue" eyebrow="Traffic Junction · Live">
        <Intersection state={state} dispatch={dispatch} />
      </Panel>

      <Panel title="Controller Configuration" eyebrow="Simulation Parameters">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <NumberSetting
            label="Green Duration"
            value={draft.green}
            min={5}
            max={180}
            unit="seconds"
            onChange={(value) => setDraft((old) => ({ ...old, green: value }))}
          />
          <NumberSetting
            label="Yellow Duration"
            value={draft.yellow}
            min={1}
            max={30}
            unit="seconds"
            onChange={(value) => setDraft((old) => ({ ...old, yellow: value }))}
          />
          <NumberSetting
            label="Pedestrian Crossing"
            value={draft.pedestrian}
            min={1}
            max={60}
            unit="seconds"
            onChange={(value) => setDraft((old) => ({ ...old, pedestrian: value }))}
          />
          <NumberSetting
            label="Simulation Speed"
            value={draft.speedMs}
            min={100}
            max={2000}
            unit="ms / step"
            onChange={(value) => setDraft((old) => ({ ...old, speedMs: value }))}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={applySettings}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Apply Settings & Restart
          </button>
          <p className="text-xs text-muted-foreground">
            Applying new parameters restarts the simulation with the selected settings.
          </p>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel title="Traffic & Pedestrian Controller" eyebrow="Subsystem 01">
          <div className="grid grid-cols-2 gap-3">
            {(['NS_GREEN', 'EW_GREEN'] as TrafficPhase[]).map((phase) => (
              <div key={phase} className="rounded-xl border border-border p-3">
                <p className="mb-2 text-xs text-muted-foreground">
                  {phase === 'NS_GREEN' ? 'North / South' : 'East / West'}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: state.state === phase ? '#16a36a' : '#64748b',
                    }}
                  />
                  <span className="text-sm font-semibold">
                    {state.state === phase ? 'Green' : 'Not Green'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Current Signal</p>
            <p className="mt-1 text-lg font-bold">{PHASE_LABEL[state.state]}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Time in current state: {state.stateElapsed} seconds
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => dispatch({ type: 'start' })}
              disabled={state.running}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
            >
              <Play size={15} /> Start
            </button>
            <button
              onClick={() => dispatch({ type: 'pause' })}
              disabled={!state.running}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            >
              <Pause size={15} /> Pause
            </button>
            <button
              onClick={() => dispatch({ type: 'step' })}
              disabled={state.running}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            >
              <StepForward size={15} /> Step +1s
            </button>
            <button
              onClick={() => dispatch({ type: 'ped' })}
              disabled={state.pedestrianPending}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            >
              <Footprints size={15} /> Request Crossing
            </button>
            <button
              onClick={() => dispatch({ type: 'reset' })}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </Panel>

        <Panel title="Controller Information" eyebrow="Live Model">
          <div className="space-y-4">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Green duration</span>
              <strong>{state.config.green}s</strong>
            </div>
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Yellow duration</span>
              <strong>{state.config.yellow}s</strong>
            </div>
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Pedestrian crossing</span>
              <strong>{state.config.pedestrian}s</strong>
            </div>
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Simulation speed</span>
              <strong>{state.config.speedMs} ms</strong>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-xs font-semibold">Safety Rule</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Pedestrians cross only after the active traffic green phase and its yellow phase have completed. Both vehicle directions remain stopped while pedestrians cross.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-xs font-semibold">Course Concepts</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                FSM · Timed Automata · Guards · Clock · Reset · Pending Request · Safety Properties
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Traffic State Timeline" eyebrow="Graph 01">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" type="number" tick={{ fontSize: 10 }} />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={(value) => {
                    const phase = PHASE_ORDER.find((item) => PHASE_VALUE[item] === value)
                    return phase ? PHASE_LABEL[phase] : ''
                  }}
                  width={125}
                  tick={{ fontSize: 9 }}
                />
                <Tooltip
                  formatter={(value) => {
                    const phase = PHASE_ORDER.find((item) => PHASE_VALUE[item] === Number(value))
                    return [phase ? PHASE_LABEL[phase] : value, 'State']
                  }}
                  labelFormatter={(value) => `Time: ${value}s`}
                />
                <Line type="stepAfter" dataKey="value" stroke="#2686c7" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Pedestrian Request Queue" eyebrow="Graph 02">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pedestrianData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" type="number" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 1]} ticks={[0, 1]} tickFormatter={(value) => value === 1 ? 'Pending' : 'Clear'} width={65} tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(value) => [Number(value) === 1 ? 'Pending' : 'Clear', 'Request']}
                  labelFormatter={(value) => `Time: ${value}s`}
                />
                <Line type="stepAfter" dataKey="pending" stroke="#d69b35" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Time Spent in Each State" eyebrow="Graph 03">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stateTimeData} layout="vertical" margin={{ left: 15, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="state" width={145} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="seconds" name="Time spent" fill="#2686c7" radius={[0, 5, 5, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel title="State Transition Log" eyebrow="Trace">
        <div className="max-h-72 space-y-2 overflow-y-auto">
          {[...state.transitions].reverse().map((item, index) => (
            <div
              key={`${item.time}-${item.state}-${index}`}
              className="grid grid-cols-[65px_1fr] gap-3 border-b border-border py-2 last:border-0"
            >
              <span className="text-xs tabular-nums text-muted-foreground">{item.time}s</span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{PHASE_LABEL[item.state]}</p>
                <p className="text-xs text-muted-foreground">{item.event}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}

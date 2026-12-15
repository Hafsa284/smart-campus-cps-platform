
'use client'

import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Snowflake,
} from 'lucide-react'

import {
  clamp,
  makeEvent,
  prependCapped,
  pushCapped,
  useInterval,
  type TimelineEvent,
} from '@/lib/sim'

import { cn } from '@/lib/utils'
import { Panel, Stat } from '@/components/shared/panel'
import { RangeField, Segmented } from '@/components/shared/controls'
import { EventTimeline } from '@/components/shared/event-timeline'
import { ChartTooltip, axisProps } from '@/components/shared/chart-tooltip'
import { Thermostat } from './thermostat'
import { RoomScene } from './room-scene'

type Speed = 1 | 2 | 4
type Mode = 'auto' | 'heat' | 'cool' | 'off'

type Config = {
  heatOn: number
  heatOff: number
  coolOff: number
  coolOn: number
  initial: number
  outdoor: number
  heaterPower: number
  acPower: number
  loss: number
}

const DEFAULT_CONFIG: Config = {
  heatOn: 19,
  heatOff: 21,
  coolOff: 24,
  coolOn: 26,
  initial: 18.5,
  outdoor: 8,
  heaterPower: 0.32,
  acPower: 0.32,
  loss: 0.02,
}

function getDevices(
  value: number,
  heaterOn: boolean,
  acOn: boolean,
  mode: Mode,
  config: Config,
) {
  if (mode === 'heat') return { heater: true, ac: false }
  if (mode === 'cool') return { heater: false, ac: true }
  if (mode === 'off') return { heater: false, ac: false }

  if (heaterOn && value < config.heatOff) {
    return { heater: true, ac: false }
  }

  if (acOn && value > config.coolOff) {
    return { heater: false, ac: true }
  }

  if (value <= config.heatOn) {
    return { heater: true, ac: false }
  }

  if (value >= config.coolOn) {
    return { heater: false, ac: true }
  }

  return { heater: false, ac: false }
}

export function ClimateConsole() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG)

  const [temp, setTemp] = useState(DEFAULT_CONFIG.initial)
  const [heater, setHeater] = useState(true)
  const [ac, setAc] = useState(false)

  const [mode, setMode] = useState<Mode>('auto')
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState<Speed>(1)

  const [minute, setMinute] = useState(0)
  const [activeMinutes, setActiveMinutes] = useState(0)
  const [cycles, setCycles] = useState(0)

  const [history, setHistory] = useState<{ t: string; temp: number }[]>([
    { t: '0m', temp: DEFAULT_CONFIG.initial },
  ])

  const [events, setEvents] = useState<TimelineEvent[]>([
    makeEvent(
      'Climate controller online',
      'success',
      'Hall B · Automatic heating mode enabled',
    ),
  ])

  const log = (event: TimelineEvent) => {
    setEvents((list) => prependCapped(list, event))
  }

  const applyDevices = (
    value: number,
    currentHeater: boolean,
    currentAc: boolean,
    selectedMode: Mode = mode,
  ) => {
    const next = getDevices(
      value,
      currentHeater,
      currentAc,
      selectedMode,
      config,
    )

    setHeater(next.heater)
    setAc(next.ac)

    if (!currentHeater && next.heater) {
      setCycles((count) => count + 1)
      log(
        makeEvent(
          'Heater ON',
          'warn',
          `${value.toFixed(1)}°C reached heating ON threshold ${config.heatOn.toFixed(1)}°C`,
        ),
      )
    }

    if (currentHeater && !next.heater) {
      log(
        makeEvent(
          'Heater OFF',
          'info',
          `${value.toFixed(1)}°C · heating stopped`,
        ),
      )
    }

    if (!currentAc && next.ac) {
      setCycles((count) => count + 1)
      log(
        makeEvent(
          'Air conditioning ON',
          'info',
          `${value.toFixed(1)}°C reached cooling ON threshold ${config.coolOn.toFixed(1)}°C`,
        ),
      )
    }

    if (currentAc && !next.ac) {
      log(
        makeEvent(
          'Air conditioning OFF',
          'info',
          `${value.toFixed(1)}°C · cooling stopped`,
        ),
      )
    }
  }

  useInterval(
    () => {
      let value = temp

      for (let i = 0; i < speed; i++) {
        value +=
          (heater ? config.heaterPower : 0) -
          (ac ? config.acPower : 0) -
          config.loss * (value - config.outdoor) +
          (Math.random() - 0.5) * 0.04
      }

      value = Math.round(value * 100) / 100

      const nextMinute = minute + speed
      const currentlyActive = heater || ac

      setTemp(value)
      setMinute(nextMinute)

      if (currentlyActive) {
        setActiveMinutes((m) => m + speed)
      }

      setHistory((list) =>
        pushCapped(
          list,
          { t: `${nextMinute}m`, temp: value },
          60,
        ),
      )

      applyDevices(value, heater, ac)
    },
    running ? 500 : null,
  )

  const adjust = (delta: number) => {
    const value =
      Math.round(clamp(temp + delta, 5, 35) * 10) / 10

    setTemp(value)

    setHistory((list) =>
      pushCapped(
        list,
        { t: `${minute}m`, temp: value },
        60,
      ),
    )

    log(
      makeEvent(
        `Manual adjustment ${delta > 0 ? '+' : ''}${delta.toFixed(1)}°C`,
        'info',
        `Room set to ${value.toFixed(1)}°C`,
      ),
    )

    applyDevices(value, heater, ac)
  }

  const updateConfig = (patch: Partial<Config>) => {
    const next = { ...config, ...patch }

    next.heatOn = clamp(next.heatOn, 15, 22)
    next.heatOff = clamp(next.heatOff, 15.5, 23)
    next.coolOff = clamp(next.coolOff, 20, 27)
    next.coolOn = clamp(next.coolOn, 20.5, 30)

    if (next.heatOff < next.heatOn + 0.5) {
      next.heatOff = next.heatOn + 0.5
    }

    if (next.coolOff < next.heatOff + 0.5) {
      next.coolOff = next.heatOff + 0.5
    }

    if (next.coolOn < next.coolOff + 0.5) {
      next.coolOn = next.coolOff + 0.5
    }

    next.initial = clamp(next.initial, 5, 35)
    next.outdoor = clamp(next.outdoor, -10, 20)
    next.heaterPower = clamp(next.heaterPower, 0.05, 0.8)
    next.acPower = clamp(next.acPower, 0.05, 0.8)
    next.loss = clamp(next.loss, 0.005, 0.08)

    setConfig(next)
  }

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode)

    const devices = getDevices(
      temp,
      heater,
      ac,
      nextMode,
      config,
    )

    applyDevices(temp, heater, ac, nextMode)

    log(
      makeEvent(
        `Operating mode: ${nextMode.toUpperCase()}`,
        'info',
        `Temperature ${temp.toFixed(1)}°C`,
      ),
    )
  }

  const reset = () => {
    const initial = config.initial

    const devices = getDevices(
      initial,
      false,
      false,
      mode,
      config,
    )

    setTemp(initial)
    setMinute(0)
    setActiveMinutes(0)
    setCycles(0)

    setHeater(devices.heater)
    setAc(devices.ac)

    setHistory([{ t: '0m', temp: initial }])

    setEvents([
      makeEvent(
        'Simulation restarted',
        'success',
        `Initial temperature ${initial.toFixed(1)}°C · mode ${mode.toUpperCase()}`,
      ),
    ])
  }

  const state = heater
    ? 'heating'
    : ac
      ? 'cooling'
      : 'holding'

  const duty = minute
    ? Math.round((activeMinutes / minute) * 100)
    : 0

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel
          title="Hall B · Seminar room"
          eyebrow="Indoor environment"
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary/40"
              >
                {running ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
                {running ? 'Pause' : 'Run'}
              </button>

              <button
                type="button"
                onClick={reset}
                className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Restart simulation"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
              </button>
            </div>
          }
        >
          <RoomScene
            temp={temp}
            heater={heater}
            ac={ac}
            outdoor={config.outdoor}
          />
        </Panel>

        <Panel title="Thermostat" eyebrow="Hysteresis controller">
          <div className="flex flex-col items-center gap-5">
            <Thermostat
              temp={temp}
              on={config.heatOn}
              off={config.heatOff}
              coolOn={config.coolOn}
              coolOff={config.coolOff}
              heater={heater}
              ac={ac}
            />

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => adjust(-0.5)}
                className="flex size-12 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-colors hover:border-primary/50"
                aria-label="Lower room temperature by 0.5 degrees"
              >
                <Minus className="size-5" aria-hidden="true" />
              </button>

              <span className="w-28 text-center font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Manual adjust
              </span>

              <button
                type="button"
                onClick={() => adjust(0.5)}
                className="flex size-12 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-colors hover:border-primary/50"
                aria-label="Raise room temperature by 0.5 degrees"
              >
                <Plus className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div
              className="grid w-full grid-cols-3 gap-2"
              role="list"
              aria-label="Climate state"
            >
              <StateChip
                active={state === 'heating'}
                icon={<Flame className="size-4" aria-hidden="true" />}
                label="Heating"
                tone="amber"
              />

              <StateChip
                active={state === 'holding'}
                icon={<span className="size-2 rounded-full bg-current" />}
                label="In band"
                tone="green"
              />

              <StateChip
                active={state === 'cooling'}
                icon={<Snowflake className="size-4" aria-hidden="true" />}
                label="Cooling"
                tone="blue"
              />
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat
          label="Heater"
          value={heater ? 'ON' : 'OFF'}
          hint={heater ? 'Heating active' : 'Standby'}
        />

        <Stat
          label="AC"
          value={ac ? 'ON' : 'OFF'}
          hint={ac ? 'Cooling active' : 'Standby'}
        />

        <Stat label="Duty cycle" value={duty} unit="%" />

        <Stat label="HVAC cycles" value={cycles} />

        <Stat
          label="Sim time"
          value={minute}
          unit="min"
          hint={`${speed}× speed`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Control parameters" eyebrow="Configuration">
          <div className="flex flex-col gap-5">
            <Segmented<Mode>
              label="Operating mode"
              value={mode}
              options={[
                { value: 'auto', label: 'Auto' },
                { value: 'heat', label: 'Heat' },
                { value: 'cool', label: 'Cool' },
                { value: 'off', label: 'Off' },
              ]}
              onChange={changeMode}
            />

            <RangeField
              label="Heater ON threshold"
              value={config.heatOn}
              min={15}
              max={22}
              step={0.5}
              unit="°C"
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateConfig({ heatOn: v })}
            />

            <RangeField
              label="Heater OFF threshold"
              value={config.heatOff}
              min={15.5}
              max={23}
              step={0.5}
              unit="°C"
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateConfig({ heatOff: v })}
            />

            <RangeField
              label="AC OFF threshold"
              value={config.coolOff}
              min={20}
              max={27}
              step={0.5}
              unit="°C"
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateConfig({ coolOff: v })}
            />

            <RangeField
              label="AC ON threshold"
              value={config.coolOn}
              min={20.5}
              max={30}
              step={0.5}
              unit="°C"
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateConfig({ coolOn: v })}
            />

            <RangeField
              label="Initial temperature"
              value={config.initial}
              min={10}
              max={35}
              step={0.5}
              unit="°C"
              format={(v) => v.toFixed(1)}
              onChange={(v) => updateConfig({ initial: v })}
            />

            <RangeField
              label="Outdoor temperature"
              value={config.outdoor}
              min={-10}
              max={40}
              step={1}
              unit="°C"
              onChange={(v) => updateConfig({ outdoor: v })}
            />

            <RangeField
              label="Heater power"
              value={config.heaterPower}
              min={0.05}
              max={0.8}
              step={0.01}
              unit="°C/tick"
              format={(v) => v.toFixed(2)}
              onChange={(v) => updateConfig({ heaterPower: v })}
            />

            <RangeField
              label="AC cooling power"
              value={config.acPower}
              min={0.05}
              max={0.8}
              step={0.01}
              unit="°C/tick"
              format={(v) => v.toFixed(2)}
              onChange={(v) => updateConfig({ acPower: v })}
            />

            <RangeField
              label="Heat loss factor"
              value={config.loss}
              min={0.005}
              max={0.08}
              step={0.005}
              format={(v) => v.toFixed(3)}
              onChange={(v) => updateConfig({ loss: v })}
            />

            <Segmented<Speed>
              label="Simulation speed"
              value={speed}
              options={[
                { value: 1, label: '1×' },
                { value: 2, label: '2×' },
                { value: 4, label: '4×' },
              ]}
              onChange={setSpeed}
            />

            <button
              type="button"
              onClick={reset}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Apply initial temperature
            </button>
          </div>
        </Panel>

        <Panel
          title="Temperature history"
          eyebrow="Rolling 60 samples"
          className="lg:col-span-2"
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={history}
                margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="temp-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--signal-amber)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--signal-amber)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="var(--border)"
                  vertical={false}
                />

                <XAxis dataKey="t" {...axisProps} interval={9} />

                <YAxis
                  {...axisProps}
                  domain={[
                    (min: number) =>
                      Math.floor(Math.min(min, config.heatOn) - 1),
                    (max: number) =>
                      Math.ceil(Math.max(max, config.coolOn) + 1),
                  ]}
                  unit="°"
                />

                <ReferenceArea
                  y1={config.heatOn}
                  y2={config.heatOff}
                  fill="var(--signal-green)"
                  fillOpacity={0.08}
                />

                <ReferenceArea
                  y1={config.coolOff}
                  y2={config.coolOn}
                  fill="var(--chart-1)"
                  fillOpacity={0.08}
                />

                <ReferenceLine
                  y={config.heatOff}
                  stroke="var(--chart-2)"
                  strokeDasharray="4 4"
                  label={{
                    value: `Heat OFF ${config.heatOff}°`,
                    fill: 'var(--chart-2)',
                    fontSize: 11,
                    position: 'insideTopRight',
                  }}
                />

                <ReferenceLine
                  y={config.heatOn}
                  stroke="var(--signal-amber)"
                  strokeDasharray="4 4"
                  label={{
                    value: `Heat ON ${config.heatOn}°`,
                    fill: 'var(--signal-amber)',
                    fontSize: 11,
                    position: 'insideBottomRight',
                  }}
                />

                <ReferenceLine
                  y={config.coolOff}
                  stroke="var(--primary)"
                  strokeDasharray="4 4"
                  label={{
                    value: `AC OFF ${config.coolOff}°`,
                    fill: 'var(--primary)',
                    fontSize: 11,
                    position: 'insideBottomRight',
                  }}
                />

                <ReferenceLine
                  y={config.coolOn}
                  stroke="var(--chart-1)"
                  strokeDasharray="4 4"
                  label={{
                    value: `AC ON ${config.coolOn}°`,
                    fill: 'var(--chart-1)',
                    fontSize: 11,
                    position: 'insideTopRight',
                  }}
                />

                <Tooltip
                  content={<ChartTooltip unit="°C" />}
                  cursor={{
                    stroke: 'var(--primary)',
                    strokeOpacity: 0.3,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="temp"
                  name="Indoor"
                  stroke="var(--signal-amber)"
                  strokeWidth={2}
                  fill="url(#temp-fill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <EventTimeline
        events={events}
        title="Climate event timeline"
      />
    </div>
  )
}

function StateChip({
  active,
  icon,
  label,
  tone,
}: {
  active: boolean
  icon: React.ReactNode
  label: string
  tone: 'amber' | 'green' | 'blue'
}) {
  const activeClass = {
    amber:
      'border-signal-amber/60 bg-signal-amber/15 text-signal-amber',
    green:
      'border-signal-green/60 bg-signal-green/15 text-signal-green',
    blue:
      'border-primary/60 bg-primary/15 text-primary',
  }[tone]

  return (
    <div
      role="listitem"
      aria-current={active}
      className={cn(
        'flex items-center justify-center gap-2 rounded-lg border px-2 py-2 text-sm transition-colors',
        active
          ? activeClass
          : 'border-border text-muted-foreground',
      )}
    >
      {icon}
      {label}
    </div>
  )
}

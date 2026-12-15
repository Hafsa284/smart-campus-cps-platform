import { Cpu, Radar, Repeat, Zap } from 'lucide-react'

const STAGES = [
  { icon: Radar, title: 'Sense', body: 'Loop detectors, bay sensors, encoders and thermistors sample the physical campus.' },
  { icon: Cpu, title: 'Compute', body: 'Controllers apply phasing, capacity, dispatch and hysteresis logic to every reading.' },
  { icon: Zap, title: 'Actuate', body: 'Signal heads, gates, hoist motors and heater relays act on the physical world.' },
  { icon: Repeat, title: 'Feedback', body: 'New sensor data confirms the effect and the loop closes, continuously.' },
]

export function CpsLoop() {
  return (
    <section aria-labelledby="loop-title" className="rounded-3xl border border-border bg-card/60 p-6 md:p-10">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">How it works</p>
        <h2 id="loop-title" className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
          Every subsystem runs the same cyber-physical control loop
        </h2>
      </div>
      <ol className="grid gap-4 md:grid-cols-4">
        {STAGES.map((stage, i) => {
          const Icon = stage.icon
          return (
            <li key={stage.title} className="relative flex flex-col gap-3 rounded-2xl border border-border bg-background/60 p-5">
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-lg font-semibold text-foreground">{stage.title}</span>
              </span>
              <p className="text-sm leading-relaxed text-muted-foreground">{stage.body}</p>
              {i < STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-4 top-10 hidden h-0.5 w-4 animate-dash-flow md:block"
                  style={{
                    backgroundImage: 'linear-gradient(90deg, var(--primary) 50%, transparent 50%)',
                    backgroundSize: '8px 2px',
                  }}
                />
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

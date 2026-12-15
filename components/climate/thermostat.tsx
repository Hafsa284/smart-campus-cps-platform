
const MIN = 10
const MAX = 35
const SWEEP = 270
const R = 88
const CIRC = 2 * Math.PI * R
const ARC = (SWEEP / 360) * CIRC

function angleFor(value: number) {
  const ratio = Math.max(
    0,
    Math.min(1, (value - MIN) / (MAX - MIN)),
  )

  return 135 + ratio * SWEEP
}

function point(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180

  return {
    x: 100 + radius * Math.cos(rad),
    y: 100 + radius * Math.sin(rad),
  }
}

export function Thermostat({
  temp,
  on,
  off,
  coolOn,
  coolOff,
  heater,
  ac,
}: {
  temp: number
  on: number
  off: number
  coolOn: number
  coolOff: number
  heater: boolean
  ac: boolean
}) {
  const ratio = Math.max(
    0,
    Math.min(1, (temp - MIN) / (MAX - MIN)),
  )

  const heatStart =
    Math.max(0, (on - MIN) / (MAX - MIN)) * ARC

  const heatLength =
    ((off - on) / (MAX - MIN)) * ARC

  const coolStart =
    Math.max(0, (coolOff - MIN) / (MAX - MIN)) * ARC

  const coolLength =
    ((coolOn - coolOff) / (MAX - MIN)) * ARC

  const knob = point(angleFor(temp), R)

  const color = heater
    ? 'var(--signal-amber)'
    : ac
      ? 'var(--primary)'
      : 'var(--signal-green)'

  const status = heater
    ? 'HEATER ON'
    : ac
      ? 'AC ON'
      : 'STANDBY'

  return (
    <div
      className="relative w-full max-w-72"
      role="img"
      aria-label={`Thermostat reading ${temp.toFixed(1)} degrees, ${status}`}
    >
      <svg viewBox="0 0 200 200" className="w-full">
        {/* Main temperature scale */}
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="var(--muted)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${ARC} ${CIRC}`}
          transform="rotate(135 100 100)"
        />

        {/* Heating range */}
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="var(--signal-amber)"
          strokeOpacity="0.55"
          strokeWidth="12"
          strokeDasharray={`${heatLength} ${CIRC}`}
          strokeDashoffset={-heatStart}
          transform="rotate(135 100 100)"
        />

        {/* Cooling range */}
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="var(--primary)"
          strokeOpacity="0.55"
          strokeWidth="12"
          strokeDasharray={`${coolLength} ${CIRC}`}
          strokeDashoffset={-coolStart}
          transform="rotate(135 100 100)"
        />

        {/* Current temperature */}
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${ratio * ARC} ${CIRC}`}
          transform="rotate(135 100 100)"
          style={{
            transition: 'stroke-dasharray 0.5s ease, stroke 0.4s ease',
          }}
        />

        {/* Heating and cooling threshold markers */}
        {[on, off, coolOff, coolOn].map((value, index) => {
          const angle = angleFor(value)
          const a = point(angle, R - 12)
          const b = point(angle, R + 12)

          const markerColor =
            index < 2
              ? 'var(--signal-amber)'
              : 'var(--primary)'

          return (
            <line
              key={`${value}-${index}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={markerColor}
              strokeWidth="2"
            />
          )
        })}

        {/* Current temperature pointer */}
        <circle
          cx={knob.x}
          cy={knob.y}
          r="7"
          fill="var(--background)"
          stroke={color}
          strokeWidth="3"
          style={{
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />

        <circle
          cx="100"
          cy="100"
          r="62"
          fill="var(--card)"
          stroke="var(--border)"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Indoor
        </span>

        <span className="font-mono text-5xl font-semibold tabular-nums text-foreground">
          {temp.toFixed(1)}
          <span className="text-xl text-muted-foreground">
            °C
          </span>
        </span>

        <span
          className="font-mono text-xs"
          style={{ color }}
        >
          {status}
        </span>
      </div>

      <span className="absolute bottom-2 left-6 font-mono text-xs text-muted-foreground">
        {MIN}°
      </span>

      <span className="absolute bottom-2 right-6 font-mono text-xs text-muted-foreground">
        {MAX}°
      </span>
    </div>
  )
}

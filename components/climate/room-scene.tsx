
'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  CloudSnow,
  Flame,
  Snowflake,
  Thermometer,
} from 'lucide-react'

export function RoomScene({
  temp,
  heater,
  ac,
  outdoor,
}: {
  temp: number
  heater: boolean
  ac: boolean
  outdoor: number
}) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border">
      <Image
        src="/images/sys-climate.png"
        alt="Illustrated smart seminar room with heater, air conditioning and thermostat"
        fill
        sizes="(min-width: 1280px) 720px, 100vw"
        className="object-cover"
      />

      {/* Heating effect */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 30% 75%, rgb(245 181 68 / 0.45), transparent 55%)',
        }}
        animate={{ opacity: heater ? [0.55, 0.9, 0.55] : 0 }}
        transition={{
          duration: 2.4,
          repeat: heater ? Infinity : 0,
        }}
      />

      {/* Cooling effect */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% 25%, rgb(80 160 255 / 0.35), transparent 55%)',
        }}
        animate={{ opacity: ac ? [0.4, 0.8, 0.4] : 0 }}
        transition={{
          duration: 2.4,
          repeat: ac ? Infinity : 0,
        }}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-border bg-background/80 px-3 py-2 backdrop-blur">
        <CloudSnow
          className="size-4 text-primary"
          aria-hidden="true"
        />
        <span className="font-mono text-sm tabular-nums text-foreground">
          {outdoor}°C
        </span>
        <span className="text-xs text-muted-foreground">
          outdoor
        </span>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background/85 px-4 py-3 backdrop-blur">
          <Thermometer
            className="size-6 text-surface"
            aria-hidden="true"
          />

          <div className="flex flex-col">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Room sensor
            </span>

            <span className="font-mono text-2xl font-semibold tabular-nums text-foreground">
              {temp.toFixed(1)}°C
            </span>
          </div>
        </div>

        <div
          className="flex items-center gap-2 rounded-xl border px-4 py-3 backdrop-blur transition-colors"
          style={{
            borderColor: heater
              ? 'var(--signal-amber)'
              : ac
                ? 'var(--primary)'
                : 'var(--border)',
            background: heater
              ? 'rgb(245 181 68 / 0.15)'
              : ac
                ? 'rgb(80 160 255 / 0.15)'
                : 'rgb(11 22 40 / 0.85)',
          }}
        >
          {heater ? (
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Flame
                className="size-5"
                style={{ color: 'var(--signal-amber)' }}
                aria-hidden="true"
              />
            </motion.span>
          ) : ac ? (
            <Snowflake
              className="size-5"
              style={{ color: 'var(--primary)' }}
              aria-hidden="true"
            />
          ) : (
            <Thermometer
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          )}

          <span
            className="text-sm font-medium"
            style={{
              color: heater
                ? 'var(--signal-amber)'
                : ac
                  ? 'var(--primary)'
                  : 'var(--muted-foreground)',
            }}
          >
            {heater
              ? 'Heating active'
              : ac
                ? 'Cooling active'
                : 'HVAC standby'}
          </span>
        </div>
      </div>
    </div>
  )
}

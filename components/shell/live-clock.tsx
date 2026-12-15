'use client'

import { useEffect, useState } from 'react'
import { clockTime } from '@/lib/sim'

export function LiveClock() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    setTime(clockTime())
    const id = setInterval(() => setTime(clockTime()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <span
      className="min-w-20 rounded-full border border-border bg-card px-3 py-1.5 text-center font-mono text-xs tabular-nums text-foreground"
      aria-label="Campus time"
    >
      {time ?? '--:--:--'}
    </span>
  )
}

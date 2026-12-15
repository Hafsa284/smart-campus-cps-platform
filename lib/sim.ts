'use client'

import { useEffect, useRef } from 'react'

export function useInterval(callback: () => void, delay: number | null) {
  const saved = useRef(callback)
  useEffect(() => {
    saved.current = callback
  }, [callback])
  useEffect(() => {
    if (delay === null) return
    const id = setInterval(() => saved.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}

export type EventTone = 'info' | 'success' | 'warn' | 'danger'

export type TimelineEvent = {
  id: string
  time: string
  label: string
  detail?: string
  tone: EventTone
}

export function clockTime(date = new Date()) {
  return date.toLocaleTimeString('en-GB', { hour12: false })
}

let eventSeq = 0
export function makeEvent(label: string, tone: EventTone = 'info', detail?: string): TimelineEvent {
  eventSeq += 1
  return { id: `${Date.now()}-${eventSeq}`, time: clockTime(), label, detail, tone }
}

export function pushCapped<T>(list: T[], item: T, max: number) {
  const next = [...list, item]
  return next.length > max ? next.slice(next.length - max) : next
}

export function prependCapped<T>(list: T[], item: T, max = 14) {
  return [item, ...list].slice(0, max)
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

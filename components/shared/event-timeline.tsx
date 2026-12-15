'use client'

import { AnimatePresence, motion } from 'framer-motion'
import type { EventTone, TimelineEvent } from '@/lib/sim'
import { cn } from '@/lib/utils'
import { Panel } from './panel'

const toneDot: Record<EventTone, string> = {
  info: 'bg-primary',
  success: 'bg-signal-green',
  warn: 'bg-signal-amber',
  danger: 'bg-signal-red',
}

export function EventTimeline({
  events,
  title = 'Event timeline',
  className,
}: {
  events: TimelineEvent[]
  title?: string
  className?: string
}) {
  return (
    <Panel title={title} eyebrow="Log" className={className} bodyClassName="p-0">
      <ol className="relative flex max-h-96 flex-col overflow-y-auto px-5 py-4" aria-live="polite">
        <span className="absolute bottom-4 left-[1.6rem] top-4 w-px bg-border" aria-hidden="true" />
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.li
              key={event.id}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative flex gap-3 py-2"
            >
              <span className={cn('relative z-10 mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-card', toneDot[event.tone])} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm text-foreground">{event.label}</span>
                  <span suppressHydrationWarning className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{event.time}</span>
                </div>
                {event.detail && <span className="text-xs leading-relaxed text-muted-foreground">{event.detail}</span>}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {events.length === 0 && <li className="py-2 text-sm text-muted-foreground">No events yet.</li>}
      </ol>
    </Panel>
  )
}

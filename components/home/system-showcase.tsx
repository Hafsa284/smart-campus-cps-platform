'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { SYSTEMS } from '@/lib/systems'
import { cn } from '@/lib/utils'

export function SystemShowcase() {
  return (
    <section aria-labelledby="systems-title" className="flex flex-col gap-10">
      <div className="flex max-w-2xl flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">The four systems</p>
        <h2 id="systems-title" className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
          Step inside each control room
        </h2>
      </div>

      <div className="flex flex-col gap-6">
        {SYSTEMS.map((system, i) => {
          const Icon = system.icon
          const reversed = i % 2 === 1
          return (
            <motion.article
              key={system.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="group grid overflow-hidden rounded-3xl border border-border bg-card/70 md:grid-cols-2"
            >
              <div className={cn('relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-96', reversed && 'md:order-2')}>
                <Image
                  src={system.image}
                  alt={`Illustration of the ${system.name} system`}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-center gap-6 p-6 md:p-10">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary glow-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{system.code}</span>
                </div>
                <div className="flex flex-col gap-3">
                  <h3 className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                    {system.name}
                  </h3>
                  <p className="text-pretty font-medium text-surface">{system.tagline}</p>
                  <p className="text-pretty leading-relaxed text-muted-foreground">{system.description}</p>
                </div>
                <dl className="grid grid-cols-2 gap-4 border-t border-border pt-5">
                  <div className="flex flex-col gap-2">
                    <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Sensors</dt>
                    {system.sensors.map((s) => (
                      <dd key={s} className="text-sm text-foreground">{s}</dd>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2">
                    <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Actuators</dt>
                    {system.actuators.map((a) => (
                      <dd key={a} className="text-sm text-foreground">{a}</dd>
                    ))}
                  </div>
                </dl>
                <Link
                  href={system.href}
                  className="flex w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Open {system.name}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { SYSTEMS } from '@/lib/systems'
import { cn } from '@/lib/utils'

const HOTSPOTS: Record<string, { x: string; y: string; align: 'left' | 'right' }> = {
  elevator: { x: '46%', y: '17%', align: 'right' },
  climate: { x: '22%', y: '40%', align: 'left' },
  traffic: { x: '66%', y: '64%', align: 'right' },
  parking: { x: '56%', y: '77%', align: 'left' },
}

export function CampusHero() {
  return (
    <section aria-labelledby="hero-title" className="relative flex flex-col gap-8 pt-6 md:pt-10">
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
        className="flex flex-col items-center gap-5 text-center"
      >
        <motion.p
          variants={fadeUp}
          className="rounded-full border border-primary/25 bg-secondary/40 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.24em] text-primary"
        >
          University CPS Testbed · Live Simulation
        </motion.p>
        <motion.h1
          id="hero-title"
          variants={fadeUp}
          className="text-balance text-5xl font-semibold tracking-[0.08em] text-foreground md:text-7xl lg:text-8xl"
        >
          SMART CAMPUS
        </motion.h1>
        <motion.p variants={fadeUp} className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
          An Integrated Cyber-Physical Systems Environment
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto aspect-[16/9] w-full overflow-hidden rounded-3xl border border-border bg-card"
      >
        <Image
          src="/images/campus-hero.png"
          alt="Isometric illustration of the smart campus showing academic buildings, roads with traffic lights, a parking lot and connected building systems"
          fill
          priority
          sizes="(min-width: 1280px) 1280px, 100vw"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />

        {SYSTEMS.map((system, i) => {
          const spot = HOTSPOTS[system.id]
          const Icon = system.icon
          return (
            <motion.div
              key={system.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.12 }}
              className="absolute"
              style={{ left: spot.x, top: spot.y }}
            >
              <Link
                href={system.href}
                className={cn(
                  'group absolute flex -translate-y-1/2 items-center gap-2',
                  spot.align === 'right' ? 'left-0 flex-row' : 'right-0 flex-row-reverse',
                )}
                aria-label={`Open ${system.name}`}
              >
                <span className="relative flex size-4 shrink-0 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-primary animate-ping-soft" />
                  <span className="relative size-3 rounded-full border-2 border-foreground bg-primary" />
                </span>
                <span className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-primary/30 bg-background/85 px-3 py-1.5 text-sm text-foreground backdrop-blur-md transition-colors group-hover:border-primary sm:flex">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {system.name}
                  <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                </span>
              </Link>
            </motion.div>
          )
        })}

        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 md:bottom-6 md:left-6 md:right-6">
          <span className="rounded-lg border border-border bg-background/80 px-3 py-2 font-mono text-xs text-muted-foreground backdrop-blur-md">
            Campus node map · 4 subsystems · 1 shared network
          </span>
          <Link
            href="#overview"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Enter command center
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>
    </section>
  )
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
}

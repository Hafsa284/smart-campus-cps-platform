import type { Metadata } from 'next'
import { SYSTEMS } from '@/lib/systems'
import { SystemHeader } from '@/components/shared/system-header'
import { StatusPill } from '@/components/shared/panel'
import { TrafficConsole } from '@/components/traffic/traffic-console'

const system = SYSTEMS.find((s) => s.id === 'traffic')!

export const metadata: Metadata = {
  title: system.name,
  description: system.description,
}

export default function TrafficPage() {
  return (
    <>
      <SystemHeader system={system} status={<StatusPill tone="green">Controller online</StatusPill>} />
      <TrafficConsole />
    </>
  )
}

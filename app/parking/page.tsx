import type { Metadata } from 'next'
import { SYSTEMS } from '@/lib/systems'
import { SystemHeader } from '@/components/shared/system-header'
import { StatusPill } from '@/components/shared/panel'
import { ParkingConsole } from '@/components/parking/parking-console'

const system = SYSTEMS.find((s) => s.id === 'parking')!

export const metadata: Metadata = {
  title: system.name,
  description: system.description,
}

export default function ParkingPage() {
  return (
    <>
      <SystemHeader system={system} status={<StatusPill tone="green">Sensors reporting</StatusPill>} />
      <ParkingConsole />
    </>
  )
}

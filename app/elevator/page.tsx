import type { Metadata } from 'next'
import { SYSTEMS } from '@/lib/systems'
import { SystemHeader } from '@/components/shared/system-header'
import { StatusPill } from '@/components/shared/panel'
import { ElevatorConsole } from '@/components/elevator/elevator-console'

const system = SYSTEMS.find((s) => s.id === 'elevator')!

export const metadata: Metadata = {
  title: system.name,
  description: system.description,
}

export default function ElevatorPage() {
  return (
    <>
      <SystemHeader system={system} status={<StatusPill tone="green">Drive healthy</StatusPill>} />
      <ElevatorConsole />
    </>
  )
}

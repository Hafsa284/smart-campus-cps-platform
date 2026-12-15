import type { Metadata } from 'next'
import { SYSTEMS } from '@/lib/systems'
import { SystemHeader } from '@/components/shared/system-header'
import { StatusPill } from '@/components/shared/panel'
import { ClimateConsole } from '@/components/climate/climate-console'

const system = SYSTEMS.find((s) => s.id === 'climate')!

export const metadata: Metadata = {
  title: system.name,
  description: system.description,
}

export default function ClimatePage() {
  return (
    <>
      <SystemHeader system={system} status={<StatusPill tone="green">Thermostat online</StatusPill>} />
      <ClimateConsole />
    </>
  )
}

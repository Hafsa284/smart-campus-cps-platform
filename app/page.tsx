import { CampusHero } from '@/components/home/campus-hero'
import { CampusOverview } from '@/components/home/campus-overview'
import { CpsLoop } from '@/components/home/cps-loop'
import { SystemShowcase } from '@/components/home/system-showcase'

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <CampusHero />
      <CampusOverview />
      <CpsLoop />
      <SystemShowcase />
    </div>
  )
}

import { ArrowUpDown, CarFront, LayoutGrid, Thermometer, TrafficCone, type LucideIcon } from 'lucide-react'

export type SystemInfo = {
  id: 'traffic' | 'parking' | 'elevator' | 'climate'
  code: string
  name: string
  href: string
  icon: LucideIcon
  image: string
  tagline: string
  description: string
  sensors: string[]
  actuators: string[]
}

export const SYSTEMS: SystemInfo[] = [
  {
    id: 'traffic',
    code: 'SYS-01',
    name: 'Traffic Control',
    href: '/traffic',
    icon: TrafficCone,
    image: '/images/sys-traffic.png',
    tagline: 'Adaptive signal phasing for the campus ring road',
    description:
      'Inductive loop sensors measure queue length on every approach. The controller cycles signal phases, serves pedestrian requests and adapts timing to real demand.',
    sensors: ['Loop detectors', 'Pedestrian push-buttons'],
    actuators: ['Signal heads', 'Walk indicators'],
  },
  {
    id: 'parking',
    code: 'SYS-02',
    name: 'Smart Parking',
    href: '/parking',
    icon: CarFront,
    image: '/images/sys-parking.png',
    tagline: 'Live occupancy across every bay of Lot A',
    description:
      'Ultrasonic bay sensors report occupancy in real time. Entry and exit gates admit vehicles only while capacity remains, and drivers are guided to the nearest free bay.',
    sensors: ['Ultrasonic bay sensors', 'Gate loop counters'],
    actuators: ['Barrier gates', 'Guidance displays'],
  },
  {
    id: 'elevator',
    code: 'SYS-03',
    name: 'Elevator Control',
    href: '/elevator',
    icon: ArrowUpDown,
    image: '/images/sys-elevator.png',
    tagline: 'Collective dispatch for the Engineering Tower',
    description:
      'Hall and cabin calls are scheduled with a SCAN algorithm. Position encoders and door sensors close the loop so the cabin stops precisely and safely at every floor.',
    sensors: ['Position encoder', 'Door edge sensors'],
    actuators: ['Hoist motor', 'Door operator'],
  },
  {
    id: 'climate',
    code: 'SYS-04',
    name: 'Climate Control',
    href: '/climate',
    icon: Thermometer,
    image: '/images/sys-climate.png',
    tagline: 'Hysteresis thermostat for Lecture Hall B',
    description:
      'A temperature sensor feeds a two-threshold controller. The heater switches on below the lower bound and off above the upper bound, holding comfort without rapid cycling.',
    sensors: ['Room thermistor', 'Outdoor probe'],
    actuators: ['Heater relay', 'Status indicator'],
  },
]

export const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutGrid },
  ...SYSTEMS.map((s) => ({ href: s.href, label: s.name, icon: s.icon })),
]

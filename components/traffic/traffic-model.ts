
export type TrafficPhase =
  | 'NS_GREEN'
  | 'NS_YELLOW'
  | 'PED_CROSSING'
  | 'EW_GREEN'
  | 'EW_YELLOW'

export type Approach = 'N' | 'S' | 'E' | 'W'
export type Light = 'red' | 'yellow' | 'green'
export type Axis = 'NS' | 'EW'

export type Car = {
  id: number
  color: string
  approach: Approach
}

export type TrafficConfig = {
  green: number
  yellow: number
  pedestrian: number
  speedMs: number
}

export type TrafficRecord = {
  time: number
  state: TrafficPhase
  pedestrian_pending: boolean
}

export type TrafficTransition = {
  time: number
  state: TrafficPhase
  event: string
}

export type TrafficState = {
  time: number
  state: TrafficPhase
  phase: TrafficPhase
  stateElapsed: number
  pedestrianPending: boolean
  running: boolean
  config: TrafficConfig
  transitions: TrafficTransition[]
  history: TrafficRecord[]
  timeInState: Record<TrafficPhase, number>
  queues: Record<Approach, Car[]>
  transit: Car[]
  nextCarId: number
  arrivalCounter: number
}

export type TrafficAction =
  | { type: 'tick' }
  | { type: 'start' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'step' }
  | { type: 'ped' }
  | { type: 'config'; config: Partial<TrafficConfig> }
  | { type: 'reset' }
  | { type: 'removeTransit'; id: number }

export const DEFAULT_CONFIG: TrafficConfig = {
  green: 60,
  yellow: 5,
  pedestrian: 10,
  speedMs: 250,
}

export const PHASE_ORDER: TrafficPhase[] = [
  'NS_GREEN',
  'NS_YELLOW',
  'PED_CROSSING',
  'EW_GREEN',
  'EW_YELLOW',
]

export const PHASE_LABEL: Record<TrafficPhase, string> = {
  NS_GREEN: 'North / South Green',
  NS_YELLOW: 'North / South Yellow',
  PED_CROSSING: 'Pedestrian Crossing',
  EW_GREEN: 'East / West Green',
  EW_YELLOW: 'East / West Yellow',
}

export const APPROACHES: Approach[] = ['N', 'S', 'E', 'W']

export const APPROACH_NAMES: Record<Approach, string> = {
  N: 'North',
  S: 'South',
  E: 'East',
  W: 'West',
}

const CAR_COLORS = [
  '#2686c7',
  '#e0a23d',
  '#16a36a',
  '#d65b63',
  '#8b75c9',
  '#64748b',
]

const MAX_QUEUE = 12

export function axisOf(approach: Approach): Axis {
  return approach === 'N' || approach === 'S' ? 'NS' : 'EW'
}

export function lightFor(
  phase: TrafficPhase,
  axis: Axis,
): Light {
  if (phase === 'PED_CROSSING') return 'red'

  if (axis === 'NS') {
    if (phase === 'NS_GREEN') return 'green'
    if (phase === 'NS_YELLOW') return 'yellow'
    return 'red'
  }

  if (phase === 'EW_GREEN') return 'green'
  if (phase === 'EW_YELLOW') return 'yellow'

  return 'red'
}

function emptyTimeInState(): Record<TrafficPhase, number> {
  return {
    NS_GREEN: 0,
    NS_YELLOW: 0,
    PED_CROSSING: 0,
    EW_GREEN: 0,
    EW_YELLOW: 0,
  }
}

function makeRecord(
  time: number,
  state: TrafficPhase,
  pedestrianPending: boolean,
): TrafficRecord {
  return {
    time,
    state,
    pedestrian_pending: pedestrianPending,
  }
}

function createQueues(): Record<Approach, Car[]> {
  const queues: Record<Approach, Car[]> = {
    N: [],
    S: [],
    E: [],
    W: [],
  }

  let id = 1

  for (const approach of APPROACHES) {
    for (let i = 0; i < 2; i++) {
      queues[approach].push({
        id,
        approach,
        color: CAR_COLORS[(id - 1) % CAR_COLORS.length],
      })
      id++
    }
  }

  return queues
}

export function createInitialState(
  config: TrafficConfig = DEFAULT_CONFIG,
): TrafficState {
  const initialPhase: TrafficPhase = 'NS_GREEN'

  return {
    time: 0,
    state: initialPhase,
    phase: initialPhase,
    stateElapsed: 0,
    pedestrianPending: false,
    running: false,
    config: { ...config },
    transitions: [
      {
        time: 0,
        state: initialPhase,
        event: 'Simulation started',
      },
    ],
    history: [makeRecord(0, initialPhase, false)],
    timeInState: emptyTimeInState(),
    queues: createQueues(),
    transit: [],
    nextCarId: 9,
    arrivalCounter: 0,
  }
}

function recordHistory(state: TrafficState): TrafficState {
  return {
    ...state,
    history: [
      ...state.history,
      makeRecord(
        state.time,
        state.state,
        state.pedestrianPending,
      ),
    ].slice(-5000),
  }
}

function transition(
  state: TrafficState,
  newState: TrafficPhase,
  event: string,
): TrafficState {
  const nextState: TrafficState = {
    ...state,
    state: newState,
    phase: newState,
    stateElapsed: 0,
    transitions: [
      ...state.transitions,
      {
        time: state.time,
        state: newState,
        event,
      },
    ].slice(-100),
  }

  return recordHistory(nextState)
}

function addArrivingCar(state: TrafficState): TrafficState {
  // A new car arrives every four simulated seconds.
  if (state.time % 4 !== 0) return state

  const approach = APPROACHES[state.arrivalCounter % 4]
  const queue = state.queues[approach]

  if (queue.length >= MAX_QUEUE) {
    return {
      ...state,
      arrivalCounter: state.arrivalCounter + 1,
    }
  }

  const car: Car = {
    id: state.nextCarId,
    approach,
    color: CAR_COLORS[(state.nextCarId - 1) % CAR_COLORS.length],
  }

  return {
    ...state,
    queues: {
      ...state.queues,
      [approach]: [...queue, car],
    },
    nextCarId: state.nextCarId + 1,
    arrivalCounter: state.arrivalCounter + 1,
  }
}

function moveCars(state: TrafficState): TrafficState {
  let next = state

  if (next.phase === 'NS_GREEN' || next.phase === 'EW_GREEN') {
    const allowedApproaches: Approach[] =
      next.phase === 'NS_GREEN' ? ['N', 'S'] : ['E', 'W']

    const newQueues = { ...next.queues }
    const newTransit = [...next.transit]

    for (const approach of allowedApproaches) {
      const queue = [...newQueues[approach]]

      if (queue.length > 0) {
        const car = queue.shift()!
        newTransit.push(car)
        newQueues[approach] = queue
      }
    }

    next = {
      ...next,
      queues: newQueues,
      transit: newTransit,
    }
  }

  return next
}

function tickOnce(
  current: TrafficState,
  force = false,
): TrafficState {
  if (!current.running && !force) return current

  let next: TrafficState = {
    ...current,
    time: current.time + 1,
    stateElapsed: current.stateElapsed + 1,
    timeInState: {
      ...current.timeInState,
      [current.state]: current.timeInState[current.state] + 1,
    },
  }

  // Add incoming vehicles and move cars only on green.
  next = addArrivingCar(next)
  next = moveCars(next)

  if (
    next.state === 'NS_GREEN' &&
    next.stateElapsed >= next.config.green
  ) {
    next = transition(
      next,
      'NS_YELLOW',
      'North-South green timer expired',
    )
  } else if (
    next.state === 'NS_YELLOW' &&
    next.stateElapsed >= next.config.yellow
  ) {
    if (next.pedestrianPending) {
      next = {
        ...next,
        pedestrianPending: false,
      }

      next = transition(
        next,
        'PED_CROSSING',
        'Pedestrian request served',
      )
    } else {
      next = transition(
        next,
        'EW_GREEN',
        'Switch to East-West traffic',
      )
    }
  } else if (
    next.state === 'PED_CROSSING' &&
    next.stateElapsed >= next.config.pedestrian
  ) {
    next = transition(
      next,
      'EW_GREEN',
      'Pedestrian crossing completed',
    )
  } else if (
    next.state === 'EW_GREEN' &&
    next.stateElapsed >= next.config.green
  ) {
    next = transition(
      next,
      'EW_YELLOW',
      'East-West green timer expired',
    )
  } else if (
    next.state === 'EW_YELLOW' &&
    next.stateElapsed >= next.config.yellow
  ) {
    next = transition(
      next,
      'NS_GREEN',
      'Switch to North-South traffic',
    )
  }

  return recordHistory(next)
}

export function trafficReducer(
  state: TrafficState,
  action: TrafficAction,
): TrafficState {
  switch (action.type) {
    case 'tick':
      return tickOnce(state)

    case 'step':
      return tickOnce(state, true)

    case 'start':
      return { ...state, running: true }

    case 'pause':
      return { ...state, running: false }

    case 'toggle':
      return { ...state, running: !state.running }

    case 'ped': {
      if (state.pedestrianPending) return state

      const next: TrafficState = {
        ...state,
        pedestrianPending: true,
        transitions: [
          ...state.transitions,
          {
            time: state.time,
            state: state.state,
            event: 'Pedestrian crossing requested',
          },
        ].slice(-100),
      }

      return recordHistory(next)
    }

    case 'config': {
      const config: TrafficConfig = {
        ...state.config,
        ...action.config,
      }

      return createInitialState(config)
    }

    case 'reset':
      return createInitialState(state.config)

    case 'removeTransit':
      return {
        ...state,
        transit: state.transit.filter(
          (car) => car.id !== action.id,
        ),
      }

    default:
      return state
  }
}

export function getCurrentStateLabel(
  state: TrafficState,
): string {
  return PHASE_LABEL[state.state]
}

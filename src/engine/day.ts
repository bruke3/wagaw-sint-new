import { items, type Item } from '../content/items'
import { sellers, type Seller } from '../content/sellers'
import { canPlay, play, rankOf, roundPrice, savedShare, startHaggle, type Haggle, type Move } from './haggle'
import { between, pick, type Random } from './random'

/** One market day: a list of items, each at a different seller. */

export const stopsPerDay = 5
/** The mother gives this much, compared with the fair price of the whole list. */
const budgetShare = 1.5

export type Stop = { item: Item; seller: Seller; neighborPaid: number; haggle: Haggle }

export type Day = {
  stops: readonly Stop[]
  /** The stop the player is at. */
  current: number
  phase: 'list' | 'haggle' | 'home'
  budget: number
  money: number
  random: Random
}

/** "next" goes from the list to the seller, and from a finished haggle back to the list or home. */
export type Action = { type: 'next' } | Move

export function startDay(seed: number): Day {
  const random: Random = { state: seed }
  const dayItems = pick(random, items, stopsPerDay)
  const daySellers = pick(random, sellers, stopsPerDay)
  let fairTotal = 0

  const stops = dayItems.map((item, index): Stop => {
    const seller = daySellers[index]
    if (!seller) throw new Error('There must be at least one seller for every stop')
    const fairPrice = item.price * between(random, [0.9, 1.1])
    fairTotal += fairPrice
    return {
      item,
      seller,
      // A clue to the fair price, never exact.
      neighborPaid: roundPrice(fairPrice * between(random, [0.9, 1.15])),
      haggle: startHaggle(fairPrice, random),
    }
  })
  const budget = Math.ceil((fairTotal * budgetShare) / 50) * 50
  return { stops, current: 0, phase: 'list', budget, money: budget, random }
}

export function currentStop(day: Day): Stop {
  const stop = day.stops[day.current]
  if (!stop) throw new Error(`There is no stop ${day.current}`)
  return stop
}

/** Returns the next state, or null when the rules do not allow the action. */
export function act(day: Day, action: Action): Day | null {
  const stop = currentStop(day)

  if (action.type === 'next') {
    if (day.phase === 'list') return { ...day, phase: 'haggle' }
    if (day.phase !== 'haggle' || !stop.haggle.result) return null
    const isLast = day.current === day.stops.length - 1
    return isLast ? { ...day, phase: 'home' } : { ...day, phase: 'list', current: day.current + 1 }
  }

  if (day.phase !== 'haggle' || !canPlay(stop.haggle, action, day.money)) return null
  const random = { ...day.random } // play() moves the generator forward, so work on a copy.
  const haggle = play(stop.haggle, action, stop.seller, random)
  return {
    ...day,
    random,
    money: day.money - (haggle.result?.price ?? 0),
    stops: day.stops.map((other) => (other === stop ? { ...stop, haggle } : other)),
  }
}

export const titles = ['lion', 'lionMissing', 'fox', 'foxMissing', 'sheep', 'sheepMissing', 'goldenSheep', 'emptyHanded'] as const
export type Title = (typeof titles)[number]

/** How the day ends. Only the prices of bought items are judged, and missing ones change the title. */
export function judge(day: Day): { title: Title; missing: number } {
  const bought = day.stops.filter((stop) => typeof stop.haggle.result?.price === 'number')
  const missing = day.stops.length - bought.length
  if (bought.length === 0) return { title: 'emptyHanded', missing }
  const saved = bought.reduce((sum, stop) => sum + savedShare(stop.haggle), 0) / bought.length
  if (saved < 0.1) return { title: 'goldenSheep', missing }
  const rank = rankOf(saved)
  return { title: missing > 0 ? `${rank}Missing` : rank, missing }
}

/** A day is saved as its seed and actions. Replaying them gives the same day, or null if they are not valid. */
export type DayRecord = { seed: number; actions: readonly Action[] }

export function replay(record: DayRecord): Day | null {
  let day: Day | null = startDay(record.seed)
  for (const action of record.actions) {
    day = act(day, action)
    if (!day) return null
  }
  return day
}

import { between, next, type Random } from './random'

/** The rules of one haggle. Plain functions with no screen code, so they can be simulated. */

export const tactics = ['defect', 'otherShop', 'friend', 'broke', 'regular', 'praise'] as const
export type Tactic = (typeof tactics)[number]

/** What a seller's personality means for the rules. */
export type Temper = { weak: readonly Tactic[]; hates: readonly Tactic[] }

export type Move =
  | { type: 'offer'; price: number }
  | { type: 'tactic'; tactic: Tactic }
  | { type: 'walk' }
  | { type: 'accept' }

/** What just happened, so that the screen can choose the seller's words and face. */
export type Happened =
  | { type: 'greeting' }
  | { type: 'tactic'; tactic: Tactic; effect: 'hit' | 'neutral' | 'miss' }
  | { type: 'offer'; price: number; kind: 'insult' | 'first' | 'repeat' }
  | { type: 'calledBack' }
  | { type: 'deal' }
  | { type: 'left' }

export type Haggle = {
  /** The seller's secret lowest price. Show it only when the haggle is over. */
  floor: number
  opening: number
  ask: number
  oldPrices: readonly number[]
  patience: number
  fullPatience: number
  used: readonly Tactic[]
  walked: boolean
  turns: number
  offersInRow: number
  lastOffer: number
  /** Whether the seller's bluffing habit shows right now. */
  tell: boolean
  happened: Happened
  /** null while haggling. A null price means the player left without the item. */
  result: { price: number | null } | null
}

/** Starting values from prototype/simulate.mjs. src/engine/balance.test.ts guards them. */
export const rules = {
  floor: [0.8, 1.15], // compared with the fair price
  opening: [1.6, 2.3],
  patience: [4, 6],
  insultBelow: 0.6, // an offer under this share of the floor costs extra patience
  concession: 0.16, // share of the remaining room that a first offer removes
  offerFatigue: 0.5, // each further offer in a row works this much as well as the one before
  greed: 0.5, // the seller takes only offers this far above the floor, as a share of the room
  hit: 0.5,
  neutral: 0.15,
  missPatience: 2,
  bluffRoom: 0.2, // with at least this much room above the floor, "last price" is a bluff
  walkDrop: 0.55,
  walkDropTooEarly: 0.2, // in the first two turns nobody believes you
  tellWhenBluffing: 0.8,
  tellWhenHonest: 0.15,
} as const

export const roundPrice = (price: number) => Math.round(price / 10) * 10

const isBluffing = (h: Haggle) => (h.ask - h.floor) / h.floor >= rules.bluffRoom

/** When patience is gone, the price is final: take it or leave it. */
export const isFinal = (h: Haggle) => h.patience === 0

export function startHaggle(fairPrice: number, random: Random): Haggle {
  const floor = roundPrice(fairPrice * between(random, rules.floor))
  const opening = roundPrice(fairPrice * between(random, rules.opening))
  const patience = Math.round(between(random, rules.patience))
  return {
    floor,
    opening,
    ask: opening,
    oldPrices: [],
    patience,
    fullPatience: patience,
    used: [],
    walked: false,
    turns: 0,
    offersInRow: 0,
    lastOffer: 0,
    tell: false,
    happened: { type: 'greeting' },
    result: null,
  }
}

/** Whether the rules allow a move. Saved games are checked with this too. */
export function canPlay(h: Haggle, move: Move, money: number): boolean {
  if (h.result) return false
  switch (move.type) {
    case 'walk':
      return true
    case 'accept':
      return h.ask <= money
    case 'tactic':
      return !isFinal(h) && tactics.includes(move.tactic) && !h.used.includes(move.tactic)
    case 'offer':
      return !isFinal(h) && Number.isInteger(move.price) && move.price > 0 && move.price <= Math.min(h.ask, money)
    default:
      return false
  }
}

export function play(h: Haggle, move: Move, temper: Temper, random: Random): Haggle {
  const room = h.ask - h.floor
  const turn = { ...h, turns: h.turns + 1, offersInRow: move.type === 'offer' ? h.offersInRow + 1 : 0 }
  const end = (price: number | null): Haggle => ({
    ...turn,
    tell: false,
    happened: { type: price === null ? 'left' : 'deal' },
    result: { price },
  })

  /** The seller lowers the price, loses patience and maybe gives themselves away. */
  const answer = (drop: number, cost: number, happened: Happened, changes: Partial<Haggle> = {}): Haggle => {
    const ask = Math.max(h.floor, roundPrice(h.ask - drop))
    const after: Haggle = {
      ...turn,
      ...changes,
      ask,
      oldPrices: ask === h.ask ? h.oldPrices : [...h.oldPrices, h.ask],
      patience: Math.max(0, h.patience - cost),
      happened,
    }
    const shows = next(random) < (isBluffing(after) ? rules.tellWhenBluffing : rules.tellWhenHonest)
    return { ...after, tell: shows && !isFinal(after) }
  }

  switch (move.type) {
    case 'accept':
      return end(h.ask)
    case 'walk': {
      if (h.walked || isFinal(h) || !isBluffing(h)) return end(null)
      const drop = room * (turn.turns <= 2 ? rules.walkDropTooEarly : rules.walkDrop)
      return answer(drop, 1, { type: 'calledBack' }, { walked: true })
    }
    case 'tactic': {
      const { tactic } = move
      const effect = temper.weak.includes(tactic) ? 'hit' : temper.hates.includes(tactic) ? 'miss' : 'neutral'
      const drop = effect === 'hit' ? room * rules.hit : effect === 'neutral' ? room * rules.neutral : 0
      return answer(drop, effect === 'miss' ? rules.missPatience : 1, { type: 'tactic', tactic, effect }, { used: [...h.used, tactic] })
    }
    case 'offer': {
      const { price } = move
      if (price >= h.floor + room * rules.greed) return end(price)
      const raised = price > h.lastOffer
      const drop = raised ? (h.ask - Math.max(price, h.floor)) * rules.concession * rules.offerFatigue ** (turn.offersInRow - 1) : 0
      const insult = price < h.floor * rules.insultBelow
      const kind = insult ? 'insult' : turn.offersInRow > 1 ? 'repeat' : 'first'
      return answer(drop, insult ? 2 : 1, { type: 'offer', price, kind }, { lastOffer: price })
    }
  }
}

/** The share of the possible saving that the player won, from 0 to 1. Leaving without the item is 0. */
export function savedShare(h: Haggle): number {
  const price = h.result?.price
  if (price === null || price === undefined) return 0
  return Math.min(1, (h.opening - price) / (h.opening - h.floor))
}

export type Rank = 'lion' | 'fox' | 'sheep'

/** The same limits for one haggle and for a whole day. */
export const rankOf = (share: number): Rank => (share >= 0.75 ? 'lion' : share >= 0.45 ? 'fox' : 'sheep')

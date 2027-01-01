import { describe, expect, it } from 'vitest'
import { sellers } from '../content/sellers'
import { act, currentStop, judge, startDay, titles, type Action, type Day, type Title } from './day'
import { isFinal, tactics, savedShare, startHaggle, play, type Haggle, type Move, type Temper } from './haggle'
import { next, type Random } from './random'

/**
 * Plays thousands of haggles in different styles. Reading the seller must win,
 * because that is the fun part. The targets are in docs/prd.md, section 4.8.
 */
type Player = (h: Haggle, temper: Temper, random: Random) => Move

const offer = (price: number): Move => ({ type: 'offer', price: Math.round(price) })
const accept: Move = { type: 'accept' }
const unused = (h: Haggle) => tactics.filter((tactic) => !h.used.includes(tactic))
const any = <T,>(list: readonly T[], random: Random) => list[Math.floor(next(random) * list.length)]

const players = {
  paysFirstPrice: () => accept,
  splitsDifference: (h) => (h.turns >= 3 ? accept : offer((h.ask + (h.lastOffer || h.opening * 0.4)) / 2)),
  numbersOnly: (h) => offer(Math.min(h.ask, h.lastOffer ? h.lastOffer * 1.12 : h.opening * 0.4)),
  walksAtOnce: (h) => (h.walked ? accept : { type: 'walk' }),
  randomTactics: (h, _, random) => {
    const tactic = any(unused(h), random)
    return h.turns >= 3 || !tactic ? accept : { type: 'tactic', tactic }
  },
  beginner: (h, temper, random) => {
    const weak = unused(h).filter((tactic) => temper.weak.includes(tactic))
    const tactic = any(weak.length > 0 && next(random) < 0.5 ? weak : unused(h), random)
    if (h.patience > 2 && tactic) return { type: 'tactic', tactic }
    return h.tell && !h.walked && next(random) < 0.5 ? { type: 'walk' } : accept
  },
  goodReader: (h, temper) => {
    if (h.patience <= 1) return accept
    const tactic = unused(h).find((unusedTactic) => temper.weak.includes(unusedTactic))
    if (tactic) return { type: 'tactic', tactic }
    if (h.tell && !h.walked) return { type: 'walk' }
    return offer(Math.min(h.ask, Math.max(h.lastOffer * 1.05, h.ask * 0.9)))
  },
} satisfies Record<string, Player>

function averageSaved(player: Player, temper: Temper, rounds = 4000): number {
  const random: Random = { state: 7 }
  let total = 0
  for (let round = 0; round < rounds; round++) {
    let h = startHaggle(1000, random)
    while (!h.result) h = play(h, isFinal(h) ? accept : player(h, temper, random), temper, random)
    total += savedShare(h)
  }
  return total / rounds
}

const overall = (player: Player) => sellers.reduce((sum, seller) => sum + averageSaved(player, seller), 0) / sellers.length

describe('balance', () => {
  it.each([
    ['paysFirstPrice', 0, 0],
    ['walksAtOnce', 0.1, 0.4],
    ['numbersOnly', 0.2, 0.4],
    ['splitsDifference', 0.2, 0.4],
    ['randomTactics', 0.45, 0.6],
    ['beginner', 0.6, 0.75],
    ['goodReader', 0.75, 0.9],
  ] as const)('%s saves between %d and %d', (name, low, high) => {
    const saved = overall(players[name])
    expect(saved).toBeGreaterThanOrEqual(low)
    expect(saved).toBeLessThanOrEqual(high)
  })

  it.each(sellers.map((seller) => [seller.id, seller] as const))('rewards reading %s', (_, seller) => {
    expect(averageSaved(players.goodReader, seller)).toBeGreaterThan(averageSaved(players.randomTactics, seller) + 0.15)
  })
})

/** Plays whole days, where money can run out. */
function playDays(player: Player, days = 600) {
  const random: Random = { state: 11 }
  const found: Partial<Record<Title, number>> = {}
  let missing = 0
  for (let seed = 1; seed <= days; seed++) {
    let day: Day = startDay(seed)
    while (day.phase !== 'home') {
      const { haggle, seller } = currentStop(day)
      const wish: Action =
        day.phase === 'list' || haggle.result ? { type: 'next' } : isFinal(haggle) ? accept : player(haggle, seller, random)
      // A player who cannot afford the move leaves.
      const after = act(day, wish) ?? act(day, { type: 'walk' })
      if (!after) throw new Error('The player is stuck')
      day = after
    }
    const result = judge(day)
    missing += result.missing
    found[result.title] = (found[result.title] ?? 0) + 1
  }
  return { missing: missing / days, found }
}

describe('a whole day', () => {
  it('lets a good reader afford nearly everything', () => {
    expect(playDays(players.goodReader).missing).toBeLessThan(0.75)
  })

  it('leaves a player who always pays the first price without some items', () => {
    expect(playDays(players.paysFirstPrice).missing).toBeGreaterThan(1)
  })

  it('usually makes a good reader the lion and a beginner the fox', () => {
    const good = playDays(players.goodReader).found
    expect((good.lion ?? 0) + (good.lionMissing ?? 0)).toBeGreaterThan(300)
    const beginner = playDays(players.beginner).found
    expect((beginner.fox ?? 0) + (beginner.foxMissing ?? 0)).toBeGreaterThan(300)
  })

  it('makes every title possible to earn', () => {
    const oneTactic: Player = (h, _, random) => {
      const tactic = any(unused(h), random)
      return h.turns > 0 || !tactic ? accept : { type: 'tactic', tactic }
    }
    const leaves: Player = () => ({ type: 'walk' })
    const styles = [...Object.values(players), oneTactic, leaves]
    const earned = new Set(styles.flatMap((player) => Object.keys(playDays(player, 300).found)))
    expect([...earned].sort()).toEqual([...titles].sort())
  })
})

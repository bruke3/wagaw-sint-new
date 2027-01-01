import { describe, expect, it } from 'vitest'
import { canPlay, play, savedShare, startHaggle, type Haggle, type Temper } from './haggle'

const temper: Temper = { weak: ['friend'], hates: ['broke'] }
const random = () => ({ state: 1 })
const plenty = 100_000
const fresh: Haggle = {
  ...startHaggle(1000, random()),
  floor: 1000,
  opening: 2000,
  ask: 2000,
  patience: 5,
  fullPatience: 5,
}

describe('one haggle', () => {
  it('starts with a round price above the secret limit', () => {
    for (let state = 1; state < 500; state++) {
      const h = startHaggle(1000, { state })
      expect(h.opening).toBeGreaterThan(h.floor)
      expect(h.opening % 10).toBe(0)
      expect(h.patience).toBeGreaterThanOrEqual(4)
      expect(h.patience).toBeLessThanOrEqual(6)
    }
  })

  it('halves the room when a tactic suits the seller', () => {
    const h = play(fresh, { type: 'tactic', tactic: 'friend' }, temper, random())
    expect(h).toMatchObject({ ask: 1500, patience: 4, oldPrices: [2000], happened: { effect: 'hit' } })
  })

  it('costs extra patience and lowers nothing when a tactic annoys the seller', () => {
    const h = play(fresh, { type: 'tactic', tactic: 'broke' }, temper, random())
    expect(h).toMatchObject({ ask: 2000, patience: 3, oldPrices: [], happened: { effect: 'miss' } })
  })

  it('allows each tactic once', () => {
    const h = play(fresh, { type: 'tactic', tactic: 'friend' }, temper, random())
    expect(canPlay(h, { type: 'tactic', tactic: 'friend' }, plenty)).toBe(false)
  })

  it('sells at once for an offer halfway above the limit', () => {
    expect(play(fresh, { type: 'offer', price: 1500 }, temper, random()).result).toEqual({ price: 1500 })
    expect(play(fresh, { type: 'offer', price: 1490 }, temper, random()).result).toBeNull()
  })

  it('makes every further offer in a row work less', () => {
    const first = play(fresh, { type: 'offer', price: 1000 }, temper, random())
    const second = play(first, { type: 'offer', price: 1010 }, temper, random())
    expect(2000 - first.ask).toBeGreaterThan(first.ask - second.ask)
  })

  it('treats a very low offer as an insult', () => {
    expect(play(fresh, { type: 'offer', price: 500 }, temper, random())).toMatchObject({ patience: 3, happened: { kind: 'insult' } })
  })

  it('calls the player back once while bluffing, and then lets them go', () => {
    const back = play(fresh, { type: 'walk' }, temper, random())
    expect(back).toMatchObject({ walked: true, result: null, happened: { type: 'calledBack' } })
    expect(play(back, { type: 'walk' }, temper, random()).result).toEqual({ price: null })
  })

  it('believes a walk more after some haggling', () => {
    const early = play(fresh, { type: 'walk' }, temper, random())
    const later = play({ ...fresh, turns: 2 }, { type: 'walk' }, temper, random())
    expect(later.ask).toBeLessThan(early.ask)
  })

  it('lets the player go when the price is already honest', () => {
    expect(play({ ...fresh, ask: 1100 }, { type: 'walk' }, temper, random()).result).toEqual({ price: null })
  })

  it('leaves only buying or leaving when patience is gone', () => {
    const h = { ...fresh, patience: 0 }
    expect(canPlay(h, { type: 'offer', price: 1900 }, plenty)).toBe(false)
    expect(canPlay(h, { type: 'tactic', tactic: 'friend' }, plenty)).toBe(false)
    expect(canPlay(h, { type: 'accept' }, plenty)).toBe(true)
    expect(canPlay(h, { type: 'walk' }, plenty)).toBe(true)
  })

  it('never lets the player spend more than they have', () => {
    expect(canPlay(fresh, { type: 'accept' }, 1999)).toBe(false)
    expect(canPlay(fresh, { type: 'offer', price: 1500 }, 1400)).toBe(false)
  })

  it('never goes under the secret limit', () => {
    for (let state = 1; state < 300; state++) {
      const generator = { state }
      let h: Haggle = { ...fresh, patience: 6 }
      for (const tactic of ['friend', 'defect', 'praise', 'regular', 'otherShop'] as const) h = play(h, { type: 'tactic', tactic }, temper, generator)
      expect(h.ask).toBeGreaterThanOrEqual(h.floor)
    }
  })

  it('scores the saving from nothing to everything', () => {
    expect(savedShare({ ...fresh, result: { price: 2000 } })).toBe(0)
    expect(savedShare({ ...fresh, result: { price: 1000 } })).toBe(1)
    expect(savedShare({ ...fresh, result: { price: null } })).toBe(0)
  })
})

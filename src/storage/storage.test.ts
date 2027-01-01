import { describe, expect, it } from 'vitest'
import { parseRoute } from '../app/route'
import { formatBirr } from '../content/money'
import { act, replay, startDay, stopsPerDay, type Action } from '../engine/day'
import { noProgress, parseProgress } from './progress'
import { defaultSettings, parseSettings } from './settings'

describe('saved settings', () => {
  it('restores the language', () => {
    expect(parseSettings('{"language":"en"}')).toEqual({ language: 'en' })
  })

  it.each([null, '', '{broken', 'null', '42', '[]', '{"language":"fr"}'])('uses defaults for %j', (saved) => {
    expect(parseSettings(saved)).toEqual(defaultSettings)
  })
})

describe('saved progress', () => {
  const actions: Action[] = [{ type: 'next' }, { type: 'tactic', tactic: 'friend' }, { type: 'walk' }]
  const progress = { day: { seed: 5, actions }, titles: ['fox'], met: ['talker'] }

  it('restores a day in progress exactly', () => {
    const saved = parseProgress(JSON.stringify(progress))
    expect(saved).toEqual(progress)
    expect(saved.day && replay(saved.day)).toEqual(replay({ seed: 5, actions }))
  })

  it.each([null, '', '{broken', '7', '[]'])('starts clean for %j', (saved) => {
    expect(parseProgress(saved)).toEqual(noProgress)
  })

  it.each([
    { seed: 'x', actions },
    { seed: 5, actions: 'no' },
    { seed: 5, actions: [null] },
    { seed: 5, actions: [{ type: 'fly' }] },
    { seed: 5, actions: [{ type: 'next' }, { type: 'fly' }] },
    { seed: 5, actions: [{ type: 'next' }, { type: 'offer', price: -5 }] },
    { seed: 5, actions: [{ type: 'next' }, { type: 'offer', price: '5' }] },
  ])('drops a damaged day but keeps the titles: %j', (day) => {
    expect(parseProgress(JSON.stringify({ ...progress, day }))).toEqual({ ...progress, day: null })
  })

  it('ignores titles and sellers that do not exist', () => {
    expect(parseProgress('{"titles":["fox","king"],"met":["nobody"]}')).toEqual({ day: null, titles: ['fox'], met: [] })
  })
})

describe('a day', () => {
  it('has different items and sellers at every stop', () => {
    for (let seed = 0; seed < 200; seed++) {
      const { stops } = startDay(seed)
      expect(new Set(stops.map((stop) => stop.item.id)).size).toBe(stopsPerDay)
      expect(new Set(stops.map((stop) => stop.seller.id)).size).toBe(stopsPerDay)
    }
  })

  it('takes the price from the money, and does not change the day it came from', () => {
    const before = act(startDay(3), { type: 'next' })!
    const copy = structuredClone(before)
    const after = act(before, { type: 'accept' })!
    expect(after.money).toBe(before.money - before.stops[0]!.haggle.ask)
    expect(before).toEqual(copy)
  })

  it('does not go on before the haggle is over', () => {
    expect(act(act(startDay(3), { type: 'next' })!, { type: 'next' })).toBeNull()
  })
})

describe('small helpers', () => {
  it.each([[0, '0'], [950, '950'], [2400, '2,400'], [1234567, '1,234,567']])('writes %d as %s', (amount, text) => {
    expect(formatBirr(amount)).toBe(text)
  })

  it.each([-1, 1.5, NaN])('refuses %d birr', (amount) => {
    expect(() => formatBirr(amount)).toThrow()
  })

  it.each([['#/market', 'market'], ['', 'home'], ['#/nowhere', 'home']])('reads the address %j as %s', (hash, route) => {
    expect(parseRoute(hash)).toBe(route)
  })
})

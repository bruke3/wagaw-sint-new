import { describe, expect, it } from 'vitest'
import { stopsPerDay, titles } from '../engine/day'
import { tactics } from '../engine/haggle'
import { items, type Text } from './items'
import { friendSays, tacticNames, tacticReactions, verdicts } from './lines'
import { sellers } from './sellers'

const spoken: [string, Text][] = [
  ...sellers.flatMap((s): [string, Text][] => [
    [`${s.id} greeting`, s.greeting],
    [`${s.id} bluff`, s.bluff],
    [`${s.id} firm`, s.firm],
  ]),
  ...tactics.flatMap((t) => Object.entries(tacticReactions[t]).map(([effect, r]): [string, Text] => [`${t} ${effect}`, r.words])),
  ...titles.flatMap((t): [string, Text][] => [[`${t} name`, verdicts[t].name], [`${t} mother`, verdicts[t].mother]]),
  ...Object.entries(friendSays).map(([effect, text]): [string, Text] => [`friend ${effect}`, text]),
  ...Object.entries(tacticNames),
]

describe('words', () => {
  it.each(spoken)('%s is short and complete in both languages', (_, text) => {
    expect(text.am).toMatch(/[\u1200-\u137F]/)
    expect(text.en).toMatch(/[a-z]/)
    expect(text.am.length).toBeLessThanOrEqual(80)
    expect(text.en.length).toBeLessThanOrEqual(80)
  })
})

describe('sellers', () => {
  it('fill a whole day', () => {
    expect(sellers.length).toBeGreaterThanOrEqual(stopsPerDay)
    expect(items.length).toBeGreaterThanOrEqual(stopsPerDay)
  })

  it('each have two weak spots, two annoyances and their own bluffing habit', () => {
    for (const { weak, hates } of sellers) expect(new Set([...weak, ...hates]).size).toBe(4)
    expect(new Set(sellers.map((s) => s.look.tell)).size).toBe(sellers.length)
  })

  it.each(tactics)('%s helps with two sellers and annoys two', (tactic) => {
    expect(sellers.filter((s) => s.weak.includes(tactic))).toHaveLength(2)
    expect(sellers.filter((s) => s.hates.includes(tactic))).toHaveLength(2)
  })
})

/**
 * Repeatable randomness (mulberry32). The same seed gives the same market day,
 * so a saved day can be replayed and a bug can be reproduced.
 */
export type Random = { state: number }

/** A number from 0 up to, but not including, 1. Moves the generator forward. */
export function next(random: Random): number {
  random.state = (random.state + 0x6d2b79f5) | 0
  let t = Math.imul(random.state ^ (random.state >>> 15), 1 | random.state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const between = (random: Random, [low, high]: readonly [number, number]) => low + next(random) * (high - low)

/** Takes `count` different entries in random order. */
export function pick<T>(random: Random, from: readonly T[], count: number): T[] {
  const left = [...from]
  const picked: T[] = []
  while (picked.length < count && left.length > 0) {
    picked.push(...left.splice(Math.floor(next(random) * left.length), 1))
  }
  return picked
}

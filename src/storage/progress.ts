import { replay, titles, type Action, type DayRecord, type Title } from '../engine/day'
import { sellers } from '../content/sellers'
import { isObject, parseJson, read, remove, write } from './store'

/** What the player has found so far, and the day in progress. */
export type Progress = {
  day: DayRecord | null
  titles: readonly Title[]
  /** Sellers the player has finished a haggle with. */
  met: readonly string[]
}

const key = 'wagaw.progress.v1'
export const noProgress: Progress = { day: null, titles: [], met: [] }

const known = <T extends string>(all: readonly T[], saved: unknown): T[] =>
  Array.isArray(saved) ? all.filter((id) => saved.includes(id)) : []

/** A day is kept only if replaying it works. That also rejects days from older, different rules. */
function parseDay(saved: unknown): DayRecord | null {
  if (!isObject(saved) || !Number.isInteger(saved.seed) || !Array.isArray(saved.actions)) return null
  if (!saved.actions.every(isObject) || saved.actions.length > 200) return null
  const record: DayRecord = { seed: saved.seed as number, actions: saved.actions as unknown as Action[] }
  return replay(record) ? record : null
}

export function parseProgress(saved: string | null): Progress {
  const data = parseJson(saved)
  if (!isObject(data)) return noProgress
  return {
    day: parseDay(data.day),
    titles: known(titles, data.titles),
    met: known(sellers.map((seller) => seller.id), data.met),
  }
}

export const loadProgress = () => parseProgress(read(key))
export const saveProgress = (progress: Progress) => write(key, progress)
export const deleteProgress = () => remove(key)

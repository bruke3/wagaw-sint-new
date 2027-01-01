import { useCallback, useEffect, useMemo, useState } from 'react'
import { act, currentStop, judge, replay, type Action } from '../engine/day'
import { deleteProgress, loadProgress, noProgress, saveProgress, type Progress } from '../storage/progress'

const add = <T,>(list: readonly T[], entry: T) => (list.includes(entry) ? list : [...list, entry])

/** The progress after an action, or the same progress when the rules do not allow it. */
function afterAction(progress: Progress, action: Action): Progress {
  const day = progress.day && replay(progress.day)
  const next = day && act(day, action)
  if (!next || !progress.day) return progress
  const stop = currentStop(next)
  return {
    day: { ...progress.day, actions: [...progress.day.actions, action] },
    met: stop.haggle.result ? add(progress.met, stop.seller.id) : progress.met,
    titles: next.phase === 'home' ? add(progress.titles, judge(next).title) : progress.titles,
  }
}

/** The day in progress and everything found so far, saved after every step. */
export function useMarket() {
  const [progress, setProgress] = useState(loadProgress)
  const day = useMemo(() => (progress.day ? replay(progress.day) : null), [progress.day])

  useEffect(() => {
    if (progress === noProgress) deleteProgress()
    else saveProgress(progress)
  }, [progress])

  const start = useCallback(() => {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1
    setProgress((before) => ({ ...before, day: { seed, actions: [] } }))
  }, [])
  const take = useCallback((action: Action) => setProgress((before) => afterAction(before, action)), [])
  const deleteAll = useCallback(() => setProgress(noProgress), [])

  return { day, titles: progress.titles, met: progress.met, start, take, deleteAll }
}

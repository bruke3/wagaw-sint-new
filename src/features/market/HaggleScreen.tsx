import { useEffect, useState } from 'react'
import { MarkerNumber } from '../../art/MarkerNumber'
import { tacticNames, sellerAnswer } from '../../content/lines'
import { formatBirr } from '../../content/money'
import { currentStop, type Action, type Day } from '../../engine/day'
import { canPlay, isFinal, tactics, type Haggle } from '../../engine/haggle'
import { buttonStyle } from '../../ui/button'
import type { ScreenProps } from '../../ui/ScreenProps'
import { HaggleResult } from './HaggleResult'
import { Stall } from './Stall'

/** The big reaction comes first. Then the face settles, and only then can the bluffing habit show. */
const reactionTime = 1700
const walkTime = 1600

type Props = ScreenProps & { day: Day; onAction: (action: Action) => void }

export function HaggleScreen({ t, language, day, onAction }: Props) {
  const { item, seller, haggle } = currentStop(day)
  const [settledTurn, setSettledTurn] = useState(haggle.turns)
  const [walking, setWalking] = useState(false)
  const reacting = settledTurn !== haggle.turns

  useEffect(() => {
    if (!reacting) return
    const timer = setTimeout(() => setSettledTurn(haggle.turns), reactionTime)
    return () => clearTimeout(timer)
  }, [reacting, haggle.turns])

  // Leaving the screen during the three steps cancels them.
  useEffect(() => {
    if (!walking) return
    const timer = setTimeout(() => {
      setWalking(false)
      onAction({ type: 'walk' })
    }, walkTime)
    return () => clearTimeout(timer)
  }, [walking, onAction])

  const answer = sellerAnswer(haggle, seller)
  return (
    <div className="screen">
      <div className="flex items-center gap-3 border-b-[5px] border-netela bg-blue px-3 py-1 text-white">
        <a href="#/home" aria-label={t.home} className="grid size-11 place-items-center">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-6" fill="currentColor">
            <path d="M12 2L1 12h3v9h6v-6h4v6h6v-9h3z" />
          </svg>
        </a>
        <h1 data-focus={haggle.result ? undefined : true} tabIndex={-1} className="flex-1 text-[clamp(14px,4.4vw,16px)] leading-tight">
          {t.position(item.name[language], day.current + 1, day.stops.length)}
        </h1>
        <p className="flex items-center gap-1.5">
          {t.money} <MarkerNumber value={day.money} size="20px" />
        </p>
      </div>
      <Stall t={t} language={language} item={item} seller={seller} haggle={haggle} reacting={reacting} walking={walking} />
      <div className="tibeb" />
      <div className="says">
        <p aria-live="polite">
          {walking ? t.walking : answer.words[language]}
          {!walking && !haggle.result && <span className="sr-only"> {formatBirr(haggle.ask)}</span>}
        </p>
      </div>
      {haggle.result ? (
        <HaggleResult t={t} language={language} day={day} onNext={() => onAction({ type: 'next' })} />
      ) : (
        <Moves t={t} language={language} haggle={haggle} money={day.money} hidden={walking} onAction={onAction} onWalk={() => setWalking(true)} />
      )}
    </div>
  )
}

type MovesProps = ScreenProps & {
  haggle: Haggle
  money: number
  /** Keeps the space, so nothing jumps while the player walks away. */
  hidden: boolean
  onAction: (action: Action) => void
  onWalk: () => void
}

function Moves({ t, language, haggle, money, hidden, onAction, onWalk }: MovesProps) {
  const step = haggle.opening < 1000 ? 20 : 50
  // 45% of the first price is never an insult, so the suggested offer is always safe.
  const [wish, setWish] = useState(() => Math.round((haggle.opening * 0.45) / step) * step)
  const most = Math.min(haggle.ask, money)
  const bid = Math.min(wish, most)
  const final = isFinal(haggle)
  const affordable = canPlay(haggle, { type: 'accept' }, money)

  return (
    <div className={`grid gap-2 bg-yellow px-3 pt-2.5 pb-3 ${hidden ? 'invisible' : ''}`}>
      {!final && (
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {tactics.map((tactic) => (
              <button
                key={tactic}
                type="button"
                disabled={!canPlay(haggle, { type: 'tactic', tactic }, money)}
                onClick={() => onAction({ type: 'tactic', tactic })}
                className="min-h-11 rounded-md bg-netela px-2.5 py-1 text-left text-[15px] leading-tight active:translate-y-[3px] disabled:bg-transparent disabled:text-[#5b3a10] disabled:line-through"
              >
                {tacticNames[tactic][language]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-[48px_1fr_48px_1.15fr] items-center gap-1.5">
            <button type="button" aria-label={t.less(step)} className={`${buttonStyle.plain} px-0 text-2xl`} onClick={() => setWish(Math.max(step, bid - step))}>
              −
            </button>
            <output aria-label={`${t.myOffer} ${formatBirr(bid)}`} className="grid place-items-center">
              <MarkerNumber value={bid} size="28px" />
            </output>
            <button type="button" aria-label={t.more(step)} className={`${buttonStyle.plain} px-0 text-2xl`} onClick={() => setWish(Math.min(most, bid + step))}>
              +
            </button>
            <button
              type="button"
              className={`${buttonStyle.move} px-2`}
              disabled={!canPlay(haggle, { type: 'offer', price: bid }, money)}
              onClick={() => onAction({ type: 'offer', price: bid })}
            >
              {t.offer}
            </button>
          </div>
        </>
      )}
      <div className="grid grid-cols-[1fr_1.6fr] gap-1.5">
        <button type="button" className={buttonStyle.plain} onClick={onWalk}>
          {t.walkAway}
        </button>
        <button
          type="button"
          className={`${final ? buttonStyle.main : buttonStyle.move} text-[16px] disabled:bg-transparent disabled:text-coffee`}
          disabled={!affordable}
          onClick={() => onAction({ type: 'accept' })}
        >
          {affordable ? t.buyFor(formatBirr(haggle.ask)) : t.cannotAfford}
        </button>
      </div>
    </div>
  )
}

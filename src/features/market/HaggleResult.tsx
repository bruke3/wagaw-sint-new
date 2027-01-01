import { MarkerNumber } from '../../art/MarkerNumber'
import { currentStop, type Day } from '../../engine/day'
import { rankOf, savedShare } from '../../engine/haggle'
import { buttonStyle } from '../../ui/button'
import type { ScreenProps } from '../../ui/ScreenProps'

type Props = ScreenProps & { day: Day; onNext: () => void }

/** Reveals the seller's secret limit, so the player learns something for the next one. */
export function HaggleResult({ t, language, day, onNext }: Props) {
  const { item, haggle } = currentStop(day)
  const price = haggle.result?.price ?? null
  const words = { lion: t.resultLion, fox: t.resultFox, sheep: t.resultSheep }[rankOf(savedShare(haggle))]
  const numbers = [
    { label: t.iPaid, value: price },
    { label: t.secretLimit, value: haggle.floor },
  ]
  return (
    <div className="grid gap-2.5 bg-yellow px-5 pt-3 pb-4">
      <h2 data-focus tabIndex={-1} className="text-[21px] leading-[1.3]">
        {price === null ? t.resultLeft(item.name[language]) : words}
      </h2>
      {price === null && <p>{t.leftHint}</p>}
      <dl className="grid grid-cols-2 gap-3">
        {numbers.map(
          ({ label, value }) =>
            value !== null && (
              <div key={label}>
                <dt className="text-[14px]">{label}</dt>
                <dd className="mt-1">
                  <MarkerNumber value={value} size="34px" />
                </dd>
              </div>
            ),
        )}
      </dl>
      <button type="button" className={buttonStyle.main} onClick={onNext}>
        {day.current === day.stops.length - 1 ? t.goHome : t.continue}
      </button>
    </div>
  )
}

import { looks } from '../../art/looks'
import { MarkerNumber } from '../../art/MarkerNumber'
import { Person } from '../../art/Person'
import { currentStop, type Day } from '../../engine/day'
import { buttonStyle } from '../../ui/button'
import type { ScreenProps } from '../../ui/ScreenProps'

type Props = ScreenProps & { day: Day; onNext: () => void }

/** The mother's shopping list, seen before every seller. */
export function ListScreen({ t, language, day, onNext }: Props) {
  return (
    <div className="screen list wall px-[18px]">
      <div className="peek">
        <Person look={looks.mother} mood="angry" />
      </div>
      <div className="bg-netela">
        <div className="tibeb" />
        <div className="px-[18px] pt-3 pb-1.5">
          <h1 data-focus tabIndex={-1} className="mb-1.5 text-[20px] leading-[1.35]">
            {t.listTitle}
          </h1>
          <ul>
            {day.stops.map(({ item, neighborPaid, haggle: { result } }) => (
              <li key={item.id} className="flex items-center justify-between gap-3 border-t border-[#a9c4e6] py-1.5 leading-snug">
                <span>
                  <span className={`font-extrabold ${result ? 'line-through decoration-[3px]' : ''}`}>{item.name[language]}</span>
                  <span className="block text-[14px]">
                    {!result ? t.neighborPaid : result.price === null ? t.leftBehind : t.bought}
                  </span>
                </span>
                {result?.price !== null && <MarkerNumber value={result?.price ?? neighborPaid} size="25px" />}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-auto flex items-center justify-between py-2.5 text-white">
        {t.moneyLeft} <MarkerNumber value={day.money} size="29px" />
      </p>
      <button type="button" className={`${buttonStyle.main} mb-4`} onClick={onNext}>
        {t.goTo(currentStop(day).item.name[language])}
      </button>
    </div>
  )
}

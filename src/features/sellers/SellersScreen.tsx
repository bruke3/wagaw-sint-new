import { Person } from '../../art/Person'
import { tacticNames, verdicts } from '../../content/lines'
import { sellers } from '../../content/sellers'
import type { Title } from '../../engine/day'
import { ScreenTop } from '../../ui/ScreenTop'
import type { ScreenProps } from '../../ui/ScreenProps'

const backgrounds = ['bg-green', 'bg-yellow', 'bg-blue', 'bg-red'] as const

type Props = ScreenProps & { met: readonly string[]; titles: readonly Title[] }

/** What the player has learned about each seller, and the titles from the mother. */
export function SellersScreen({ t, language, met, titles }: Props) {
  return (
    <div className="screen bg-netela">
      <ScreenTop t={t} title={t.sellers} />
      <div className="px-4 pb-5">
        <p>{t.sellersHint}</p>
        <ul className="mt-2.5 grid grid-cols-2 gap-x-2.5 gap-y-4">
          {sellers.map((seller, index) => {
            const known = met.includes(seller.id)
            return (
              <li key={seller.id}>
                <div className={`flex h-[132px] justify-center overflow-hidden ${backgrounds[index % backgrounds.length]}`}>
                  <Person look={seller.look} mood={known ? 'tell' : 'calm'} className={`mt-2 h-[146px] flex-none ${known ? '' : 'brightness-0 opacity-45'}`} />
                </div>
                <h2 className="pt-1.5">{known ? seller.name[language] : t.notMet}</h2>
                <p className="text-[14px] leading-snug">{known ? seller.habit[language] : t.lookForThem}</p>
                {known && (
                  <p className="mt-1 text-[14px] leading-snug">
                    {t.works} {seller.weak.map((tactic) => `«${tacticNames[tactic][language]}»`).join(' ')}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
        <h2 className="mt-7 text-[21px]">
          {t.titles} {titles.length}/{Object.keys(verdicts).length}
        </h2>
        {titles.length === 0 ? (
          <p>{t.noTitles}</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {titles.map((title) => (
              <li key={title} className="bg-cardboard px-3 py-2 font-extrabold">
                {verdicts[title].name[language]}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

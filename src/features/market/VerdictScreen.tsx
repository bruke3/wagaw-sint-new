import { useRef } from 'react'
import { Animal } from '../../art/Animal'
import { looks } from '../../art/looks'
import { MarkerNumber } from '../../art/MarkerNumber'
import { Person } from '../../art/Person'
import { verdicts } from '../../content/lines'
import { judge, type Day } from '../../engine/day'
import { buttonStyle } from '../../ui/button'
import type { ScreenProps } from '../../ui/ScreenProps'
import { Shout } from '../../ui/Shout'
import { ShareButton } from './ShareButton'
import { drawVerdict } from './verdictImage'

type Props = ScreenProps & { day: Day; onNewDay: () => void }

/** Home again. The mother judges the whole day. */
export function VerdictScreen({ t, language, day, onNewDay }: Props) {
  const screen = useRef<HTMLDivElement>(null)
  const verdict = verdicts[judge(day).title]
  const bad = verdict.animal === 'sheep'
  const wearsNetela = day.stops.some(({ item, haggle }) => item.id === 'netela' && typeof haggle.result?.price === 'number')

  async function draw() {
    const drawing = (selector: string) => {
      const svg = screen.current?.querySelector<SVGElement>(selector)
      if (!svg) throw new Error(`Nothing to draw at ${selector}`)
      return svg
    }
    return drawVerdict({
      shout: verdict.shout,
      title: verdict.name[language],
      quote: verdict.mother[language],
      moneyLabel: t.backToMom,
      tagline: t.tagline,
      bad,
      drawings: {
        mother: drawing('svg.person'),
        animal: drawing('.animal svg'),
        burst: drawing('.shout svg'),
        money: drawing('.money svg'),
      },
    })
  }

  return (
    <div ref={screen} className="screen bg-yellow">
      <div className={`mom ${bad ? 'bg-red' : 'wall'}`}>
        <Person look={looks.mother} mood={verdict.mood} className="person" />
        <Animal kind={verdict.animal} wearsNetela={wearsNetela} className="animal" />
        <Shout>{verdict.shout}</Shout>
      </div>
      <div className="cardboard z-10 mx-5 -mt-11 text-center">
        <h1 data-focus tabIndex={-1} className="text-[clamp(24px,4dvh,30px)] leading-tight">
          {verdict.name[language]}
        </h1>
      </div>
      <div className="grid gap-2.5 px-6 pt-2.5 pb-4 text-center">
        <p className="text-[17px] leading-snug">{verdict.mother[language]}</p>
        <p className="money flex items-center justify-center gap-3">
          {t.backToMom} <MarkerNumber value={day.money} size="29px" />
        </p>
        <ShareButton t={t} draw={draw} />
        <div className="grid grid-cols-[1.9fr_1fr] gap-2">
          <button type="button" className={buttonStyle.plain} onClick={onNewDay}>
            {t.newDay}
          </button>
          <a href="#/home" className={buttonStyle.plain}>
            {t.home}
          </a>
        </div>
      </div>
    </div>
  )
}

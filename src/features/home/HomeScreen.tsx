import { useEffect, useState } from 'react'
import { Taxi } from '../../art/Taxi'
import { buttonStyle } from '../../ui/button'
import type { ScreenProps } from '../../ui/ScreenProps'

const driveTime = 750 // The same as .taxi in styles.css.

type Props = ScreenProps & { inProgress: boolean; onGo: () => void }

export function HomeScreen({ t, inProgress, onGo }: Props) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!leaving) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onGo, still ? 0 : driveTime)
    return () => clearTimeout(timer)
  }, [leaving, onGo])

  return (
    <div className="screen home wall">
      <h1 data-focus tabIndex={-1} lang="am" className="painted-sign">
        ዋጋው <br />
        ስንት ነው?
      </h1>
      <Taxi leaving={leaving} className="min-h-0 w-full flex-1" />
      <div className="tibeb" />
      <div className="grid gap-2 bg-netela px-5 pt-3 pb-4">
        <p className="text-center">{t.tagline}</p>
        <button type="button" className={buttonStyle.main} disabled={leaving} onClick={() => setLeaving(true)}>
          {inProgress ? t.continue : t.start}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <a href="#/sellers" className={`${buttonStyle.plain} ring-2 ring-coffee ring-inset`}>
            {t.sellers}
          </a>
          <a href="#/settings" className={`${buttonStyle.plain} ring-2 ring-coffee ring-inset`}>
            {t.settings}
          </a>
        </div>
      </div>
    </div>
  )
}

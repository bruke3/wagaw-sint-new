import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { HomeScreen } from '../features/home/HomeScreen'
import { HaggleScreen } from '../features/market/HaggleScreen'
import { ListScreen } from '../features/market/ListScreen'
import { VerdictScreen } from '../features/market/VerdictScreen'
import { SellersScreen } from '../features/sellers/SellersScreen'
import { SettingsScreen } from '../features/settings/SettingsScreen'
import { currentStop } from '../engine/day'
import { labels, type Language } from '../i18n/labels'
import { defaultSettings, deleteSettings, loadSettings, saveSettings } from '../storage/settings'
import { useMarket } from './useMarket'
import { useRoute } from './useRoute'

/** Clicks this soon after a screen change were meant for the screen before it. */
const doubleTapTime = 350

export function App() {
  const route = useRoute()
  const { day, titles, met, start, take, deleteAll } = useMarket()
  const [{ language }, setSettings] = useState(loadSettings)
  const props = { t: labels[language], language }
  const main = useRef<HTMLElement>(null)

  // The market address shows one of several screens. Without a day there is nothing to play.
  const inProgress = day !== null && day.phase !== 'home'
  const place = route === 'market' ? (day?.phase ?? 'start') : route === 'home' ? 'start' : route
  const stopState = day && route === 'market' ? `${day.current} ${currentStop(day).haggle.result ? 'over' : 'open'}` : ''
  const screen = `${place} ${stopState}`
  const shown = useRef({ screen, since: 0 })

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  // On a new screen, move focus to its heading. Skipped on first load.
  useEffect(() => {
    if (shown.current.screen === screen) return
    shown.current = { screen, since: performance.now() }
    window.scrollTo(0, 0)
    main.current?.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true })
  }, [screen])

  /** Without this, a double tap on "Next" would also press "Buy", which then sits in the same place. */
  function stopDoubleTap(event: MouseEvent) {
    if (performance.now() - shown.current.since > doubleTapTime || shown.current.since === 0) return
    event.preventDefault()
    event.stopPropagation()
  }

  const goToMarket = useCallback(() => {
    if (!inProgress) start()
    window.location.hash = '#/market'
  }, [inProgress, start])

  function changeLanguage(next: Language) {
    setSettings({ language: next })
    saveSettings({ language: next })
  }

  return (
    <main ref={main} onClickCapture={stopDoubleTap} className="mx-auto max-w-[430px]">
      {place === 'start' && <HomeScreen {...props} inProgress={inProgress} onGo={goToMarket} />}
      {place === 'list' && day && <ListScreen {...props} day={day} onNext={() => take({ type: 'next' })} />}
      {place === 'haggle' && day && <HaggleScreen key={day.current} {...props} day={day} onAction={take} />}
      {place === 'home' && day && <VerdictScreen {...props} day={day} onNewDay={start} />}
      {place === 'sellers' && <SellersScreen {...props} met={met} titles={titles} />}
      {place === 'settings' && (
        <SettingsScreen
          {...props}
          onLanguage={changeLanguage}
          onDeleteAll={() => {
            deleteAll()
            deleteSettings()
            setSettings(defaultSettings)
          }}
        />
      )}
    </main>
  )
}

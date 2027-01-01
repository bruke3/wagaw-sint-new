import { useState } from 'react'
import type { Language } from '../../i18n/labels'
import { buttonStyle } from '../../ui/button'
import { ScreenTop } from '../../ui/ScreenTop'
import type { ScreenProps } from '../../ui/ScreenProps'

const languages: readonly { id: Language; name: string }[] = [
  { id: 'am', name: 'አማርኛ' },
  { id: 'en', name: 'English' },
]

const outlined = `${buttonStyle.plain} ring-2 ring-coffee ring-inset`

type Props = ScreenProps & { onLanguage: (language: Language) => void; onDeleteAll: () => void }

export function SettingsScreen({ t, language, onLanguage, onDeleteAll }: Props) {
  const [asking, setAsking] = useState(false)
  return (
    <div className="screen bg-netela">
      <ScreenTop t={t} title={t.settings} />
      <div className="grid gap-7 px-4 pt-2 pb-5">
        <section>
          <h2 className="mb-2 text-[18px]">{t.language}</h2>
          <div className="grid grid-cols-2 gap-2">
            {languages.map(({ id, name }) => (
              <button key={id} type="button" lang={id} aria-pressed={id === language} className={id === language ? buttonStyle.move : outlined} onClick={() => onLanguage(id)}>
                {name}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-[18px]">{t.savedData}</h2>
          <p className="mb-2">{asking ? t.deleteQuestion : t.savedHere}</p>
          {asking ? (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={outlined} onClick={() => setAsking(false)}>
                {t.cancel}
              </button>
              <button
                type="button"
                className={`${buttonStyle.move} bg-red`}
                onClick={() => {
                  setAsking(false)
                  onDeleteAll()
                }}
              >
                {t.deleteConfirm}
              </button>
            </div>
          ) : (
            <button type="button" className={`${outlined} w-full`} onClick={() => setAsking(true)}>
              {t.deleteAll}
            </button>
          )}
        </section>
      </div>
    </div>
  )
}

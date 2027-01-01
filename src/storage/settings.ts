import type { Language } from '../i18n/labels'
import { isObject, parseJson, read, remove, write } from './store'

export type Settings = { language: Language }

const key = 'wagaw.settings.v1'
export const defaultSettings: Settings = { language: 'am' }

/** Saved data is never trusted: anything missing or damaged becomes the default. */
export function parseSettings(saved: string | null): Settings {
  const data = parseJson(saved)
  if (!isObject(data)) return defaultSettings
  const { language } = data
  return { language: language === 'am' || language === 'en' ? language : defaultSettings.language }
}

export const loadSettings = () => parseSettings(read(key))
export const saveSettings = (settings: Settings) => write(key, settings)
export const deleteSettings = () => remove(key)

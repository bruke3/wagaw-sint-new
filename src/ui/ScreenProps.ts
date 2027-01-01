import type { Labels, Language } from '../i18n/labels'

/** What every screen needs: the labels, and the language for texts from src/content. */
export type ScreenProps = { t: Labels; language: Language }

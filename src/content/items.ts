import type { Language } from '../i18n/labels'

export type Text = Record<Language, string>

export type Item = {
  id: string
  name: Text
  /** A fair price in birr. Claude's guess: correct it here when Merkato prices change. */
  price: number
}

export const items = [
  { id: 'jebena', name: { am: 'ጀበና', en: 'Jebena' }, price: 350 },
  { id: 'umbrella', name: { am: 'ጃንጥላ', en: 'Umbrella' }, price: 400 },
  { id: 'netela', name: { am: 'ነጠላ', en: 'Netela' }, price: 1300 },
  { id: 'glasses', name: { am: 'የሻይ ብርጭቆ', en: 'Tea glasses' }, price: 300 },
  { id: 'blanket', name: { am: 'ብርድ ልብስ', en: 'Blanket' }, price: 1500 },
  { id: 'shoes', name: { am: 'ጫማ', en: 'Shoes' }, price: 1900 },
  { id: 'basin', name: { am: 'ሳፋ', en: 'Basin' }, price: 250 },
  { id: 'jerrycan', name: { am: 'ጀሪካን', en: 'Jerrycan' }, price: 200 },
  { id: 'mesob', name: { am: 'መሶብ', en: 'Mesob' }, price: 900 },
  { id: 'earphones', name: { am: 'ማዳመጫ', en: 'Earphones' }, price: 550 },
] as const satisfies readonly Item[]

export type ItemId = (typeof items)[number]['id']

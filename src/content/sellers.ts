import { looks } from '../art/looks'
import type { Look } from '../art/Person'
import type { Temper } from '../engine/haggle'
import type { Text } from './items'

export type Seller = Temper & {
  id: string
  name: Text
  look: Look
  /** The bluffing habit, in words for the collection. The drawing is look.tell. */
  habit: Text
  greeting: Text
  /** Said while the habit shows. */
  bluff: Text
  /** Said when it does not. */
  firm: Text
}

/**
 * Names describe personality only. Every tactic works well on two sellers and annoys two others.
 * The Amharic is Claude's draft, and a native speaker must read it before release.
 */
export const sellers: readonly Seller[] = [
  {
    id: 'talker',
    look: looks.talker,
    weak: ['friend', 'regular'],
    hates: ['broke', 'otherShop'],
    name: { am: 'ወሬኛው', en: 'The talker' },
    habit: { am: 'ሲዋሽ መነጽሩ ይንሸራተታል፣ «እውነቴን ነው» ይላል።', en: 'When bluffing, his glasses slip and he says “I’m telling the truth.”' },
    greeting: { am: 'ይሄንን ንግሥት ሳባ ብታየው ትቀና ነበር!', en: 'The Queen of Sheba would be jealous of this!' },
    bluff: { am: 'እውነቴን ነው፣ ከዚህ በታች አልችልም።', en: 'I’m telling the truth, I can’t go lower.' },
    firm: { am: 'ከዚህ በታች ኪሳራ ነው።', en: 'Any lower and I lose money.' },
  },
  {
    id: 'proud',
    look: looks.proud,
    weak: ['praise', 'regular'],
    hates: ['defect', 'otherShop'],
    name: { am: 'ኩሯ', en: 'The proud one' },
    habit: { am: 'ስትዋሽ ጆሮ ጌጧን ትነካለች፣ «በፍጹም» ትላለች።', en: 'When bluffing, she touches her earring and says “never.”' },
    greeting: { am: 'እዚህ ርካሽ ዕቃ የለም። ጥራት ብቻ።', en: 'Nothing here is cheap. Only quality.' },
    bluff: { am: 'ዋጋዬን አልቀይርም። በፍጹም!', en: 'I don’t change my price. Never!' },
    firm: { am: 'ይሄ ትክክለኛው ዋጋ ነው።', en: 'This is the right price.' },
  },
  {
    id: 'sleepy',
    look: looks.sleepy,
    weak: ['broke', 'defect'],
    hates: ['friend', 'praise'],
    name: { am: 'እንቅልፋሙ', en: 'The sleepy one' },
    habit: { am: 'ሲዋሽ በድንገት ይነቃል።', en: 'When bluffing, he suddenly wakes up.' },
    greeting: { am: 'እ...? ዋጋው? እዚያ ተጽፏል...', en: 'Hm...? The price? It’s written there...' },
    bluff: { am: 'ነቅቻለሁ! ከዚህ በታች የለም!', en: 'I’m awake! No lower!' },
    firm: { am: 'ከዚህ በታች... አይሆንም... ደከመኝ...', en: 'Lower... no... I’m tired...' },
  },
  {
    id: 'quick',
    look: looks.quick,
    weak: ['otherShop', 'defect'],
    hates: ['regular', 'broke'],
    name: { am: 'ችኩሏ', en: 'The one in a hurry' },
    habit: { am: 'ስትዋሽ አንዱ ቅንድቧ ይዘላል፣ «ሌላ ገዢ ደወለ» ትላለች።', en: 'When bluffing, one eyebrow jumps and “another buyer” calls.' },
    greeting: { am: 'ቶሎ ይወስኑ! ጊዜ የለኝም!', en: 'Decide fast! I have no time!' },
    bluff: { am: 'ሌላ ገዢ ደወለልኝ! ዋጋው ይሄ ነው!', en: 'Another buyer just called! This is the price!' },
    firm: { am: 'ሒሳቡን ሠራሁት። ከዚህ በታች አልችልም።', en: 'I did the math. I can’t go lower.' },
  },
  {
    id: 'newcomer',
    look: looks.newcomer,
    weak: ['friend', 'praise'],
    hates: ['defect', 'regular'],
    name: { am: 'አዲሱ ሻጭ', en: 'The new one' },
    habit: { am: 'ሲዋሽ ፊቱ ይቀላል፣ ቃላት ይምታታበታል።', en: 'When bluffing, his face turns red and he mixes up his words.' },
    greeting: { am: 'ዛሬ የመጀመሪያ ቀኔ ነው! ዋጋው... ይሄ ይመስለኛል።', en: 'It’s my first day! The price is... this, I think.' },
    bluff: { am: 'አለቃዬ... ማለቴ እኔ... አልችልም!', en: 'My boss... I mean, I... can’t!' },
    firm: { am: 'ከዚህ በታች ከሸጥኩ አለቃዬ ያባርረኛል።', en: 'If I sell lower, my boss will fire me.' },
  },
  {
    id: 'polite',
    look: looks.polite,
    weak: ['broke', 'otherShop'],
    hates: ['friend', 'praise'],
    name: { am: 'ይሉኝተኛዋ', en: 'The polite one' },
    habit: { am: 'ስትዋሽ ፈገግታዋ ይደርቃል፣ «ይቅርታ» ትደጋግማለች።', en: 'When bluffing, her smile freezes and she says sorry twice.' },
    greeting: { am: 'እንኳን ደህና መጡ! ዋጋው ትንሽ... ውድ ነው።', en: 'Welcome! The price is a little... high.' },
    bluff: { am: 'ይቅርታ፣ ይቅርታ! ከዚህ በታች ይከብደኛል!', en: 'Sorry, sorry! Lower is hard for me!' },
    firm: { am: 'አዝናለሁ፣ የመጨረሻዬ ይሄ ነው።', en: 'I’m afraid this is my limit.' },
  },
]

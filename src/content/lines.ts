import type { Mood } from '../art/Person'
import type { Title } from '../engine/day'
import { isFinal, rankOf, savedShare, type Rank, type Haggle, type Tactic } from '../engine/haggle'
import type { Text } from './items'
import { formatBirr } from './money'
import type { Seller } from './sellers'

/** What sellers, friends and the mother say. Amharic first, and a native speaker must check it. */

type Reaction = { words: Text; mood: Mood; shout: string }

const won = { mood: 'cry', shout: 'ወይኔ!' } as const
const surprised = { mood: 'shock', shout: 'እንዴ!' } as const
const annoyed = { mood: 'angry', shout: 'ኤጭ!' } as const

export const tacticNames: Record<Tactic, Text> = {
  defect: { am: 'ይሄ ምንድን ነው?', en: 'What is this?' },
  otherShop: { am: 'እዚያ ማዶ ይረክሳል', en: 'It’s cheaper over there' },
  friend: { am: 'ጓደኛዬን ልጠይቅ', en: 'Let me ask my friend' },
  broke: { am: 'ያለኝ ይሄ ብቻ ነው', en: 'This is all I have' },
  regular: { am: 'ደንበኛ እኮ ነኝ!', en: 'I’m a regular!' },
  praise: { am: 'ሲያምር!', en: 'How beautiful!' },
}

export const tacticReactions: Record<Tactic, Record<'hit' | 'neutral' | 'miss', Reaction>> = {
  defect: {
    hit: { ...won, words: { am: 'ውይ! አላየሁትም ነበር። እሺ፣ ልቀንስ።', en: 'Oh no! I hadn’t seen that. Fine, I’ll go lower.' } },
    neutral: { ...surprised, words: { am: 'ይሄ ጉድለት አይደለም፣ ዲዛይን ነው!', en: 'That’s not a defect. That’s the design!' } },
    miss: { ...annoyed, words: { am: 'የእኔ ዕቃ ጉድለት የለውም!', en: 'My goods have no defects!' } },
  },
  otherShop: {
    hit: { ...won, words: { am: 'እዚያ ማዶ? አይሂዱ! ልቀንስ!', en: 'Over there? Don’t go! I’ll go lower!' } },
    neutral: { ...surprised, words: { am: 'እዚያ ማዶ ያለው እኮ የውሸት ነው!', en: 'But the one over there is fake!' } },
    miss: { ...annoyed, words: { am: 'እዚያ ማዶ ያለው ወንድሜ ነው። ዕቃ የሚወስደው ከእኔ ነው!', en: 'That’s my brother’s shop. He gets his goods from me!' } },
  },
  friend: {
    hit: { ...won, words: { am: 'ሁለት ሆናችሁ መጣችሁብኝ! እሺ፣ ልቀንስ።', en: 'Two of you against me! Fine, I’ll go lower.' } },
    neutral: { ...surprised, words: { am: 'ጓደኛዎስ? ምንም አይገዛም?', en: 'And your friend? Not buying anything?' } },
    miss: { ...annoyed, words: { am: 'የሚገዛው ማን ነው? እርስዎ ወይስ ጓደኛዎ?', en: 'Who is buying? You or your friend?' } },
  },
  broke: {
    hit: { ...won, words: { am: 'አሳዘኑኝ! እሺ፣ ልቀንስ።', en: 'You’re breaking my heart! Fine, I’ll go lower.' } },
    neutral: { ...surprised, words: { am: 'ዛሬ ሁሉም ሰው እንደዚያ ነው ያለው!', en: 'Everybody has said that today!' } },
    miss: { ...annoyed, words: { am: 'ብር ሳይዙ መርካቶ መጡ? ለሽርሽር ነው?', en: 'You came to Merkato without money? Sightseeing?' } },
  },
  regular: {
    hit: { ...won, words: { am: 'ደንበኛ ገደለኝ! እሺ፣ ለእርስዎ ልቀንስ።', en: 'My regulars will finish me! Fine, less for you.' } },
    neutral: { ...surprised, words: { am: 'ደንበኛ? እስቲ ስሜ ማን ነው?', en: 'A regular? Then what’s my name?' } },
    miss: { ...annoyed, words: { am: 'ደንበኛ? ሱቁ የተከፈተው ዛሬ ነው!', en: 'A regular? This shop opened today!' } },
  },
  praise: {
    hit: { mood: 'joy', shout: 'አይደል?', words: { am: 'አፍዎ ማር ነው! እሺ፣ ልቀንስ።', en: 'Such sweet words! Fine, I’ll go lower.' } },
    neutral: { ...surprised, words: { am: 'ያምራል አይደል? ለዚህ ነው ውድ የሆነው!', en: 'Isn’t it? That’s why it’s expensive!' } },
    miss: { ...annoyed, words: { am: 'ካማረዎት ይክፈሉ!', en: 'If you like it, pay for it!' } },
  },
}

/** What the friend blurts out. Helpful, useless or a disaster. */
export const friendSays: Record<'hit' | 'neutral' | 'miss', Text> = {
  hit: { am: 'እኔ በግማሽ ገዛሁ!', en: 'I got mine for half!' },
  neutral: { am: 'ርቦኛል!', en: 'I’m hungry!' },
  miss: { am: 'ብር አለን እኮ!', en: 'But we have money!' },
}

const finalWords: Text = { am: 'ሻዬ አለቀ። የመጨረሻ ዋጋ ነው።', en: 'My tea is finished. Last price.' }

const join = (a: Text, b: Text): Text => ({ am: `${a.am} ${b.am}`, en: `${a.en} ${b.en}` })

function react(haggle: Haggle): Reaction {
  const { happened } = haggle
  switch (happened.type) {
    case 'greeting':
      return { mood: 'calm', shout: '', words: { am: '', en: '' } }
    case 'tactic':
      return tacticReactions[happened.tactic][happened.effect]
    case 'offer': {
      const price = formatBirr(happened.price)
      if (happened.kind === 'insult') {
        return { mood: 'shock', shout: 'እንዴ?!', words: { am: 'በዚህ ዋጋ ካርቶኑንም አልሸጥም!', en: 'I wouldn’t sell you the box for that!' } }
      }
      if (happened.kind === 'repeat') {
        return { ...annoyed, words: { am: 'ቁጥር ብቻ? ትንሽ እንጫወት እንጂ።', en: 'Only numbers? Let’s chat a little.' } }
      }
      return { mood: 'shock', shout: 'እንዴ?!', words: { am: `${price}?! ልጆቼ ምን ይብሉ?`, en: `${price}?! What will my children eat?` } }
    }
    case 'calledBack':
      return { mood: 'cry', shout: 'ኧረ ይምጡ!', words: { am: 'የት ይሄዳሉ? እንነጋገር እንጂ!', en: 'Where are you going? Let’s talk!' } }
    case 'left':
      return { ...annoyed, words: { am: 'እሺ፣ በሰላም ይሂዱ።', en: 'Alright. Go well.' } }
    case 'deal':
      return rankOf(savedShare(haggle)) === 'lion'
        ? { ...won, words: { am: 'ዛሬ ምሳ አልበላም። ይመችዎት።', en: 'No lunch for me today. Enjoy it.' } }
        : { mood: 'money', shout: 'ብር! ብር!', words: { am: 'ይመችዎት! ነገም ይምጡ! ከነገ ወዲያም!', en: 'Enjoy it! Come tomorrow! And the day after!' } }
  }
}

/** The seller's whole answer: a reaction, then what they claim about the price. */
export function sellerAnswer(haggle: Haggle, seller: Seller): Reaction {
  const reaction = react(haggle)
  if (haggle.happened.type === 'greeting') return { ...reaction, words: seller.greeting }
  if (haggle.result) return reaction
  const claim = isFinal(haggle) ? finalWords : haggle.tell ? seller.bluff : seller.firm
  return { ...reaction, words: join(reaction.words, claim) }
}

type Verdict = { name: Text; mother: Text; mood: Mood; shout: string; animal: Rank }

export const verdicts: Record<Title, Verdict> = {
  lion: { animal: 'lion', mood: 'joy', shout: 'እልልልል!', name: { am: 'የመርካቶ አንበሳ', en: 'The lion of Merkato' }, mother: { am: '«ልጄ! እኔ ብሄድ ግን በግማሽ እገዛው ነበር።»', en: '“My child! I’d have got it for half, though.”' } },
  lionMissing: { animal: 'lion', mood: 'calm', shout: 'እህህ...', name: { am: 'ቦርሳው የተቀደደ አንበሳ', en: 'A lion with a hole in the bag' }, mother: { am: '«ዋጋው ጥሩ ነው። የቀረውስ ዕቃ የት አለ?»', en: '“Good prices. And where is the rest?”' } },
  fox: { animal: 'fox', mood: 'calm', shout: 'እህህ...', name: { am: 'ብልጥ ቀበሮ', en: 'A clever fox' }, mother: { am: '«ደህና ነው። ጎረቤታችን ግን በርካሽ ገዝታለች።»', en: '“It’s alright. Our neighbor paid less, though.”' } },
  foxMissing: { animal: 'fox', mood: 'angry', shout: 'የቀረውስ?', name: { am: 'ግማሽ መንገድ የሄደ ቀበሮ', en: 'A fox who went halfway' }, mother: { am: '«ዝርዝሩን ያነበበው ማን ነው? በጉ?»', en: '“Who read the list? The sheep?”' } },
  sheep: { animal: 'sheep', mood: 'shock', shout: 'ወይኔ ልጄ!', name: { am: 'ዛሬ በጉ እኔ ነኝ', en: 'Today, I’m the sheep' }, mother: { am: '«ሻጮቹ ሰርግ ሊደግሱ ነው?»', en: '“Are the sellers paying for a wedding?”' } },
  sheepMissing: { animal: 'sheep', mood: 'shock', shout: 'ወይኔ ልጄ!', name: { am: 'ግማሽ ቦርሳ የያዘ በግ', en: 'A sheep with half a bag' }, mother: { am: '«ቦርሳው ለምን ቀለለ?»', en: '“Why is this bag so light?”' } },
  goldenSheep: { animal: 'sheep', mood: 'cry', shout: 'ወይኔ ብሬ!', name: { am: 'የወርቅ በግ', en: 'The golden sheep' }, mother: { am: '«መርካቶ ውስጥ የልጄ ፎቶ ተሰቅሏል አሉ።»', en: '“I hear they hung my child’s photo up in Merkato.”' } },
  emptyHanded: { animal: 'sheep', mood: 'angry', shout: 'ዕቃውስ?', name: { am: 'ባዶ እጄን መጣሁ', en: 'Came home empty-handed' }, mother: { am: '«ታዲያ መርካቶ የተሄደው ለምንድን ነው?»', en: '“Then what was the trip to Merkato for?”' } },
}

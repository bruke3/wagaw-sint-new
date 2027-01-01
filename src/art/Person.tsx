import type { SVGProps } from 'react'

export type Mood = 'calm' | 'tell' | 'shock' | 'cry' | 'angry' | 'money' | 'joy'
type Hair = 'short' | 'afro' | 'bun' | 'braids' | 'tufts' | 'shuruba'

/** How a seller gives away a bluff. The words change too, so the clue never depends on sight alone. */
export type TellKind = 'glasses' | 'earring' | 'awake' | 'eyebrow' | 'blush' | 'smile'

export type Look = {
  skin: string
  /** Neck, nose and eyelids. */
  shade: string
  blush: string
  hairColor: string
  browColor?: string
  hair: Hair
  top: string
  wrap?: 'netela' | 'gabi'
  cap?: string
  moustache?: boolean
  glasses?: boolean
  hoops?: boolean
  sleepy?: boolean
  straightMouth?: boolean
  tell?: TellKind
  /** Where the eyes rest: right, then down. */
  gaze?: readonly [number, number]
}

const dark = '#1d0f12'
const lips = '#6b1420'
const tongue = '#e8655f'
const netela = '#fffdf6'
const green = '#0a7540'
const yellow = '#fbc61a'
const red = '#d2231a'

/** Behind the head, then in front of it. */
const hairShapes: Record<Hair, readonly [string, string]> = {
  short: ['', 'M60 98C48 22 192 22 180 98C174 66 150 58 120 58S66 66 60 98'],
  afro: ['M46 112C4 60 44-8 120-8S236 60 194 112z', 'M62 92C66 56 90 48 120 48S174 56 178 92C186 30 54 30 62 92'],
  bun: ['M92 22a28 26 0 1 1 56 0a28 26 0 1 1-56 0', 'M58 108C42 20 198 20 182 108C176 68 152 50 120 48C88 50 64 68 58 108'],
  braids: ['M52 100C40 10 200 10 188 100L206 206H176L170 100H70L64 206H34z', 'M58 100C48 18 192 18 182 100C174 64 150 52 120 48C90 52 66 64 58 100'],
  tufts: ['M66 84C36 74 34 126 62 128zM174 84C204 74 206 126 178 128z', ''],
  shuruba: ['M56 84C20 110 18 190 62 196H178C222 190 220 110 184 84z', 'M58 104C38-12 202-12 182 104C176 70 152 52 120 50C88 52 64 70 58 104'],
}

const brows: Record<Mood, readonly [string, string]> = {
  calm: ['M76 74Q94 62 112 74', 'M128 74Q146 62 164 74'],
  tell: ['M76 70Q94 58 112 70', 'M128 70Q146 58 164 70'],
  shock: ['M72 60Q92 44 112 58', 'M128 58Q148 44 168 60'],
  cry: ['M72 84Q92 76 108 64', 'M132 64Q148 76 168 84'],
  angry: ['M72 66L112 84', 'M128 84L168 66'],
  money: ['M74 68Q94 54 112 66', 'M128 66Q146 54 166 68'],
  joy: ['M74 70Q94 56 112 68', 'M128 68Q146 56 166 70'],
}

function Eye({ x, look, mood }: { x: number; look: Look; mood: Mood }) {
  if (mood === 'joy' || mood === 'cry') {
    const [side, middle] = mood === 'cry' ? [98, 112] : [106, 84]
    return <path d={`M${x - 17} ${side}Q${x} ${middle} ${x + 17} ${side}`} fill="none" stroke={dark} strokeWidth="7" strokeLinecap="round" />
  }
  const closing = look.sleepy && mood === 'calm'
  const awake = mood === 'tell' && look.tell === 'awake'
  const [right, down] = mood === 'tell' ? (awake ? [0, 0] : [9, -4]) : mood === 'calm' ? (look.gaze ?? [0, 0]) : [0, 0]
  return (
    <>
      <circle cx={x} cy="100" r={mood === 'shock' || awake ? 23 : closing ? 15 : 18} fill="#fff" />
      {mood === 'money' ? (
        <text x={x} y="106" textAnchor="middle" fontSize="17" fontWeight="800" fill={green}>
          ብር
        </text>
      ) : (
        <circle cx={x + right} cy={100 + down} r={mood === 'shock' ? 5 : 8} fill={dark} />
      )}
      {closing && <path d={`M${x - 19} 101a19 19 0 0 1 38 0z`} fill={look.shade} />}
    </>
  )
}

function Mouth({ look, mood }: { look: Look; mood: Mood }) {
  switch (mood) {
    case 'calm':
      return look.straightMouth ? (
        <path d="M100 168h40" stroke={lips} strokeWidth="7" strokeLinecap="round" />
      ) : (
        <>
          <path d="M96 160Q120 190 144 160z" fill={lips} />
          <path d="M101 161h38l-5 7h-28z" fill="#fff" />
        </>
      )
    case 'tell':
      if (look.tell === 'smile') {
        return (
          <>
            <path d="M84 158h72q-4 22-36 22t-36-22z" fill="#fff" />
            <path d="M84 158h72q-4 22-36 22t-36-22zM102 159v17M120 159v21M138 159v17" fill="none" stroke={lips} strokeWidth="4" strokeLinejoin="round" />
          </>
        )
      }
      return <path d="M98 168q8-10 15 0t15 0 15 0" fill="none" stroke={lips} strokeWidth="6" strokeLinecap="round" />
    case 'shock':
      return (
        <>
          <ellipse cx="120" cy="174" rx="17" ry="22" fill={lips} />
          <path d="M107 160h26l-3 8h-20z" fill="#fff" />
          <ellipse cx="120" cy="189" rx="10" ry="6" fill={tongue} />
        </>
      )
    case 'cry':
      return (
        <>
          <path d="M92 184Q120 144 148 184z" fill={lips} />
          <path d="M104 184Q120 170 136 184z" fill={tongue} />
        </>
      )
    case 'angry':
      return <path d="M98 176Q120 158 142 176" fill="none" stroke={lips} strokeWidth="8" strokeLinecap="round" />
    case 'money':
      return (
        <>
          <path d="M88 158Q120 204 152 158z" fill={lips} />
          <path d="M94 159h52l-7 10h-38z" fill="#fff" />
          <path d="M128 160h9v9h-9z" fill={yellow} />
        </>
      )
    case 'joy':
      return (
        <>
          <path d="M86 156Q120 212 154 156z" fill={lips} />
          <path d="M92 157h56l-7 9h-42z" fill="#fff" />
          <path d="M104 183Q120 168 136 183Q120 196 104 183" fill={tongue} />
        </>
      )
  }
}

/** One arm up, with the hand on the head. */
function RaisedArm({ look }: { look: Look }) {
  return (
    <g fill="none" stroke={look.skin} strokeLinecap="round">
      <path d="M34 262C2 214 8 130 40 92" stroke={look.wrap ? netela : look.top} strokeWidth="34" strokeLinecap="butt" />
      <path d="M26 116l22-38" strokeWidth="26" />
      <path d="M46 76l10-24M54 78l20-18M58 88l22-8" strokeWidth="11" />
    </g>
  )
}

type Props = SVGProps<SVGSVGElement> & { look: Look; mood?: Mood }

/** A cartoon person. The mood changes the whole face. Decoration only: the words carry the meaning. */
export function Person({ look, mood = 'calm', className = '', ...svg }: Props) {
  const [back, front] = hairShapes[look.hair]
  const chin = mood === 'shock' ? 206 : 192
  const habit = mood === 'tell' ? look.tell : undefined
  const blushing = habit === 'blush'
  const ears = blushing ? '#c8402f' : look.skin
  const cheek = { ry: blushing ? 14 : 9, rx: blushing ? 20 : 13, fill: blushing ? '#d2402f' : look.blush }
  const moustacheTip = mood === 'cry' ? 176 : mood === 'shock' || mood === 'money' ? 128 : 150

  return (
    <svg viewBox="0 0 240 260" aria-hidden="true" className={`mood-${mood} ${className}`} {...svg}>
      <path d={back} fill={look.hairColor} />
      <path d="M8 262C12 212 58 196 120 196S228 212 232 262z" fill={look.top} />
      {look.wrap === 'netela' && (
        <>
          <path d="M8 262C12 212 58 196 98 196L156 262z" fill={netela} />
          <path d="M98 196l58 66h-32L74 199z" fill={red} />
          <path d="M93 201l54 61h-10L84 202z" fill={yellow} />
          <path d="M84 202l53 60h-8L77 203z" fill={green} />
        </>
      )}
      {look.wrap === 'gabi' && (
        <>
          <path d="M8 262C12 212 58 196 92 198L120 262zM232 262C228 212 182 196 148 198L120 262z" fill={netela} />
          <path d="M92 198l28 64h-16L80 199zM148 198l-28 64h16l24-63z" fill={red} />
        </>
      )}
      <path d="M98 172h44v32c-10 16-34 16-44 0z" fill={look.shade} />
      <circle cx="58" cy="110" r="15" fill={ears} />
      <circle cx="182" cy="110" r="15" fill={ears} />
      {look.hoops && <path d="M41 138a13 13 0 1 0 26 0a13 13 0 1 0-26 0M173 138a13 13 0 1 0 26 0a13 13 0 1 0-26 0" fill="none" stroke={yellow} strokeWidth="5" />}
      <path d={`M60 98C56 30 184 30 180 98C183 154 162 ${chin} 120 ${chin}S57 154 60 98`} fill={look.skin} />
      <path d={front} fill={look.hairColor} />
      {look.hair === 'shuruba' && (
        <path d="M120 46V22M103 48L98 25M137 48L142 25M87 55L79 35M153 55L161 35M73 67L66 52M167 67L174 52" stroke="#8a5f4d" strokeWidth="4" strokeLinecap="round" />
      )}
      <ellipse cx="78" cy="136" {...cheek} />
      <ellipse cx="162" cy="136" {...cheek} />
      <Eye x={95} look={look} mood={mood} />
      <Eye x={145} look={look} mood={mood} />
      {look.hoops && mood !== 'cry' && mood !== 'joy' && (
        <path d="M78 90l-10-7M76 98l-11-2M162 90l10-7M164 98l11-2" stroke={dark} strokeWidth="5" strokeLinecap="round" />
      )}
      <g fill="none" stroke={look.browColor ?? look.hairColor} strokeWidth={look.hoops ? 7 : 11} strokeLinecap="round">
        <path d={brows[mood][0]} />
        <path d={brows[mood][1]} transform={habit === 'eyebrow' ? 'translate(8 -58) rotate(14 146 66)' : undefined} />
      </g>
      <Mouth look={look} mood={mood} />
      <path d="M120 100c-7 16-24 24-20 38 4 11 36 11 40 0 4-14-13-22-20-38" fill={look.shade} />
      {look.moustache && (
        <path
          d={`M120 143C102 133 78 142 56 ${moustacheTip}C74 166 106 166 120 153C134 166 166 166 184 ${moustacheTip}C162 142 138 133 120 143`}
          fill={look.browColor ?? look.hairColor}
        />
      )}
      {look.glasses && (
        <g className={`part ${habit === 'glasses' ? 'slipped' : ''}`} fill="none" stroke={dark} strokeWidth="6">
          <circle cx="95" cy="100" r="24" />
          <circle cx="145" cy="100" r="24" />
          <path d="M118 96q2-3 4 0M71 96l-14-4M169 96l14-4" />
        </g>
      )}
      {look.cap && (
        <g className="part hat">
          <path d="M56 76C50 6 178-2 186 64L220 78C184 82 92 62 56 76" fill={look.cap} />
          <path d="M57 70C92 54 150 54 187 62l1 8C150 62 92 62 56 78z" fill={dark} opacity=".35" />
        </g>
      )}
      {habit === 'earring' && (
        <g fill="none" stroke={look.skin} strokeLinecap="round">
          <path d="M232 262Q236 214 212 176" stroke={look.top} strokeWidth="34" strokeLinecap="butt" />
          <path d="M214 184l-8-20" strokeWidth="26" />
          <path d="M200 156l-10-16M210 150l-4-20" strokeWidth="10" />
        </g>
      )}
      {(habit === 'glasses' || blushing) && <path d="M194 62c-8 12-11 17-11 22a11 11 0 0 0 22 0c0-5-3-10-11-22" fill="#7cc8f4" />}
      {mood === 'cry' && <path d="M86 114v62M154 114v62" stroke="#7cc8f4" strokeWidth="10" strokeDasharray="9 7" />}
      {mood === 'angry' && (
        <path d="M34 92q-12-8-4-18t-4-18M206 92q12-8 4-18t4-18" fill="none" stroke={netela} strokeWidth="7" strokeLinecap="round" />
      )}
      {(mood === 'shock' || mood === 'cry') && (
        <>
          <RaisedArm look={look} />
          <g transform="translate(240 0) scale(-1 1)">
            <RaisedArm look={look} />
          </g>
        </>
      )}
    </svg>
  )
}

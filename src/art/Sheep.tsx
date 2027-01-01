import type { SVGProps } from 'react'
import { netelaWrap } from './netelaWrap'

export type SheepMood = 'calm' | 'aside' | 'shock' | 'laugh'
type Props = SVGProps<SVGSVGElement> & { mood?: SheepMood; wearsNetela?: boolean }

/** The witness at every stall. In Amharic, a sheep is someone who is easy to fool. */
export function Sheep({ mood = 'calm', wearsNetela, ...svg }: Props) {
  const openMouth = mood === 'laugh' || mood === 'shock'
  const aside = mood === 'aside' ? -5 : 0
  return (
    <svg viewBox="0 0 120 132" aria-hidden="true" {...svg}>
      <path d="M8 96a26 26 0 0 1 52-8 26 26 0 0 1 52 8v40H8z" fill="#f4ecdc" />
      {wearsNetela && netelaWrap}
      <path d="M30 54C4 44 0 62 8 70c8 6 18 0 24-6zM90 54c26-10 30 8 22 16-8 6-18 0-24-6z" fill="#7a5137" />
      <path d="M32 44C32 26 88 26 88 44C92 84 80 104 60 104S28 84 32 44" fill="#a3714f" />
      <g fill="#f4ecdc">
        <circle cx="38" cy="32" r="14" />
        <circle cx="60" cy="24" r="17" />
        <circle cx="82" cy="32" r="14" />
        <circle cx="60" cy="38" r="12" />
      </g>
      {mood === 'laugh' ? (
        <path d="M37 62q8-10 16 0M67 62q8-10 16 0" fill="none" stroke="#1d0f12" strokeWidth="5" strokeLinecap="round" />
      ) : (
        [45, 75].map((x) => (
          <g key={x}>
            <circle cx={x} cy="60" r={mood === 'shock' ? 12 : 9} fill="#fff" />
            <circle cx={x + aside} cy="60" r="4" fill="#1d0f12" />
          </g>
        ))
      )}
      <g className={openMouth ? undefined : 'chewing'}>
        <path d="M42 84C42 74 78 74 78 84S72 104 60 104 42 94 42 84" fill="#c69a78" />
        <path d="M54 80l6 6 6-6" fill="none" stroke="#5b3523" strokeWidth="4" strokeLinecap="round" />
        {openMouth ? (
          <ellipse cx="60" cy="95" rx="9" ry="7" fill="#6b1420" />
        ) : (
          <>
            <path d="M50 95q10 5 20 0" fill="none" stroke="#5b3523" strokeWidth="4" strokeLinecap="round" />
            <path d="M68 95l16 6M70 95l12-3" stroke="#0a7540" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  )
}

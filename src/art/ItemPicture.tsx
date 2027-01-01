import type { ReactNode } from 'react'
import type { ItemId } from '../content/items'

const white = '#fffdf6'
const red = '#d2231a'
const yellow = '#fbc61a'
const green = '#0a7540'
const blue = '#1a5aa8'
const coffee = '#34180e'

/** Each drawing stands on the bottom edge of a 120 by 80 box. */
const pictures: Record<ItemId, ReactNode> = {
  jebena: (
    <g fill="#5b2c1c">
      <path d="M36 80C20 52 40 42 48 30h20c8 12 28 22 12 50zM50 8h16v24H50z" />
      <path d="M78 42c24-8 26 28 2 30" fill="none" stroke="#5b2c1c" strokeWidth="7" />
      <path d="M40 46L14 26l6-6 26 16z" />
    </g>
  ),
  umbrella: (
    <>
      <path d="M12 52C16 6 104 6 108 52z" fill={red} />
      <path d="M44 52C46 16 74 16 76 52z" fill={yellow} />
      <path d="M60 10v58q0 10 10 10t10-8" fill="none" stroke={coffee} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  netela: (
    <>
      <path d="M4 48h108l8 32H0z" fill={white} />
      <path d="M4 48l10-12h90l8 12z" fill="#e6dcc6" />
      <path d="M78 48h22l7 32H82z" fill={red} />
      <path d="M84 48h10l5 32H88z" fill={yellow} />
      <path d="M87 48h5l3 32h-5z" fill={green} />
    </>
  ),
  glasses: (
    <>
      {[8, 46, 84].map((x) => (
        <g key={x}>
          <path d={`M${x} 34h28l-5 46H${x + 5}z`} fill="#e8f4f2" />
          <path d={`M${x + 2} 50h24l-3.500 27H${x + 5.5}z`} fill="#a8481c" />
        </g>
      ))}
    </>
  ),
  blanket: (
    <>
      <path d="M8 80V54q0-12 12-12h80q12 0 12 12v26z" fill={blue} />
      <path d="M8 58h104v8H8z" fill={yellow} />
      <path d="M14 42V32q0-10 10-10h72q10 0 10 10v10z" fill={red} />
      <path d="M14 30h92v5H14z" fill={white} />
    </>
  ),
  shoes: (
    <g>
      <path d="M4 72V44h22c6 14 20 16 30 20 4 2 4 8 4 8z" fill={coffee} />
      <path d="M62 72V44h22c6 14 20 16 30 20 4 2 4 8 4 8z" fill={coffee} />
      <path d="M4 72h56v8H4zM62 72h56v8H62z" fill={white} />
      <path d="M30 52l8-5M36 57l8-5M88 52l8-5M94 57l8-5" stroke={white} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  basin: (
    <>
      <path d="M8 38h104L96 80H24z" fill={blue} />
      <path d="M2 30h116v12H2z" fill="#3f86d8" />
    </>
  ),
  jerrycan: (
    <>
      <path d="M32 80V34l14-14h26l14 12v48z" fill={yellow} />
      <path d="M40 8h18v14H40z" fill={red} />
      <path d="M64 30h16v9H64zM42 50h34v5H42zM42 62h34v5H42z" fill="#d9a30c" />
    </>
  ),
  mesob: (
    <>
      <path d="M60 0l6 8h-12zM22 38C26 4 94 4 98 38z" fill={red} />
      <path d="M26 24l12-10 12 10-12 12zM48 20l12-10 12 10-12 12zM70 24l12-10 12 10-12 12z" fill={yellow} />
      <path d="M16 38h88l-8 12H24z" fill={green} />
      <path d="M40 50h40l12 30H28z" fill={red} />
      <path d="M48 65l12-10 12 10-12 10z" fill={yellow} />
    </>
  ),
  earphones: (
    <>
      <path d="M22 62V44a38 34 0 0 1 76 0v18" fill="none" stroke={coffee} strokeWidth="8" />
      <path d="M12 48h20v32H12zM88 48h20v32H88z" fill={red} />
    </>
  ),
}

export function ItemPicture({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true" className={className}>
      {pictures[id as ItemId]}
    </svg>
  )
}

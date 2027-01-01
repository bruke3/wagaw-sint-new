import type { Rank } from '../engine/haggle'
import { netelaWrap } from './netelaWrap'
import { Sheep } from './Sheep'

type Props = { wearsNetela: boolean }

const eyes = (y: number, gap: number) => (
  <>
    <circle cx={60 - gap} cy={y} r="9" fill="#fff" />
    <circle cx={60 + gap} cy={y} r="9" fill="#fff" />
    <circle cx={60 - gap} cy={y} r="4" fill="#1d0f12" />
    <circle cx={60 + gap} cy={y} r="4" fill="#1d0f12" />
  </>
)

function Lion({ wearsNetela }: Props) {
  return (
    <svg viewBox="0 0 120 132" aria-hidden="true" className="w-full">
      <path d="M12 136C14 104 36 96 60 96S106 104 108 136z" fill="#e59a1c" />
      {wearsNetela && netelaWrap}
      <path d="M60 0l13 11 17-5 6 16 17 4-1 17 13 12-9 15 5 17-16 7-3 17-18-1-10 14-14-9-14 9-10-14-18 1-3-17-16-7 5-17-9-15 13-12-1-17 17-4 6-16 17 5z" transform="translate(-1 -6)" fill="#8a3d12" />
      <circle cx="32" cy="34" r="10" fill="#e59a1c" />
      <circle cx="88" cy="34" r="10" fill="#e59a1c" />
      <path d="M28 54C28 24 92 24 92 54S78 96 60 96 28 84 28 54" fill="#fbc61a" />
      {eyes(52, 14)}
      <path d="M38 40q8-7 16-1M66 39q8-6 16 1" fill="none" stroke="#8a3d12" strokeWidth="5" strokeLinecap="round" />
      <path d="M51 62h18l-9 11z" fill="#34180e" />
      <path d="M42 74Q60 98 78 74z" fill="#6b1420" />
      <path d="M47 75h7l-3 7zM66 75h7l-4 7z" fill="#fff" />
    </svg>
  )
}

function Fox({ wearsNetela }: Props) {
  return (
    <svg viewBox="0 0 120 132" aria-hidden="true" className="w-full">
      <path d="M14 136C16 106 38 98 60 98S104 106 106 136z" fill="#c8571b" />
      {wearsNetela && netelaWrap}
      <path d="M24 50L18 4l32 22zM96 50l6-46-32 22z" fill="#c8571b" />
      <path d="M28 36l-3-19 15 11zM92 36l3-19-15 11z" fill="#34180e" />
      <path d="M16 50C30 20 90 20 104 50C96 78 76 100 60 104C44 100 24 78 16 50" fill="#c8571b" />
      <path d="M16 50C34 52 52 64 60 90C68 64 86 52 104 50C96 78 76 100 60 104C44 100 24 78 16 50" fill="#fffdf6" />
      {eyes(50, 18)}
      <path d="M52 94h16l-8 11z" fill="#1d0f12" />
      <path d="M28 39l22 4M92 39l-22 4" stroke="#34180e" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** What the player turns into at the end of the day. */
export function Animal({ kind, wearsNetela, className }: Props & { kind: Rank; className?: string }) {
  return <div className={className}>{kind === 'lion' ? (
    <Lion wearsNetela={wearsNetela} />
  ) : kind === 'fox' ? (
    <Fox wearsNetela={wearsNetela} />
  ) : (
    <Sheep mood="aside" wearsNetela={wearsNetela} className="w-full" />
  )}</div>
}

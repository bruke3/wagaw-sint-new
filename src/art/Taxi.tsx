import { looks } from './looks'
import { Person } from './Person'
import { Sheep } from './Sheep'

/** A passenger who is cut off at the window frame. */
const window_ = { height: 62, preserveAspectRatio: 'xMidYMin slice', style: { overflow: 'hidden' } } as const

/** The minibus to Merkato. */
export function Taxi({ leaving, className }: { leaving: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 390 346" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={className}>
      <path d="M-400 318h1200v28H-400z" fill="#34180e" />
      <path d="M-400 341h1200" stroke="#fffdf6" strokeWidth="6" strokeDasharray="50 40" />
      <g className={`taxi ${leaving ? 'leaving' : ''}`}>
        <path d="M70 96h200M84 100v16M170 100v16M256 100v16" stroke="#34180e" strokeWidth="9" />
        <Sheep x="84" y="6" width="82" height="90" />
        <path d="M182 50h46v42h-46z" fill="#fbc61a" />
        <path d="M190 38h18v14h-18zM213 42h12v10h-12zM190 62h30v4h-30zM190 74h30v4h-30z" fill="#d9a30c" />
        <path d="M14 290V150Q14 112 54 112H292Q318 112 332 142L352 190Q378 196 378 222V290z" fill="#fffdf6" />
        <path d="M14 214H377Q378 218 378 226V292Q378 304 366 304H26Q14 304 14 292z" fill="#1a5aa8" />
        <path d="M30 130h62v66H30zM100 130h56v66h-56zM236 130h56l26 62h-82z" fill="#bfe0f2" />
        <Person look={looks.proud} x="30" y="134" width="62" {...window_} />
        <Person look={looks.sleepy} x="100" y="134" width="56" {...window_} />
        <Person look={looks.talker} x="240" y="136" width="58" {...window_} height={58} />
        <path d="M164 126h64v178h-64z" fill="#12447f" />
        <path d="M164 126h64v88h-64z" fill="#e7e1d0" />
        <path d="M170 132h52v66h-52z" fill="#34180e" />
        <path d="M358 222h20v18h-20z" fill="#fbc61a" />
        <path d="M14 222h10v20H14z" fill="#d2231a" />
        <path d="M332 292h50v12h-50zM8 292h40v12H8z" fill="#34180e" />
        {[86, 306].map((x) => (
          <g key={x}>
            <circle cx={x} cy="302" r="31" fill="#1d0f12" />
            <circle cx={x} cy="302" r="14" fill="#d8d2c4" />
          </g>
        ))}
        <g className="calling">
          <g fill="none" stroke="#8a5233" strokeLinecap="round">
            <path d="M206 214C236 232 262 220 280 196" stroke="#d2231a" strokeWidth="22" />
            <path d="M276 202l12-16" strokeWidth="18" />
            <path d="M288 186l4-18M292 190l14-10" strokeWidth="8" />
          </g>
          <Person look={looks.weyala} mood="joy" x="140" y="118" width="110" height="119" />
        </g>
        <path d="M238 62L372 54Q382 54 382 64V112Q382 122 372 122H292L262 146L266 122Q238 122 236 112z" fill="#fffdf6" />
        <text textAnchor="middle" fontSize="22" fontWeight="800" fill="#d2231a">
          <tspan x="311" y="84">
            መርካቶ!
          </tspan>
          <tspan x="311" y="110">
            መርካቶ!
          </tspan>
        </text>
      </g>
    </svg>
  )
}

import { formatBirr } from '../content/money'

/** Each digit as marker strokes, in a box 40 wide and 62 high. */
const strokes: Record<string, readonly string[]> = {
  0: ['M20 6C5 7 5 53 20 54S35 7 19 6'],
  1: ['M12 17L22 6L20 54'],
  2: ['M7 18C8 2 34 2 32 18C31 32 10 42 7 53L35 51'],
  3: ['M8 10C20 0 34 8 30 20C28 27 20 28 15 28C30 27 36 38 31 47C26 57 10 55 6 47'],
  4: ['M24 6L6 38L35 36', 'M27 23L25 55'],
  5: ['M31 6L12 8L10 27C22 20 35 27 33 40C31 55 12 57 6 48'],
  6: ['M28 6C14 12 6 30 8 42C10 57 32 57 32 41C32 27 12 27 9 40'],
  7: ['M6 9L34 7C26 22 20 38 17 55'],
  8: ['M21 28C6 24 7 6 20 6S34 24 20 28S4 54 20 54S36 33 21 28'],
  9: ['M31 19C31 4 9 4 9 19S30 32 31 18C32 34 28 46 22 55'],
  ',': ['M8 51L4 62'],
}

const widthOf = (character: string) => (character === ',' ? 14 : 42)

type Props = {
  value: number
  /** Cap height, such as "46px". */
  size: string
  className?: string
  /** Crosses the number out. The label says what the line means. */
  crossedOut?: { label: string }
  /** Writes the digits stroke by stroke. */
  writing?: boolean
}

/** An amount of money in the seller's handwriting. Screen readers hear the normal number. */
export function MarkerNumber({ value, size, className = '', crossedOut, writing }: Props) {
  const text = formatBirr(value)
  const characters = [...text]
  const starts = characters.map((_, index) => characters.slice(0, index).reduce((sum, c) => sum + widthOf(c), 0))
  const width = characters.reduce((sum, c) => sum + widthOf(c), 0)

  return (
    <svg
      role="img"
      aria-label={crossedOut?.label ?? text}
      viewBox={`0 0 ${width} 62`}
      className={`inline-block w-auto max-w-full ${writing ? 'writing' : ''} ${className}`}
      style={{ height: size }}
      fill="none"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {characters.map((character, index) => (
        <g key={index} transform={`translate(${starts[index]} 0)`}>
          {strokes[character]?.map((d) => <path key={d} d={d} pathLength="1" />)}
        </g>
      ))}
      {crossedOut && <path d={`M-4 40L${width} 20`} pathLength="1" />}
    </svg>
  )
}

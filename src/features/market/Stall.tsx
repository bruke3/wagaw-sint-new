import { ItemPicture } from '../../art/ItemPicture'
import { looks } from '../../art/looks'
import { MarkerNumber } from '../../art/MarkerNumber'
import { Person, type Mood } from '../../art/Person'
import { Sheep, type SheepMood } from '../../art/Sheep'
import type { Item } from '../../content/items'
import { friendSays, sellerAnswer } from '../../content/lines'
import { formatBirr } from '../../content/money'
import type { Seller } from '../../content/sellers'
import { rankOf, savedShare, type Haggle } from '../../engine/haggle'
import type { ScreenProps } from '../../ui/ScreenProps'
import { Shout } from '../../ui/Shout'

/** The sheep knows how it went before the player does. */
const sheepAfter = { lion: 'shock', fox: 'calm', sheep: 'laugh' } as const

function TeaGlass({ share }: { share: number }) {
  const depth = 36 * share
  return (
    <svg width="30" height="42" viewBox="0 0 30 42" aria-hidden="true">
      <path d="M2 0h26l-4 42H6z" fill="#fff" opacity=".85" />
      <clipPath id="tea-glass">
        <path d="M4 2h22l-3.5 38h-15z" />
      </clipPath>
      <rect width="30" y={40 - depth} height={depth} fill="#a8481c" clipPath="url(#tea-glass)" />
    </svg>
  )
}

type Props = ScreenProps & {
  item: Item
  seller: Seller
  haggle: Haggle
  /** Right after a move, before the seller's face settles. */
  reacting: boolean
  walking: boolean
}

export function Stall({ t, language, item, seller, haggle, reacting, walking }: Props) {
  const { happened, result, tell, ask, oldPrices, patience, fullPatience } = haggle
  const answer = sellerAnswer(haggle, seller)
  const strong = !walking && (reacting || result !== null)
  const mood: Mood = walking ? 'shock' : strong ? answer.mood : tell ? 'tell' : 'calm'
  const friend = reacting && !walking && happened.type === 'tactic' && happened.tactic === 'friend' ? friendSays[happened.effect] : null
  const sheep: SheepMood =
    result ? (result.price === null ? 'aside' : sheepAfter[rankOf(savedShare(haggle))])
    : mood === 'shock' ? 'shock'
    : mood === 'tell' ? 'aside'
    : 'calm'

  return (
    <div className="stage">
      <div className={`stall wall ${walking ? 'away' : ''}`}>
        <div className="awning" />
        <Person look={seller.look} mood={mood} className="seller" />
        {friend && (
          <Person look={looks.friend} mood="joy" className="friend" />
        )}
        <Sheep mood={sheep} className="sheep" />
        {friend && <p className="friend-says">{friend[language]}</p>}
        <div className="mesob" />
        <ItemPicture id={item.id} className="item" />
        {!friend && (
          <div className="tea">
            <span className="rounded bg-netela px-1.5 text-[13px]">
              {t.patience} {patience}
            </span>
            <TeaGlass share={patience / fullPatience} />
          </div>
        )}
        <div key={ask} className={`price ${oldPrices.length > 0 ? 'swinging' : ''}`}>
          <div className="string" />
          <div className="cardboard">
            <div className="flex min-h-[17px] gap-x-3 text-[#56371f]">
              {oldPrices.slice(-2).map((price) => (
                <MarkerNumber key={price} value={price} size="clamp(13px, 2.3dvh, 17px)" crossedOut={{ label: t.oldPrice(formatBirr(price)) }} />
              ))}
            </div>
            <MarkerNumber value={ask} size="clamp(24px, 5.3dvh, 46px)" className="mt-1" writing={oldPrices.length > 0} />
          </div>
        </div>
        {strong && answer.shout && <Shout>{answer.shout}</Shout>}
      </div>
    </div>
  )
}

import HeroJourney from '@/components/HeroJourney'
import Coffee from '@/components/Coffee'
import Origin from '@/components/Origin'
import Merch from '@/components/Merch'
import CafeVisit from '@/components/CafeVisit'

/**
 * Option B — hero shows the coffee journey (harvest → dry → roast → brew → cup).
 * The Coffee section below keeps the 6 bags as the "shop" moment, so nothing
 * is repeated visually.
 */
export default function HeroPreviewJourney() {
  return (
    <>
      <HeroJourney />
      <Coffee />
      <Origin />
      <Merch />
      <CafeVisit />
    </>
  )
}

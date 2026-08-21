import HeroMagazine from '@/components/HeroMagazine'
import Coffee from '@/components/Coffee'
import Origin from '@/components/Origin'
import Merch from '@/components/Merch'
import CafeVisit from '@/components/CafeVisit'

/**
 * Hero variant preview — same page as home but with the editorial-magazine
 * hero swapped in. Used for A/B comparison in local development, not linked
 * from the site nav.
 */
export default function HeroPreview() {
  return (
    <>
      <HeroMagazine />
      <Coffee />
      <Origin />
      <Merch />
      <CafeVisit />
    </>
  )
}

export type Grind = 'whole-bean' | 'ground'
export type Prep = 'pour-over' | 'french-press' | 'espresso' | 'drip'

export type CoffeeProduct = {
  slug: string
  name: string
  type: 'Single Origin' | 'Signature Blend'
  color: string // per-coffee brand color
  img: string
  process: string
  altitude: string
  roast: 'Light' | 'Medium' | 'Medium-Dark' | 'Dark'
  notes: string[]
  short: string // one-liner shown in grid
  long: string // paragraph on detail page
  story: string // origin / craft story
  price: number // USD, per 12oz bag
}

// All coffees share the same deep forest green — matches the new unified bag design.
const BRAND_GREEN = '#1E4E2E'

export const coffees: CoffeeProduct[] = [
  {
    slug: 'bourbon',
    name: 'Bourbon',
    type: 'Single Origin',
    color: BRAND_GREEN,
    img: '/img/bags/bourbon.png',
    process: 'Washed',
    altitude: '1,750 masl',
    roast: 'Medium',
    notes: ['Lime Peel', 'Cane Sugar', 'Cedar'],
    short: 'Bright and elegant, with a clean, refined character.',
    long: 'Sourced from the high-altitude regions of Colombia, our Bourbon beans are carefully selected for their exceptional cup quality, bright clarity, and smooth balanced finish.',
    story:
      'The Bourbon varietal is one of the oldest and most storied in Colombian coffee. Grown in Salento at 1,750 meters, it develops slowly under the mountain shade — building the sugars that give it that unmistakable clean sweetness.',
    price: 29.95,
  },
  {
    slug: 'gesha',
    name: 'Gesha',
    type: 'Single Origin',
    color: BRAND_GREEN,
    img: '/img/bags/gesha.png',
    process: 'Washed',
    altitude: '1,900 masl',
    roast: 'Light',
    notes: ['Orange Peel', 'Cane Sugar', 'Dark Chocolate'],
    short: 'Our most refined and complex — vibrant citrus and rounded sweetness.',
    long: 'Grown at 1,900 meters — the highest in our lineup — Gesha is a nano-lot varietal prized for its floral aroma and layered cup. Vibrant orange peel, cane sugar sweetness, and a satisfying chocolate finish.',
    story:
      'Legendary among specialty coffee — Gesha (originally from Ethiopia) thrives in Colombia’s highest altitudes. Small yields and meticulous processing make it our most special release.',
    price: 29.95,
  },
  {
    slug: 'honey-process',
    name: 'Honey Process',
    type: 'Single Origin',
    color: BRAND_GREEN,
    img: '/img/bags/honey.png',
    process: 'Honey',
    altitude: '1,800 masl',
    roast: 'Medium',
    notes: ['White Chocolate', 'Vanilla', 'Honey'],
    short: 'Smooth and naturally sweet with a creamy body.',
    long: 'The honey process keeps some of the sweet cherry pulp on the bean during drying — resulting in a rich, syrupy sweetness and a soft, creamy body.',
    story:
      'A meticulous, hands-on process where the coffee cherry’s mucilage clings to the bean during patio drying. The extra sugars translate directly to the cup: think honeycomb, vanilla, and warm white chocolate.',
    price: 26.95,
  },
  {
    slug: 'castillo',
    name: 'Castillo',
    type: 'Single Origin',
    color: BRAND_GREEN,
    img: '/img/bags/castillo.png',
    process: 'Washed',
    altitude: '1,700 masl',
    roast: 'Medium',
    notes: ['Dark Chocolate', 'Cane Sugar'],
    short: 'Well-balanced Colombian classic with chocolatey depth.',
    long: 'Named after its Colombian roots, Castillo is a workhorse — dependable, balanced and endlessly enjoyable. Deep chocolate, cane sugar sweetness, and a rounded finish.',
    story:
      'Developed by Colombia’s Cenicafé, the Castillo cultivar is known for its resilience and cup quality. It’s the Colombian classic: dependable, sweet, and always satisfying.',
    price: 23.25,
  },
  {
    slug: 'fuel-blend',
    name: 'Fuel Blend',
    type: 'Signature Blend',
    color: BRAND_GREEN,
    img: '/img/bags/fuel.png',
    process: 'Bourbon + Castillo',
    altitude: '1,700–1,750 masl',
    roast: 'Medium-Dark',
    notes: ['Brown Sugar', 'Dark Chocolate', 'Citrus Zest'],
    short: 'Our daily driver — the one that gets everyone moving.',
    long: 'A smooth, balanced blend combining the brightness of Bourbon with the rich chocolate notes of Castillo. Brown sugar sweetness, deep cocoa, and a lift of citrus zest.',
    story:
      'Blended in-house by our roast team — this is the cup that pours the fastest at the café. Every batch is tuned to be the perfect everyday brew: bright, balanced, and never boring.',
    price: 26.95,
  },
  {
    slug: 'turbo-blend',
    name: 'Turbo Blend',
    type: 'Signature Blend',
    color: BRAND_GREEN,
    img: '/img/bags/turbo.png',
    process: 'Gesha + Honey Process',
    altitude: '1,800–1,900 masl',
    roast: 'Medium',
    notes: ['Orange Blossom', 'Honey', 'White Chocolate'],
    short: 'For the days you want something special in the cup.',
    long: 'An elevated blend showcasing the floral complexity of Gesha and the creamy sweetness of Honey Process. Orange blossom aromatics, warm honey, and a silky white chocolate finish.',
    story:
      'Our special-occasion blend — combining our two most refined lots into a cup with real depth. Reserved for slow mornings and long conversations.',
    price: 26.95,
  },
]

// ── Merch ──
export type MerchVariant = {
  size?: string
  color?: string
  priceAdd?: number // additional to base
}

export type MerchProduct = {
  slug: string
  name: string
  category: 'Gift Set' | 'Apparel' | 'Accessories'
  img: string
  gallery?: string[]
  short: string
  long: string
  price: number
  sizes?: string[]
  colors?: { name: string; hex: string }[]
  comingSoon?: boolean // if true, show as "Coming Soon" and disable purchase
}

export const merch: MerchProduct[] = [
  {
    slug: 'coffee-masters-kit',
    comingSoon: true,
    name: 'Coffee Masters Kit',
    category: 'Gift Set',
    img: '/img/kit.png',
    short: 'French press, grinder, scale and two ceramic cups.',
    long: 'Everything you need to brew High Octane at home. Includes a stainless French press, a hand grinder, a compact scale, two branded cups and a starter bag of Bourbon coffee.',
    price: 129.0,
  },
  {
    slug: 'hoodie',
    comingSoon: true,
    name: 'High Octane Hoodie',
    category: 'Apparel',
    img: '/img/hoodies.png',
    short: 'Heavyweight cotton hoodie with the racing seal.',
    long: 'Cotton/poly fleece hoodie with the High Octane racing seal screen-printed on the chest. Warm, soft and ready for early mornings at the café.',
    price: 55.0,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Racing Green', hex: '#1E4E2E' },
      { name: 'Heather Grey', hex: '#9AA0A6' },
      { name: 'Cream', hex: '#F4EFE2' },
    ],
  },
  {
    slug: 'cap',
    comingSoon: true,
    name: 'High Octane Cap',
    category: 'Apparel',
    img: '/img/caps.png',
    short: 'Structured trucker cap with the fuel-pump patch.',
    long: 'Six-panel trucker cap with a woven patch of the High Octane seal. Structured front, mesh back, snapback closure — dial it in.',
    price: 32.0,
    colors: [
      { name: 'Green / White', hex: '#1E4E2E' },
      { name: 'Black / Grey', hex: '#191512' },
      { name: 'Cream / Tan', hex: '#EDE6D5' },
    ],
  },
  {
    slug: 'tee',
    comingSoon: true,
    name: 'High Octane Tee',
    category: 'Apparel',
    img: '/img/tees.png',
    short: 'Vintage-feel tee with the classic sunburst seal.',
    long: 'Soft-hand cotton tee with the classic High Octane sunburst seal on the chest. Pre-washed for that just-right vintage feel.',
    price: 28.0,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Cream', hex: '#F4EFE2' },
      { name: 'Racing Green', hex: '#1E4E2E' },
      { name: 'Black', hex: '#191512' },
    ],
  },
]

export const grindOptions: { value: Grind; label: string }[] = [
  { value: 'whole-bean', label: 'Whole Bean' },
  { value: 'ground', label: 'Ground' },
]

export const prepOptions: { value: Prep; label: string }[] = [
  { value: 'pour-over', label: 'Pour Over' },
  { value: 'french-press', label: 'French Press' },
  { value: 'espresso', label: 'Espresso' },
  { value: 'drip', label: 'Drip / Auto' },
]

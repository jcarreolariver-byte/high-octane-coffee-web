export type Coffee = {
  name: string
  process: string
  lot: string
  octane: number // playful "octane rating" = intensity, 80–96
  altitude: string
  body: number // 0–100 instrument readouts
  acidity: number
  sweetness: number
  desc: string
  notes: string[]
}

export const singleOrigins: Coffee[] = [
  {
    name: 'Bourbon',
    process: 'Washed',
    lot: 'Single Origin',
    octane: 87,
    altitude: '1,750 masl',
    body: 62,
    acidity: 78,
    sweetness: 70,
    desc: 'Bright and elegant, with a clean, refined character that carries through every brew method.',
    notes: ['Lime Peel', 'Cane Sugar', 'Cedar'],
  },
  {
    name: 'Gesha',
    process: 'Washed',
    lot: 'Nano Lot',
    octane: 94,
    altitude: '1,900 masl',
    body: 55,
    acidity: 88,
    sweetness: 82,
    desc: 'Our most refined and complex coffee — vibrant citrus lifted by a deep, rounded sweetness.',
    notes: ['Orange Peel', 'Cane Sugar', 'Dark Chocolate'],
  },
  {
    name: 'Honey Process',
    process: 'Honey',
    lot: 'Single Origin',
    octane: 90,
    altitude: '1,800 masl',
    body: 80,
    acidity: 58,
    sweetness: 90,
    desc: 'Smooth and naturally sweet, with a creamy body and a soft, lingering finish.',
    notes: ['White Chocolate', 'Vanilla', 'Honey'],
  },
  {
    name: 'Castillo',
    process: 'Washed',
    lot: 'Single Origin',
    octane: 89,
    altitude: '1,700 masl',
    body: 74,
    acidity: 64,
    sweetness: 76,
    desc: 'A well-balanced Colombian classic — rich sweetness anchored by chocolatey depth.',
    notes: ['Dark Chocolate', 'Cane Sugar'],
  },
]

export type Blend = {
  code: string
  name: string
  formula: string
  octane: number
  desc: string
  notes: string[]
}

export const blends: Blend[] = [
  {
    code: 'FB-01',
    name: 'Fuel Blend',
    formula: 'Bourbon + Castillo',
    octane: 88,
    desc: 'A smooth, balanced blend combining the brightness of Bourbon with the rich chocolate notes of Castillo. Our daily driver — the one that gets everyone moving.',
    notes: ['Brown Sugar', 'Dark Chocolate', 'Citrus Zest'],
  },
  {
    code: 'TB-02',
    name: 'Turbo Blend',
    formula: 'Gesha + Honey',
    octane: 93,
    desc: 'An elevated blend showcasing the floral complexity of Gesha and the creamy sweetness of Honey Process coffee. For the days you want something special in the cup.',
    notes: ['Orange Blossom', 'Honey', 'White Chocolate'],
  },
]

export const brewMethods = [
  { name: 'Espresso', note: 'Rich, concentrated, crema-crowned.' },
  { name: 'Drip', note: 'Clean, everyday, endlessly drinkable.' },
  { name: 'Pour Over', note: 'Bright, nuanced, note-forward.' },
  { name: 'French Press', note: 'Full-bodied, bold, unapologetic.' },
]

export const merch = [
  { img: '/img/kit.webp', label: 'Gift Set', name: 'Coffee Masters Kit', span: true },
  { img: '/img/hoodies.webp', label: 'Apparel', name: 'Hoodies', span: false },
  { img: '/img/caps.webp', label: 'Apparel', name: 'Caps', span: false },
]

// menuSection = slug de la sección en /menu (ver src/lib/menu.ts, sección.title
// slugificado). item = nombre exacto del item en esa sección — opcional; si
// existe, el menú lo resalta brevemente al aterrizar.
export const cafeItems = [
  { img: '/img/latte.webp',       tag: 'Coffee',   name: 'Signature Latte',  desc: 'House espresso, steamed milk, and that High Octane crema — the everyday ritual.', menuSection: 'daily-grinds', item: 'Latte' },
  { img: '/img/cafe-waffle.webp', tag: 'Eatery',   name: 'Caramel Waffle',   desc: 'Golden, crisp-edged waffles finished with house caramel. Weekend fuel.',       menuSection: 'waffle-bar', item: 'Caramel Waffle' },
  { img: '/img/cafe-sundae.webp', tag: 'Creamery', name: 'Strawberry Sundae', desc: 'House-made creamery ice cream, fresh strawberries, and all the trimmings.',    menuSection: 'sundaes',    item: 'Strawberry Cheesecake Sundae' },
  { img: '/img/cafe-acai.webp',   tag: 'Creamery', name: 'Açaí Bowl',        desc: 'Blended açaí topped with fruit, granola and coconut. Bright and energizing.',  menuSection: 'acai-bowls', item: 'High Octane Bowl' },
]

// La línea de la marca, tal cual aparece en el sitio (banner de Coffee y footer).
export const BRAND_LINE = 'Real Colombian Coffee Grown by Real Colombians'

// Zona horaria de la tienda (Monroe, NC). Con ella /links calcula si está
// abierto ahora, sin importar dónde esté el teléfono de quien escanea.
export const TIMEZONE = 'America/New_York'

// Índice = día de la semana de JS (0 = domingo). Formato "H:MM – H:MM" en 24 h.
export const HOURS = [
  { d: 'Sunday', h: '9:00 – 15:00' },
  { d: 'Monday', h: '7:00 – 19:00' },
  { d: 'Tuesday', h: '7:00 – 19:00' },
  { d: 'Wednesday', h: '7:00 – 19:00' },
  { d: 'Thursday', h: '7:00 – 20:00' },
  { d: 'Friday', h: '7:00 – 20:00' },
  { d: 'Saturday', h: '8:00 – 20:00' },
]

export const CONTACT = {
  address: '114 Lancaster Ave, Monroe, NC 28112',
  phone: '(980) 476-5013',
  phoneHref: 'tel:+19804765013',
  // Misma casilla desde la que WooCommerce manda los correos de pedido.
  email: 'info@highoctaneco.com',
  emailHref: 'mailto:info@highoctaneco.com',
  mapsQuery: 'https://maps.google.com/?q=High+Octane+Coffee+114+Lancaster+Ave+Monroe+NC',
  // Ruta en Google Maps hasta la tienda (abre la app en el teléfono).
  directions:
    'https://www.google.com/maps/dir/?api=1&destination=High+Octane+Coffee%2C+114+Lancaster+Ave%2C+Monroe%2C+NC+28112',
  // TODO: cambiar por el enlace directo de reseñas del Perfil de Negocio de
  // Google (Google Business Profile → "Pedir reseñas", tipo g.page/r/…/review).
  // Mientras tanto abre la ficha del negocio en Maps, donde está "Escribir reseña".
  googleReview:
    'https://www.google.com/maps/search/?api=1&query=High+Octane+Coffee%2C+114+Lancaster+Ave%2C+Monroe%2C+NC+28112',
  mapEmbed:
    'https://maps.google.com/maps?q=High%20Octane%20Coffee%20114%20Lancaster%20Ave%20Monroe%20NC&t=&z=16&ie=UTF8&iwloc=&output=embed',
  instagram: 'https://www.instagram.com/highoctane_co/',
  facebook: 'https://www.facebook.com/highoctanecol/',
  tiktok: 'https://www.tiktok.com/@highoctane.coffee',
}

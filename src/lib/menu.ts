// Menú de la cafetería — estructura fuente para la página /menu.
// Precios en USD. `favorite` marca los que llevan estrella "House Favorite"
// en el PDF impreso.

export type MenuItem = {
  name: string
  price: number
  desc?: string
  favorite?: boolean
}

export type MenuSection = {
  title: string
  subtitle?: string
  items: MenuItem[]
  note?: string
  image?: string
}

export type MenuGroup = {
  title: string
  tagline: string
  sections: MenuSection[]
}

/** Genera un slug URL-safe de un título de sección. Usado para anclas
 *  en /menu (ej. '/menu#waffle-bar'). Se calcula on-demand — no se
 *  necesita almacenar en la data. */
export function sectionSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Encuentra el índice del grupo (0=Eatery, 1=Coffee/Drinks) que contiene
 *  la sección con el slug dado. Devuelve -1 si no existe. */
export function findGroupBySection(slug: string): number {
  for (let i = 0; i < MENU.length; i++) {
    if (MENU[i].sections.some((s) => sectionSlug(s.title) === slug)) return i
  }
  return -1
}

export const MENU: MenuGroup[] = [
  {
    title: 'Eatery · Sandwiches · Waffles',
    tagline: 'Made Fresh. By Hand. To Order.',
    sections: [
      {
        title: 'Fill Your Tank',
        subtitle: 'Signature Sandwiches · Salad or Chips',
        image: '/img/menu/sandwich.webp',
        items: [
          { name: 'New York Mood', price: 15.95, desc: 'Roast beef, coleslaw, 1000 Island & Swiss on marble rye', favorite: true },
          { name: 'Roast Beef Reuben', price: 15.95, desc: 'Roast beef, sauerkraut, spicy brown mustard & provolone on marble rye' },
          { name: 'Little Havana', price: 14.95, desc: 'Turkey, ham, mustard, dill pickles & Swiss on sourdough' },
          { name: 'Thanksgiving', price: 14.95, desc: 'Turkey, cranberry sauce & brie on honey grain' },
          { name: 'Jake', price: 14.95, desc: 'Turkey, 1000 Island, coleslaw & Swiss on marble rye' },
          { name: 'Turkey Reuben', price: 14.95, desc: 'Turkey, sauerkraut, 1000 Island & Swiss on marble rye' },
          { name: 'BLT', price: 14.25, desc: 'Bacon, greens, tomato & mayo on sourdough' },
          { name: 'Turkey Club', price: 14.25, desc: 'Turkey, bacon, greens, tomato & mayo on sourdough' },
          { name: 'Pressed Ham', price: 14.25, desc: 'Ham, spinach, Swiss & provolone on sourdough' },
          { name: 'Ham & Cheese Croissant', price: 13.95, desc: 'Ham & Swiss on a buttery croissant' },
          { name: 'Queso Plancha', price: 12.65, desc: 'Swiss, cheddar, provolone & tomato on sourdough' },
        ],
      },
      {
        title: 'Waffle Bar',
        subtitle: 'Golden, Loaded & Made Fresh',
        image: '/img/menu/waffle.webp',
        items: [
          { name: 'Classic Waffle', price: 9.35, desc: 'Plain waffle, butter & maple syrup' },
          { name: 'Nutella Waffle', price: 13.95, desc: 'Nutella, fresh strawberries, banana & whipped cream', favorite: true },
          { name: 'Creamy Strawberries Waffle', price: 12.95, desc: 'Fresh strawberries, strawberry purée & cream' },
          { name: 'Breakfast Waffle', price: 9.35, desc: 'Waffle with egg & bacon · swap for sausage, ham or turkey' },
          { name: 'Blueberry Waffle', price: 13.95, desc: 'Greek yogurt, granola, blueberries & honey' },
          { name: 'Fruity Waffle', price: 13.25, desc: 'Banana, strawberries, blueberries & Greek yogurt' },
          { name: 'Caramel Waffle', price: 12.85, desc: 'Caramel, fresh banana & whipped cream' },
          { name: 'Peanut Butter Waffle', price: 12.85, desc: 'Peanut butter, fresh banana & honey' },
          { name: 'Oreo Waffle', price: 12.85, desc: 'Oreos, chocolate & whipped cream' },
          { name: 'Birthday Cake Waffle', price: 13.95, desc: 'Birthday cake ice cream, whipped cream & sprinkles' },
        ],
      },
      {
        title: 'Breakfast',
        subtitle: 'Sandwiches on Brioche',
        items: [
          { name: 'Bacon, Egg & Cheese', price: 7.95 },
          { name: 'Sausage, Egg & Cheese', price: 7.95 },
          { name: 'Ham, Egg & Cheese', price: 6.95 },
          { name: 'Turkey, Egg & Cheese', price: 6.95 },
          { name: 'Egg & Cheese', price: 5.95 },
        ],
        note: 'Bread options: Croissant · Sourdough · Bagel · Honey Grain +$4.00 · Gluten-Free +$2.50',
      },
      {
        title: 'Parfaits',
        subtitle: 'Greek Yogurt · Granola · Fresh Fruit',
        image: '/img/menu/parfait.webp',
        items: [
          { name: 'Banana & Strawberry', price: 9.35, desc: 'Yogurt, granola, banana & strawberries' },
          { name: 'Blueberry Parfait', price: 9.35, desc: 'Yogurt, granola & fresh blueberries' },
          { name: 'Peanut Butter Parfait', price: 9.35, desc: 'Yogurt, granola, PB, banana & choco chips' },
        ],
      },
      {
        title: 'Bagels',
        image: '/img/menu/bagel.webp',
        items: [
          { name: 'Bagel', price: 9.35, desc: 'Plain, everything, asiago, blueberry or garlic tomato · cream cheese or butter' },
          { name: 'PB & J Sandwich', price: 9.35, desc: 'Peanut butter & jelly · served with fruit or chips' },
          { name: 'PB & Nutella', price: 9.35, desc: 'Peanut butter & Nutella · served with fruit or chips' },
        ],
      },
    ],
  },
  {
    title: 'Coffee · Ice Cream · Drinks',
    tagline: 'Real Colombian Coffee · Hand Pulled',
    sections: [
      {
        title: 'Coffee',
        subtitle: 'Real Colombian · Hand Pulled',
        image: '/img/menu/coffee.webp',
        items: [
          { name: 'Espresso', price: 3.5, desc: 'Rich double shot, straight from the source' },
          { name: 'Americano', price: 3.95, desc: 'Espresso lengthened with hot water' },
          { name: 'Cortado', price: 4.5, desc: 'Espresso cut with warm steamed milk' },
          { name: 'Cappuccino', price: 4.95, desc: 'Espresso with velvety foam & steamed milk' },
          { name: 'Latte', price: 5.25, desc: 'Silky steamed milk over a smooth espresso' },
          { name: 'Mocha', price: 5.25, desc: 'Espresso, chocolate & steamed milk' },
          { name: 'Cold Brew', price: 5.5, desc: 'Slow-steeped 18 hours · smooth & bold' },
          { name: 'Iced Latte', price: 5.5, desc: 'Espresso, cold milk & ice' },
        ],
      },
      {
        title: 'Ice Cream',
        subtitle: "Cow Town · Hershey's Hand-Scooped",
        image: '/img/menu/ice-cream.webp',
        items: [
          { name: 'Large — 3 Scoops', price: 7.95 },
          { name: 'Medium — 2 Scoops', price: 6.47 },
          { name: 'Small — 1 Scoop', price: 4.87 },
          { name: 'Sugar Cone', price: 3.97, desc: 'One scoop in a crisp sugar cone · Waffle Cone upgrade +$0.95' },
        ],
      },
      {
        title: 'Sundaes',
        subtitle: 'Piled High & Made to Share',
        image: '/img/menu/sundae.webp',
        items: [
          { name: 'High Octane Sundae', price: 7.9, desc: 'Vanilla, fresh banana, condensed milk, chocolate sauce & whipped cream', favorite: true },
          { name: 'Banana Split', price: 8.25, desc: 'Fresh banana, vanilla, chocolate, strawberry & whipped cream' },
          { name: 'Strawberry Cheesecake Sundae', price: 7.9, desc: 'Strawberry cheesecake, strawberry purée, fresh strawberries & whipped cream' },
          { name: 'Choco Vanilla Sundae', price: 7.9, desc: 'Vanilla, chocolate, whipped cream & chocolate sauce' },
          { name: 'Oreo Sundae', price: 7.9, desc: 'Vanilla, Oreo, chocolate sauce & whipped cream' },
          { name: 'Turtle Sundae', price: 7.9, desc: 'Vanilla, butter pecan, caramel & chocolate sauce, whipped cream, pecans & cherry' },
        ],
      },
      {
        title: 'Real Milk Shake',
        subtitle: "Hand-Spun · Any Hershey's Flavor",
        image: '/img/menu/milkshake.webp',
        items: [
          { name: '20 oz Shake', price: 7.97, desc: 'Thick, creamy & loaded — pick your flavor' },
          { name: '16 oz Shake', price: 6.85, desc: 'Classic size, same big flavor' },
        ],
      },
      {
        title: 'Smoothies',
        subtitle: 'Real Fruit · Blended to Order',
        image: '/img/menu/smoothie.webp',
        items: [
          { name: '20 oz Smoothie', price: 7.95 },
          { name: '16 oz Smoothie', price: 6.75 },
        ],
        note: 'Add +$0.95: Greek Yogurt · Protein · Peanut Butter · Spinach',
      },
      {
        title: 'Acai Bowls',
        subtitle: 'Fresh, Cold & Loaded',
        image: '/img/menu/acai.webp',
        items: [
          { name: 'High Octane Bowl', price: 12.75, desc: 'Granola, banana, strawberry, coconut, condensed milk, Nutella & chia', favorite: true },
          { name: 'Peanut Butter Bowl', price: 12.35, desc: 'Granola, banana, peanut butter, choco chips & chia' },
          { name: 'Tropical Bowl', price: 12.35, desc: 'Granola, banana, mango, coconut flakes & chia' },
          { name: 'Berry Bowl', price: 11.75, desc: 'Granola, blueberries, strawberries, honey & chia' },
        ],
      },
    ],
  },
]

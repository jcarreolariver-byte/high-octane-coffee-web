// Brand-narrative stories per coffee. Stable text — WC is source of truth
// for prices/descriptions, but this stays in code because it's marketing copy
// the client doesn't edit and there's no natural WC field for it.
// Keyed by slug; sync-catalog.mjs merges these into the generated catalog.

export const COFFEE_STORIES = {
  bourbon:
    'The Bourbon varietal is one of the oldest and most storied in Colombian coffee. Grown in Salento at 1,750 meters, it develops slowly under the mountain shade — building the sugars that give it that unmistakable clean sweetness.',
  gesha:
    'Legendary among specialty coffee — Gesha (originally from Ethiopia) thrives in Colombia’s highest altitudes. Small yields and meticulous processing make it our most special release.',
  'honey-process':
    'A meticulous, hands-on process where the coffee cherry’s mucilage clings to the bean during patio drying. The extra sugars translate directly to the cup: think honeycomb, vanilla, and warm white chocolate.',
  castillo:
    'Developed by Colombia’s Cenicafé, the Castillo cultivar is known for its resilience and cup quality. It’s the Colombian classic: dependable, sweet, and always satisfying.',
  'premium-blend':
    'Blended in-house by our roast team — this is the cup that pours the fastest at the café. Every batch is tuned to be the perfect everyday brew: bright, balanced, and never boring.',
  'signature-blend':
    'Our special-occasion blend — combining our two most refined lots into a cup with real depth. Reserved for slow mornings and long conversations.',
}

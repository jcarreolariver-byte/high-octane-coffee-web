import { useState, type MouseEvent } from 'react'
import { Plus, Check } from 'lucide-react'
import { useCart } from '@/lib/cart'
import type { CoffeeProduct } from '@/lib/catalog'

/**
 * Botón chico que agrega el café al carrito con el default variant
 * (12oz whole bean) sin salir del grid. Aparece sólo en hover en desktop —
 * en mobile la card completa sigue siendo un Link a la ficha del producto.
 * stopPropagation() para que el click NO viaje al Link padre.
 */
export default function QuickAddButton({ product }: { product: CoffeeProduct }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)

  function onClick(e: MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (added) return
    add(
      {
        id: `coffee:${product.slug}:whole-bean:12oz`,
        productSlug: product.slug,
        category: 'coffee',
        name: product.name,
        variant: '12oz · Whole Bean',
        options: { grind: 'whole-bean' },
        img: product.img,
        unitPrice: product.price,
      },
      1,
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Add ${product.name} to cart`}
      className={
        'font-mono absolute right-2 top-2 z-10 hidden items-center gap-1 rounded-sm border-2 px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] shadow-[0_3px_0_-1px_rgba(14,61,27,0.5)] transition-transform group-hover:inline-flex hover:-translate-y-0.5 md:flex md:opacity-0 md:group-hover:opacity-100 ' +
        (added
          ? 'border-green bg-green text-white-cool'
          : 'border-ink/20 bg-white-cool/95 text-ink hover:border-green hover:text-green')
      }
    >
      {added ? (
        <>
          <Check className="h-3 w-3" /> Added
        </>
      ) : (
        <>
          <Plus className="h-3 w-3" /> Add
        </>
      )}
    </button>
  )
}

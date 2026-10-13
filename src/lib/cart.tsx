import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/**
 * Opciones que eligió el cliente, en valores del catálogo (no etiquetas):
 * café → grind ('whole-bean' | 'ground') + prep (sólo si es 'ground');
 * merch → size ('M') + color ('Racing Green'). Viajan al pedido de WC;
 * el server (create-order) las valida contra src/lib/catalog.ts.
 */
export type LineOptions = { grind?: string; prep?: string; size?: string; color?: string }

export type CartLine = {
  id: string // stable per variant combo
  productSlug: string
  category: 'coffee' | 'merch'
  name: string
  variant: string // human-readable ("Whole Bean · Pour Over" / "M · Racing Green")
  options?: LineOptions // opcional: carritos guardados antes de este campo no lo traen
  img: string
  unitPrice: number
  qty: number
}

/**
 * Opciones de una línea para mandar al checkout. Si la línea viene de un
 * carrito guardado antes de que existiera `options` (localStorage), las
 * reconstruimos desde el id, que ya codificaba la variante:
 *   coffee:<slug>:<grind>[:<prep>]   ·   merch:<slug>:<size|os>:<color|std>
 * Valores raros no importan: el server descarta lo que no esté en el catálogo.
 */
export function lineOptions(line: CartLine): LineOptions {
  if (line.options) return line.options
  const [, , a, b] = (line.id || '').split(':')
  if (line.category === 'coffee') return a === 'ground' ? { grind: a, prep: b } : a ? { grind: a } : {}
  return {
    ...(a && a !== 'os' ? { size: a } : {}),
    ...(b && b !== 'std' ? { color: b } : {}),
  }
}

type CartCtx = {
  lines: CartLine[]
  count: number
  subtotal: number
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  hasHydrated: boolean
}

const CartContext = createContext<CartCtx | null>(null)
const KEY = 'hoc_cart_v1'

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [hasHydrated, setHasHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setLines(JSON.parse(raw))
    } catch {
      /* ignore */
    }
    setHasHydrated(true)
  }, [])

  useEffect(() => {
    if (!hasHydrated) return
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* ignore */
    }
  }, [lines, hasHydrated])

  const add = useCallback((line: Omit<CartLine, 'qty'>, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === line.id)
      if (existing) return prev.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l))
      return [...prev, { ...line, qty }]
    })
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, qty) } : l)))
  }, [])

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.unitPrice * l.qty, 0),
      add,
      setQty,
      remove,
      clear,
      hasHydrated,
    }),
    [lines, add, setQty, remove, clear, hasHydrated],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

export function formatUSD(n: number) {
  return `$${n.toFixed(2)}`
}

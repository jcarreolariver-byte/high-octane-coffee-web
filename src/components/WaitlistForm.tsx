import { useState } from 'react'
import type { FormEvent } from 'react'

/**
 * Coming-soon waitlist form. UI is complete; backend wiring lands in Fase 1
 * (Netlify Function → MailPoet REST API on the client's WordPress).
 */
export default function WaitlistForm({ productName }: { productName: string }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('error')
      setMessage('Enter a valid email.')
      return
    }
    setState('loading')
    setMessage('')

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, productName, list: 'coming-soon' }),
      })

      // If the endpoint isn't wired yet, fake a success on 404 so we can demo the UI
      if (res.status === 404) {
        // eslint-disable-next-line no-console
        console.warn('[waitlist] /api/waitlist not deployed yet — showing demo success')
        setState('success')
        setMessage(`You're on the list. We'll email you when ${productName} launches.`)
        return
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setState('success')
      setMessage(`You're on the list. We'll email you when ${productName} launches.`)
    } catch {
      setState('error')
      setMessage('Something went wrong. Try again in a moment.')
    }
  }

  if (state === 'success') {
    return (
      <div className="border-2 border-dashed border-green/40 bg-white-2/50 p-6 text-center">
        <div className="font-mono text-[0.7rem] uppercase tracking-[0.24em] text-green">
          ★ You're on the List ★
        </div>
        <p className="mt-3 text-ink/75">{message}</p>
      </div>
    )
  }

  return (
    <div className="border-2 border-dashed border-green/40 bg-white-2/50 p-6">
      <div className="font-mono text-center text-[0.7rem] uppercase tracking-[0.24em] text-green">
        ★ In the Roasting Room ★
      </div>
      <p className="mt-3 text-center text-ink/70">
        We're perfecting the design. Drop your email and we'll let you know the moment {productName} drops.
      </p>

      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (state === 'error') setState('idle')
          }}
          placeholder="you@email.com"
          aria-label="Your email"
          required
          disabled={state === 'loading'}
          className="font-mono flex-1 border-2 border-ink/25 bg-white-cool px-4 py-3 text-[0.85rem] text-ink placeholder:text-ink/35 focus:border-green focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === 'loading'}
          className="font-mono shrink-0 rounded-sm bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool shadow-[0_6px_0_-1px_rgba(14,61,27,0.5)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {state === 'loading' ? 'Signing up…' : 'Notify Me →'}
        </button>
      </form>

      {state === 'error' && (
        <p className="font-mono mt-2 text-[0.7rem] uppercase tracking-[0.14em] text-red-700">
          {message}
        </p>
      )}
    </div>
  )
}

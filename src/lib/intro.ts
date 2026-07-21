export const INTRO_KEY = 'hoc_intro_seen'
export const INTRO_HANDOFF = 'hoc:intro-handoff'

/** True when the intro preloader should run (first visit this session, motion allowed). */
export function introWillRun(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return true
  }
}

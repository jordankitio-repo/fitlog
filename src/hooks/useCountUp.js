import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/motion'

// A number that rolls to its new value over ~200 ms when it changes (reel
// polish): the Today totals settle when a food is added, edited or removed, so
// the action reads as finished. Neutral on purpose: no colour, weight or size
// change, and nothing else may roll (weight, roster and coach figures stay
// still). Snaps with no roll on first render, when `resetKey` changes (the
// viewed day), and whenever reduced motion is on (OS or the app override).
export const ROLL_MS = 200

export const easeOutCubic = (t) => 1 - (1 - t) ** 3

// The value shown `elapsed` ms into a roll from `from` to `to`.
export function rollValue(from, to, elapsed, ms = ROLL_MS) {
  if (elapsed >= ms) return to
  return Math.round(from + (to - from) * easeOutCubic(Math.max(0, elapsed) / ms))
}

export function useCountUp(target, { ms = ROLL_MS, resetKey } = {}) {
  const [shown, setShown] = useState(target)
  const shownRef = useRef(target)
  const keyRef = useRef(resetKey)
  const frame = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(frame.current)
    const snap = () => { shownRef.current = target; setShown(target) }
    if (keyRef.current !== resetKey) { keyRef.current = resetKey; snap(); return }
    const from = shownRef.current
    if (from === target) return
    if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') { snap(); return }
    let start = null
    const step = (now) => {
      if (start === null) start = now
      const v = rollValue(from, target, now - start, ms)
      shownRef.current = v
      setShown(v)
      if (now - start < ms) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target, resetKey, ms])

  return shown
}

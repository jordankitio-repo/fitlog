import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/motion'

// A number that rolls to its new value over ~200 ms when it changes (reel
// polish): the Today totals settle when a food is added, edited or removed, so
// the action reads as finished. Neutral on purpose: no colour, weight or size
// change. The Today macros roll, and so does the Weight tile when a weigh-in
// is saved or edited (founder call 2026-12-09, one decimal); roster and coach
// figures stay still. Snaps with no roll on first render, when `resetKey` changes (the
// viewed day), and whenever reduced motion is on (OS or the app override).
export const ROLL_MS = 200

export const easeOutCubic = (t) => 1 - (1 - t) ** 3

// The value shown `elapsed` ms into a roll from `from` to `to`.
// `decimals` keeps a weight's tenths while it moves (66.7 -> 66.4).
export function rollValue(from, to, elapsed, ms = ROLL_MS, decimals = 0) {
  if (elapsed >= ms) return to
  const f = 10 ** decimals
  return Math.round((from + (to - from) * easeOutCubic(Math.max(0, elapsed) / ms)) * f) / f
}

export function useCountUp(target, { ms = ROLL_MS, resetKey, decimals = 0 } = {}) {
  const [shown, setShown] = useState(target)
  const shownRef = useRef(target)
  const keyRef = useRef(resetKey)
  const frame = useRef(0)
  // A new key shows the new value on the very render it arrives, not a frame
  // later when the effect snaps (Today: the day's figures arrive settled,
  // while the content is still invisible, day-change motion §4).
  const [seenKey, setSeenKey] = useState(resetKey)
  if (seenKey !== resetKey) { setSeenKey(resetKey); setShown(target) }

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
      const v = rollValue(from, target, now - start, ms, decimals)
      shownRef.current = v
      setShown(v)
      if (now - start < ms) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target, resetKey, ms, decimals])

  return shown
}

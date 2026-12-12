import { useEffect } from 'react'

// How much of the layout viewport's bottom the on-screen keyboard covers.
// There is no @capacitor/keyboard plugin (and contentInset is "never"), so the
// web signal: the visual viewport shrinks (and may scroll) while the layout
// viewport, which fixed elements are placed against, keeps its height. Under
// the threshold it is browser chrome moving, not a keyboard.
export const KEYBOARD_MIN = 120

export function keyboardInset({ innerHeight, vvHeight, vvOffsetTop = 0 }) {
  const covered = Math.round(innerHeight - vvHeight - vvOffsetTop)
  return covered > KEYBOARD_MIN ? covered : 0
}

// While `active`, publish the inset as --kb-inset on <html> (and the class
// kb-up while it is non-zero) so a sheet can lift its bottom, and its pinned
// footer, onto the keyboard (Add food, frame 6). Cleared on deactivate.
export function useKeyboardInset(active) {
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null
    const root = document.documentElement
    if (!active || !vv) return undefined
    const apply = () => {
      const px = keyboardInset({ innerHeight: window.innerHeight, vvHeight: vv.height, vvOffsetTop: vv.offsetTop })
      root.style.setProperty('--kb-inset', `${px}px`)
      root.classList.toggle('kb-up', px > 0)
    }
    apply()
    vv.addEventListener('resize', apply)
    vv.addEventListener('scroll', apply)
    return () => {
      vv.removeEventListener('resize', apply)
      vv.removeEventListener('scroll', apply)
      root.style.removeProperty('--kb-inset')
      root.classList.remove('kb-up')
    }
  }, [active])
}

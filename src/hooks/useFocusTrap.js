import { useEffect, useRef } from 'react'

// Accessibility for modal dialogs. When `active`, focus moves into the dialog,
// Tab / Shift+Tab cycle within it (never escaping to the page behind), Esc
// closes it, and focus returns to whatever was focused before it opened.
// Attach the returned ref to the dialog container element.
//
// Safe to call unconditionally (e.g. before an early `return null`): when
// `active` is false it does nothing.
export function useFocusTrap(active, onClose, { focusContainer = false } = {}) {
  const ref = useRef(null)
  // The latest onClose, read at Esc time. NOT an effect dependency: callers
  // pass an inline arrow, which is a new function every render, and re-running
  // the effect then moved focus back to the dialog's first control (its close
  // button) on every keystroke. A typed field in a sheet kept only its first
  // character. Focus moves when the dialog opens, and only then.
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })
  useEffect(() => {
    if (!active || !ref.current) return
    const node = ref.current
    const prevFocused = document.activeElement

    const focusable = () =>
      Array.from(
        node.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)

    // Move focus into the dialog: first focusable, else the container itself.
    // focusContainer: land on the dialog itself rather than its first control.
    // ActionSheet uses it because it opens under a touch, and WebKit draws the
    // keyboard focus ring on a programmatically focused button even then --
    // the first action appeared pre-selected. A screen reader still announces
    // the dialog by its label, and Tab moves into the actions.
    const first = focusContainer ? null : focusable()[0]
    if (first) first.focus()
    else {
      node.setAttribute('tabindex', '-1')
      node.focus()
    }

    const onKey = (e) => {
      // A dialog stacked over this one (a ConfirmDialog over a Modal) owns the
      // keyboard while focus is inside it: this trap must neither pull focus
      // back nor close on its Esc.
      const at = document.activeElement
      if (at && !node.contains(at) && at.closest?.('[aria-modal="true"]')) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusable()
      if (!items.length) {
        e.preventDefault()
        return
      }
      const idx = items.indexOf(document.activeElement)
      if (e.shiftKey && idx <= 0) {
        e.preventDefault()
        items[items.length - 1].focus()
      } else if (!e.shiftKey && (idx === items.length - 1 || idx === -1)) {
        e.preventDefault()
        items[0].focus()
      }
    }

    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      if (prevFocused && typeof prevFocused.focus === 'function') prevFocused.focus()
    }
  }, [active, focusContainer])

  return ref
}

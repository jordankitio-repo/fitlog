import { useState } from 'react'
import { createPortal } from 'react-dom'
import Button from './Button'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { usePresence } from '../hooks/usePresence'
import { isGlassOn } from '../utils/material'

// Branded confirm / notice modal — the on-brand replacement for window.confirm
// and window.alert. Centered card over a dimmed, blurred backdrop.
// Props: { open, title?, message, confirmLabel?, cancelLabel?, danger?,
//          onConfirm, onCancel }. Omit cancelLabel for a single-button notice.
//
// Built like the sheets (Modal explains): a still layer holding the scrim and
// the card as SIBLINGS, so a glass card is never inside a fading parent. The
// material lives in index.css (.alert-panel), not inline, so glass can reach
// it. In glass (today-glass-upgrade §3.6) it pops in and out like a desktop
// sheet tile; the solid design still appears and vanishes in one frame, as it
// ships, so it is kept on screen for its exit only while glass is on.
export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  danger = false, onConfirm, onCancel,
}) {
  const isConfirm = Boolean(cancelLabel && onCancel)
  // Focus trap + Esc + focus restore (a11y). Esc dismisses: cancel a confirm,
  // acknowledge a notice. Called before the early return (rules of hooks).
  const dialogRef = useFocusTrap(open, isConfirm ? onCancel : onConfirm)
  const presence = usePresence(open)
  // What the card said, kept for its exit: callers clear their dialog state
  // on close, which would empty the card while it fades.
  const live = { title, message, confirmLabel, cancelLabel, danger, isConfirm }
  const [kept, setKept] = useState(live)
  if (open && (kept.title !== title || kept.message !== message || kept.confirmLabel !== confirmLabel
    || kept.cancelLabel !== cancelLabel || kept.danger !== danger || kept.isConfirm !== isConfirm)) {
    setKept(live)
  }
  const exiting = !open && presence.closing && isGlassOn()
  if (!open && !exiting) return null
  const v = open ? live : kept
  const dismiss = exiting ? undefined : (isConfirm ? onCancel : onConfirm)
  return createPortal(
    <div className={`sheet-layer is-alert${exiting ? ' sheet-closing' : ''}`} role="presentation">
      <div className="sheet-scrim" onClick={dismiss} />
      <div
        ref={dialogRef}
        role={v.isConfirm ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-label={v.title || v.message}
        onClick={(e) => e.stopPropagation()}
        className="alert-panel"
      >
        {v.title && <h3 style={{ margin: 0, fontSize: 'var(--text-subhead)' }}>{v.title}</h3>}
        <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-muted)', lineHeight: 1.5 }}>{v.message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          {v.isConfirm && <Button onClick={exiting ? undefined : onCancel} variant="muted" size="sm">{v.cancelLabel}</Button>}
          <Button onClick={exiting ? undefined : onConfirm} variant={v.danger ? 'danger-solid' : 'primary'} size="sm">{v.confirmLabel}</Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cardStyle } from '../utils/styles'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { usePresence } from '../hooks/usePresence'
import { Icon } from './ui'

// Branded content modal: a centered tile over a dimmed, blurred backdrop, with
// a header (title + ✕) and a scrollable body. Dismiss via backdrop, ✕, or Esc.
// Keeps long content (e.g. saved meals) off the page so it never stretches it.
//
// `sheet` takes the notifications' frame instead (.sheet-backdrop and
// .sheet-panel): on a phone it rises from the bottom edge, full width, the
// way an iOS sheet does; on a desktop it is still the centred tile.
// `tall` fixes a phone sheet at iOS's large height, for content that arrives
// after the sheet starts to rise (a report); a form sizes to itself.
// `height` fixes the frame instead of sizing to content (a CSS length, e.g.
// 'min(680px, 85vh)'): the tile takes it as its height and a phone sheet goes
// tall, so the dialog never moves as its content changes. Only the body
// scrolls. `footer` renders below the scrolling body, outside it, behind a
// hairline. `onBackdrop` overrides what a backdrop click does (default
// onClose); pass a no-op to keep a dirty form open. `className` is added to
// a sheet's panel, for a sheet with its own layout (Today's Add food).
export default function Modal({ open, title, onClose, children, maxWidth = 520, sheet = false, tall = false, height = null, footer = null, onBackdrop, className = '' }) {
  // Focus trap + Esc + focus restore (a11y); the hook owns Esc now.
  const dialogRef = useFocusTrap(open, onClose)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  // A sheet slides back down on close (.sheet-closing) instead of vanishing.
  const presence = usePresence(open && sheet)

  if (!open && !(sheet && presence.shown)) return null
  const backdrop = onBackdrop || onClose
  const foot = footer && (
    <div className="modal-footer">{footer}</div>
  )
  const header = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
      <h3 style={{ margin: 0, fontSize: 'var(--text-subhead)' }}>{title}</h3>
      <button onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}><Icon name="x" size={18} /></button>
    </div>
  )
  if (sheet) {
    return createPortal(
      <div className={`sheet-backdrop${presence.closing ? ' sheet-closing' : ''}`} role="presentation" onClick={presence.closing ? undefined : backdrop}>
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
          className={`sheet-panel modal-sheet${tall || height ? ' is-tall' : ''}${height ? ' has-height' : ''}${footer ? ' has-footer' : ''}${className ? ` ${className}` : ''}`}
          style={{ '--sheet-max': `${maxWidth}px`, ...(height ? { '--sheet-height': height } : null) }}
        >
          {header}
          <div className="modal-sheet-body">{children}</div>
          {foot}
        </div>
      </div>,
      document.body,
    )
  }
  return createPortal(
    <div
      onClick={backdrop}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(3px)', WebkitBackdropFilter: 'blur(3px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 4000, padding: 16,
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        style={{ ...cardStyle, maxWidth, width: '100%', ...(height ? { height } : { maxHeight: '85vh' }), display: 'flex', flexDirection: 'column', padding: 0, boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)' }}
      >
        {header}
        <div style={{ padding: '16px 20px', overflowY: 'auto', overscrollBehavior: 'contain', ...(height ? { flex: 1, minHeight: 0 } : null) }}>{children}</div>
        {foot}
      </div>
    </div>,
    document.body,
  )
}

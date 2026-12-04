// @vitest-environment jsdom
// AC 21: the card's heading is the focus target after "Show setup steps".
// It must be focusable by script (tabIndex -1), never a tab stop, and draw no
// outline in any modality (ux.md §5).
import { describe, it, expect, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import SetupCard from './SetupCard'
import { deriveSetupSteps } from '../utils/firstRun'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let root, host
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
})

describe('SetupCard focus target (AC 21)', () => {
  it('#setup-title takes programmatic focus with no outline', () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    const derived = deriveSetupSteps({ avatarUrl: null, pendingInvites: [], invitedCount: 0, clients: [], clientStats: {} })
    act(() => root.render(<SetupCard derived={derived} onAddPhoto={() => {}} onInvite={() => {}} onHide={() => {}} />))

    const title = document.getElementById('setup-title')
    expect(title).not.toBeNull()
    expect(title.textContent).toBe('Get set up')
    expect(title.getAttribute('tabindex')).toBe('-1')
    expect(title.style.outline).toBe('none')

    title.focus()
    expect(document.activeElement).toBe(title)
  })
})

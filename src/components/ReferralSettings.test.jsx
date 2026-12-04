import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const rpc = vi.fn()
vi.mock('../supabase', () => ({ supabase: { rpc: (...a) => rpc(...a) } }))

const { default: ReferralSettings } = await import('./ReferralSettings')

globalThis.IS_REACT_ACT_ENVIRONMENT = true
// jsdom has no matchMedia; SettingRow and Button read it.
window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })

let container, root
async function render(props = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => { root.render(<ReferralSettings isMobile={false} {...props} />) })
  await act(async () => { await Promise.resolve() })
  return container
}

beforeEach(() => { rpc.mockReset() })
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  vi.useRealTimers()
})

const status = c => c.querySelector('[role="status"]')
const button = (c, label) => [...c.querySelectorAll('button')].find(b => b.textContent.includes(label))

describe('ReferralSettings', () => {
  it('shows the link built from the origin and the own code', async () => {
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p', referred: false, referred_at: null }, error: null })
    const c = await render()
    expect(rpc).toHaveBeenCalledWith('my_referral')
    expect(c.querySelector('input').value).toBe(`${window.location.origin}/?ref=k7m2q9xd3p`)
    expect(c.querySelector('input').readOnly).toBe(true)
    expect(c.querySelector('input').getAttribute('aria-label')).toBe('Your referral link')
    expect(c.textContent).toContain('When a coach signs up from this link, Gardnr records that you sent them.')
    expect(status(c).textContent).toBe('')
  })

  it('renders identically whatever the referral record holds (AC 16)', async () => {
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p', referred: false, referred_at: null }, error: null })
    const a = (await render()).innerHTML
    act(() => root.unmount()); container.remove()
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p', referred: true, referred_at: '2026-12-01T00:00:00Z', referrals: 7 }, error: null })
    const b = (await render()).innerHTML
    expect(b).toBe(a)
  })

  it('Loading sizes the skeleton by a hidden copy of the field, so nothing shifts (R2-1)', async () => {
    rpc.mockReturnValue(new Promise(() => {}))
    const c = await render()
    const ghost = c.querySelector('input')
    expect(ghost.tabIndex).toBe(-1)
    expect(ghost.closest('[aria-hidden="true"]')).toBeTruthy()
    const skeleton = c.querySelector('.skeleton')
    expect(skeleton.style.position).toBe('absolute')
    expect(skeleton.parentElement).toBe(ghost.parentElement)
    const styleOf = el => Object.fromEntries([...el.style].map(k => [k, el.style.getPropertyValue(k)]))
    const { visibility, ...ghostStyle } = styleOf(ghost)
    expect(visibility).toBe('hidden')
    act(() => root.unmount()); container.remove()
    // The Ready field carries the same style, so it renders the same box.
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p' }, error: null })
    expect(ghostStyle).toEqual(styleOf((await render()).querySelector('input')))
  })

  it('shows Unavailable with Try again outside the status line when the read fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'nope' } })
    const c = await render()
    expect(c.querySelector('input')).toBeNull()
    expect(status(c).textContent).toBe("Your link didn't load.")
    const retry = button(c, 'Try again')
    expect(retry).toBeTruthy()
    expect(status(c).contains(retry)).toBe(false)

    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p' }, error: null })
    await act(async () => { retry.click() })
    await act(async () => { await Promise.resolve() })
    expect(c.querySelector('input')).toBeTruthy()
    expect(status(c).textContent).toBe('')
  })

  it('Copy writes the link, says Copied, announces once and reverts after 2s', async () => {
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p' }, error: null })
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const c = await render()
    vi.useFakeTimers()
    await act(async () => { button(c, 'Copy').click() })
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/?ref=k7m2q9xd3p`)
    expect(status(c).querySelector('.sr-only').textContent).toBe('Link copied')
    await act(async () => { vi.advanceTimersByTime(2000) })
    expect(status(c).textContent).toBe('')
  })

  it('a blocked clipboard selects the field and says so, not as an error', async () => {
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p' }, error: null })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true })
    const c = await render()
    await act(async () => { button(c, 'Copy').click() })
    expect(status(c).textContent).toBe("Couldn't copy. The link is selected, so you can copy it yourself.")
    expect(document.activeElement).toBe(c.querySelector('input'))
  })

  it('Share renders only on a phone with navigator.share', async () => {
    rpc.mockResolvedValue({ data: { code: 'k7m2q9xd3p' }, error: null })
    let c = await render({ isMobile: true })
    expect(button(c, 'Share')).toBeUndefined()
    act(() => root.unmount()); container.remove()

    const share = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    c = await render({ isMobile: false })
    expect(button(c, 'Share')).toBeUndefined()
    act(() => root.unmount()); container.remove()

    c = await render({ isMobile: true })
    await act(async () => { button(c, 'Share').click() })
    expect(share).toHaveBeenCalledWith({ url: `${window.location.origin}/?ref=k7m2q9xd3p` })
    delete navigator.share
  })
})

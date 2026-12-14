// @vitest-environment jsdom
//
// Coach redesign B1-B6 (founder round 6): one unticked box, one muted button
// whose label follows the box, the purpose line on the card, and the policy
// link to the photo-sharing paragraph of the Consumer Health Data page.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const image = { url: 'blob:x' }
vi.mock('../hooks/useShareImage', () => ({ useShareImage: () => image.url }))
const decideShare = vi.fn()
vi.mock('../utils/photoShare', () => ({
  decideShare: (...a) => decideShare(...a),
  shareErrorMessage: () => "Couldn't do that. Try again.",
  shortDate: (d) => ({ '2026-10-05': 'Oct 5', '2026-12-07': 'Dec 7' })[d] || d,
  stampDate: () => 'Nov 3',
}))

const { default: PhotoShareCard } = await import('./PhotoShareCard')

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  image.url = 'blob:x'
  decideShare.mockReset()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const pending = { id: 'r1', status: 'pending', before_date: '2026-10-05', after_date: '2026-12-07' }
const render = (props) => act(() => root.render(
  <MemoryRouter><PhotoShareCard coachFirstName="Jordan" request={pending} {...props} /></MemoryRouter>,
))
const box = () => host.querySelector('input[type="checkbox"]')
const answer = () => host.querySelector('button.ct-share-answer')
const text = () => host.textContent

describe('PhotoShareCard (pending)', () => {
  it('shows the intro, the purpose line, an unticked box and "Don\'t allow"', () => {
    render()
    expect(text()).toContain('Jordan asked to share your progress photos from Oct 5 and Dec 7.')
    expect(text()).toContain('Jordan wants to post this before and after to show client results, for example on Instagram or their website. You can stop sharing any time in Profile › Data › Shared photos. Copies already posted stay up until Jordan removes them.')
    expect(text()).toContain('I hereby grant Jordan permission to use these images in accordance with the Gardnr sharing policy.')
    expect(box().checked).toBe(false)
    expect(answer().textContent).toBe("Don't allow")
    // The old line is gone.
    expect(text()).not.toContain('can save this image')
  })

  it('links the policy to the photo-sharing section', () => {
    render()
    const link = [...host.querySelectorAll('a')].find(a => a.textContent === 'Gardnr sharing policy')
    expect(link.getAttribute('href')).toBe('/health-data-privacy#photo-sharing')
  })

  it('relabels the one button "Allow" when ticked and sends allow', async () => {
    decideShare.mockResolvedValue({ ...pending, status: 'allowed' })
    const onChange = vi.fn()
    render({ onChange })
    act(() => box().click())
    expect(box().checked).toBe(true)
    expect(answer().textContent).toBe('Allow')
    await act(async () => answer().click())
    expect(decideShare).toHaveBeenCalledWith('r1', true)
    expect(onChange).toHaveBeenCalledWith({ ...pending, status: 'allowed' })
  })

  it('sends a decline when the box is left unticked', async () => {
    decideShare.mockResolvedValue({ ...pending, status: 'declined' })
    render()
    await act(async () => answer().click())
    expect(decideShare).toHaveBeenCalledWith('r1', false)
  })

  it('disables the box and the button while the answer is sending, with no fade', async () => {
    let resolve
    decideShare.mockReturnValue(new Promise(r => { resolve = r }))
    render()
    act(() => box().click())
    await act(async () => answer().click())
    expect(answer().disabled).toBe(true)
    expect(answer().getAttribute('aria-busy')).toBe('true')
    expect(answer().style.opacity).toBe('1')
    expect(box().disabled).toBe(true)
    await act(async () => resolve({ ...pending, status: 'allowed' }))
  })

  it('keeps the box ticked and shows the error after a failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    decideShare.mockRejectedValue(new Error('boom'))
    render()
    act(() => box().click())
    await act(async () => answer().click())
    expect(host.querySelector('[role="alert"]').textContent).toBe("Couldn't do that. Try again.")
    expect(box().checked).toBe(true)
    expect(answer().disabled).toBe(false)
  })

  it('hides the purpose line and disables the box when the photos were removed', async () => {
    image.url = 'missing'
    decideShare.mockResolvedValue({ ...pending, status: 'declined' })
    render()
    expect(text()).toContain('These photos were removed.')
    expect(text()).not.toContain('wants to post this')
    expect(box().disabled).toBe(true)
    expect(answer().textContent).toBe("Don't allow")
    expect(answer().disabled).toBe(false)
    await act(async () => answer().click())
    expect(decideShare).toHaveBeenCalledWith('r1', false)
  })
})

describe('PhotoShareCard (decided)', () => {
  it.each([
    ['allowed', 'You allowed this on Nov 3.'],
    ['declined', "You didn't allow this."],
    ['revoked', 'You stopped sharing this on Nov 3.'],
  ])('%s: the outcome line and no controls', (status, line) => {
    render({ request: { ...pending, status } })
    expect(text()).toContain(line)
    expect(box()).toBeNull()
    expect(answer()).toBeNull()
    expect(text()).not.toContain('wants to post this')
  })
})

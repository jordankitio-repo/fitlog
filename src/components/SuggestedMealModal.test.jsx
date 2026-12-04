// @vitest-environment jsdom
//
// design-review.md Round 5 F6: a failed save left focus on <body>, because
// Save goes into loading (disabled) and nothing handed focus back while the
// dialog stayed open. A failed delete keeps sending focus to Cancel.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('../supabase', () => ({ supabase: {} }))
vi.mock('../utils/foodSearch', () => ({ searchFoods: vi.fn(async () => []) }))
vi.mock('../utils/suggestedMeals', async (orig) => ({
  ...(await orig()),
  checkSuggestion: () => ({}),
  saveSuggestion: vi.fn(),
  deleteSuggestion: vi.fn(),
}))

const { saveSuggestion, deleteSuggestion } = await import('../utils/suggestedMeals')
const { default: SuggestedMealModal } = await import('./SuggestedMealModal')

const frame = () => new Promise((r) => requestAnimationFrame(() => r()))
const initial = { id: 'sm1', name: 'Oats', meal: 'breakfast', day_types: [], other_days: false, items: [] }
let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.clearAllMocks()
})

async function render(props = {}) {
  await act(async () => {
    root.render(<SuggestedMealModal open initial={initial} clientId="c" coachId="k" liveNames={[]} onClose={() => {}} {...props} />)
  })
  await act(frame)
}

async function clickSave() {
  const btn = document.getElementById('sm-save')
  btn.focus()
  await act(async () => { btn.click() })
  await act(frame)
}

for (const outcome of ['gone', 'cap', 'error']) {
  it(`focus returns to Save after a '${outcome}' save failure`, async () => {
    await render({ onGone: () => {} })
    // A browser drops focus to <body> when the focused Save turns disabled.
    saveSuggestion.mockImplementation(async () => { document.activeElement?.blur(); return outcome })
    await clickSave()
    expect(document.querySelector('[role="alert"]')).not.toBeNull()
    expect(document.activeElement).toBe(document.getElementById('sm-save'))
  })
}

it('leaves focus alone if the user already moved it', async () => {
  saveSuggestion.mockImplementation(async () => { document.getElementById('sm-cancel').focus(); return 'error' })
  await render()
  await clickSave()
  expect(document.activeElement).toBe(document.getElementById('sm-cancel'))
})

it('a failed delete still sends focus to Cancel', async () => {
  deleteSuggestion.mockResolvedValue('error')
  await render()
  const del = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Delete')
  await act(async () => { del.click() })
  const confirm = [...document.querySelectorAll('[role="dialog"] button, [role="alertdialog"] button')]
    .filter((b) => /delete/i.test(b.textContent)).pop()
  await act(async () => { confirm.click() })
  await act(frame)
  expect(document.activeElement).toBe(document.getElementById('sm-cancel'))
})

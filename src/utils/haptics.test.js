import { describe, it, expect, vi, beforeEach } from 'vitest'

const native = { value: false }
const notification = vi.fn()
const selection = vi.fn()
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native.value } }))
vi.mock('@capacitor/haptics', () => ({
  Haptics: {
    notification: (...a) => notification(...a),
    selectionStart: () => selection('start'),
    selectionChanged: () => selection('changed'),
    selectionEnd: () => selection('end'),
  },
  NotificationType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' },
}))

const { hapticSuccess, hapticError, hapticSelectionStart, hapticSelectionChanged, hapticSelectionEnd } = await import('./haptics')

describe('haptics', () => {
  beforeEach(() => { notification.mockReset(); selection.mockReset(); native.value = false })

  it('does nothing on the web, and never throws', async () => {
    await expect(hapticSuccess()).resolves.toBeUndefined()
    await expect(hapticError()).resolves.toBeUndefined()
    expect(notification).not.toHaveBeenCalled()
  })

  it('fires a success or error notification in the iOS app', async () => {
    native.value = true
    await hapticSuccess()
    await hapticError()
    expect(notification.mock.calls).toEqual([[{ type: 'SUCCESS' }], [{ type: 'ERROR' }]])
  })

  it('swallows a plugin failure (an older native build without the plugin)', async () => {
    native.value = true
    notification.mockRejectedValueOnce(new Error('not implemented'))
    await expect(hapticSuccess()).resolves.toBeUndefined()
  })

  it('tab bar drag: the selection ticks do nothing on the web', async () => {
    await hapticSelectionStart()
    await hapticSelectionChanged()
    await hapticSelectionEnd()
    expect(selection).not.toHaveBeenCalled()
  })

  it('tab bar drag: start, changed and end reach the plugin in order in the iOS app', async () => {
    native.value = true
    // Awaited one by one: vitest can hand concurrent first dynamic imports
    // the unmocked module, which is a test artefact, not app behaviour.
    await hapticSelectionStart()
    await hapticSelectionChanged()
    await hapticSelectionChanged()
    await hapticSelectionEnd()
    expect(selection.mock.calls.flat()).toEqual(['start', 'changed', 'changed', 'end'])
  })

  it('tab bar drag: swallows a plugin failure', async () => {
    native.value = true
    selection.mockImplementationOnce(() => { throw new Error('not implemented') })
    await expect(hapticSelectionChanged()).resolves.toBeUndefined()
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'

const native = { value: false }
const notification = vi.fn()
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native.value } }))
vi.mock('@capacitor/haptics', () => ({
  Haptics: { notification: (...a) => notification(...a) },
  NotificationType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' },
}))

const { hapticSuccess, hapticError } = await import('./haptics')

describe('haptics', () => {
  beforeEach(() => { notification.mockReset(); native.value = false })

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
})

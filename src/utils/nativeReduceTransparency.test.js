import { describe, it, expect, vi } from 'vitest'
import { watchNativeReduceTransparency } from './nativeReduceTransparency'

const flush = () => new Promise(r => setTimeout(r, 0))

function fakePlugin(initial) {
  let listener = null
  const remove = vi.fn()
  return {
    remove,
    fire: (enabled) => listener?.({ enabled }),
    getReduceTransparency: vi.fn(async () => ({ enabled: initial })),
    addListener: vi.fn(async (_name, fn) => { listener = fn; return { remove } }),
  }
}

describe('watchNativeReduceTransparency', () => {
  it('does nothing outside the native app', async () => {
    const plugin = fakePlugin(true)
    const cb = vi.fn()
    watchNativeReduceTransparency(cb, { native: false, plugin })
    await flush()
    expect(cb).not.toHaveBeenCalled()
    expect(plugin.getReduceTransparency).not.toHaveBeenCalled()
  })

  it('reports the current setting, then every change', async () => {
    const plugin = fakePlugin(true)
    const cb = vi.fn()
    watchNativeReduceTransparency(cb, { native: true, plugin })
    await flush()
    expect(cb).toHaveBeenLastCalledWith(true)
    plugin.fire(false)
    expect(cb).toHaveBeenLastCalledWith(false)
  })

  it('stops reporting and removes its listener on unsubscribe', async () => {
    const plugin = fakePlugin(false)
    const cb = vi.fn()
    const stop = watchNativeReduceTransparency(cb, { native: true, plugin })
    await flush()
    stop()
    plugin.fire(true)
    expect(cb).not.toHaveBeenCalledWith(true)
    expect(plugin.remove).toHaveBeenCalled()
  })

  it('stays on glass when an older app build lacks the method', async () => {
    const cb = vi.fn()
    const plugin = {
      getReduceTransparency: () => Promise.reject(new Error('not implemented')),
      addListener: () => Promise.reject(new Error('not implemented')),
    }
    watchNativeReduceTransparency(cb, { native: true, plugin })
    await flush()
    expect(cb).not.toHaveBeenCalled()
  })
})

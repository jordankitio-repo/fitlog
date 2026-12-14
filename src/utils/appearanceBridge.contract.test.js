// The Appearance bridge is held together by names alone: utils/theme.js
// registers the proxy, utils/nativeReduceTransparency.js and theme.js call it,
// and AppearancePlugin in ios/App/App/SceneDelegate.swift answers. A name
// changed on one side still builds and passes every other test; in the app
// the call or the event just never arrives (the page stays on glass under
// Reduce Transparency). So each name is read from the JS and looked for in the
// Swift, and a rename on either side fails here.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// A file without its comments, so a name that is only mentioned never counts.
const code = (path) => readFileSync(path, 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:])\/\/.*$/gm, '$1')
const swift = code('ios/App/App/SceneDelegate.swift')
const watcher = code('src/utils/nativeReduceTransparency.js')
const theme = code('src/utils/theme.js')

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// The first group of `re` in `src`, failing with `what` when it is not there.
function pick(src, re, what) {
  const m = src.match(re)
  expect(m, `not found: ${what}`).not.toBeNull()
  return m[1]
}
// The names, as the JS side uses them.
const watcherMethod = () => pick(watcher, /\bplugin\s*\.\s*(\w+)\s*\(\s*\)/, 'plugin.<method>() in nativeReduceTransparency.js')
const themeMethod = () => {
  const proxy = pick(theme, /\bconst\s+(\w+)\s*=\s*registerPlugin\(/, 'const <proxy> = registerPlugin(...) in theme.js')
  return pick(theme, new RegExp(`\\b${proxy}\\s*\\.\\s*(\\w+)\\s*\\(`), `${proxy}.<method>(...) in theme.js`)
}
const event = () => pick(watcher, /\baddListener\(\s*['"]([^'"]+)['"]/, "addListener('<event>') in nativeReduceTransparency.js")
const key = () => pick(watcher, /\bdata\s*\?\.\s*(\w+)/, 'data?.<key> in nativeReduceTransparency.js')
const registered = () => pick(theme, /\bregisterPlugin\(\s*['"]([^'"]+)['"]\s*\)/, "registerPlugin('<name>') in theme.js")

describe('the Appearance bridge: the JS names are the ones SceneDelegate.swift uses', () => {
  it('every method the JS calls is exposed and implemented', () => {
    for (const m of [watcherMethod(), themeMethod()]) {
      expect(swift, `CAPPluginMethod(name: "${m}"`).toMatch(new RegExp(`CAPPluginMethod\\(\\s*name:\\s*"${m}"`))
      expect(swift, `@objc func ${m}(_ call: CAPPluginCall)`)
        .toMatch(new RegExp(`@objc\\s+(\\w+\\s+)*func\\s+${m}\\s*\\(\\s*_\\s+call\\s*:\\s*CAPPluginCall\\s*\\)`))
    }
  })

  it('the event the watcher listens for is the one Swift sends, with the key the watcher reads', () => {
    const e = event()
    const m = watcherMethod()
    const k = new RegExp(`"${key()}"\\s*:`)
    const sent = pick(swift, new RegExp(`notifyListeners\\(\\s*"${esc(e)}"\\s*,\\s*data:\\s*\\[([^\\]]*)\\]`),
      `notifyListeners("${e}", data: [...]) in SceneDelegate.swift`)
    expect(sent, `the "${e}" payload`).toMatch(k)
    // The method's answer is read by the same function as the event.
    const answered = pick(swift, new RegExp(`func\\s+${m}\\s*\\([^)]*\\)\\s*\\{[^}]*call\\.resolve\\(\\s*\\[([^\\]]*)\\]`),
      `call.resolve([...]) in ${m}`)
    expect(answered, `the ${m} payload`).toMatch(k)
  })

  it('the name theme.js registers is the jsName Swift declares, and that plugin is registered with the bridge', () => {
    const n = registered()
    const cls = pick(swift, new RegExp(`\\bclass\\s+(\\w+)[^{]*\\{[^}]*\\bjsName\\s*=\\s*"${esc(n)}"`),
      `a plugin class with jsName = "${n}" in SceneDelegate.swift`)
    expect(swift, `bridge?.registerPluginInstance(${cls}())`)
      .toMatch(new RegExp(`bridge\\?\\.registerPluginInstance\\(\\s*${cls}\\(\\s*\\)\\s*\\)`))
  })

  it('does not expose the removed reduceTransparency method', () => {
    expect(swift).not.toMatch(/CAPPluginMethod\(\s*name:\s*"reduceTransparency"/)
  })
})

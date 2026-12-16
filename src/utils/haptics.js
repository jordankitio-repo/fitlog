import { Capacitor } from '@capacitor/core'

// One tap from the phone on the moments a client finishes something for their
// coach (reel polish): marking a day complete, sending a check-in, and a save
// that failed. Nothing else: never on food add, never on coach screens. The
// one exception is the tab bar, which is the system's own control: dragging
// its lens ticks once per tab crossed, as iOS 26's does (island-touch). iOS
// app only; on the web this does nothing. iOS itself skips the tap when the
// person turned System Haptics off, so the OS setting needs no code here.
//
// Never throws and is never awaited: a missing plugin in an older native build
// means silence, not a broken save.
async function fire(type) {
  try {
    if (!Capacitor.isNativePlatform()) return
    const { Haptics, NotificationType } = await import('@capacitor/haptics')
    await Haptics.notification({ type: NotificationType[type] })
  } catch {
    // never surface
  }
}

export const hapticSuccess = () => fire('Success')
export const hapticError = () => fire('Error')

// The tab bar drag (island-touch): UISelectionFeedbackGenerator, the light
// tick iOS 26's tab bar gives as its lens crosses a tab. `start` when the drag
// begins (it creates and prepares the generator: `changed` does nothing
// without it), `changed` on each tab crossed, `end` on release or cancel.
async function selection(step) {
  try {
    if (!Capacitor.isNativePlatform()) return
    const { Haptics } = await import('@capacitor/haptics')
    await Haptics[step]()
  } catch {
    // never surface
  }
}

export const hapticSelectionStart = () => selection('selectionStart')
export const hapticSelectionChanged = () => selection('selectionChanged')
export const hapticSelectionEnd = () => selection('selectionEnd')

import { Capacitor } from '@capacitor/core'

// One tap from the phone on the moments a client finishes something for their
// coach (reel polish): marking a day complete, sending a check-in, and a save
// that failed. Nothing else: never on food add, never on coach screens. iOS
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

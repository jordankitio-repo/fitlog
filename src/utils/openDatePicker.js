// The calendar glyphs lay an invisible native date input over themselves.
// On a phone, tapping that input opens the picker. With a mouse it does not:
// the click lands on the input's month/day/year text and only focuses it, so
// on desktop the calendar did nothing. With a fine pointer, open the picker
// explicitly. Touch is left alone: WKWebView already opens it on tap, and
// showPicker() there is not something to lean on.
export function openDatePicker(input) {
  if (!input || typeof input.showPicker !== 'function') return
  if (typeof window === 'undefined' || !window.matchMedia?.('(pointer: fine)').matches) return
  try { input.showPicker() } catch { /* not allowed here (e.g. no user gesture); the focused input still takes typing */ }
}

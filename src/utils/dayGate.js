// When a read for one day may change what the Today content shows
// (day-change motion §2 and §4).
//
// - Only the LATEST requested day's reads land. Stepping through B to C,
//   B's replies can come back after C's; they are dropped, so the content
//   never shows B's records under C's title.
// - Nothing lands while the content is sliding out. The day on screen eases
//   out for 140ms on the press; a reply that came back in that time waits
//   until the content is hidden, then lands (or is dropped if the reader has
//   moved on meanwhile).
//
// `setLatest(day)` names the day now asked for. `hold()` starts an out-slide,
// `release()` ends it. `commit(day)` resolves true when a read for `day`
// may set state: it waits out any out-slide, then checks the day is still
// the latest. A refresh in place (tab return, pull to refresh, a sync) asks
// for the day on screen, so it lands at once when nothing is sliding.
export function createDayGate(initial = null) {
  let latest = initial
  let pending = null // { promise, resolve } while an out-slide runs

  return {
    setLatest(day) { latest = day },
    isLatest(day) { return day === latest },
    hold() {
      if (pending) return
      let resolve
      const promise = new Promise((r) => { resolve = r })
      pending = { promise, resolve }
    },
    release() {
      const p = pending
      pending = null
      p?.resolve()
    },
    get holding() { return pending !== null },
    async commit(day) {
      if (day !== latest) return false
      while (pending) await pending.promise
      return day === latest
    },
  }
}

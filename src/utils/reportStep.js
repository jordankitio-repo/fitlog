// Previous / Next in the report reader (the Today day-change glide, reused).

// Which way a step goes, for the content's slide. `siblings` is the client's
// reports newest first, as the reader loads them. -1 is back in time: the
// older report comes in from the left, the way Today's earlier day does. 1 is
// forward. 0 when either end is not in the list: a fade with no slide.
export function stepDir(siblings, fromId, toId) {
  const list = siblings || []
  const from = list.findIndex(s => s.id === fromId)
  const to = list.findIndex(s => s.id === toId)
  if (from < 0 || to < 0 || from === to) return 0
  return to > from ? -1 : 1
}

// The element that scrolls the reader: the pushed page, the sheet's body, or
// the document. Called while the content is hidden, so the next report starts
// at its top rather than where the last one was left.
export function scrollReaderToTop(el) {
  let node = el?.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') { node.scrollTop = 0; return node }
    node = node.parentElement
  }
  const doc = document.scrollingElement || document.documentElement
  if (doc) doc.scrollTop = 0
  return doc
}

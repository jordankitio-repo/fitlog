// Small helpers shared by the Features menu and the landing (job #9).

// Where a jump lands focus: the target's own heading if it has one.
export function focusTarget(el) {
  if (!el) return null
  return el.matches?.('h1,h2,h3') ? el : el.querySelector('h2, h3') || el
}

// An item's href where the menu is rendered: anchors gain a leading "/" off
// the landing so they go back to the landing section.
export function menuHref(href, onLanding = true) {
  return !onLanding && href.startsWith('#') ? `/${href}` : href
}


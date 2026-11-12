// An idempotency key for one confirmed billing action (see the checkout,
// cadence-change and pause calls). crypto.randomUUID exists only on secure
// (https) pages, so on a LAN dev server it threw before the request was sent
// and left the button spinning with no error. getRandomValues has no such
// limit; this builds the same v4 UUID from it.
export function newRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

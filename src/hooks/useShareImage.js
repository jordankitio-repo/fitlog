import { useEffect, useState } from 'react'
import { listPhotos } from '../utils/progressPhotos'
import { displayUnitFor, pairPhotos, shareImage } from '../utils/photoShare'

// The image a request is about, as an object URL. A decided-and-allowed
// request shows the photos that were frozen when it was allowed; a pending
// one shows what the coach would get if allowed now. Kept for the session,
// so scrolling the thread does not redraw the canvas.
const cache = new Map() // `${id}:${status}` -> object URL

// Returns the URL, null while it is drawn, or 'missing' when it cannot be
// (a photo was deleted, or signing failed). Failures are not cached, so a
// network blip does not stick for the session.
export function useShareImage(req) {
  const key = `${req.id}:${req.status}`
  const [state, setState] = useState({ key: null, url: null })
  useEffect(() => {
    if (cache.has(key)) return undefined
    let live = true
    ;(async () => {
      const paths = req.photos || pairPhotos(await listPhotos(req.client_id), req.before_date, req.after_date)
      if (!paths) throw new Error('photos_missing')
      const unit = await displayUnitFor(req.client_id)
      const blob = await shareImage({ userId: req.client_id, paths, before: req.before_date, after: req.after_date, unit })
      return URL.createObjectURL(blob)
    })()
      .then(u => { cache.set(key, u); if (live) setState({ key, url: u }) })
      .catch(e => { console.error(e); if (live) setState({ key, url: 'missing' }) })
    return () => { live = false }
  }, [key, req])
  return cache.get(key) ?? (state.key === key ? state.url : null)
}

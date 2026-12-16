import { useEffect, useState } from 'react'
import { listPhotos, signPhotos } from '../utils/progressPhotos'
import { useTabReturn } from './useTabReturn'

// Loads a user's photos and their signed URLs. `version` reloads. Its own file so
// Progress can hold the photo card back until it knows whether there are any.
export function usePhotos(userId, version = 0) {
  const [state, setState] = useState({ photos: null, urls: {}, error: false })
  const [tick, setTick] = useState(0)
  // Today and Progress are kept-alive tabs: a photo added on one has to show
  // on the other when you go back to it. The old photos stay up until the new
  // list arrives, so the refresh is silent.
  useTabReturn(() => setTick(t => t + 1))
  useEffect(() => {
    if (!userId) return undefined
    let live = true
    listPhotos(userId)
      .then(async (photos) => {
        const urls = photos.length ? await signPhotos(photos.map(p => p.path)) : {}
        if (live) setState({ photos, urls, error: false })
      })
      .catch((e) => { console.error(e); if (live) setState({ photos: [], urls: {}, error: true }) })
    return () => { live = false }
  }, [userId, version, tick])
  return { ...state, retry: () => setTick(t => t + 1) }
}

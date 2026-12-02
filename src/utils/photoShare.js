// Asking to share progress photos (docs/photo-share-design.md, migration
// 20261201000000). A coach asks for one before/after, the client sees that
// exact image and allows it or not. Every write is an RPC: the table itself is
// read-only to both sides.

import { supabase } from '../supabase'
import { signPhotos, weightNear, weightsAround } from './progressPhotos'
import { beforeAfterImage } from './beforeAfterImage'
import { convertWeight, normUnit, unitLabel } from './weightTarget'
import { parseLocalDateString } from './dateHelpers'

const COLUMNS = 'id, coach_id, client_id, before_date, after_date, status, photos, requested_at, decided_at, revoked_at'

// Every request between this coach and client, or every request about this
// client (the client's own view, any coach), newest first.
export async function fetchShareRequests({ coachId = null, clientId }) {
  let q = supabase.from('photo_share_requests').select(COLUMNS).eq('client_id', clientId)
  if (coachId) q = q.eq('coach_id', coachId)
  const { data, error } = await q.order('requested_at', { ascending: false })
  if (error) throw error
  return data || []
}

// The request for this pair of dates, or null.
export function requestFor(requests, before, after) {
  return (requests || []).find(r => r.before_date === before && r.after_date === after) || null
}

// Why the coach can't ask about a NEW pair right now, mirroring the server's
// per-client limits (request_photo_share): another ask is still open, or the
// client said no within the last week. Returns { reason, until? } or null.
export const DECLINE_COOLDOWN_DAYS = 7
export function askBlock(requests, now = Date.now()) {
  if ((requests || []).some(r => r.status === 'pending')) return { reason: 'pending' }
  const lastNo = (requests || [])
    .filter(r => r.status === 'declined' && r.decided_at)
    .map(r => new Date(r.decided_at).getTime())
    .sort((a, b) => b - a)[0]
  const until = lastNo + DECLINE_COOLDOWN_DAYS * 86400000
  if (lastNo && until > now) return { reason: 'declined', until: new Date(until).toISOString() }
  return null
}

// Server errors, in words a person can act on.
const MESSAGES = {
  no_shared_pose: 'These two dates share no pose.',
  rate_limited: "You've asked a lot today. Try again tomorrow.",
  already_pending: "There's already a request waiting for an answer.",
  recently_declined: 'They said no to a request this week. You can ask again a week after.',
  photos_missing: 'Some of these photos were removed, so there is nothing to share.',
  not_pending: 'This was already answered.',
  not_allowed: 'This is no longer shared.',
}
export function shareErrorMessage(error) {
  const key = Object.keys(MESSAGES).find(k => String(error?.message || '').includes(k))
  return key ? MESSAGES[key] : "Couldn't do that. Try again."
}

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data
}
export const requestShare = (clientId, before, after) =>
  rpc('request_photo_share', { p_client: clientId, p_before: before, p_after: after })
export const decideShare = (id, allow) => rpc('decide_photo_share', { p_id: id, p_allow: allow })
export const revokeShare = (id) => rpc('revoke_photo_share', { p_id: id })

// The photos an image of this pair would use, from the photo rows: one per
// pose both dates have. The same rule the server applies when it freezes them.
export function pairPhotos(photos, before, after) {
  const on = (d) => Object.fromEntries((photos || []).filter(p => p.taken_on === d).map(p => [p.pose, p.path]))
  const b = on(before)
  const a = on(after)
  const poses = Object.keys(b).filter(k => a[k])
  if (!poses.length) return null
  return {
    before: Object.fromEntries(poses.map(k => [k, b[k]])),
    after: Object.fromEntries(poses.map(k => [k, a[k]])),
  }
}

// The weight unit the client's photos are captioned in: the goal's, else the
// latest weigh-in's. The rule every weight chart uses, so the image matches.
export async function displayUnitFor(userId) {
  const [{ data: t }, { data: w }] = await Promise.all([
    supabase.from('targets').select('weight_goal, weight_goal_unit').eq('user_id', userId).maybeSingle(),
    supabase.from('weight_log').select('unit').eq('user_id', userId).order('weighed_at', { ascending: false }).limit(1),
  ])
  return t?.weight_goal ? normUnit(t.weight_goal_unit) : normUnit(w?.[0]?.unit)
}

const dayLabel = (iso) => parseLocalDateString(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const shortDate = (iso) => parseLocalDateString(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const stampDate = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

// The before/after image for a pair, as a JPEG Blob. `paths` is
// { before: { pose: path }, after: { pose: path } } (pairPhotos, or a
// request's frozen `photos`). The client's preview and the coach's saved file
// both come from here, so what the client allows is what the coach gets.
export async function shareImage({ userId, paths, before, after, unit }) {
  const all = [...Object.values(paths.before), ...Object.values(paths.after)]
  const [urls, weights] = await Promise.all([signPhotos(all), weightsAround(userId, [before, after])])
  if (all.some(p => !urls[p])) throw new Error('photos_missing')
  const weightText = (d) => {
    const w = weightNear(weights, d)
    if (!w) return null
    const v = Math.round(convertWeight(Number(w.weight), w.unit, unit) * 10) / 10
    return `${v.toFixed(1)} ${unitLabel(unit)}`
  }
  const urlsOf = (side) => Object.fromEntries(Object.entries(paths[side]).map(([k, p]) => [k, urls[p]]))
  return beforeAfterImage({
    before: { date: before, weight: weightText(before), urls: urlsOf('before') },
    after: { date: after, weight: weightText(after), urls: urlsOf('after') },
    dateLabel: dayLabel,
  })
}

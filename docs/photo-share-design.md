# Asking to share progress photos — spec

> 2026-11-13. Replaces the standing switch "Let my coach make before/after images"
> (`profiles.share_progress_photos`). Status: **approved 2026-12-01, built on `feat/photo-share-consent`**.

## Why

The switch let a coach download a before/after of a client's body photos "to send, post or
keep". In practice that's a transformation post: public use of the most sensitive images in
the product. A standing yes/no buried in the progress card, worded "For your coach to send you
or, with your say-so, share", is neither specific nor clear. Consent for this should name the
exact images and the use, and be given at the moment it's needed. (WA MHMDA and the FTC both
expect consent to sharing health data to be specific and revocable.)

## The flow

1. **Coach asks.** On a client's Progress photos, the coach picks two dates (as today). Where
   **Save before/after** used to sit, there's now **Ask to share**. A confirm step says:
   "Ask Maya if you can share these? They'll see the exact image and decide."
2. **Client is told.** A bell notification ("Maya asked to share your progress photos") opens
   the Coach page. In the thread, a card from the coach shows the actual before/after image,
   the dates, and one sentence on what allowing means:
   *"Your coach can save this image and post it to show their clients' results."*
   Buttons: **Allow** (primary) · **Don't allow**.
3. **Coach sees the answer.** If allowed, the button becomes **Save before/after**, for that
   pair of dates only. If declined, it reads "Not shared", with no re-ask for the same pair.
   Pending reads "Asked Nov 13".
4. **Client can take it back.** Profile › Data › **Shared photos** lists every image they
   allowed, with **Stop sharing**. That blocks new downloads; the copy says plainly that it
   can't recall a copy already posted, and to ask the coach to remove it.

The client's own **Save before/after** is unchanged: their photos, theirs to save.

## Data

`photo_share_requests` (id, coach_id, client_id, before_date, after_date,
status `pending | allowed | declined | revoked`, requested_at, decided_at).
Unique per (coach, client, before_date, after_date).

- Created only through `request_photo_share(client, before, after)`: caller must be the active
  coach, both dates must have photos, and it notifies the client. Coach-side rate limit.
- Decided only through `decide_photo_share(id, allow)` (the client, pending only); notifies the coach.
- `revoke_photo_share(id)` (the client, allowed only).
- RLS: coach reads their own requests; client reads requests about them; no direct writes.
- `profiles.share_progress_photos` is **dropped**: the reader in ClientView, the toggle in
  Dashboard and the column all go. Existing "on" values are not carried over. A blanket yes
  isn't consent to a specific image, so coaches ask again.

### Added while building

- **The allowed photos are frozen.** `photos` (jsonb) records the exact photo paths at the
  moment the client allows; the coach's saved image is built from those. A photo the client
  replaces later is not swept into a consent given for a different picture.
- **The coach hears every answer**, including Stop sharing ("If you posted it, take it down.").
- **Limits, per client** (where pestering would land): one open ask at a time; after a "no",
  a week before asking about any other pair. The coach sees why ("Waiting on Maya's answer to
  your other request" / "You can ask again from Dec 5"). A coach-wide backstop of 20 asks a
  day (`check_rate_limit`) is there for scripts, not people.
- **Only the current coach's** requests show in the client's thread.
- Erasure (`delete-account`) and the data export both cover the table.

## UI changes

- **Client Progress photos card:** the toggle goes. The empty state gets a real action:
  "No photos yet." plus an **Add photos** button that opens Today's photo sheet, instead of
  "Add front, side and back photos on Today."
- **Coach thread** (`Coach.jsx` / `coachThread.js`): a third item kind, `photoShare`, rendered
  like a report card (coach's column, an eyebrow "Photo request", the image, the two buttons).
  After a decision it shows the outcome as plain text ("You allowed this on Nov 13").
- **Coach ClientView photos:** Ask to share · Asked Nov 13 · Save before/after · Not shared.
- **Profile › Data › Shared photos:** a list (thumbnail, dates, allowed date, Stop sharing). It
  only renders when there's something to list.

## Size budget

- Thread card: same width as a report card, image capped at 240px tall.
- Shared photos list: in the main column, so it can grow.

## Out of scope

Email for the request (in-app and bell only for now), the coach adding a caption,
watermarking.

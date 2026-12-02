import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from './Button'
import { Notice } from './ui'
import { supabase } from '../supabase'
import { verifiedFactor } from '../utils/mfa'

const KEY = 'nudge:two-step'
const WEEK = 7 * 86400000

// One prompt, on the coach's Clients page, to turn on two-step sign-in: a
// coach account opens every client's data. Not in the first week (setting up
// clients comes first), never again once dismissed or done. Dismissal is
// server-side (notification_dismissals) so it holds across devices.
export default function TwoStepNudge({ profile }) {
  const navigate = useNavigate()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!profile?.id || !profile.created_at || Date.now() - new Date(profile.created_at).getTime() < WEEK) return undefined
    let live = true
    Promise.all([
      verifiedFactor(),
      supabase.from('notification_dismissals').select('key').eq('user_id', profile.id).eq('key', KEY).maybeSingle(),
    ]).then(([factor, { data }]) => { if (live) setShow(!factor && !data) })
      .catch(e => console.error(e))
    return () => { live = false }
  }, [profile?.id, profile?.created_at])

  if (!show) return null

  async function dismiss() {
    setShow(false)
    const { error } = await supabase.from('notification_dismissals')
      .upsert([{ user_id: profile.id, key: KEY }], { onConflict: 'user_id,key', ignoreDuplicates: true })
    if (error) console.error(error)
  }

  return (
    <Notice
      icon={<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>}
      onDismiss={dismiss}
      action={<span style={{ display: 'flex' }}><Button variant="primary" size="sm" onClick={() => navigate('/profile/security')}>Turn on</Button></span>}
    >
      Protect your clients&apos; data. Turn on two-step sign-in, so a stolen password isn&apos;t enough to get into your account.
    </Notice>
  )
}

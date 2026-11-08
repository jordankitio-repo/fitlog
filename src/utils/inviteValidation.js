export function getInviteBlockReason(existingProfile, existingRelation, pendingInvite) {
  // No account yet: the only thing that can block it is an invite already out.
  if (!existingProfile) return pendingInvite ? 'duplicate-pending' : null
  if (existingProfile.role === 'coach') return 'coach'
  if (existingProfile.role === 'client') {
    if (existingRelation) return 'already-your-client'
    return 'client-of-another'
  }
  if (pendingInvite) return 'duplicate-pending'
  if (existingProfile.role === 'solo') return 'existing-solo'
  return null
}

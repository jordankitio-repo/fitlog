// Two-step sign-in, enforced in edge functions (docs/two-factor-design.md).
//
// PostgREST refuses a half-signed-in session through the db-pre-request hook
// (migration 20261202000000). Edge functions act with the service role, which
// passes straight through that hook, so each one that acts for a user asks
// here first.
//
// `user` is the GoTrue /auth/v1/user response, which already lists the user's
// factors: no extra lookup. `token` is the caller's access token; its `aal`
// claim is "aal2" once the authenticator step is done.

function aalOf(token: string): string | null {
  try {
    const part = token.split('.')[1]
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json)?.aal ?? null
  } catch {
    return null
  }
}

// True when this user has turned on two-step sign-in and this session has not
// passed it yet.
export function mfaBlocked(token: string, user: { factors?: { status?: string }[] } | null): boolean {
  const enrolled = (user?.factors || []).some((f) => f?.status === 'verified')
  return enrolled && aalOf(token) !== 'aal2'
}

export function mfaRequiredResponse(corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify({ error: 'mfa_required' }), {
    status: 403,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

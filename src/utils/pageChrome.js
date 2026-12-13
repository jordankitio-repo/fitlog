// Which phone pages drop the slim top bar and carry their own title row
// (bell + avatar). Today first (founder, Today redesign round 3), then
// Progress for the tracked roles (Progress redesign, design.md 6a). `/` is the
// coach's roster for a coach, and the roster has no title-row cluster to take
// over the bell and avatar, so a coach keeps the bar there.
export function hidesTopBar({ isMobile, path, role } = {}) {
  if (!isMobile) return false
  if (path === '/log') return true
  return path === '/' && Boolean(role) && role !== 'coach'
}

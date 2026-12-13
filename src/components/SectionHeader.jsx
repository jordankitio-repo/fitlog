import InfoTip from './InfoTip'
import Badge from './ui/Badge'
import Icon from './ui/Icon'

// `menu`: a section's settings, as one control in the header's top-right
// corner (a ⋯ button). Clicks on it never collapse the section.
// `badgeAlign="end"` / `actionAlign="end"`: put the status text or the action
// at the RIGHT end of the header row (beside the chevron) instead of in the
// title cluster. Opt-in, used by Progress only (Penpot row A); every other
// caller keeps the shipped title-cluster placement.
function SectionHeader({ title, collapsed, onToggle, badge, badgeColor, badgeTone = 'solid', badgeAlign = 'start', info, action, actionAlign = 'start', menu, children, animated = true }) {
  const endBadge = Boolean(badge) && badgeTone === 'text' && badgeAlign === 'end'
  const endAction = Boolean(action) && actionAlign === 'end' && !collapsed
  const statusText = badge && badgeTone === 'text' && (
    <span className="ds-status-text" style={{
      fontSize: 'var(--text-sm)',
      // C1: semibold for a red/amber status, normal for grey.
      fontWeight: badgeColor === 'var(--color-muted)' ? 'var(--weight-normal)' : 'var(--weight-semibold)',
      color: badgeColor || 'var(--color-primary)',
      whiteSpace: 'nowrap',
    }}>{badge}</span>
  )
  return (
    <>
      {/* No `onToggle` means this section does not collapse — so the header is
          not a button and the chevron is not drawn. A mark that points at an
          interaction the page does not offer is worse than no mark: it invites
          a tap and answers with nothing. */}
      <div
        onClick={onToggle}
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          cursor: onToggle ? 'pointer' : 'default', userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
          {/* A5: a panel heading is --text-body / medium, which is what ui/Panel
              renders on the roster. The bare global h2 (--text-lg) made every
              section title on ClientView and Profile a full step larger than
              every panel title on the reference screen. */}
          {/* The TITLE is the tip's trigger, not a separate mark beside it.
              F12: an InfoTip's label can be the trigger, and below 600px the
              mark drops entirely, so the heading carries the explanation
              without spending a glyph plus its margin on a phone — which is
              exactly the width where there is none to spare. The click is
              stopped so pressing the heading opens the tip rather than
              collapsing the section underneath it. */}
          <h2 style={{ margin: 0, fontSize: 'var(--text-body)', fontWeight: 'var(--weight-medium)', letterSpacing: '-0.005em' }}>
            {info
              ? (
                <span onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex' }}>
                  <InfoTip text={info}>{title}</InfoTip>
                </span>
              )
              : title}
          </h2>
          {/* ui/Badge's own docs name tone="solid" as "the count badge in
              SectionHeader" — it had simply never been wired up here, so this
              was a hand-rolled copy of the primitive that described it, at 700
              where the primitive is 500. */}
          {/* `badgeTone` exists because a solid fill is not always right. Solid
              is a STATUS the reader must act on (the check-in's red "To do").
              A plain COUNT is not that, and painting one solid green put the
              app's action colour on a panel whose own rows grade the identical
              fact grey — the same "unread" reading as a call to action at panel
              level and as nothing-to-grade one line below it. B1: green must
              mean graded-and-good, never just "there are some". */}
          {/* Overhangs the row like the menu does, so a badged header is the
              same height as a plain one and its title lines up with the drag
              grip; grown, it sat 5px low. */}
          {/* `badgeTone="text"`: the status as plain coloured text (C1, the
              founder's rule: no capsule), for pages already rebuilt to it
              (Progress). The other tones keep the Badge for ClientView. */}
          {!endBadge && statusText}
          {badge && badgeTone !== 'text' && <span style={{ display: 'inline-flex', margin: '-5px 0' }}><Badge tone={badgeTone} color={badgeColor || 'var(--color-primary)'}>{badge}</Badge></span>}
          {/* Action sits in the title cluster (not the right) so it never
              collides with the absolutely-positioned drag grip. It overhangs
              the row like the badge and the menu: a 30px control (W/M/Y, a
              Request button, a view switch) grew the row from 22px to 30px,
              which dropped the chevron 4px below the grip beside it. */}
          {!collapsed && action && !endAction && <span style={{ display: 'inline-flex', alignItems: 'center', margin: '-4px 0' }}>{action}</span>}
        </div>
        {/* Rejected pattern 4 applies to text glyphs too: ▶/▼ are geometric
            shapes from whatever the OS picks, next to an icon set that is all
            feather line art. One mark (D4), rotated — the chevron pointing down
            is the same chevron pointing right. */}
        {(menu || onToggle || endBadge || endAction) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
        {endAction && <span className="sh-end-action" style={{ display: 'inline-flex', alignItems: 'center', margin: '-4px 0' }}>{action}</span>}
        {endBadge && statusText}
        {/* Clear of the drag grip, which SortableCard pins 46px from the
            card's right edge on a desktop (where the chevron also is). */}
        {/* The negative block margin lets the button overhang the row
            instead of growing it (the button is 44px, a touch target): grown, this header sat 11px lower than every
            other section's, out of line with the drag grip beside it. */}
        {menu && <span onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex', margin: `-12px ${onToggle ? 'var(--space-32)' : '0'} -12px 0` }}>{menu}</span>}
        {onToggle && (
          <Icon
            name="right"
            size="14px"
            style={{
              color: 'var(--color-muted)',
              transform: collapsed ? 'none' : 'rotate(90deg)',
              transition: 'transform 180ms ease',
            }}
          />
        )}
        </div>
        )}
      </div>
      {animated ? (
        <div style={{
          display: 'grid',
          gridTemplateRows: collapsed ? '0fr' : '1fr',
          transition: 'grid-template-rows 0.25s ease',
          overflow: 'hidden',
        }}>
          {/* `minWidth: 0` matters as much as minHeight here. A grid item
              defaults to min-width:auto, so this wrapper refused to be
              narrower than its widest child — a 368px strip of chips stayed
              368px inside a 238px section, and every ancestor below it
              reported that it fit. Nothing downstream can shrink until this
              one is allowed to. */}
          <div style={{ minHeight: 0, minWidth: 0 }}>{children}</div>
        </div>
      ) : (
        !collapsed && <div style={{ paddingTop: 'var(--space-8)' }}>{children}</div>
      )}
    </>
  )
}

export default SectionHeader

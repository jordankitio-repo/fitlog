// The drawn devices and the app's own pieces, shared by the landing's flows
// (flowFrames.jsx) and the feature pages' flows (featureFrames.jsx).
//
// TRUE TO THE APP (founder, 2026-12-04: "the animation is not true to the UI").
// Every piece here is drawn from a screen of the real app, at the app's own
// sizes, on a 393 x 852 iPhone canvas (iPhone 15) that is only ever scaled as
// a whole, like a screenshot. The coach's desktop is the real app in a
// 720-wide browser window. Reference shots: docs/features/true-to-ui/reference.
//
// Device rule (founder, 2026-12-04): a phone is a whole iPhone screen (status
// bar with time, signal, Wi-Fi and battery, the Dynamic Island, the home
// indicator) or nothing. A desktop is a whole browser window. Brand rule
// (design-system.md, rejected pattern 6): the real Logo artwork only.
//
// Colours come from the landing's --lp-* tokens and the app's dark values,
// restated in mockKit.css (the landing is always dark; app tokens flip).

// The app's empty-value glyph (todayCells, CheckinWeek render it for a value
// with no data). A glyph, not copy, so it lives here and not in the content.
export const EMPTY = '\u2014'

const LOGO = '/logo-icon.svg' // the artwork Logo.jsx renders (components/Logo.jsx)

// App glyphs, path for path: components/ui/Icon.jsx and NavBar.jsx NavIcon.
const P = {
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  left: <polyline points="15 18 9 12 15 6" />,
  right: <polyline points="9 18 15 12 9 6" />,
  down: <polyline points="6 9 12 15 18 9" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <polyline points="20 6 9 17 4 12" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  message: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />,
  mail: <><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" /><polyline points="22 6 12 13 2 6" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  more: <><circle cx="5" cy="12" r="1.9" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.9" fill="currentColor" stroke="none" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></>,
  report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h4" /></>,
  prep: <><rect x="8" y="3" width="8" height="4" rx="1" /><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" /><path d="M9 12h6M9 16h4" /></>,
  stats: <path d="M18 20V10M12 20V4M6 20v-6" />,
  Progress: <><path d="M3 3v18h18" /><polyline points="7 14 11 10 14 13 20 7" /></>,
  Coach: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />,
  Today: <><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /></>,
  Clients: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  Profile: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  utensils: <><path d="M7 2v8a2 2 0 0 0 2 2v10M4 2v5M10 2v5" /><path d="M18 2c-1.7 1.5-2.5 3.7-2.5 6 0 1.7.6 2.7 1.8 3.1V22" /></>,
  ruler: <><rect x="2" y="8" width="20" height="8" rx="1.5" /><path d="M6 8v3M10 8v4M14 8v3M18 8v4" /></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  notes: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  // The empty diary's mark (Log.jsx:2315-2318).
  ring: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" /></>,
  // The section rail's own marks (utils/sectionIcons.jsx).
  pie: <><path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></>,
  checkin: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>,
  coaching: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  // The streak strip's growth marks (Icon.jsx `leaf` and `tree`, Dashboard.jsx
  // stat strip): current run and longest run. Decoration on a streak only,
  // the one place the app draws them; never a brand mark (design-system.md,
  // rejected pattern 6), which is the real Logo below.
  streakLeaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>,
  streakTree: <><path d="M12 21.5v-6" /><path d="M7 15.5a5 5 0 0 1-1.8-9.7A5.2 5.2 0 0 1 12 2.2a5.2 5.2 0 0 1 6.8 3.6A5 5 0 0 1 17 15.5Z" /></>,
}

export function KIcon({ name, size = 16, sw = 1.75, className }) {
  return (
    <svg
      className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
    >
      {P[name]}
    </svg>
  )
}

export function Logo({ size = 26 }) {
  // Inline size: the landing's `.lp-frame img` rule (screenshots) would
  // otherwise stretch it to the frame's width.
  return <img className="lp-k-logo" src={LOGO} alt="" width={size} height={size} draggable="false" style={{ width: size, height: size, borderRadius: 0, boxShadow: 'none' }} />
}

// ── The iPhone ─────────────────────────────────────────────────────────────
// The status bar is part of each screen (a lock screen draws its own).
export function StatusBar({ lock = false }) {
  return (
    <div className={`lp-ios-status${lock ? ' is-lock' : ''}`}>
      <span className="lp-ios-time">{lock ? '' : '9:41'}</span>
      <span className="lp-ios-icons">
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.6 5.7 9.2a3.3 3.3 0 0 1 4.6 0Z" /><path d="M3.6 7.1a6.3 6.3 0 0 1 8.8 0l-1.4 1.4a4.3 4.3 0 0 0-6 0Z" /><path d="M1.4 4.9a9.4 9.4 0 0 1 13.2 0l-1.4 1.4a7.4 7.4 0 0 0-10.4 0Z" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="20" height="9" rx="2.5" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" opacity="0.45" /></svg>
      </span>
    </div>
  )
}

// className is the caller's: 'lp-dev' (the landing's main phone, which is the
// play/pause control and carries its props), 'lp-peer', 'lp-duo-phone'.
export function IPhone({ className, children, ...rest }) {
  return (
    <div className={`lp-frame lp-iphone ${className}`} {...rest}>
      <div className="lp-dev-screen" aria-hidden="true">
        <div className="lp-ios">
          {children}
          <span className="lp-ios-island" />
          <span className="lp-ios-home" />
        </div>
      </div>
    </div>
  )
}

// An iOS notification banner from Mail. Mail's icon is drawn as a generic
// blue mail tile (no Apple artwork); the sender is Gardnr, as the email's
// From line says. Never an invented Gardnr mark.
export function MailBanner({ from, subject, preview, when, className = '', ...rest }) {
  return (
    <div className={`lp-m-banner lp-ios-banner ${className}`} {...rest}>
      <span className="lp-ios-mailicon">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><rect x="3" y="6" width="18" height="13" rx="1.5" /><path d="m3.5 7 8.5 6.5L20.5 7" /></svg>
      </span>
      <span className="lp-ios-btext">
        <span className="lp-m-banner-top lp-ios-btop"><b>{from}</b><span>{when}</span></span>
        <span className="lp-m-banner-sub lp-ios-bsub">{subject}</span>
        {preview && <span className="lp-ios-bprev">{preview}</span>}
      </span>
    </div>
  )
}

// ── The app's chrome on a phone (NavBar.jsx mobile) ───────────────────────
export function AppHeader({ initials, badge, bellOn = false }) {
  return (
    <div className="lp-k-head">
      <span className="lp-k-brand"><Logo size={26} />Gardnr</span>
      <span className="lp-k-head-r">
        <span className={`lp-k-bell${bellOn ? ' is-on' : ''}`}>
          <KIcon name="bell" size={22} />
          {badge && <span className="lp-k-badge">{badge}</span>}
        </span>
        <span className="lp-k-me">{initials}</span>
      </span>
    </div>
  )
}

const TABS = { coach: ['Clients', 'Profile'], client: ['Progress', 'Today', 'Coach', 'Profile'] }

export function TabBar({ role, active }) {
  return (
    <div className="lp-k-tabs">
      {TABS[role].map((t) => (
        <span key={t} className={`lp-k-tab${t === active ? ' is-on' : ''}`}>
          <span className="lp-k-tabpill"><KIcon name={t} size={20} sw={2} /></span>
          <span className="lp-k-tablabel">{t}</span>
        </span>
      ))}
    </div>
  )
}

// A whole app screen: header, the scrolling page, the floating tab bar, the
// status bar over the header. `y` scrolls the page (a static offset).
export function AppScreen({ initials, badge, role, tab, y = 0, children, over, className = '', pageClass = '', status = true }) {
  return (
    <div className={`lp-k-scr ${className}`}>
      <div className="lp-k-body"><div className={`lp-k-page ${pageClass}`} style={y ? { transform: `translateY(${-y}px)` } : undefined}>{children}</div></div>
      <AppHeader initials={initials} badge={badge} />
      {role && <TabBar role={role} active={tab} />}
      {over}
      {status && <StatusBar />}
    </div>
  )
}

export function Av({ initials, size }) {
  return <span className={`lp-k-av${size ? ` is-${size}` : ''}`}>{initials}</span>
}

export function Status({ tone, children, className = '' }) {
  return <span className={`lp-m-status is-${tone} ${className}`}>{children}</span>
}

export function Btn({ kind = 'line', children, className = '', ...rest }) {
  return <span className={`lp-k-btn is-${kind} ${className}`} {...rest}>{children}</span>
}

// The client's Today (Log.jsx): day stepper, the four-column macro panel,
// the Cardio / Steps / Weight tiles, then the Nutrition card.
export function Macros({ macros }) {
  return (
    <div className="lp-k-card lp-k-macros">
      <div className="lp-k-macin">
        {macros.map((x) => (
          <span key={x.label} className="lp-k-mac">
            <span className="lp-k-cap">{x.label}</span>
            <b className="lp-k-macv">{x.value}</b>
            <span className="lp-k-of">of {x.target}</span>
            <span className="lp-k-mbar">
              <span className={`lp-k-mfill is-${x.metric}`} style={{ '--pct': x.pct || 0 }} />
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

// The row fills with however many tiles the sample coach turned on, as the
// app's does (.tp-tiles); none renders nothing.
export function Tiles({ tiles }) {
  if (!tiles?.length) return null
  return (
    <div className="lp-k-tiles" style={{ '--k-n': tiles.length }}>
      {tiles.map((t) => (
        <div key={t.label} className="lp-k-card lp-k-tile">
          <p className="lp-k-tile-h"><span>{t.label}</span><span className="lp-k-round"><KIcon name="right" size={12} sw={2.2} /></span></p>
          <p className="lp-k-tile-v">{t.value ?? EMPTY}{t.value != null && t.unit && <span> {t.unit}</span>}</p>
          <p className={`lp-k-tile-s${t.tone ? ` is-${t.tone}` : ''}`}>{t.sub}</p>
          {t.metric && <span className="lp-k-tbar"><span className={`lp-k-mfill is-${t.metric}`} style={{ '--pct': t.pct || 0 }} /></span>}
        </div>
      ))}
    </div>
  )
}

export function TodayTop({ m }) {
  return (
    <>
      <div className="lp-k-titlerow">
        <p className="lp-k-h1">{m.today}</p>
        <span className="lp-k-step">
          <span className="lp-k-sq"><KIcon name="left" size={14} sw={2} /></span>
          <span className="lp-k-sq is-wide"><KIcon name="calendar" size={14} /></span>
          <span className="lp-k-sq"><KIcon name="right" size={14} sw={2} /></span>
        </span>
      </div>
      <Macros macros={m.macros} />
      <Tiles tiles={m.tiles} />
      {/* The app's link row (TodayPanel `more`): a picture, so spans. */}
      {m.more?.length > 0 && (
        <p className="lp-k-more">{m.more.map((l) => <span key={l}>{l}</span>)}</p>
      )}
    </>
  )
}

// Quick add (Log.jsx:2531-2590): the client's own most-logged foods, so it
// only renders for someone with a log history.
function QuickAdd({ m, foods }) {
  return (
    <>
      <p className="lp-k-cap lp-k-qa">{m.quickAdd} <KIcon name="down" size={12} sw={2} /></p>
      <div className="lp-k-qgrid">
        {foods.map(([name, line]) => (
          <span key={name} className="lp-k-qchip"><span><b>{name}</b><span>{line}</span></span><i><KIcon name="plus" size={11} sw={2.6} /></i></span>
        ))}
      </div>
    </>
  )
}

// The card's buttons (Log.jsx:2690-2718). + Add food steps down to muted for
// someone who has never logged: the empty block's own button is the one
// primary then.
function NutritionButtons({ m, first = false }) {
  return (
    <p className="lp-k-btnrow lp-k-nbtns">
      <Btn kind={first ? 'line' : 'primary'}>{m.addFood}</Btn><Btn>{m.scan}</Btn><Btn>{m.copyDay}</Btn>
    </p>
  )
}

// The empty Nutrition card (Log.jsx:2305-2334). With a log history: the
// prompt, Quick add and the buttons. `first` is a client who has never
// logged a food (isFirstMeal): the block carries Log your first meal and the
// coach line, and there is no Quick add, since there is nothing of theirs yet.
export function NutritionEmpty({ m, first = false, className = '', ...rest }) {
  return (
    <div className={`lp-k-card lp-k-nutri ${className}`} {...rest}>
      <p className="lp-k-h2">{m.nutrition}</p>
      <div className={`lp-k-empty${first ? ' is-first' : ''}`}>
        <KIcon name="ring" size={28} />
        <b>{m.emptyTitle}</b>
        {first ? (
          <>
            <Btn kind="primary" className="is-md">{m.firstMeal}</Btn>
            <span className="lp-k-firstline">{m.firstLine}</span>
          </>
        ) : <span>{m.emptySub}</span>}
      </div>
      {!first && <QuickAdd m={m} foods={m.quick} />}
      <NutritionButtons m={m} first={first} />
    </div>
  )
}

// A Nutrition card with meals logged: group label, food, serving + macros,
// kcal and the row menu. `tail` draws the rest of the card: Quick add, the
// buttons, then Mark day complete and its first-use hint (Log.jsx:2725-2752).
export function NutritionMeals({ m, meals, beat, tail = false }) {
  return (
    <div className="lp-k-card lp-k-nutri">
      <p className="lp-k-h2 lp-k-h2row">{m.nutrition}<Btn className="is-pill"><KIcon name="check" size={12} sw={2} />{m.select}</Btn></p>
      {meals.map((g, i) => (
        <div key={g.meal} className="lp-k-meal" {...(beat ? beat(i) : {})}>
          <p className="lp-k-cap lp-k-mealh">{g.meal}<KIcon name="plus" size={16} sw={1.6} /></p>
          <p className="lp-k-food">
            <span><b>{g.food}</b><span>{g.line}</span></span>
            <span className="lp-k-kcal"><b>{g.kcal}</b> kcal</span>
            <KIcon name="more" size={18} />
          </p>
        </div>
      ))}
      {tail && (
        <div className="lp-k-ntail">
          {m.quick && <QuickAdd m={m} foods={m.quick} />}
          <NutritionButtons m={m} />
          {m.dayComplete && <Btn className="is-full is-sm lp-k-daydone">{m.dayComplete}</Btn>}
          {m.dayHint && <p className="lp-k-dayhint">{m.dayHint}</p>}
        </div>
      )}
    </div>
  )
}

// ── Sheets and modals (Modal.jsx: sheet on a phone, dialog on a desktop) ───
export function Sheet({ title, children, className = '', style }) {
  return (
    <div className={`lp-k-sheet ${className}`} style={style}>
      <div className="lp-k-modhead"><b>{title}</b><KIcon name="x" size={20} /></div>
      <div className="lp-k-modbody">{children}</div>
    </div>
  )
}

// ── The coach's desktop: a browser window with the app's top bar ───────────
export function DeskNav() {
  return (
    <div className="lp-k-dnav">
      <span className="lp-k-brand is-desk"><Logo size={22} />Gardnr</span>
      <span className="lp-k-head-r">
        <span className="lp-k-bell"><KIcon name="bell" size={17} /><span className="lp-k-badge">9+</span></span>
        <span className="lp-k-fb"><KIcon name="mail" size={15} />Feedback</span>
        <span className="lp-k-me is-desk">MN</span>
      </span>
    </div>
  )
}

export function BrowserBar({ url }) {
  return (
    <div className="lp-k-chrome">
      <span className="lp-k-lights"><i /><i /><i /></span>
      <span className="lp-k-url">{url}</span>
    </div>
  )
}

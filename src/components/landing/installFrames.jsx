import { AppScreen, Logo, NutritionEmpty, StatusBar, TodayTop } from './mockKit'

// The web-app page's install demo (job #10, ux.md §4): two whole iPhones.
// A is Safari on iOS 27.1 with the client's Gardnr open; it acts Share › Add
// to Home Screen › Add. B is the Home Screen, where the real Gardnr icon lands
// and opens to the real sign-in screen.
//
// Drawn from the iOS 27.1 Simulator capture of public gardnr.fit, signed out,
// 2026-12-05 (docs/features/web-app-page/reference/): Safari's floating bar
// and page menu, the share sheet as it opens (its header and action row; the
// app suggestions row is left out) and after View More (scrolled to its
// lists, so no Apple or third-party app icon is ever drawn), the Add to Home Screen
// sheet, the Home Screen, the standalone sign-in. System text is Apple's (in
// featureMocks['web-app']); app text carries its source line there.
//
// Device rule (founder): a whole iPhone (mockKit IPhone: status bar, Dynamic
// Island, home indicator). Brand rule (design-system.md, rejected pattern 6):
// the real icon (/apple-touch-icon.png) and the real Logo only.
//
// Nothing here is timed: InstallFlow puts is-s<step> on the stage and
// installFlow.css keys every beat on it.

// SF-like line glyphs for the system chrome. Drawn plain, in currentColor.
const G = {
  left: <polyline points="15 18 9 12 15 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  reload: <><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v5h-5" /></>,
  tabs: <><rect x="3" y="7" width="13" height="13" rx="2.5" /><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17" /></>,
  translate: <><rect x="2" y="3" width="12" height="12" rx="2" /><path d="M10 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM5 12l3-6 3 6M6 10h4" /></>,
  share: <><path d="M8 9H6v12h12V9h-2" /><path d="M12 3v12M8 7l4-4 4 4" /></>,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  bookplus: <><path d="M12 6c-2-1.5-5-2-8-2v15c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v15" /><path d="M19 16v5M16.5 18.5h5" /></>,
  find: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" /><path d="M14 3l5 5v3" /><circle cx="16" cy="16" r="3" /><path d="M18.2 18.2 21 21" /></>,
  zoom: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-5-5M11 8v6M8 11h6" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" /></>,
  glasses: <><circle cx="6.5" cy="13" r="3.5" /><circle cx="17.5" cy="13" r="3.5" /><path d="M10 13h4M3 13 2 12M21 13l1-1" /></>,
  up: <polyline points="6 15 12 9 18 15" />,
  down: <polyline points="6 9 12 15 18 9" />,
  chevr: <polyline points="9 6 15 12 9 18" />,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" />,
  plusbox: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" /></>,
  markup: <><circle cx="12" cy="12" r="9" /><path d="m9 16 3-8 3 8M10 13.5h4" /></>,
  print: <><path d="M6 9V3h12v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7z" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  eye: <><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" /></>,
}

function Gl({ name, size = 22, sw = 1.7, className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {G[name]}
    </svg>
  )
}

// The site's icon, as iOS draws it: the shipped apple-touch-icon, rounded.
function AppIcon({ m, size, className = '' }) {
  // Inline size: the landing's `.lp-frame img` rule would stretch it.
  return <img className={`lp-w-ico ${className}`} src={m.icon} alt="" width={size} height={size} draggable="false" style={{ width: size, height: size, boxShadow: 'none' }} />
}

// Safari's iOS 27 floating bar: back, the page menu + address + reload, tabs.
function SafariBar({ m }) {
  return (
    <div className="lp-w-sbar">
      <span className="lp-w-glass lp-w-round"><Gl name="left" size={24} sw={2} /></span>
      <span className="lp-w-glass lp-w-pill">
        <span className="lp-w-menubtn"><Gl name="menu" size={22} sw={2} /></span>
        <span className="lp-w-url">{m.url}</span>
        <Gl name="reload" size={20} sw={2} />
      </span>
      <span className="lp-w-glass lp-w-round"><Gl name="tabs" size={22} /></span>
    </div>
  )
}

function Row({ r }) {
  return (
    <p className={`lp-w-row${r[2] ? ' is-hit' : ''}`}><Gl name={r[0]} /><span>{r[1]}</span></p>
  )
}

// Safari with Sam's Gardnr open, then the page menu, the share sheet (as it
// opens, then after View More) and the Add to Home Screen sheet over it. The
// Home Screen (HomePhone) sits on top in the same iPhone and fades in at Add
// (installFlow.css).
export function SafariPhone({ m }) {
  return (
    <div className="lp-w-scr">
      <div className="lp-w-page">
        <AppScreen initials="SO" role="client" tab="Today" y={m.todayM.scroll}>
          <TodayTop m={m.todayM} />
          <NutritionEmpty m={m.todayM} first />
        </AppScreen>
      </div>
      <SafariBar m={m} />
      <div className="lp-w-scrim" />
      <div className="lp-w-menu">
        {m.menu.map((r, i) => (r ? <Row key={r[1]} r={r} /> : <hr key={i} />))}
      </div>
      <div className="lp-w-peek">
        <div className="lp-w-peekhead">
          {/* The site tile iOS shows in the share sheet: the shipped apple-touch-icon. */}
          <AppIcon m={m} size={64} className="lp-w-thumb" />
          <span className="lp-w-peekt">
            <b>{m.peekTitle}</b>
            <span>{m.peekSite}</span>
            <span className="lp-w-opts">{m.options}<Gl name="chevr" size={14} sw={2.4} /></span>
          </span>
        </div>
        <div className="lp-w-acts is-peek">
          {m.peekActions.map(([g, t, hit]) => (
            <span key={t} className={hit ? 'is-hit' : undefined}><span className="lp-w-circle"><Gl name={g} size={28} sw={1.6} /></span><span>{t}</span></span>
          ))}
        </div>
      </div>
      <div className="lp-w-sheet lp-w-share">
        <span className="lp-w-close"><Gl name="x" size={22} sw={2} /></span>
        <div className="lp-w-acts">
          {m.shareActions.map(([g, t]) => (
            <span key={t}><span className="lp-w-circle"><Gl name={g} size={28} sw={1.6} /></span><span>{t}</span></span>
          ))}
        </div>
        <div className="lp-w-group">{m.shareList.map((r) => <Row key={r[1]} r={r} />)}</div>
        <div className="lp-w-group">{m.shareList2.map((r) => <Row key={r[1]} r={r} />)}</div>
      </div>
      <div className="lp-w-sheet lp-w-add">
        <p className="lp-w-addhead">
          <span className="lp-w-close is-l"><Gl name="x" size={22} sw={2} /></span>
          <b>{m.addTitle}</b>
          <span className="lp-w-addbtn">{m.add}</span>
        </p>
        <div className="lp-w-group lp-w-addcard">
          <AppIcon m={m} size={60} />
          <p className="lp-w-addname"><span>{m.name}</span><i className="lp-w-clear"><Gl name="x" size={11} sw={3} /></i></p>
          <p className="lp-w-addurl">{m.addUrl}</p>
        </div>
        <div className="lp-w-group lp-w-toggle"><span>{m.webApp}</span><i /></div>
        <p className="lp-w-foot">{m.addNote}</p>
      </div>
    </div>
  )
}

// The real sign-in screen, as the Home Screen launch shows it (Login.jsx:
// max 400, gap 16, Logo 40; App.jsx:240 shows it at / when standalone).
function SignIn({ m }) {
  const t = m.signIn
  return (
    <div className="lp-w-signin">
      <div className="lp-w-form">
        <Logo size={40} />
        <p className="lp-w-h1">{t.h1}</p>
        <p className="lp-k-input lp-w-in">{t.email}</p>
        <p className="lp-k-input lp-w-in">{t.password}<Gl name="eye" size={20} sw={1.8} /></p>
        <span className="lp-k-btn is-primary is-full lp-w-go">{t.button}</span>
        <p className="lp-w-lnk">{t.forgot}</p>
        <p className="lp-w-lnk">{t.code}</p>
        <p className="lp-w-lnk is-lg">{t.signUp}</p>
        <p className="lp-w-legal"><u>{t.terms}</u> · <u>{t.privacy}</u></p>
      </div>
      <StatusBar />
    </div>
  )
}

// The Home Screen layer: one page with only Gardnr on it once it lands (no
// other app drawn: that would be Apple's or another company's artwork), the
// Search pill and an empty dock. The wallpaper is a plain dark gradient.
export function HomePhone({ m }) {
  return (
    <div className="lp-w-scr lp-w-home">
      <span className="lp-w-app"><AppIcon m={m} size={62} /><span>{m.name}</span></span>
      <span className="lp-w-search"><Gl name="search" size={13} sw={2.4} />{m.search}</span>
      <span className="lp-w-dock" />
      <StatusBar />
      <div className="lp-w-open"><SignIn m={m} /></div>
    </div>
  )
}

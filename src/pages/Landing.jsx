import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { track } from '@vercel/analytics'
import Logo from '../components/Logo'
import FeaturesMenu from '../components/landing/FeaturesMenu'
import FlowDemo from '../components/landing/FlowDemo'
import LpIcon from '../components/landing/icons'
import {
  faq,
  featureMenu,
  finalCta,
  flows,
  history,
  liveMenuGroups,
  mock,
  more,
  footer,
  founding,
  hero,
  instruments,
  meta,
  nav,
  pain,
} from './landingContent'
import './landing.css'

const signupPath = '/login?mode=signup&role=coach'
const brandName = meta.title.split(' — ')[0]
const menuGroups = liveMenuGroups(featureMenu)
const flowLabels = { pause: flows.pause, play: flows.play, sample: flows.sample }

// A "More in Gardnr" row (and the history row under Flow B): text only, a
// jump target for the Features menu. ux.md §3, spec.md §4 (no mini mocks).
function MoreRow({ item }) {
  return (
    <article id={item.id} className="lp-more-row" aria-labelledby={`${item.id}-h`}>
      <LpIcon name={item.icon} size={20} className="lp-more-ico" />
      <div>
        <p className="lp-more-group">{item.group}</p>
        <h3 id={`${item.id}-h`} className="lp-more-name" tabIndex={-1}>{item.name}</h3>
        <p className="lp-more-copy">{item.copy}</p>
      </div>
    </article>
  )
}

// A flow section's heading block.
function FlowHead({ flow }) {
  return (
    <>
      <p className="lp-mono-label">{flow.eyebrow}</p>
      <h2 id={`${flow.id}-h`} className={`lp-h2${flow.lede ? ' lp-h2-tight' : ''}`} tabIndex={-1}>{flow.h2}</h2>
      {flow.lede && <p className="lp-section-lede">{flow.lede}</p>}
    </>
  )
}

// Monochrome social glyphs, drawn in currentColor so the footer's hover state
// tints them without extra rules. Add a platform by adding a case + a content
// entry in footer.social.
const SOCIAL_PATHS = {
  x: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
  linkedin: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />,
  instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.2" />
    </>
  ),
}

function SocialIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      {SOCIAL_PATHS[name]}
    </svg>
  )
}

// ── Analytics containment ───────────────────────────────────────────────────
//
// Gardnr is a consumer health app (FTC Health Breach Notification Rule, WA My
// Health My Data). Reporting authenticated paths like /client/<id> or /log to
// an analytics vendor is the GoodRx/BetterHelp fact pattern. Our privacy policy
// states this analytics "does not run on signed-in or health-data routes" — the
// two guards below are what make that sentence true. Do not remove either.
//
// Guard 1 — `route`/`path` on <Analytics>. Mounting the component inside
// Landing is NOT sufficient on its own: @vercel/analytics `inject()` appends its
// script to document.head from an effect with no cleanup, so the script OUTLIVES
// this component. Left bare, it keeps auto-tracking history changes for the rest
// of the SPA session — straight into the authenticated app. Passing `route` sets
// `data-disable-auto-track` on the script tag, so it never patches the history
// API and only reports what we explicitly send.
//
// Guard 2 — `beforeSend`. A path allowlist, applied to every outgoing event, in
// case guard 1 ever regresses. It fails closed: no parseable URL, no send.
const MARKETING_PATHS = new Set(['/', '/login'])

function beforeSendMarketingOnly(event) {
  try {
    // NOTE: '/' is also the signed-in dashboard. That is safe only because
    // auto-tracking is off and nothing inside the app calls track() — so no
    // event ever originates there. The paths that carry health data
    // (/log, /profile, /client/<id>) are refused here regardless.
    return MARKETING_PATHS.has(new URL(event.url).pathname) ? event : null
  } catch {
    return null
  }
}

// The interactive coach walkthrough (public/coach-demo.html) was taken off the
// page on 2026-12-03: it is a standalone mock-up of the pre-redesign roster
// (pills with dots, bordered client cards, "Coach Dashboard") and contradicted
// the real screenshots above it. Restore the CoachDemo/CoachDemoLauncher
// components from git history once the mock-up is rebuilt on the current UI.

// ── "The quiet client rises" ────────────────────────────────────────────────
//
// A small animated illustration of the one idea Gardnr is for. A stylised
// client list (abstract rows, no names, so it reads as an illustration and not
// a fake screenshot). One client stops logging: their counter ticks up a day at
// a time, their status turns green → amber → red, and the list re-ranks itself
// until they sit at the top. Then it fades and loops.
//
// Status is plain coloured text, graded the way the app grades it (design
// system B1/C1): green is fine, amber is watch, red is intervene now. The
// ranking rule is the app's: most days quiet first, ties keep their order.
//
// Runs only while on screen. With prefers-reduced-motion it renders the final
// frame (the quiet client at the top) and never animates.
const QC_ROW_H = 64
const QC_ROWS = [
  { id: 'a', days: 3, w: [62, 40] },
  { id: 'b', days: 0, w: [54, 34] },
  { id: 'c', days: 0, w: [70, 44] },
  { id: 't', days: 0, w: [58, 38], target: true },
  { id: 'd', days: 0, w: [66, 30] },
  { id: 'e', days: 0, w: [50, 42] },
]
// How long each day is held before the next one, in ms. Day 0 lingers so the
// starting order registers; the last day holds so the result registers.
const QC_HOLD = [1600, 900, 1100, 900, 1100, 2600]
const QC_LAST = QC_HOLD.length - 1

function qcTone(days) {
  if (days >= 4) return 'red'
  if (days >= 2) return 'amber'
  return 'green'
}
function qcLabel(days) {
  if (days === 0) return 'Today'
  return days === 1 ? '1 day' : `${days} days`
}

function useInView(threshold = 0.35) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return undefined }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView]
}

function QuietClientRises() {
  const [ref, inView] = useInView()
  const [reduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [day, setDay] = useState(reduced ? QC_LAST : 0)
  const [fading, setFading] = useState(false)

  // One timer at a time, always cleared by the effect cleanup (so nothing fires
  // after unmount or while off screen). Loop: hold each day, then fade out,
  // reset to day 0 while invisible, and fade back in.
  useEffect(() => {
    if (reduced || !inView) return undefined
    if (fading) {
      const reset = setTimeout(() => { setDay(0); setFading(false) }, 350)
      return () => clearTimeout(reset)
    }
    const next = setTimeout(() => {
      if (day < QC_LAST) setDay(day + 1)
      else setFading(true)
    }, QC_HOLD[day])
    return () => clearTimeout(next)
  }, [day, fading, inView, reduced])

  const rows = QC_ROWS.map((r) => (r.target ? { ...r, days: day } : r))
  // Ties keep their original order. Look rows up by id: the target row is a
  // fresh object each render, so indexOf on QC_ROWS would miss it (-1) and
  // float it above every tie.
  const order = (r) => QC_ROWS.findIndex((x) => x.id === r.id)
  const ranked = [...rows].sort((a, b) => b.days - a.days || order(a) - order(b))

  return (
    <div
      ref={ref}
      className={`lp-qc${fading ? ' is-fading' : ''}`}
      role="img"
      aria-label="Illustration: a client stops logging. Each day their status turns from green to amber to red, and the client list re-ranks itself until they are at the top."
    >
      {rows.map((r) => {
        const rank = ranked.indexOf(r)
        return (
          <div
            key={r.id}
            className={`lp-qc-row${r.target ? ' is-target' : ''}`}
            style={{ transform: `translateY(${rank * QC_ROW_H}px)` }}
            aria-hidden="true"
          >
            <span className="lp-qc-avatar" />
            <span className="lp-qc-lines">
              <span style={{ width: `${r.w[0]}%` }} />
              <span style={{ width: `${r.w[1]}%` }} />
            </span>
            <span className={`lp-qc-status is-${qcTone(r.days)}`}>{qcLabel(r.days)}</span>
          </div>
        )
      })}
    </div>
  )
}

// ── "Every day, not just check-in day" ──────────────────────────────────────
// The calorie compliance grid from the client page, rebuilt live so it can
// fill in. Same sample client and the same cells as the screenshot it
// replaced (public/landing/adherence.webp, 2026-12-03): nine weeks, Sunday to
// Saturday, and a Friday row that is almost all "no log".
//
// On first view the days fill in, in date order, week by week. Every Friday
// but two stays grey while the rest turns colour. Then the other rows dim, so
// the Friday row is what you're left looking at. Plays once. Colours are the
// app's dark-theme compliance scale (index.css --compliance-*), so the grid
// grades like the product does. With prefers-reduced-motion it renders the
// final frame and never animates.
//   g 90-110%  o >110%  a 60-89%  r <60%  n no log  . not yet
const CF_ROWS = [
  ['S', 'ngaaggggo'],
  ['M', 'nggoagagg'],
  ['T', 'ngagggagg'],
  ['W', 'naggaggga'],
  ['Th', 'ggagaoag.'],
  ['F', 'onnnnnna.'],
  ['S', 'ggggggag.'],
]
const CF_FOCUS_ROW = 5
const CF_STEP_MS = 22
const CF_FILL_MS = 9 * 7 * CF_STEP_MS + 450
const CF_LEGEND = [['g', '90-110%'], ['o', '>110%'], ['a', '60-89%'], ['r', '<60%'], ['n', 'No log']]

function ComplianceFill({ label }) {
  const [ref, inView] = useInView(0.45)
  const [reduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  // empty -> fill -> focus. Only moves forward; every step is a timer that
  // the effect cleanup clears, so nothing fires after unmount.
  const [phase, setPhase] = useState(reduced ? 'focus' : 'empty')

  useEffect(() => {
    if (reduced || !inView || phase === 'focus') return undefined
    const t = phase === 'empty'
      ? setTimeout(() => setPhase('fill'), 80)
      : setTimeout(() => setPhase('focus'), CF_FILL_MS + 500)
    return () => clearTimeout(t)
  }, [inView, phase, reduced])

  return (
    <div
      ref={ref}
      className={`lp-cf is-${phase}${reduced ? ' is-static' : ''}`}
      role="img"
      aria-label={label}
    >
      <div className="lp-cf-grid" aria-hidden="true">
        <span className="lp-cf-month" style={{ gridColumn: 2 }}>Oct</span>
        <span className="lp-cf-month" style={{ gridColumn: 6 }}>Nov</span>
        {CF_ROWS.map(([day, cells], row) => (
          <div key={row} className={`lp-cf-row${row === CF_FOCUS_ROW ? ' is-focus' : ''}`}>
            <span className="lp-cf-day" style={{ gridRow: row + 2, gridColumn: 1 }}>{day}</span>
            {[...cells].map((c, col) => (
              <span
                key={col}
                className={`lp-cf-cell is-${c === '.' ? 'future' : c}`}
                style={{
                  gridRow: row + 2,
                  gridColumn: col + 2,
                  transitionDelay: phase === 'fill' ? `${(col * 7 + row) * CF_STEP_MS}ms` : undefined,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="lp-cf-legend" aria-hidden="true">
        {CF_LEGEND.map(([c, text]) => (
          <span key={c}><i className={`is-${c}`} />{text}</span>
        ))}
      </div>
    </div>
  )
}

// ── "Your weekly report, already drafted" ───────────────────────────────────
// The report draft, rebuilt live so you can see where it comes from. The
// client's week sits above the draft; each figure lights up as the line it
// produced appears below it, then the closing line arrives and "Send to
// client" turns ready. Deliberately NOT a typewriter: lines arrive whole.
//
// step -1: nothing drafted yet. 0..n-1: stat n lit, line n in. n: closing
// line. n+1: ready to send. Plays once on first view. Copy lives in
// landingContent (instruments.items[1].demo). With prefers-reduced-motion it
// renders the finished draft and never animates.
const RD_FIRST_MS = 700
const RD_STEP_MS = 1100

function ReportDraft({ demo, label }) {
  const [ref, inView] = useInView(0.45)
  const [reduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const n = demo.lines.length
  const last = n + 1
  const [step, setStep] = useState(reduced ? last : -1)

  useEffect(() => {
    if (reduced || !inView || step >= last) return undefined
    const t = setTimeout(() => setStep(step + 1), step < 0 ? RD_FIRST_MS : RD_STEP_MS)
    return () => clearTimeout(t)
  }, [inView, step, last, reduced])

  const lit = step >= 0 && step < n ? step : null
  return (
    <div ref={ref} className={`lp-rd${reduced ? ' is-static' : ''}`} role="img" aria-label={label}>
      <div aria-hidden="true">
        <p className="lp-rd-label">{demo.subjectLabel}</p>
        <div className="lp-rd-field">{demo.subject}</div>

        <p className="lp-rd-label">{demo.weekLabel}</p>
        <div className="lp-rd-stats">
          {demo.stats.map((st, i) => (
            <div key={st.label} className={`lp-rd-stat${lit === i ? ' is-lit' : ''}${step > i ? ' is-used' : ''}`}>
              <span className="lp-rd-stat-label">{st.label}</span>
              <span className="lp-rd-stat-value">{st.value}</span>
            </div>
          ))}
        </div>

        <p className="lp-rd-label">{demo.previewLabel}</p>
        <div className="lp-rd-body">
          {[...demo.lines, demo.close].map((ln, i) => (
            <p
              key={ln.lead}
              className={`lp-rd-line${ln.bullet ? ' is-bullet' : ''}${step >= i ? ' is-in' : ''}${lit === i ? ' is-lit' : ''}`}
            >
              <strong>{ln.lead}</strong> {ln.text}
            </p>
          ))}
        </div>

        <div className="lp-rd-actions">
          <span className={`lp-rd-send${step >= last ? ' is-ready' : ''}`}>{demo.send}</span>
          <span className="lp-rd-edit">{demo.edit}</span>
        </div>
      </div>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────

export default function Landing() {
  useEffect(() => {
    track('landing_view')
  }, [])

  const year = new Date().getFullYear()

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <div className="lp">

      {/* route/path are load-bearing, not cosmetic — see the note at the top of
          this file. They disable the script's history auto-tracking, which would
          otherwise follow the visitor into the authenticated app. */}
      <Analytics route="/" path="/" beforeSend={beforeSendMarketingOnly} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* NAV */}
      <nav className="lp-nav">
        <Link to="/" className="lp-brand" aria-label={meta.title}>
          <Logo size={30} />
          <span className="lp-brand-name">{brandName.toLowerCase()}</span>
        </Link>
        <div className="lp-nav-links">
          <FeaturesMenu
            label={nav.features}
            groups={menuGroups}
            panelId={featureMenu.id}
            onOpen={() => track('features_menu_open')}
            onPick={(id) => track('features_menu_item', { id })}
          />
          {nav.links.map(([href, label]) => (
            <a key={href} href={href} className="lp-nav-link">{label}</a>
          ))}
        </div>
        <div className="lp-nav-right">
          <Link to="/login" className="lp-signin">{nav.signIn}</Link>
          <Link to={signupPath} className="lp-cta-sm" onClick={() => track('cta_click', { location: 'nav' })}>{nav.cta}</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="lp-hero lp-photo lp-photo-runner">
        <div className="lp-hero-copy">
          <p className="lp-mono-label">{hero.eyebrow}</p>
          <h1 className="lp-h1">
            {hero.h1} <span className="lp-accent">{hero.h1Accent}</span>
          </h1>
          <p className="lp-subhead">{hero.subhead}</p>
          <div className="lp-cta-row">
            <Link to={signupPath} className="lp-cta" onClick={() => track('cta_click', { location: 'hero' })}>{hero.cta}</Link>
            <a href="#founding" className="lp-cta-ghost" onClick={() => track('cta_click', { location: 'hero_founding' })}>{hero.secondaryCta}</a>
          </div>
          <ul className="lp-trust">
            {hero.trust.map((item) => (
              <li key={item} className="lp-trust-item">{item}</li>
            ))}
          </ul>
        </div>
        <figure className="lp-hero-visual lp-hero-shot">
          {/* Coach's list on desktop, a client's Today screen on a phone over
              its corner. Phones get the phone list alone (the <source>), and
              the client phone is hidden there; it is lazy so it isn't fetched. */}
          <div className="lp-hero-stage">
            <div className="lp-frame lp-hero-coach">
              <picture>
                <source media="(max-width: 768px)" srcSet={hero.shots.phone.img} width={hero.shots.phone.width} height={hero.shots.phone.height} />
                <img
                  src={hero.shots.coach.img}
                  alt={hero.shots.coach.alt}
                  width={hero.shots.coach.width}
                  height={hero.shots.coach.height}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </div>
            <div className="lp-frame lp-hero-client">
              <img
                src={hero.shots.client.img}
                alt={hero.shots.client.alt}
                width={hero.shots.client.width}
                height={hero.shots.client.height}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <figcaption>{hero.shots.note}</figcaption>
        </figure>
      </section>

      {/* PROBLEM, beside the one-idea animation of what Gardnr does about it */}
      <section className="lp-section lp-band">
        <div className="lp-section-inner lp-problem">
          <div>
            <p className="lp-mono-label">{pain.eyebrow}</p>
            <h2 className="lp-h2">{pain.h2}</h2>
            <ol className="lp-pain-list">
              {pain.items.map((text, i) => (
                <li key={text} className="lp-pain-item">
                  <span className="lp-pain-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <p className="lp-pain-text">{text}</p>
                </li>
              ))}
            </ol>
          </div>
          <QuietClientRises />
        </div>
      </section>

      {/* FLOW A: spot, see why, act. The whole loop on the coach's phone. */}
      <section id={flows.spot.id} className="lp-section" aria-labelledby={`${flows.spot.id}-h`}>
        <div className="lp-section-inner">
          <FlowHead flow={flows.spot} />
          <FlowDemo kind="spot" flow={flows.spot} mock={mock.spot} labels={flowLabels} />
        </div>
      </section>

      {/* FEATURES: three things a spreadsheet can't do, each with a real screen */}
      <section id="features" className="lp-section">
        <div className="lp-section-inner">
          <p className="lp-mono-label">{instruments.eyebrow}</p>
          <h2 className="lp-h2">{instruments.h2}</h2>
          <div className="lp-features">
            {instruments.items.map((f, i) => (
              <article key={f.title} id={f.anchor} className="lp-feature" aria-labelledby={`${f.anchor}-h`}>
                <div className="lp-feature-copy">
                  <span className="lp-mono-label lp-feature-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3 id={`${f.anchor}-h`} className="lp-feature-title" tabIndex={-1}>{f.title}</h3>
                  <p className="lp-feature-text">{f.copy}</p>
                </div>
                <figure className={`lp-feature-shot${f.tall ? ' is-tall' : ''}`}>
                  <div className="lp-frame">
                    {f.live === 'compliance' && <ComplianceFill label={f.alt} />}
                    {f.live === 'report' && <ReportDraft demo={f.demo} label={f.alt} />}
                    {!f.live && (
                      <picture>
                        {f.imgPhone && (
                          <source media="(max-width: 768px)" srcSet={f.imgPhone} width={f.phoneWidth} height={f.phoneHeight} />
                        )}
                        <img src={f.img} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
                      </picture>
                    )}
                  </div>
                  <figcaption>{instruments.sampleNote}</figcaption>
                </figure>
              </article>
            ))}
          </div>
          <h3 className="lp-more-h3">{more.h3}</h3>
          <div className="lp-more">
            {more.items.map((item) => <MoreRow key={item.id} item={item} />)}
          </div>
        </div>
      </section>

      {/* FLOW B: switch in three steps, then the history row. Last objection
          before the founding offer: "my clients are somewhere else". */}
      <section id={flows.switch.id} className="lp-section lp-band" aria-labelledby={`${flows.switch.id}-h`}>
        <div className="lp-section-inner">
          <FlowHead flow={flows.switch} />
          <FlowDemo kind="switch" flow={flows.switch} mock={mock.switch} labels={flowLabels} />
          <div className="lp-more lp-more-after">
            <MoreRow item={history} />
          </div>
        </div>
      </section>

      {/* FOUNDING COACHES */}
      <section id="founding" className="lp-section lp-band lp-photo lp-photo-ropes">
        <div className="lp-section-inner">
          <p className="lp-mono-label">{founding.eyebrow}</p>
          <h2 className="lp-h2 lp-h2-tight">{founding.h2}</h2>
          <p className="lp-section-lede">{founding.copy}</p>
          <div className="lp-founding">
            <div className="lp-founding-col">
              <p className="lp-founding-title">{founding.getTitle}</p>
              <ul className="lp-founding-list">
                {founding.get.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="lp-founding-col">
              <p className="lp-founding-title">{founding.askTitle}</p>
              <ul className="lp-founding-list">
                {founding.ask.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
          <div className="lp-cta-row">
            <a href={founding.ctaHref} className="lp-cta" target="_blank" rel="noreferrer" onClick={() => track('cta_click', { location: 'founding_dm' })}>{founding.cta}</a>
            <Link to={signupPath} className="lp-cta-ghost" onClick={() => track('cta_click', { location: 'founding_signup' })}>{founding.secondaryCta}</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="lp-section lp-band">
        <div className="lp-section-inner">
          <p className="lp-mono-label">{faq.eyebrow}</p>
          <h2 className="lp-h2">{faq.h2}</h2>
          <div className="lp-faq-list">
            {faq.items.map(({ q, a }) => (
              <details key={q} className="lp-faq-item">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="lp-final lp-photo lp-photo-deadlift">
        <div className="lp-final-inner">
          <h2 className="lp-final-h2">{finalCta.h2}</h2>
          {finalCta.copy && <p className="lp-final-copy">{finalCta.copy}</p>}
          <div className="lp-final-row">
            <Link to={signupPath} className="lp-cta" onClick={() => track('cta_click', { location: 'final' })}>{finalCta.cta}</Link>
            <Link to="/login" className="lp-signin">{finalCta.signIn}</Link>
          </div>
          <p className="lp-final-note">{finalCta.note}</p>
        </div>
      </section>

      {/* FOOTER: brand block, three real link columns, legal base line.
          Anchors, mailto and external links render as <a>; everything else is
          a router <Link>. See landingContent.js. */}
      <footer className="lp-footer">
        <div className="lp-footer-top">
          <div className="lp-footer-brand">
            <div className="lp-footer-brand-row">
              <Logo size={26} />
              <span className="lp-footer-name">{brandName.toLowerCase()}</span>
            </div>
            <p className="lp-footer-blurb">{footer.blurb}</p>
            <span className="lp-mono-label lp-footer-status">{footer.status}</span>
            {footer.social.length > 0 && (
              <div className="lp-footer-social">
                {footer.social.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    className="lp-footer-social-link"
                    aria-label={s.label}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SocialIcon name={s.icon} />
                  </a>
                ))}
              </div>
            )}
          </div>
          {footer.columns.map((col) => (
            <div key={col.title} className="lp-footer-col">
              <p className="lp-footer-col-title">{col.title}</p>
              {col.links.map(([label, to]) => (
                to.startsWith('#') || to.startsWith('mailto:') || to.startsWith('http')
                  ? <a key={to} href={to} className="lp-footer-link">{label}</a>
                  : <Link key={to} to={to} className="lp-footer-link">{label}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="lp-footer-base">
          <span className="lp-footer-copy">© {year} {footer.entity}</span>
          <span className="lp-footer-tag">{footer.tagline}</span>
        </div>
      </footer>

    </div>
  )
}

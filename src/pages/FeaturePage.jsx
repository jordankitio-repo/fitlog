import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { track } from '@vercel/analytics'
import DuoFlow from '../components/landing/DuoFlow'
import InstallFlow from '../components/landing/InstallFlow'
import { HomePhone, SafariPhone } from '../components/landing/installFrames'
import { prefersReduced } from '../components/landing/useFlowPlayer'
import {
  AttentionDesk, AttentionPhone, CheckinsDesk, CheckinsPhone, ReportDesk, ReportPhone, SwitchDesk, SwitchPhone,
} from '../components/landing/featureFrames'
import { FEATURE_HOLDS, HOLDS } from '../components/landing/flowEngine'
import LpIcon from '../components/landing/icons'
import KeepCompounds from '../components/landing/keepCompounds'
import usePageHead from '../components/landing/usePageHead'
import { featureMenu, flows } from './landingContent'
import { featureMocks, featurePages, shared } from './featurePagesContent'
import { MORE_SLUGS, SIGNUP_PATH as signupPath, SITE_ORIGIN, featurePath } from './featureSlugs'
import './landing.css'
import './mockKit.css'
import './featurePage.css'
import './installFlow.css'

// A public feature page, /features/<slug> (job #9; spec §4, ux.md §1).
// Landing nav, an outcome headline with one line on how it works and Start
// free, the two-sided flow, three "how it works" steps, links to the other
// three pages, a closing Start free, the landing footer. Always dark (.lp).
//
// The served HTML already carries this page's <head> (vite.config.js);
// usePageHead keeps it right after a client-side move.

const flowLabels = { pause: flows.pause, play: flows.play }

const FEATURE_FRAMES = {
  'who-needs-you-today': { Phone: AttentionPhone, Desk: AttentionDesk },
  'check-ins': { Phone: CheckinsPhone, Desk: CheckinsDesk },
  'weekly-report': { Phone: ReportPhone, Desk: ReportDesk },
  switch: { Phone: SwitchPhone, Desk: SwitchDesk },
}

// A device's steps with their numbers; a { note } line (AC 30b) sits between
// them unnumbered.
function numbered(steps) {
  let n = 0
  return steps.map((t) => [t, t.note ? null : ++n])
}

// The web-app page (job #10): the device steps and the four facts, in place
// of "How it works". Text only; iPhone and Android steps are setupGuideCopy's.
function InstallSections({ page }) {
  const { install, facts } = page
  return (
    <>
      <section id="install" className="lp-section lp-w-sec" aria-labelledby="install-h2">
        <div className="lp-section-inner">
          <h2 id="install-h2" className="lp-h2" tabIndex={-1}>{install.h2}</h2>
          <p className="lp-w-intro">{install.intro}</p>
          <div className="lp-w-devs">
            {install.devices.map((d) => (
              <div key={d.id} className="lp-w-dev">
                <h3 className="lp-w-h3"><LpIcon name={d.icon} size={20} />{d.name}</h3>
                <ol className="lp-w-ol">
                  {numbered(d.steps).map(([t, n]) => (
                    <li key={t.note ?? t} className={n ? undefined : 'is-note'}><span aria-hidden="true">{n}</span><span>{t.note ?? t}</span></li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="lp-section lp-w-sec" aria-labelledby="facts-h2">
        <div className="lp-section-inner">
          <h2 id="facts-h2" className="lp-h2">{facts.h2}</h2>
          <ul className="lp-w-facts">
            {facts.items.map((f) => (
              <li key={f.name}>
                <LpIcon name={f.icon} size={20} />
                <div><h3>{f.name}</h3><p>{f.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

// The hero's client link: to the steps, never into sign-up (spec AC 16).
// Moves focus to the section's heading so a screen reader lands there too.
function toInstall(e) {
  const target = document.getElementById('install')
  if (!target) return
  e.preventDefault()
  target.scrollIntoView?.({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' })
  document.getElementById('install-h2')?.focus({ preventScroll: true })
}

// The menu item behind each page: its group label and name (the eyebrow), its
// icon and one line (the More links). No new copy.
function menuItem(id) {
  for (const g of featureMenu.groups) {
    const it = g.items.find((x) => x.id === id)
    if (it) return { ...it, group: g.label }
  }
  return null
}

// `chrome` (Nav, Footer, Analytics) comes from FeatureRoute; see the note there.
export default function FeaturePage({ slug, chrome }) {
  const { Nav, Footer, Analytics } = chrome
  const page = featurePages[slug]
  const item = menuItem(page.menuId)
  const path = featurePath(slug)
  const install = page.kind === 'install'
  const frames = FEATURE_FRAMES[slug]
  const head = useMemo(() => ({ ...page.meta, url: SITE_ORIGIN + path }), [page, path])
  usePageHead(head)

  // Arriving from inside the app (menu, a More link): land focus on the
  // heading so a screen reader hears the new page. Not on a direct visit.
  const location = useLocation()
  const h1 = useRef(null)
  useEffect(() => {
    if (location.key !== 'default') h1.current?.focus({ preventScroll: true })
  }, [location.key, slug])

  // The four duo pages list the other three, as before job #10 (team-log Q1);
  // the web-app page lists all four.
  const others = MORE_SLUGS.filter((s) => s !== slug)
  const cta = (where) => () => track('cta_click', { location: where })

  return (
    <div className="lp lp-fp">
      <Analytics path={path} />
      <Nav onLanding={false} currentHref={path} ctaLocation={`feature-${slug}-nav`} />

      <section className={`lp-fp-hero${install ? ' lp-fp-webapp' : ''}`} aria-labelledby="fp-h1">
        <div className="lp-fp-copy lp-hero-copy">
          <p className="lp-mono-label">{item.group} · {item.name}</p>
          <h1 id="fp-h1" ref={h1} className="lp-fp-h1" tabIndex={-1}><KeepCompounds text={page.hero.h1} /></h1>
          <p className="lp-subhead lp-fp-sub"><KeepCompounds text={page.hero.subhead} /></p>
          <div className="lp-cta-row">
            <Link to={signupPath} className="lp-cta" onClick={cta(`feature-${slug}`)}>{shared.final.cta}</Link>
          </div>
          {install && (
            <>
              <p className="lp-w-note">{shared.final.note}</p>
              <a href="#install" className="lp-w-client" onClick={toInstall}>
                {page.hero.clientLink}<LpIcon name="chevronRight" size={16} />
              </a>
            </>
          )}
        </div>
        {install ? (
          <InstallFlow
            flow={page.flow}
            mock={featureMocks[slug]}
            labels={flowLabels}
            holds={HOLDS[FEATURE_HOLDS[slug]]}
            Safari={SafariPhone}
            Home={HomePhone}
          />
        ) : (
          <DuoFlow
            flow={page.flow}
            mock={featureMocks[slug]}
            labels={flowLabels}
            holds={HOLDS[FEATURE_HOLDS[slug]]}
            Phone={frames.Phone}
            Desk={frames.Desk}
            className={`lp-duo-${slug}`}
          />
        )}
      </section>

      {install ? <InstallSections page={page} /> : (
      <section className="lp-section lp-fp-how" aria-labelledby="fp-how">
        <div className="lp-section-inner">
          <h2 id="fp-how" className="lp-h2">{shared.howH2}</h2>
          <ol className="lp-fp-how-list">
            {page.how.map((h, i) => (
              <li key={h.name}>
                <span className="lp-fp-how-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <p className="lp-fp-how-name">{h.name}</p>
                <p className="lp-fp-how-text">{h.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      )}

      <section className="lp-section lp-band lp-fp-more" aria-labelledby="fp-more">
        <div className="lp-section-inner">
          <h2 id="fp-more" className="lp-h2">{shared.moreH2}</h2>
          <ul className="lp-fp-more-list">
            {others.map((s) => {
              const it = menuItem(featurePages[s].menuId)
              return (
                <li key={s}>
                  <Link to={featurePath(s)} className="lp-fp-more-link">
                    <LpIcon name={it.icon} size={20} className="lp-fp-more-ico" />
                    <span className="lp-fp-more-group" aria-hidden="true">{it.group}</span>
                    <span className="lp-fp-more-name">{featurePages[s].moreLabel}</span>
                    <span className="lp-fp-more-line">{it.line}</span>
                    <LpIcon name="chevronRight" size={16} className="lp-fp-more-chev" />
                  </Link>
                </li>
              )
            })}
          </ul>
          <Link to={shared.seeAllHref} className="lp-fp-all">
            {shared.seeAll}<LpIcon name="chevronRight" size={16} />
          </Link>
        </div>
      </section>

      <section className="lp-final lp-fp-final" aria-labelledby="fp-final">
        <div className="lp-final-inner">
          <h2 id="fp-final" className="lp-final-h2">{shared.final.h2}</h2>
          <div className="lp-final-row">
            <Link to={signupPath} className="lp-cta" onClick={cta(`feature-${slug}-end`)}>{shared.final.cta}</Link>
          </div>
          <p className="lp-final-note">{shared.final.note}</p>
        </div>
      </section>

      <Footer onLanding={false} />
    </div>
  )
}

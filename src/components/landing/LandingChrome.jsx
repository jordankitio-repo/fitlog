import { Link, useNavigate } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Logo from '../Logo'
import FeaturesMenu from './FeaturesMenu'
import { featureMenu, footer, liveMenuGroups, meta, nav } from '../../pages/landingContent'
import { SIGNUP_PATH } from '../../pages/featureSlugs'

// The landing's top bar and footer, shared with the feature pages (job #9,
// design.md §1). Moved out of Landing.jsx verbatim. `onLanding` false (a
// feature page) turns every in-page anchor into /#anchor, so the link goes
// back to that landing section; Landing scrolls there on arrival.

const signupPath = SIGNUP_PATH
const brandName = meta.title.split(' — ')[0]
const menuGroups = liveMenuGroups(featureMenu)

// An in-page anchor on the landing, a router link back to it from anywhere else.
function Anchor({ href, onLanding, className, children, onClick }) {
  return onLanding
    ? <a href={href} className={className} onClick={onClick}>{children}</a>
    : <Link to={`/${href}`} className={className} onClick={onClick}>{children}</Link>
}

export function LandingNav({ onLanding = true, currentHref, ctaLocation = 'nav' }) {
  const navigate = useNavigate()
  return (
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
          onLanding={onLanding}
          navigate={navigate}
          currentHref={currentHref}
          onOpen={() => track('features_menu_open')}
          onPick={(id) => track('features_menu_item', { id })}
        />
        {nav.links.map(([href, label]) => (
          <Anchor key={href} href={href} onLanding={onLanding} className="lp-nav-link">{label}</Anchor>
        ))}
      </div>
      <div className="lp-nav-right">
        <Link to="/login" className="lp-signin">{nav.signIn}</Link>
        <Link to={signupPath} className="lp-cta-sm" onClick={() => track('cta_click', { location: ctaLocation })}>{nav.cta}</Link>
      </div>
    </nav>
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

// Brand block, three real link columns, legal base line. Anchors, mailto and
// external links render as <a>; everything else is a router <Link>.
export function LandingFooter({ onLanding = true }) {
  const year = new Date().getFullYear()
  return (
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
            {col.links.map(([label, to]) => {
              if (to.startsWith('#')) return <Anchor key={to} href={to} onLanding={onLanding} className="lp-footer-link">{label}</Anchor>
              return to.startsWith('mailto:') || to.startsWith('http')
                ? <a key={to} href={to} className="lp-footer-link">{label}</a>
                : <Link key={to} to={to} className="lp-footer-link">{label}</Link>
            })}
          </div>
        ))}
      </div>
      <div className="lp-footer-base">
        <span className="lp-footer-copy">© {year} {footer.entity}</span>
        <span className="lp-footer-tag">{footer.tagline}</span>
      </div>
      <p className="lp-footer-note">{footer.examples}</p>
    </footer>
  )
}

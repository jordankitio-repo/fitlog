// Client setup guide: the steps list on Join and the full guide in
// Profile › Data. docs/features/client-setup-guide/ux.md §3a and §5,
// design.md A9. Static text plus three chips; no animation, no Reveal (the
// chip swap is instant), no stored state. "Done" is plain coloured text (C1).
//
// `platform` is useSetupPlatform()'s 'native' | 'standalone' | 'ios' | 'other'.
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Icon, Pill } from './ui'
import { GUIDE, PROFILE_GUIDE, SOURCES } from '../utils/setupGuideCopy'

export const SETUP_GUIDE_ID = 'setup-guide'

// Step 3's platform lines. iOS web gets the iOS line only; any other browser
// gets both, each labelled (ux U2). The share glyph sits on the iOS line (U11).
function HomeScreenLines({ platform }) {
  const iosOnly = platform === 'ios'
  return (
    <>
      <p className="setup-step-detail">
        {!iosOnly && <>{GUIDE.label.iphone} </>}
        <Icon name="share" size={14} style={{ verticalAlign: '-2px', marginRight: 'var(--space-2)' }} />
        {GUIDE.step2.ios}
      </p>
      {!iosOnly && <p className="setup-step-detail">{GUIDE.label.android} {GUIDE.step2.android}</p>}
      <p className="setup-step-detail">{GUIDE.step2.signInAgainLink}</p>
    </>
  )
}

// One numbered item. The number is visual only; the <ol> carries the order.
function Step({ n, title, done, children }) {
  return (
    <li className="setup-step">
      {n != null ? <span className="setup-step-num tnum" aria-hidden="true">{n}</span> : <span aria-hidden="true" />}
      <div style={{ minWidth: 0 }}>
        <p className="setup-step-title">{title}</p>
        {children}
      </div>
      {done ? <span className="setup-step-done">{PROFILE_GUIDE.done}</span> : <span />}
    </li>
  )
}

// Join, after the accept controls: what happens next. Numbers start at 2
// because the Safari line above the form is step 1 by position (ux §3a).
export function SetupStepsJoin({ platform }) {
  if (platform === 'native') {
    return (
      <div className="setup-join">
        <p className="setup-eyebrow">{GUIDE.join.eyebrow}</p>
        <p className="setup-step-title" style={{ marginTop: 'var(--space-8)' }}>{GUIDE.step3.title}</p>
        <p className="setup-step-detail">{GUIDE.step3.detail}</p>
      </div>
    )
  }
  return (
    <div className="setup-join">
      <p className="setup-eyebrow">{GUIDE.join.eyebrow}</p>
      <ol role="list" className="setup-steps" aria-label={GUIDE.join.listAria}>
        <Step n={2} title={GUIDE.step1.title}>
          <p className="setup-step-detail">{GUIDE.step1.detailJoin}</p>
        </Step>
        <Step n={3} title={GUIDE.step2.title}>
          <HomeScreenLines platform={platform} />
        </Step>
        <Step n={4} title={GUIDE.step3.title}>
          <p className="setup-step-detail">{GUIDE.step3.detail}</p>
        </Step>
      </ol>
    </div>
  )
}

// Step 4 on Profile: pick the old app, read how to get the file out of it.
function SourceSteps() {
  const [source, setSource] = useState(SOURCES[0].id)
  const current = SOURCES.find((s) => s.id === source) || SOURCES[0]
  return (
    <>
      <div className="ds-chipstrip setup-sources" role="group" aria-label={PROFILE_GUIDE.sourcesAria}>
        {SOURCES.map((s) => (
          <Pill key={s.id} active={s.id === source} aria-pressed={s.id === source} onClick={() => setSource(s.id)}>{s.label}</Pill>
        ))}
      </div>
      <ol className="setup-source-steps">
        {current.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      {current.id === 'mfp' && <p className="setup-step-detail">{PROFILE_GUIDE.mfpHedge}</p>}
      <p className="setup-step-detail" style={{ marginTop: 'var(--space-8)' }}>{PROFILE_GUIDE.fallback}</p>
    </>
  )
}

// Profile › Data, directly above HistoryImport, clients only. Arriving from
// the Today row (#setup-guide) jumps here instantly and focuses the heading.
export function SetupGuideProfile({ platform }) {
  const headingRef = useRef(null)
  const { hash } = useLocation()

  useEffect(() => {
    if (hash !== `#${SETUP_GUIDE_ID}`) return undefined
    // After App's scroll restore (a layout effect), so it does not reset us.
    const raf = requestAnimationFrame(() => {
      const el = headingRef.current
      if (!el) return
      el.scrollIntoView({ block: 'start', behavior: 'auto' })
      el.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(raf)
  }, [hash])

  if (platform === 'native') {
    return (
      <div id={SETUP_GUIDE_ID} className="setup-guide">
        <h3 ref={headingRef} tabIndex={-1} className="setup-guide-title">{PROFILE_GUIDE.nativeTitle}</h3>
        <div style={{ marginTop: 'var(--space-12)' }}><SourceSteps /></div>
      </div>
    )
  }

  const standalone = platform === 'standalone'
  return (
    <div id={SETUP_GUIDE_ID} className="setup-guide">
      <h3 ref={headingRef} tabIndex={-1} className="setup-guide-title">{PROFILE_GUIDE.title}</h3>
      {!standalone && <p className="setup-guide-desc">{PROFILE_GUIDE.desc}</p>}
      <ol role="list" className="setup-steps" aria-label={PROFILE_GUIDE.listAria} style={{ marginTop: 'var(--space-12)' }}>
        {standalone ? (
          // Steps 1-3 fold into one row: this page is open from the Home
          // Screen, a live fact for this device only (ux §5b, U5).
          <Step title={PROFILE_GUIDE.standaloneRow} done />
        ) : (
          <>
            <Step n={1} title={GUIDE.step0.title}>
              <p className="setup-step-detail">{platform === 'ios' ? GUIDE.step0.profileIOS : GUIDE.step0.profileOther}</p>
            </Step>
            {/* Signed in here, so the link worked. */}
            <Step n={2} title={GUIDE.step1.titleProfile} done />
            <Step n={3} title={GUIDE.step2.title}>
              <HomeScreenLines platform={platform} />
            </Step>
          </>
        )}
        <Step n={4} title={PROFILE_GUIDE.step3Title}>
          <div style={{ marginTop: 'var(--space-8)' }}><SourceSteps /></div>
        </Step>
      </ol>
    </div>
  )
}

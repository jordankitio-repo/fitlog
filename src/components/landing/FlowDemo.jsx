import { useEffect, useId, useReducer, useRef, useState } from 'react'
import LpIcon from './icons'
import {
  Roster, SpotNudge, SpotRecord, SpotResult, SwitchCheck, SwitchPaste, SwitchResult, SwitchSend,
} from './flowFrames'
import { HOLDS, flowReducer, initialFlow, nextDelay } from './flowEngine'

// A flow demo: a numbered step list beside a drawn phone that acts out the
// current step. The active step is tinted, finished steps tick off, and on
// wide screens a line draws across to a result card when the result arrives.
// Then it holds, fades and loops. ux.md §2, spec.md AC 11-28.
//
// Cost: HTML and CSS, one setTimeout at a time (cleared on every change and on
// unmount), no rAF loop, no library. Nothing runs until the stage is 35% in
// view; it pauses off screen and while the tab is hidden, and resumes at the
// step it was on. The stage has a fixed size from first paint (no layout
// shift).
//
// prefers-reduced-motion (read once, like the page's other illustrations):
// no autoplay and no motion; every step shows done, the result is on screen,
// the phone is not a control, and the steps still switch frames on click.
//
// Founder decision 2026-12-04: there is no visible Pause/Play button. The phone
// itself is the control: tap, click, Enter or Space pauses or plays. Its
// accessible name says what it will do ("Pause animation" / "Play animation").
// A pause by the visitor holds through scrolling away and back; only the
// in-view/hidden-tab gating comes and goes on its own.

function useInView(threshold) {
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

function usePageVisible() {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden')
  useEffect(() => {
    const on = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

// Device frames per flow, in step order; the last is the result frame (shown
// in the device below 1024px only, where there is no separate result card).
const FRAMES = {
  spot: [
    ({ m }) => <Roster m={m} pressRow={0} />,
    SpotRecord,
    SpotNudge,
    ({ m, result }) => (
      <div className="lp-m-pad is-balance"><p className="lp-m-title">{result.label}</p><SpotResult m={{ ...m, ...result }} /></div>
    ),
  ],
  switch: [
    SwitchPaste,
    SwitchCheck,
    SwitchSend,
    ({ m }) => <div className="lp-m-pad is-fill"><SwitchResult m={m} /></div>,
  ],
}

// The result card beside the phone (>= 1024).
const RESULTS = {
  spot: ({ m, result }) => <SpotResult m={{ ...m, ...result }} />,
  switch: ({ m }) => <SwitchResult m={m} />,
}

const prefersReduced = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

export default function FlowDemo({ kind, flow, mock, labels, holds = HOLDS[kind] }) {
  const n = flow.steps.length
  const [reduced] = useState(prefersReduced)
  const [s, dispatch] = useReducer(flowReducer, null, () => initialFlow(n, reduced))
  const [stageRef, inView] = useInView(0.35)
  const pageVisible = usePageVisible()
  const summaryId = useId()

  useEffect(() => {
    const delay = nextDelay(s, holds, { inView, pageVisible })
    if (delay == null) return undefined
    const t = setTimeout(() => dispatch({ type: 'tick' }), delay)
    return () => clearTimeout(t)
  }, [s, holds, inView, pageVisible])

  const toggle = () => dispatch({ type: s.auto ? 'pause' : 'play' })
  const frames = FRAMES[kind]
  const Result = RESULTS[kind]
  const atResult = s.step === n
  const rows = [...flow.steps, { name: flow.result.label, result: true }]

  return (
    <div className={`lp-flow lp-flow-${kind}${reduced ? ' is-static' : ''}`}>
      <div className="lp-flow-side">
        <ol className="lp-flow-steps" aria-label="Steps" aria-describedby={summaryId}>
          {rows.map((st, i) => {
            const state = s.step === i ? 'is-active' : s.step > i ? 'is-done' : 'is-todo'
            return (
              <li key={st.name} className={`lp-flow-step ${state}${st.result ? ' is-result' : ''}`}>
                <button
                  type="button"
                  className="lp-flow-step-btn"
                  aria-current={s.step === i ? 'step' : undefined}
                  onClick={() => dispatch({ type: 'select', step: i })}
                >
                  <span className="lp-flow-num" aria-hidden="true">
                    {st.result
                      ? <LpIcon name="leaf" size={13} />
                      : s.step > i ? <LpIcon name="check" size={13} /> : i + 1}
                  </span>
                  <span className="lp-flow-step-text">
                    <span className="lp-flow-step-name">{st.name}</span>
                    {st.detail && <span className="lp-flow-step-detail">{st.detail}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p id={summaryId} className="lp-sr">{flow.srSummary}</p>
      </div>

      <div ref={stageRef} className={`lp-flow-stage${s.fading ? ' is-fading' : ''}${atResult ? ' is-at-result' : ''}`}>
        <div
          className={`lp-frame lp-dev${reduced ? '' : ' is-control'}`}
          aria-hidden={reduced ? 'true' : undefined}
          {...(reduced ? {} : {
            role: 'button',
            tabIndex: 0,
            // The name changes with the state, so no aria-pressed as well (a
            // toggle whose label flips should not also report "pressed").
            'aria-label': s.auto ? labels.pause : labels.play,
            onClick: toggle,
            onKeyDown: (e) => {
              if (e.key === 'Enter') { e.preventDefault(); toggle() }
              else if (e.key === ' ') e.preventDefault() // no page scroll; acts on keyup like a button
            },
            onKeyUp: (e) => { if (e.key === ' ') { e.preventDefault(); toggle() } },
          })}
        >
          <div className="lp-dev-screen" aria-hidden="true">
            <div className="lp-dev-bar"><span>9:41</span><span className="lp-dev-tag">{labels.sample}</span></div>
            {frames.map((Frame, i) => {
              const cur = s.step === i
              const hold = atResult && i === n - 1
              return (
                <div
                  key={i}
                  className={`lp-fr${cur ? ' is-cur' : ''}${hold ? ' is-hold' : ''}${cur || hold ? ' is-live' : ''}${i === n ? ' is-result' : ''}`}
                >
                  <Frame m={mock} result={flow.result} />
                </div>
              )
            })}
          </div>
        </div>
        <div className="lp-flow-link" aria-hidden="true"><span /></div>
        <div className={`lp-flow-card${atResult ? ' is-live' : ''}`} aria-hidden="true">
          <div className="lp-flow-card-in">
            <p className="lp-flow-card-label">{flow.result.label}</p>
            <Result m={mock} result={flow.result} />
            <p className="lp-dev-tag">{labels.sample}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useId } from 'react'
import LpIcon from './icons'
import {
  Roster, SpotHugo, SpotNudge, SpotRecord, SwitchCheck, SwitchPaste, SwitchResult, SwitchSend,
} from './flowFrames'
import { HOLDS } from './flowEngine'
import { useFlowPlayer } from './useFlowPlayer'

// A flow demo: a numbered step list beside a drawn phone that acts out the
// current step. The active step is tinted, finished steps tick off, and on
// wide screens a line draws across to the result when it arrives: a card
// (Flow B) or, for Flow A, a second phone: Hugo's, the client the nudge went
// to (founder, 2026-12-04; the old card read as part of the coach's screen).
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

// Playback (timer, in-view gating, reduced motion, the control) lives in
// useFlowPlayer.js, shared with the feature pages' DuoFlow.

// Device frames per flow, in step order; the last is the result frame (shown
// in the device below 1024px only, where there is no separate result card).
const FRAMES = {
  spot: [
    ({ m }) => <Roster m={m} pressRow={0} />,
    SpotRecord,
    SpotNudge,
    // Below 1024 the one phone becomes Hugo's for the result; the step row
    // names it ("On Hugo's phone").
    SpotHugo,
  ],
  switch: [
    SwitchPaste,
    SwitchCheck,
    SwitchSend,
    ({ m }) => <div className="lp-m-pad is-fill"><SwitchResult m={m} /></div>,
  ],
}

// The result beside the phone (>= 1024). `phone`: a second, smaller drawn
// phone with a caption under it; otherwise a card.
const RESULTS = {
  spot: { phone: true, Body: SpotHugo },
  switch: { phone: false, Body: ({ m }) => <SwitchResult m={m} /> },
}

export default function FlowDemo({ kind, flow, mock, labels, holds = HOLDS[kind] }) {
  const n = flow.steps.length
  const { s, reduced, stageRef, select, controlProps } = useFlowPlayer(n, holds)
  const summaryId = useId()

  const frames = FRAMES[kind]
  const { phone: resultIsPhone, Body: Result } = RESULTS[kind]
  const atResult = s.step === n
  const rows = [...flow.steps, { name: flow.result.label, detail: flow.result.detail, result: true }]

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
                  onClick={() => select(i)}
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
          {...controlProps(labels)}
        >
          <div className="lp-dev-screen" aria-hidden="true">
            <div className="lp-dev-bar"><span>9:41</span></div>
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
        {resultIsPhone ? (
          <div className={`lp-flow-peer${atResult ? ' is-live' : ''}`} aria-hidden="true">
            <div className="lp-frame lp-peer">
              <div className="lp-dev-screen">
                <div className="lp-dev-bar"><span>9:41</span></div>
                <div className={`lp-fr${atResult ? ' is-cur is-live' : ''}`}><Result m={mock} /></div>
              </div>
            </div>
            <p className="lp-flow-peer-cap">
              <span className="lp-flow-peer-label">{flow.result.label}</span>
              <span className="lp-flow-peer-detail">{flow.result.detail}</span>
            </p>
          </div>
        ) : (
          <div className={`lp-flow-card${atResult ? ' is-live' : ''}`} aria-hidden="true">
            <div className="lp-flow-card-in">
              <p className="lp-flow-card-label">{flow.result.label}</p>
              <Result m={mock} result={flow.result} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import { useId } from 'react'
import LpIcon from './icons'
import { IPhone } from './mockKit'
import {
  Roster, SpotNudge, SpotRecord, SwitchCheck, SwitchPaste, SwitchSend,
} from './flowFrames'
import FlowDest from './flowDest'
import { destGeometry } from './flowDestGeometry'
import { HOLDS } from './flowEngine'
import { useFlowPlayer } from './useFlowPlayer'

// A flow demo: a numbered step list beside a drawn phone that acts out the
// current step. The active step is tinted and finished steps tick off. Then,
// in the result beat, the phone holds its last frame and the destination
// plays beside it (data-flow, founder 2026-12-05: "the destination is too
// heavy"): thin lines light from the coach's phone to two small cards, each an
// excerpt of a real screen (flowDest.jsx). Then it holds, fades and loops.
// ux.md (data-flow) §1-§3; the source side is unchanged from main.
//
// Cost: HTML and CSS, one setTimeout at a time (cleared on every change and on
// unmount), no rAF loop, no library. Nothing runs until the stage is 35% in
// view; it pauses off screen and while the tab is hidden, and resumes at the
// step it was on. The stage has a fixed size from first paint (no layout
// shift).
//
// prefers-reduced-motion (read once, like the page's other illustrations):
// no autoplay and no motion; every step shows done, the destination is final,
// the phone is not a control, and the steps still switch frames on click.
//
// Founder decision 2026-12-04: there is no visible Pause/Play button. The phone
// itself is the control: tap, click, Enter or Space pauses or plays. Its
// accessible name says what it will do ("Pause animation" / "Play animation").
// A pause by the visitor holds through scrolling away and back; only the
// in-view/hidden-tab gating comes and goes on its own.

// Playback (timer, in-view gating, reduced motion, the control) lives in
// useFlowPlayer.js, shared with the feature pages' DuoFlow.

// Device frames per flow, in step order. The coach's phone never becomes the
// client's: during the result beat it holds its last frame at every width.
const FRAMES = {
  spot: [
    ({ m }) => <Roster m={m} pressRow={0} />,
    SpotRecord,
    SpotNudge,
  ],
  switch: [
    SwitchPaste,
    SwitchCheck,
    SwitchSend,
  ],
}

export default function FlowDemo({ kind, flow, mock, labels, holds = HOLDS[kind] }) {
  const n = flow.steps.length
  const { s, reduced, stageRef, select, controlProps } = useFlowPlayer(n, holds)
  const summaryId = useId()

  const frames = FRAMES[kind]
  const atResult = s.step === n
  // The result beat keeps a row in the list for the engine (step n has a
  // button with aria-current, as on the feature pages), but on the landing it
  // is hidden at every width: the cards' labels and cues carry the result.
  const rows = [...flow.steps, { name: '', result: true }]

  return (
    <div className={`lp-flow lp-flow-${kind}${reduced ? ' is-static' : ''}`}>
      <div className="lp-flow-side">
        <ol className="lp-flow-steps" aria-label="Steps" aria-describedby={summaryId}>
          {rows.map((st, i) => {
            const state = s.step === i ? 'is-active' : s.step > i ? 'is-done' : 'is-todo'
            return (
              <li key={st.result ? 'result' : st.name} className={`lp-flow-step ${state}${st.result ? ' is-result' : ''}`} hidden={st.result || undefined}>
                <button
                  type="button"
                  className="lp-flow-step-btn"
                  aria-current={s.step === i ? 'step' : undefined}
                  onClick={() => select(i)}
                  tabIndex={st.result ? -1 : undefined}
                >
                  <span className="lp-flow-num" aria-hidden="true">
                    {st.result || s.step > i ? <LpIcon name="check" size={13} /> : i + 1}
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

      <div
        ref={stageRef}
        className={`lp-flow-stage${s.fading ? ' is-fading' : ''}${atResult ? ' is-at-result' : ''}`}
        style={{ '--dest-h': `${destGeometry(kind).total}px` }}
      >
        <IPhone className={`lp-dev${reduced ? '' : ' is-control'}`} {...controlProps(labels)}>
          {frames.map((Frame, i) => {
            const cur = s.step === i
            const hold = atResult && i === n - 1
            return (
              <div key={i} className={`lp-fr${cur ? ' is-cur' : ''}${hold ? ' is-hold' : ''}${cur || hold ? ' is-live' : ''}`}>
                <Frame m={mock} />
              </div>
            )
          })}
        </IPhone>
        <FlowDest kind={kind} dest={flow.dest} m={mock} />
      </div>
    </div>
  )
}

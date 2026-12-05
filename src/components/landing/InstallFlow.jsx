import { useId, useState } from 'react'
import LpIcon from './icons'
import KeepCompounds from './keepCompounds'
import { IPhone } from './mockKit'
import { useFlowPlayer } from './useFlowPlayer'

// The web-app page's install demo (job #10, ux.md §4). A step list beside two
// iPhones: Safari acting each step, a connector, the Home Screen where the
// Gardnr icon lands and opens to sign-in. Four steps plus a result, looping.
//
// Same engine and behaviour as DuoFlow (useFlowPlayer): one timer at a time,
// starts at 35% in view, pauses off screen and on a hidden tab, the stage is
// the one play/pause control (nothing inside it is focusable; all
// aria-hidden), reduced motion shows the result and is not a control.
//
// Beats are CSS keyed on is-s<step> (installFlow.css). The class waits for
// `started`, so nothing plays before the visitor sees it, and a loop back to
// step 1 snaps to the start behind the loop fade.

// Which phone acts on each step (the other sits at 0.72, ux.md §4.2).
const ACT = ['a', 'a', 'a', 'b', 'both']

export default function InstallFlow({ flow, mock, labels, holds, Safari, Home }) {
  const n = flow.steps.length
  const { s, reduced, stageRef, running, select, controlProps } = useFlowPlayer(n, holds)
  const summaryId = useId()
  const [started, setStarted] = useState(reduced)
  if (!started && (running || !s.auto)) setStarted(true)

  const step = s.step
  const rows = [...flow.steps, { name: flow.result.label, caption: flow.result.caption, result: true }]
  const active = rows[step]

  return (
    <div className={`lp-w${reduced ? ' is-static' : ''}`}>
      <h2 className="lp-sr">{flow.h2}</h2>
      <div className="lp-w-grid">
        <div className="lp-w-side">
          <ol className="lp-w-steps" aria-label="Steps" aria-describedby={summaryId}>
            {rows.map((st, i) => {
              const state = step === i ? 'is-active' : step > i ? 'is-done' : 'is-todo'
              return (
                <li key={st.name} className={`lp-flow-step lp-w-step ${state}${st.result ? ' is-result' : ''}`}>
                  <button
                    type="button"
                    className="lp-flow-step-btn lp-w-step-btn"
                    aria-current={step === i ? 'step' : undefined}
                    onClick={() => select(i)}
                  >
                    <span className="lp-flow-num" aria-hidden="true">
                      {st.result || step > i ? <LpIcon name="check" size={13} /> : i + 1}
                    </span>
                    <span className="lp-flow-step-name lp-w-step-name">{st.name}</span>
                    <span className="lp-sr">{st.caption}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="lp-w-cap" aria-hidden="true">
            <span className="lp-w-cap-name">{active.name}</span>
            <span className="lp-w-cap-text"><KeepCompounds text={active.caption} /></span>
          </p>
        </div>
        <div
          ref={stageRef}
          className={`lp-w-stage${reduced ? '' : ' is-control'}${s.fading ? ' is-fading' : ''}${started ? ` is-go is-s${step}` : ''}`}
          data-act={reduced ? 'both' : ACT[step]}
          data-step={step}
          {...controlProps(labels)}
        >
          <IPhone className="lp-w-phone lp-w-pa"><Safari m={mock} /></IPhone>
          <div className="lp-w-link" aria-hidden="true"><span /></div>
          <IPhone className="lp-w-phone lp-w-pb"><Home m={mock} /></IPhone>
        </div>
      </div>
      <p id={summaryId} className="lp-sr">{flow.srSummary}</p>
    </div>
  )
}

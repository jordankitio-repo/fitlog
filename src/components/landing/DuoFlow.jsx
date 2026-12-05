import { useId, useState } from 'react'
import LpIcon from './icons'
import KeepCompounds from './keepCompounds'
import { useFlowPlayer } from './useFlowPlayer'

// The feature pages' two-sided flow (job #9, ux.md §2): the client's phone on
// one side, the coach's desktop on the other, a connector between them that
// draws when something one side did reaches the other. Three steps plus a
// result, looping. Same engine and behaviour as the landing's FlowDemo
// (useFlowPlayer): one timer at a time, starts at 35% in view, pauses off
// screen and on a hidden tab, reduced motion shows the result and is not a
// control.
//
// One control for the whole stage (ux.md §2.5): tapping either device or the
// line pauses or plays. Nothing inside it is focusable; it is all aria-hidden.
//
// Inner beats are CSS keyed on classes the stage carries (is-s<step> for the
// current step, is-a<k> for every step reached), so the engine needs no extra
// timers. They wait for `started`: nothing plays out before the visitor sees
// it. Transitions sit on the "on" selectors only, so a loop back to step 1
// snaps to the start instead of playing the beats backwards.

function stageClasses(step, started) {
  if (!started) return ''
  const reached = Array.from({ length: step }, (_, i) => ` is-a${i + 1}`).join('')
  return ` is-go is-s${step}${reached}`
}

function DayLabel({ labels, started, reduced }) {
  // Several labels tick through in order (Mon to Sun); one just shows.
  const ticking = started && !reduced && labels.length > 1
  const show = reduced ? labels.length - 1 : 0
  return (
    <p className={`lp-duo-day${ticking ? ' is-ticking' : ''}`} aria-hidden="true">
      {labels.map((t, i) => (
        <span key={t} className={!ticking && i === show ? 'is-on' : undefined} style={{ '--i': i }}>{t}</span>
      ))}
    </p>
  )
}

export default function DuoFlow({ flow, mock, labels, holds, Phone, Desk, className = '' }) {
  const n = flow.steps.length
  const { s, reduced, stageRef, running, select, controlProps } = useFlowPlayer(n, holds)
  const summaryId = useId()
  // Latches on the first real play, the first visitor action, or reduced
  // motion (derived state, set during render).
  const [started, setStarted] = useState(reduced)
  if (!started && (running || !s.auto)) setStarted(true)

  const step = s.step
  const rows = [...flow.steps, { name: flow.result.label, caption: '', result: true }]
  const active = rows[step]
  const cross = mock.cross[step]
  const day = flow.dayLabels?.[step] || ['']

  return (
    <div className={`lp-duo ${className}${reduced ? ' is-static' : ''}`}>
      <div ref={stageRef} className="lp-duo-wrap">
        {/* Remounted per step so a multi-label tick (Mon to Sun) restarts. */}
        <DayLabel key={step} labels={day} started={started} reduced={reduced} />
        <div
          className={`lp-duo-stage${reduced ? '' : ' is-control'}${s.fading ? ' is-fading' : ''}${stageClasses(step, started)}`}
          data-act={step === n || reduced ? 'both' : mock.act[step]}
          data-step={step}
          {...controlProps(labels)}
        >
          <div className="lp-frame lp-dev lp-duo-phone">
            <div className="lp-dev-screen" aria-hidden="true">
              <div className="lp-dev-bar"><span>9:41</span></div>
              <div className="lp-duo-screen"><Phone m={mock} step={step} /></div>
            </div>
          </div>
          <div className="lp-duo-link" aria-hidden="true">
            {cross && started && (
              <span
                key={step}
                className={`is-${cross.dir}${cross.stay ? ' is-stay' : ' is-draw'}`}
                style={{ '--at': `${cross.at}ms` }}
              />
            )}
          </div>
          <div className="lp-duo-deskbox" aria-hidden="true">
            <div className="lp-frame lp-duo-desk" style={{ '--fx': mock.focusX[step] }}>
              <div className="lp-duo-bar">
                <span className="lp-duo-brand"><LpIcon name="leaf" size={14} />gardnr</span>
              </div>
              <div className="lp-duo-app"><Desk m={mock} step={step} /></div>
            </div>
          </div>
        </div>
      </div>

      <ol className="lp-duo-steps" aria-label="Steps" aria-describedby={summaryId}>
        {rows.map((st, i) => {
          const state = step === i ? 'is-active' : step > i ? 'is-done' : 'is-todo'
          return (
            <li key={st.name} className={`lp-flow-step lp-duo-step ${state}${st.result ? ' is-result' : ''}`}>
              <button
                type="button"
                className="lp-flow-step-btn lp-duo-step-btn"
                aria-current={step === i ? 'step' : undefined}
                onClick={() => select(i)}
              >
                <span className="lp-flow-num" aria-hidden="true">
                  {st.result
                    ? <LpIcon name="leaf" size={13} />
                    : step > i ? <LpIcon name="check" size={13} /> : i + 1}
                </span>
                <span className="lp-flow-step-name lp-duo-step-name">{st.name}</span>
                {st.caption && <span className="lp-sr">{st.caption}</span>}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="lp-duo-cap" aria-hidden="true">
        <span className="lp-duo-cap-name">{active.name}</span>
        <span className="lp-duo-cap-text"><KeepCompounds text={active.caption} /></span>
      </p>
      <p id={summaryId} className="lp-sr">{flow.srSummary}</p>
    </div>
  )
}

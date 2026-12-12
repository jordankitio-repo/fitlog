import { draftInputsSegments } from '../utils/draftInputs'

// One muted line of figures above an AI draft (reel polish, coach side only):
// what the draft was built from. No box, no icon, no adjective. Segments never
// break mid-phrase; with enlarged text the check-in segment is the one that
// drops (.bf-checkin, index.css). Separators are aria-hidden, so it reads as
// "Built from 6 of 7 days with food, 4 marked complete, ...".
export default function BuiltFrom({ inputs }) {
  if (!inputs) return null
  const segs = draftInputsSegments(inputs)
  return (
    <p className="bf-line tnum">
      {segs.map((s, i) => (
        <span key={s.key}>
          <span className={`bf-seg bf-${s.key}`}>
            {s.text}
            {i < segs.length - 1 && <span aria-hidden="true"> ·</span>}
          </span>
          {i < segs.length - 1 && ' '}
        </span>
      ))}
    </p>
  )
}

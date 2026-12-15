import './switch.css'

// The app's one on/off switch: iOS 26's 58x28 track and 36x24 pill knob,
// green on, grey off.
//
// Every switch renders this. There were three: Toggle's, a hand-rolled copy
// for "Hide calories from client" (identical only by luck), and the charts'
// "By target" at 32x18, shrunk to sit lighter in a section header, which made
// it the one odd switch out. One size everywhere, like the chips; if a switch
// looks heavy beside a heading, the fix is in the heading or the spacing.
//
// The knob glides on the island's curve and, while held, turns into clear
// Liquid Glass that swells past the track (switch.css). That needs `:active`, so the look
// lives in switch.css (.ds-switch); `style` still overrides the track.
//
// `onChange` receives no argument (callers flip their own state). Clicks stop
// here, so a switch inside a collapsible header never folds the section.
export default function Switch({ checked, onChange, label, disabled = false, title, style }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      // ds-control: out of the blanket button hover/press (index.css): its
      // 0.97 scale would fight the droplet.
      className="ds-control ds-switch"
      onClick={(e) => { e.stopPropagation(); if (!disabled) onChange() }}
      style={style}
    >
      <span className="ds-switch-knob" aria-hidden="true" />
    </button>
  )
}

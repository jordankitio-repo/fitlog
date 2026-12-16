import Segmented from './ui/Segmented'
import { RANGES } from '../utils/chartRange'

// W / M / Y for the Trends card.
//
// It lived inside the chart disclosure, which put it below the sentences it
// governs and hid it entirely until a row was opened — a control that steers
// the whole card should not be reachable only by opening part of it. In the
// panel header it is visible from the first glance, and its scope is obvious:
// everything under this heading reads over the window it names.
//
// The app's segmented control (glass-toggles spec): a choose-one view switch,
// always one selected, the island's lens gliding between the three. Each
// letter's accessible name is the window it stands for ("Last 7 days").
// Segmented stops the click, so on ClientView, where SectionHeader renders
// this INSIDE its toggle, changing the range never folds the chart shut.
// `trend-ranges` stays: scripts/shoot-progress.mjs clicks by it.
const OPTIONS = RANGES.map((r) => ({ value: r.key, label: r.label, name: r.name }))

export default function RangePicker({ value, onChange }) {
  return (
    <Segmented
      className="trend-ranges"
      ariaLabel="Trend window"
      options={OPTIONS}
      value={value}
      onChange={onChange}
    />
  )
}

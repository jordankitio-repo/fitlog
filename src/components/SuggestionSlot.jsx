import { useState } from 'react'
import Button from './Button'
import Reveal from './Reveal'
import { Icon } from './ui'
import { formatServing } from '../utils/meals'
import { mealTotals } from '../utils/savedMeals'
import { suggestedMealsCopy } from '../utils/suggestedMealsCopy'

const copy = suggestedMealsCopy.client.today

// A Today meal slot that holds nothing yet, showing the coach's suggestions
// for it (ux.md §5). Presentational: Log owns the data and the write. At most
// two rows (the caller slices), then "N more" into the Saved meals modal. The
// name is a read-only disclosure of the foods and amounts; Log is one tap.
// No dot, badge, tint or count: the client never sees the 14-day figure.
//
// `heading` is the slot's own heading row content (eyebrow + its "+"), so the
// slot reads exactly like a filled one with a quiet "From your coach" after it.
export default function SuggestionSlot({
  slot, past = false, hideCalories = false, loggingId = null, onLog, onMore, addButton,
}) {
  const [open, setOpen] = useState(() => new Set())
  const toggle = (id) => setOpen((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div role="group" aria-label={past ? copy.slotPastAria(slot.label) : copy.slotAria(slot.label)}>
      <div className="sg-head">
        <span className="sg-eyebrow">{slot.label}</span>
        <span className="sg-from">{past ? copy.fromPastCoach : copy.fromCoach}</span>
        <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center' }}>{addButton}</span>
      </div>
      {slot.shown.map((s) => {
        const t = mealTotals(s.items)
        const isOpen = open.has(s.id)
        const bodyId = `sg-foods-${s.id}`
        const macros = [
          !hideCalories && `${Math.round(t.calories).toLocaleString()} kcal`,
          `${Math.round(t.protein)}g P`, `${Math.round(t.carbs)}g C`, `${Math.round(t.fat)}g F`,
        ].filter(Boolean).join(' · ')
        return (
          <div key={s.id} className="ds-row sg-row-wrap">
            <div className="sg-row">
              <button
                type="button"
                className="sg-disclosure ds-control"
                aria-expanded={isOpen}
                aria-controls={bodyId}
                aria-label={copy.foodsAria(s.name)}
                onClick={() => toggle(s.id)}
              >
                <Icon name="right" size={12} className="sg-chev" style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }} />
                <span className="sg-text">
                  <span className="sg-name">{s.name}</span>
                  <span className="sg-macros tnum">{macros}</span>
                </span>
              </button>
              <Button
                variant="action"
                size="sm"
                loading={loggingId === s.id}
                disabled={loggingId != null && loggingId !== s.id}
                ariaLabel={copy.logAria(s.name, slot.label)}
                onClick={() => onLog?.(s)}
                data-sg-log={s.id}
              >
                {copy.log}
              </Button>
            </div>
            <Reveal open={isOpen} id={bodyId}>
              <ul className="sg-foods">
                {s.items.map((i, k) => (
                  <li key={k} className="tnum">{i.food} · {formatServing(i.serving_size, i.serving_unit)}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        )
      })}
      {slot.more > 0 && (
        <button
          type="button"
          className="ds-fixbtn ds-control sg-more"
          aria-label={copy.moreAria(slot.more, slot.label)}
          onClick={onMore}
        >
          {copy.more(slot.more)} <Icon name="right" size={12} />
        </button>
      )}
    </div>
  )
}

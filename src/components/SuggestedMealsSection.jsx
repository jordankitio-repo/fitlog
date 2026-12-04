import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import SectionHeader from './SectionHeader'
import Button from './Button'
import { Icon } from './ui'
import { toLocalDateString } from '../utils/dateHelpers'
import { mealTotals } from '../utils/savedMeals'
import {
  SUGGESTION_CAP, MEAL_LABEL, windowStart, loggedCounts, sortSuggestions, dayTypesText,
  focusAfterDelete,
} from '../utils/suggestedMeals'
import { suggestedMealsCopy } from '../utils/suggestedMealsCopy'

const copy = suggestedMealsCopy.coach

// The coach's Suggested meals section on a client's page (ux.md §2). Owns its
// own read: the suggestions this coach wrote for this client, and the client's
// linked log rows for the last 14 days, from which "Logged N of last 14 days"
// is computed here at view time (nothing stored). The figure is plain text in
// the standard text colour at every N: no grade, no colour, no sentence.
//
// `version` is bumped by the page after a save or delete to re-read.
// `deletedId` is set by the page when a row is deleted: once the re-read no
// longer holds that row, focus moves to the row that followed it, or to Add
// meal when it was the last (ux.md §1c). Without this, the dialog's focus trap
// hands focus back to the deleted row's button, the re-read removes it, and
// focus falls to the page body. The same plan covers a row that vanished
// under an open editor (save or delete matched no row): `holdFocus` is true
// while the editor is open, and the move waits until it closes.
export default function SuggestedMealsSection({
  clientId, coachId, clientName, liveNames, collapsed, onToggle,
  version = 0, deletedId = null, holdFocus = false, onAdd, onEdit, onCount,
}) {
  const [list, setList] = useState(null) // null = loading
  const [counts, setCounts] = useState(new Map())
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const focusPlan = useRef(null)

  const load = useCallback(async () => {
    const today = toLocalDateString(new Date())
    const [s, logs] = await Promise.all([
      supabase.from('suggested_meals').select('*').eq('user_id', clientId).eq('coach_id', coachId),
      supabase.from('nutrition_log').select('suggested_meal_id, logged_date')
        .eq('user_id', clientId).not('suggested_meal_id', 'is', null)
        .gte('logged_date', windowStart(today)).lte('logged_date', today),
    ])
    return { today, s, logs }
  }, [clientId, coachId])

  useEffect(() => {
    if (!clientId || !coachId) return undefined
    let live = true
    load().then(({ today, s, logs }) => {
      if (!live) return
      if (s.error || logs.error) {
        setError(true); setList([]); onCount?.(null)
        return
      }
      setError(false)
      setList(sortSuggestions(s.data || []))
      setCounts(loggedCounts(logs.data || [], today))
      onCount?.((s.data || []).length)
    })
    return () => { live = false }
    // onCount is a setter from the page; re-reading on its identity is noise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, version, attempt])

  // Plan the move from the list as it stood before the delete (the re-read has
  // not landed yet when the page sets deletedId).
  useEffect(() => {
    if (!deletedId) return
    focusPlan.current = { id: deletedId, next: focusAfterDelete((list || []).map((s) => s.id), deletedId) }
    // Planned once per delete, from the list at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deletedId])

  useEffect(() => {
    const plan = focusPlan.current
    if (!plan || holdFocus || list === null || list.some((s) => s.id === plan.id)) return
    focusPlan.current = null
    const row = plan.next && document.querySelector(`[data-sm-row="${plan.next}"]`)
    const target = row || document.querySelector('[data-sm-add]:not(:disabled)')
    target?.focus()
  }, [list, holdFocus])

  const loading = list === null
  const atCap = !loading && !error && list.length >= SUGGESTION_CAP
  const dayLabels = { everyDay: copy.row.everyDay, otherDays: suggestedMealsCopy.coach.modal.otherDays }

  return (
    <SectionHeader
      title={copy.section.title}
      collapsed={collapsed}
      onToggle={onToggle}
      action={(
        <Button
          variant="muted" size="sm"
          onClick={(e) => { e.stopPropagation(); onAdd?.() }}
          disabled={loading || error || atCap}
          aria-describedby={atCap ? 'sm-cap-line' : undefined}
          data-sm-add
        >
          {copy.section.add}
        </Button>
      )}
    >
      {loading ? (
        <div className="sm-cq" aria-busy="true">
          <div className="skeleton sm-skel" />
          <div className="skeleton sm-skel" />
        </div>
      ) : error ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>{copy.section.loadError}</span>
          <Button variant="ghost" size="sm" onClick={() => { setList(null); setAttempt((a) => a + 1) }}>{copy.section.retry}</Button>
        </div>
      ) : list.length === 0 ? (
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', lineHeight: '20px', color: 'var(--color-muted)' }}>{copy.section.empty}</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <p className="sm-help">{copy.row.figureHelp(clientName)}</p>
          {atCap && <p id="sm-cap-line" className="sm-help" style={{ marginTop: 0 }}>{copy.section.capReached(SUGGESTION_CAP)}</p>}
          <div className="sm-cq">
            <div className="sm-list">
              {list.map((s) => {
                const kcal = Math.round(mealTotals(s.items).calories)
                const n = counts.get(s.id) ?? 0
                const days = dayTypesText(s, liveNames, dayLabels)
                const slot = MEAL_LABEL[s.meal]
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="rep-row sm-row ds-control"
                    data-sm-row={s.id}
                    onClick={() => onEdit?.(s)}
                    aria-label={copy.row.aria({ name: s.name, slot, days, kcal: kcal.toLocaleString(), n })}
                  >
                    <span className="sm-name">{s.name}</span>
                    <span className="sm-meta">
                      <span className="sm-slot">{slot}</span>
                      <span className="sm-sep" aria-hidden="true"> · </span>
                      <span className="sm-days">{days}</span>
                    </span>
                    <span className="sm-kcal tnum">{kcal.toLocaleString()} <span style={{ color: 'var(--color-muted)' }}>kcal</span></span>
                    <span className="sm-fig tnum">{copy.row.figure(n)}</span>
                    <Icon name="right" size={14} className="sm-chev" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </SectionHeader>
  )
}

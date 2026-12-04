import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../supabase'
import Modal from './Modal'
import Button from './Button'
import ConfirmDialog from './ConfirmDialog'
import { Field, Icon, IconButton, Pill } from './ui'
import { MEALS } from '../utils/meals'
import { mealTotals } from '../utils/savedMeals'
import { searchFoods } from '../utils/foodSearch'
import {
  NAME_MAX, FOODS_MAX, SUGGESTION_CAP, checkSuggestion, toRow, scaleItem, itemFromResult, rowsFromItems, validAmount,
  saveSuggestion, deleteSuggestion,
} from '../utils/suggestedMeals'
import { suggestedMealsCopy } from '../utils/suggestedMealsCopy'

const copy = suggestedMealsCopy.coach
const RESULTS_MAX = 6

// The coach's add / edit dialog for one suggested meal (ux.md §3). A fixed
// frame (Modal `height`): only the body scrolls, so adding foods or receiving
// search results never resizes it. Writes straight to suggested_meals; RLS is
// the guard (coach, own rows, active relationship only).
//
// `initial`: null for a blank add; { meal, name, items } for "Suggest this
// meal" (add, pre-filled); a stored row (has `id`) for edit.
// `onGone(id)`: a save or delete matched no row (already deleted, the
// relationship ended, or RLS hid it). The editor stays open on
// `coach.modal.goneError`; the page re-reads the list behind it.
// The coach authors every field. Nothing here generates or fills a meal.
export default function SuggestedMealModal({
  open, initial, clientId, coachId, clientName, liveNames = [], onClose, onSaved, onGone,
}) {
  const editing = !!initial?.id
  const start = useMemo(() => ({
    name: initial?.name || '',
    meal: initial?.meal || '',
    dayTypes: (initial?.day_types || []).filter((n) => liveNames.includes(n)),
    otherDays: !!initial?.other_days,
    rows: rowsFromItems(initial?.items || []),
  }), [initial, liveNames])

  const [form, setForm] = useState(start)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [discardOpen, setDiscardOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchFailed, setSearchFailed] = useState(false)
  const nameRef = useRef(null)
  const searchRef = useRef(null)
  const resultsRef = useRef(null)
  const groupRefs = useRef({})
  const timer = useRef(null)
  const seq = useRef(0)

  // A fresh form each time the dialog opens (or opens on another meal).
  // Keyed on what it opened with ('blank' for a blank add), and cleared on
  // close, so reopening on the same meal or a second blank add still resets.
  const openKey = open ? (initial ?? 'blank') : null
  const [openedWith, setOpenedWith] = useState(null)
  if (openKey !== openedWith) {
    setOpenedWith(openKey)
    if (open) {
      setForm(start); setErrors({}); setSaveError(''); setSaving(false)
      setQuery(''); setResults([]); setSearching(false); setSearchFailed(false)
    }
  }

  // Initial focus is the name, not the close button the trap lands on.
  useEffect(() => {
    if (!open) return undefined
    const f = requestAnimationFrame(() => nameRef.current?.focus())
    return () => cancelAnimationFrame(f)
  }, [open, initial])
  useEffect(() => () => clearTimeout(timer.current), [])

  const dirty = JSON.stringify(form) !== JSON.stringify(start)
  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setSaveError('') }

  function requestClose() {
    if (saving) { onClose(); return }
    if (dirty) setDiscardOpen(true)
    else onClose()
  }

  // ── Food search: the client's call, debounce and stale guard ──────────────
  function onQuery(value) {
    setQuery(value)
    clearTimeout(timer.current)
    const q = value.trim()
    setSearchFailed(false)
    if (q.length < 2) { setResults([]); setSearching(false); seq.current++; return }
    setSearching(true)
    timer.current = setTimeout(async () => {
      const mine = ++seq.current
      try {
        const foods = await searchFoods(supabase, q)
        if (mine !== seq.current) return
        setResults(foods.slice(0, RESULTS_MAX))
      } catch {
        if (mine === seq.current) { setResults([]); setSearchFailed(true) }
      } finally {
        if (mine === seq.current) setSearching(false)
      }
    }, 350)
  }

  function addResult(r) {
    if (form.rows.length >= FOODS_MAX) return
    const base = itemFromResult(r)
    set({ rows: [...form.rows, { base, amount: String(base.serving_size) }] })
    setErrors((e) => ({ ...e, items: false }))
    seq.current++
    setQuery(''); setResults([]); setSearching(false)
    searchRef.current?.focus()
  }

  function onSearchKey(e) {
    if (e.key === 'ArrowDown') {
      const first = resultsRef.current?.querySelector('button')
      if (first) { e.preventDefault(); first.focus() }
    }
  }
  function onResultsKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const items = [...(resultsRef.current?.querySelectorAll('button') || [])]
    const i = items.indexOf(document.activeElement)
    e.preventDefault()
    if (e.key === 'ArrowUp' && i <= 0) { searchRef.current?.focus(); return }
    items[Math.min(items.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus()
  }

  // ── Shows under: a radiogroup, arrows move and select ─────────────────────
  function onSlotKey(e) {
    const keys = MEALS.map((m) => m.key)
    const i = Math.max(0, keys.indexOf(form.meal))
    let next = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = keys[(i + 1) % keys.length]
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = keys[(i - 1 + keys.length) % keys.length]
    if (!next) return
    e.preventDefault()
    set({ meal: next })
    setErrors((er) => ({ ...er, meal: false }))
    groupRefs.current[next]?.focus()
  }

  const toggleDay = (n) => set({ dayTypes: form.dayTypes.includes(n) ? form.dayTypes.filter((d) => d !== n) : [...form.dayTypes, n] })

  // ── Save / delete ─────────────────────────────────────────────────────────
  async function save() {
    const found = checkSuggestion(form)
    setErrors(found)
    if (Object.keys(found).length) {
      // Focus the first invalid control, in the order the form reads.
      const badRow = form.rows.findIndex((r) => !validAmount(r.amount))
      const el = found.name ? nameRef.current
        : found.meal ? groupRefs.current[MEALS[0].key]
          : found.items ? searchRef.current
            : document.getElementById(`sm-amount-${badRow}`)
      el?.focus()
      return
    }
    setSaving(true); setSaveError('')
    const row = toRow(form, { userId: clientId, coachId, liveNames })
    const outcome = await saveSuggestion(supabase, { id: editing ? initial.id : null, row })
    setSaving(false)
    if (outcome === 'ok') { onSaved?.(editing ? 'updated' : 'added'); return }
    failed(outcome)
    // Save had focus and went into loading (disabled), so the browser dropped
    // focus to <body>. Once it renders out of loading (next frame), hand focus
    // back to Save, or to Cancel if Save is still disabled.
    requestAnimationFrame(() => {
      const active = document.activeElement
      if (active && active !== document.body) return
      const saveBtn = document.getElementById('sm-save')
      const target = saveBtn && !saveBtn.disabled ? saveBtn : document.getElementById('sm-cancel')
      target?.focus()
    })
  }

  async function confirmDelete() {
    setDeleteOpen(false)
    setSaving(true)
    const outcome = await deleteSuggestion(supabase, initial.id)
    setSaving(false)
    if (outcome === 'ok') { onSaved?.('deleted'); return }
    failed(outcome)
    // The error line takes Delete's place, so focus (handed back to Delete
    // by the confirm dialog) would fall to the page: keep it in the footer.
    document.getElementById('sm-cancel')?.focus()
  }

  // A failed write: the footer error line, fields keep their values (ux.md §3).
  function failed(outcome) {
    setSaveError(outcome === 'cap' ? copy.section.capReached(SUGGESTION_CAP)
      : outcome === 'gone' ? copy.modal.goneError
        : copy.modal.saveError)
    if (outcome === 'gone') onGone?.(initial?.id)
  }

  const items = form.rows.map((r) => scaleItem(r.base, r.amount))
  const total = mealTotals(items)
  const atFoodCap = form.rows.length >= FOODS_MAX
  const q = query.trim()
  const errLine = (id, text) => <span id={id} style={{ fontSize: 'var(--text-xs)', color: 'var(--color-error)' }}>{text}</span>
  const label = { fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }
  const group = { display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }

  const footer = (
    <>
      <div style={{ flex: 1, minWidth: 0 }}>
        {saveError
          ? <span role="alert" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-error)' }}>{saveError}</span>
          : editing && <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)} disabled={saving}>{copy.modal.delete}</Button>}
      </div>
      <Button variant="muted" id="sm-cancel" onClick={requestClose}>{copy.modal.cancel}</Button>
      <Button variant="primary" id="sm-save" onClick={save} loading={saving}>{copy.modal.save}</Button>
    </>
  )

  return (
    <>
      <Modal
        open={open}
        title={editing ? copy.modal.titleEdit : copy.modal.titleAdd}
        onClose={requestClose}
        onBackdrop={() => { if (!dirty) requestClose() }}
        sheet
        maxWidth={560}
        height="min(680px, 85vh)"
        footer={footer}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)', padding: 'var(--space-4) 0' }}>
          {/* Name: the only free text in the feature. No notes, reason,
              condition or allergy field, by design. */}
          <div style={group}>
            <label htmlFor="sm-name" style={label}>{copy.modal.name}</label>
            <Field
              id="sm-name"
              ref={nameRef}
              value={form.name}
              maxLength={NAME_MAX}
              placeholder={copy.modal.namePlaceholder}
              onChange={(e) => { set({ name: e.target.value }); if (errors.name) setErrors((er) => ({ ...er, name: false })) }}
              disabled={saving}
              aria-invalid={errors.name || undefined}
              aria-describedby={errors.name ? 'sm-err-name' : undefined}
              style={errors.name ? { border: '1px solid var(--color-error)' } : undefined}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-8)' }}>
              <span>{errors.name && errLine('sm-err-name', copy.modal.errName)}</span>
              <span className="tnum" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{form.name.length}/{NAME_MAX}</span>
            </div>
          </div>

          <div style={group}>
            <span id="sm-slot-label" style={label}>{copy.modal.slot}</span>
            <div
              id="sm-slot"
              role="radiogroup"
              aria-labelledby="sm-slot-label"
              aria-describedby={errors.meal ? 'sm-err-slot' : undefined}
              onKeyDown={onSlotKey}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}
            >
              {MEALS.map((m, i) => {
                const on = form.meal === m.key
                return (
                  <Pill
                    key={m.key}
                    active={on}
                    role="radio"
                    aria-checked={on}
                    tabIndex={on || (!form.meal && i === 0) ? 0 : -1}
                    ref={(el) => { groupRefs.current[m.key] = el }}
                    disabled={saving}
                    onClick={() => { set({ meal: m.key }); setErrors((er) => ({ ...er, meal: false })) }}
                  >
                    {m.label}
                  </Pill>
                )
              })}
            </div>
            {errors.meal && errLine('sm-err-slot', copy.modal.errSlot)}
          </div>

          {liveNames.length > 0 && (
            <div style={group}>
              <span id="sm-days-label" style={label}>{copy.modal.days}</span>
              <div role="group" aria-labelledby="sm-days-label" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
                {liveNames.map((n) => (
                  <Pill key={n} active={form.dayTypes.includes(n)} aria-pressed={form.dayTypes.includes(n)} disabled={saving} onClick={() => toggleDay(n)}>{n}</Pill>
                ))}
                <Pill active={form.otherDays} aria-pressed={form.otherDays} disabled={saving} onClick={() => set({ otherDays: !form.otherDays })}>{copy.modal.otherDays}</Pill>
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{copy.modal.daysHelp}</span>
            </div>
          )}

          <div style={group}>
            <label htmlFor="sm-search" style={label}>{copy.modal.foods}</label>
            <Field
              id="sm-search"
              ref={searchRef}
              type="search"
              value={query}
              placeholder={copy.modal.searchPlaceholder}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={onSearchKey}
              disabled={saving || atFoodCap}
              autoComplete="off"
              aria-describedby={atFoodCap ? 'sm-food-cap' : errors.items ? 'sm-err-foods' : undefined}
            />
            {atFoodCap && <span id="sm-food-cap" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{copy.modal.foodCap(FOODS_MAX)}</span>}
            {errors.items && errLine('sm-err-foods', copy.modal.errFoods)}
            {q.length >= 2 && !atFoodCap && (
              <div ref={resultsRef} onKeyDown={onResultsKey} aria-live="polite" style={{ height: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {searching ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', padding: 'var(--space-8) 0' }}>{copy.modal.searching}</span>
                ) : searchFailed ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', padding: 'var(--space-8) 0' }}>{copy.modal.searchError}</span>
                ) : results.length === 0 ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', padding: 'var(--space-8) 0' }}>{copy.modal.noResults}</span>
                ) : results.map((r, i) => (
                  <button
                    key={`${r.name}-${i}`}
                    type="button"
                    className="rep-row sm-result ds-control"
                    onClick={() => addResult(r)}
                    aria-label={copy.modal.addResultAria(r.name)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-text)' }}>{r.name}</span>
                    <span className="tnum" style={{ color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>{Math.round(r.calories)} kcal / 100 g</span>
                    <Icon name="plus" size={14} style={{ color: 'var(--color-faint)' }} />
                  </button>
                ))}
              </div>
            )}

            {form.rows.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--color-border)', marginTop: 'var(--space-6)' }}>
                {form.rows.map((r, i) => {
                  const it = items[i]
                  const bad = errors.amount && !validAmount(r.amount)
                  return (
                    <div key={i} className="ds-row sm-food">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 'var(--text-base)' }}>{r.base.food}</span>
                      <label htmlFor={`sm-amount-${i}`} className="sr-only">{copy.modal.amountAria(r.base.food, r.base.serving_unit)}</label>
                      <Field
                        id={`sm-amount-${i}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={r.amount}
                        disabled={saving}
                        aria-invalid={bad || undefined}
                        aria-describedby={bad ? 'sm-err-amount' : undefined}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
                        onChange={(e) => set({ rows: form.rows.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)) })}
                        style={{ padding: 'var(--space-6) var(--space-8)', ...(bad ? { border: '1px solid var(--color-error)' } : null) }}
                      />
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>{r.base.serving_unit}</span>
                      <span className="tnum" style={{ fontSize: 'var(--text-sm)', textAlign: 'right', whiteSpace: 'nowrap' }}>{it.calories.toLocaleString()} kcal</span>
                      <IconButton
                        aria-label={copy.modal.removeFoodAria(r.base.food)}
                        disabled={saving}
                        onClick={() => set({ rows: form.rows.filter((_, j) => j !== i) })}
                        style={{ justifyContent: 'center', minWidth: 32, minHeight: 32 }}
                      >
                        <Icon name="x" size={14} />
                      </IconButton>
                    </div>
                  )
                })}
                {errors.amount && <div style={{ paddingTop: 'var(--space-6)' }}>{errLine('sm-err-amount', copy.modal.errAmount)}</div>}
                <div className="tnum" style={{ display: 'flex', gap: 'var(--space-8)', fontSize: 'var(--text-sm)', padding: 'var(--space-12) 0 0', borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ fontWeight: 'var(--weight-medium)' }}>{copy.modal.total}</span>
                  <span style={{ color: 'var(--color-muted)' }}>
                    {Math.round(total.calories).toLocaleString()} kcal · {Math.round(total.protein)}g P · {Math.round(total.carbs)}g C · {Math.round(total.fat)}g F
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={discardOpen}
        title={copy.modal.discardTitle}
        message={copy.modal.discardBody}
        confirmLabel={copy.modal.discardConfirm}
        cancelLabel={copy.modal.discardCancel}
        onConfirm={() => { setDiscardOpen(false); onClose() }}
        onCancel={() => setDiscardOpen(false)}
      />
      <ConfirmDialog
        open={deleteOpen}
        title={copy.delete.title}
        message={copy.delete.body(clientName)}
        confirmLabel={copy.delete.confirm}
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  )
}

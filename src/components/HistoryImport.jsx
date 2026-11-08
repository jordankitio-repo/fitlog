import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import Button from './Button'
import ConfirmDialog from './ConfirmDialog'
import { Pill, SettingRow } from './ui'
import { parseHistoryFiles, toPayload, dateRangeLabel, SOURCE_LABELS } from '../utils/historyImport'

// Profile › Data › "Bring your history": past daily food totals and weigh-ins
// from a MyFitnessPal or Cronometer export, or any spreadsheet. The files are
// read here (utils/historyImport) and written by the import_history RPC, all
// or nothing. Imported days show in trends and are never graded; each import
// can be removed whole. Design: docs/client-migration-design.md.

const MAX_FILES = 10
const MAX_BYTES = 5 * 1024 * 1024
const muted = { margin: 0, fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }
const plural = (n, one, many) => `${n.toLocaleString()} ${n === 1 ? one : many}`
const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const RPC_ERRORS = {
  nothing_to_import: 'Every date in these files already has data in Gardnr, so nothing was added.',
  bad_food_row: 'Some food rows couldn’t be imported. Nothing was added.',
  bad_weight_row: 'Some weigh-ins couldn’t be imported. Nothing was added.',
}

export default function HistoryImport({ userId, isClient, unitPreference }) {
  const [imports, setImports] = useState([])
  const [win, setWin] = useState(null)
  const [draft, setDraft] = useState(null) // { parsed, names }
  const [unit, setUnit] = useState(unitPreference === 'metric' ? 'kg' : 'lbs')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [removing, setRemoving] = useState(null)
  const fileRef = useRef(null)

  // The window moves with the user's own logs, so it is re-read with the list.
  const fetchState = useCallback(() => Promise.all([
    supabase.from('history_imports').select('id, source, food_days, weigh_ins, date_from, date_to, created_at')
      .eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.rpc('history_import_window').maybeSingle(),
  ]), [userId])
  const apply = ([list, w]) => {
    if (!list.error) setImports(list.data || [])
    if (!w.error && w.data) setWin(w.data)
  }
  const load = () => fetchState().then(apply)
  useEffect(() => {
    let live = true
    fetchState().then((r) => { if (live) apply(r) })
    return () => { live = false }
  }, [fetchState])

  async function pick(e) {
    const files = [...(e.target.files || [])].slice(0, MAX_FILES)
    e.target.value = ''
    if (!files.length) return
    setError(''); setDone('')
    if (files.some(f => /\.zip$/i.test(f.name))) { setError('Unzip the export first, then choose the CSV files inside it.'); return }
    if (files.some(f => f.size > MAX_BYTES)) { setError('One of those files is over 5 MB. Is it the right one?'); return }
    const read = await Promise.all(files.map(async f => ({ name: f.name, text: await f.text() })))
    setDraft({ parsed: parseHistoryFiles(read), names: files.map(f => f.name) })
  }

  const payload = draft && win ? toPayload(draft.parsed, { cutoff: win.cutoff, floor: win.floor, unit }) : null
  const nothing = payload && !payload.food.length && !payload.weights.length

  async function run() {
    if (!payload || nothing) return
    setBusy(true); setError('')
    const { data, error: rpcError } = await supabase.rpc('import_history', {
      p_source: draft.parsed.source,
      p_file_names: draft.names,
      p_food: payload.food,
      p_weights: payload.weights,
    })
    setBusy(false)
    if (rpcError) {
      const key = Object.keys(RPC_ERRORS).find(k => rpcError.message?.includes(k))
      console.error('import_history:', rpcError)
      setError(key ? RPC_ERRORS[key] : 'Couldn’t import. Nothing was added. Try again.')
      return
    }
    const parts = [data.food_days && plural(data.food_days, 'day of food', 'days of food'), data.weigh_ins && plural(data.weigh_ins, 'weigh-in', 'weigh-ins')].filter(Boolean)
    setDone(`Imported ${parts.join(' and ')}.${data.skipped ? ` ${plural(data.skipped, 'date already had', 'dates already had')} data and ${data.skipped === 1 ? 'was' : 'were'} kept as ${data.skipped === 1 ? 'it was' : 'they were'}.` : ''}`)
    setDraft(null)
    load()
  }

  async function remove() {
    const target = removing
    setRemoving(null)
    const { error: delError } = await supabase.from('history_imports').delete().eq('id', target.id)
    if (delError) { setError('Couldn’t remove that import. Try again.'); return }
    setDone('')
    load()
  }

  const foodDates = payload?.food.map(r => r.date) || []
  const weightDates = payload?.weights.map(r => r.date) || []
  const allDates = [...foodDates, ...weightDates].sort()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
      <SettingRow
        keepInline
        label="Bring your history"
        description="Daily food totals and weigh-ins from MyFitnessPal, Cronometer or a spreadsheet."
      >
        <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv" multiple onChange={pick} hidden />
        <Button variant="muted" size="sm" onClick={() => fileRef.current?.click()} disabled={busy}>Choose files</Button>
      </SettingRow>

      {draft && payload && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }} aria-live="polite">
          {nothing ? (
            <p style={{ ...muted, color: 'var(--color-text)' }}>
              {draft.parsed.files.length ? 'Nothing in these files can be imported.' : 'These files don’t have dates with food or weight in them.'}
            </p>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-text)' }} className="tnum">
                {[foodDates.length && plural(foodDates.length, 'day of food', 'days of food'), weightDates.length && plural(weightDates.length, 'weigh-in', 'weigh-ins')].filter(Boolean).join(' · ')}
              </p>
              <p style={muted}>{dateRangeLabel(allDates[0], allDates[allDates.length - 1])} · from {SOURCE_LABELS[draft.parsed.source]}</p>
            </>
          )}
          {payload.after > 0 && <p style={muted}>{plural(payload.after, 'day', 'days')} from {longDate(win.cutoff)} on {payload.after === 1 ? 'is' : 'are'} left out: that’s when you started on Gardnr.</p>}
          {payload.before > 0 && <p style={muted}>{plural(payload.before, 'day', 'days')} from more than two years before that {payload.before === 1 ? 'is' : 'are'} left out.</p>}
          {payload.unusable > 0 && <p style={muted}>{plural(payload.unusable, 'row has', 'rows have')} numbers outside what a day or a weigh-in can be, and {payload.unusable === 1 ? 'is' : 'are'} left out.</p>}
          {draft.parsed.unread.length > 0 && <p style={muted}>No food or weight found in {draft.parsed.unread.join(', ')}.</p>}
          {draft.parsed.needsUnit && !nothing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
              <span style={muted}>Weights are in</span>
              <div className="ds-chipstrip" role="group" aria-label="Weight unit">
                {[['lbs', 'lb'], ['kg', 'kg']].map(([u, label]) => (
                  <Pill key={u} active={unit === u} aria-pressed={unit === u} onClick={() => setUnit(u)}>{label}</Pill>
                ))}
              </div>
            </div>
          )}
          {!nothing && (
            <p style={muted}>
              {isClient ? 'Your coach will see it. ' : ''}It shows in your trends and doesn’t count toward your targets. Dates that already have data in Gardnr are kept as they are.
            </p>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
            {!nothing && <Button variant="primary" size="sm" onClick={run} loading={busy} disabled={busy}>Import</Button>}
            <Button variant="ghost" size="sm" onClick={() => setDraft(null)} disabled={busy}>{nothing ? 'Close' : 'Cancel'}</Button>
          </div>
        </div>
      )}
      {draft && !win && <p style={{ ...muted, color: 'var(--color-error)' }}>Couldn’t check your dates. Try again.</p>}
      {error && <p style={{ ...muted, color: 'var(--color-error)' }}>{error}</p>}
      {done && <p style={{ ...muted, color: 'var(--color-success)' }} aria-live="polite">{done}</p>}

      {imports.length > 0 && (
        <div role="list" aria-label="Your imports">
          {imports.map((imp, i) => (
            <div key={imp.id} role="listitem" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-12)', padding: 'var(--space-8) 0', borderTop: i ? '1px solid var(--color-border)' : 'none' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--color-text)' }}>{SOURCE_LABELS[imp.source].replace(/^s/, 'S')} · {dateRangeLabel(imp.date_from, imp.date_to)}</p>
                <p style={muted} className="tnum">
                  {[imp.food_days && plural(imp.food_days, 'day of food', 'days of food'), imp.weigh_ins && plural(imp.weigh_ins, 'weigh-in', 'weigh-ins')].filter(Boolean).join(' · ')}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setRemoving(imp)}>Remove</Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove this import?"
        message={removing ? `Deletes the ${[removing.food_days && plural(removing.food_days, 'day of food', 'days of food'), removing.weigh_ins && plural(removing.weigh_ins, 'weigh-in', 'weigh-ins')].filter(Boolean).join(' and ')} it added. Anything you logged in Gardnr stays.` : ''}
        confirmLabel="Remove"
        danger
        onConfirm={remove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}

// First-run setup card on the coach's Clients page. Presentational only: the
// dashboard derives the steps (utils/firstRun.deriveSetupSteps) and passes the
// three actions. Spec: docs/features/first-run-guidance/ux.md §2.
//
// Status is the word "Done" in success colour and nothing else: no pill, no
// dot, no check icon. Open rows show their action (or, for row 3, the wait
// text) plus a screen-reader-only "Not done".
import Button from './Button'
import { Panel, Row } from './ui'
import { t } from '../utils/firstRun'

const ACTIONS = {
  photo: { key: 'step1.action', variant: 'muted' },
  invite: { key: 'step2.action', variant: 'primary' },
}

// No margin of its own: with zero clients nothing follows it in the column
// (ux.md §2), so the roster call site passes the 24px gap to the lensbar.
export default function SetupCard({ derived, onAddPhoto, onInvite, onHide, style }) {
  const handlers = { photo: onAddPhoto, invite: onInvite }
  return (
    <Panel
      density="compact"
      flush
      aria-labelledby="setup-title"
      style={style}
      title={(
        <>
          {/* Programmatic focus target after "Show setup steps" (AC 21).
              Not a control, so no ring in any modality (ux.md §5). */}
          <span id="setup-title" tabIndex={-1} style={{ outline: 'none' }}>{t('setup.title')}</span>
          <span
            aria-live="polite"
            className="tnum"
            style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)', marginLeft: 'var(--space-8)' }}
          >
            {t('setup.progress', { done: derived.doneCount })}
          </span>
        </>
      )}
      action={(
        <Button variant="ghost" size="sm" ariaLabel={t('setup.hide.aria')} onClick={onHide}>{t('setup.hide')}</Button>
      )}
    >
      <div role="list" aria-label={t('setup.list.aria')}>
        {derived.steps.map(step => {
          const action = ACTIONS[step.key]
          // The invite button is the card's one rank-1 control and only exists
          // while the invite step is open (derived.primary).
          const showAction = !step.done && action && (step.key !== 'invite' || derived.primary === 'invite')
          return (
            <Row key={step.key} role="listitem" density="compact" cols="minmax(0, 1fr) auto">
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)', color: step.done ? 'var(--color-text-dim)' : 'var(--color-text)' }}>
                  {t(step.titleKey)}
                </p>
                <p style={{ margin: 0, marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-normal)', color: 'var(--color-muted)', lineHeight: 1.5, overflowWrap: 'anywhere', minWidth: 0 }}>
                  {t(step.bodyKey, step.vars)}
                </p>
              </div>
              <div style={{ justifySelf: 'end', width: 'fit-content' }}>
                {step.done ? (
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-success)', fontWeight: 'var(--weight-normal)' }}>{t('status.done')}</span>
                ) : (
                  <>
                    {showAction && (
                      <Button variant={action.variant} size="sm" onClick={handlers[step.key]}>{t(action.key)}</Button>
                    )}
                    <span className="sr-only">{t('status.open.sr')}</span>
                  </>
                )}
              </div>
            </Row>
          )
        })}
      </div>
    </Panel>
  )
}

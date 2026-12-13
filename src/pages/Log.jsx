import { useState, useEffect, useLayoutEffect, useRef, useContext } from 'react'
import { createPortal } from 'react-dom'
import WheelSelect from '../components/WheelSelect'
import Reveal from '../components/Reveal'
import { useSearchParams, Link } from 'react-router-dom'
import { DndContext, pointerWithin, MouseSensor, TouchSensor, useSensor, useSensors, useDraggable, useDroppable } from '@dnd-kit/core'
import { supabase } from '../supabase'
import BarcodeScanner from '../components/BarcodeScanner'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import ConfirmDialog from '../components/ConfirmDialog'
import Toast from '../components/Toast'
import Modal from '../components/Modal'
import SoloUpgrade from '../components/SoloUpgrade'
import { toLocalDateString, parseLocalDateString, addDays } from '../utils/dateHelpers'
import { measurementStatus } from '../utils/measurementCadence'
import { refreshNotifications } from '../utils/notifyRefresh'
import { quickAddRow } from '../utils/quickAdd'
import { MEALS, mealForHour, groupEntriesByMeal, groupLoggedMeals, formatServing } from '../utils/meals'
import { itemsFromEntries, entriesFromItems, mealTotals, mealSignature } from '../utils/savedMeals'
import { inlineForSlots, sortSuggestions, MEAL_LABEL } from '../utils/suggestedMeals'
import { suggestedMealsCopy } from '../utils/suggestedMealsCopy'
import SuggestionSlot from '../components/SuggestionSlot'
import { searchFoods as fetchFoodResults } from '../utils/foodSearch'
import { controlStyle, Icon, IconButton, Pill } from '../components/ui'
import ActionSheet from '../components/ActionSheet'
import MotionDragOverlay from '../components/MotionDragOverlay'
import { useLongPress } from '../hooks/useLongPress'
import { useTabReturn, TabActiveContext } from '../hooks/useTabReturn'
import { useDaySwap } from '../hooks/useDaySwap'
import { createDayGate } from '../utils/dayGate'
import { TITLE_SHIFT } from '../utils/motion'
import { revealWhenReady } from '../utils/quickActions'
import { formatMinutes, convertLengthValue } from '../utils/metricRows'
import { convertGoalValue } from '../utils/weightTarget'
import { useMediaQuery } from '../hooks/useMediaQuery'
import {
  DEVICE_SYNC_EVENT, dismissDeviceRows, removeWeighInFromHealth, rewriteWeighInInHealth,
  syncAppleHealth, undismissDeviceRows, writeWeighInToHealth,
} from '../utils/healthSync'
import PullToRefresh from '../components/PullToRefresh'
import TodayPanel, { NutritionCard } from '../components/TodayPanel'
import WeekStrip from '../components/today/WeekStrip'
import AmbientLayer from '../components/today/AmbientLayer'
import NotificationCenter from '../components/NotificationCenter'
import Avatar from '../components/Avatar'
import { useGlassMaterial } from '../hooks/useGlassMaterial'
import { useKeyboardOpen } from '../hooks/useKeyboardOpen'
import { useKeyboardInset } from '../hooks/useKeyboardInset'
import { savedMealsMode, SAVED_FROM_PAGE, SAVED_FROM_ADD_FOOD } from '../utils/savedMealsTarget'
import './today.css'
import { METRIC_SOURCES } from '../utils/metricSources'
import { PhotoSlots } from '../components/ProgressPhotos'
import { todayCells } from '../utils/todayCells'
import { activityVisibility, recentReadsNeeded, countsAsCardio } from '../utils/activityVisibility'
import { hapticSuccess, hapticError } from '../utils/haptics'
import { REEL_TODAY } from '../utils/reelPolishCopy'
import { fetchTargetLookup, targetsOnDay, dayTypeLabel } from '../utils/targetHistory'
import { t as copy, firstName, hasOwnLog, isFirstMeal } from '../utils/firstRun'
import { submitLabel, copySubmitLabel, emptyDayTitle } from '../utils/todaySheetCopy'
import { computeClientAlerts } from '../utils/clientStats'
import { cadenceLabel } from '../utils/cadence'
import { formatDueDay, showDayCompleteHint } from '../utils/firstWeek'
import { firstWeekCopy } from '../utils/firstWeekCopy'
import { TODAY_SETUP, showSetupRow, readSetupRowDismissed, writeSetupRowDismissed } from '../utils/setupGuideCopy'
import { useSetupPlatform } from '../hooks/useSetupPlatform'

const unitConversions = {
  g: 1, oz: 28.35, ml: 1, cup: 240, tbsp: 15, tsp: 5
}


const EXERCISE_TYPES = [
  'Running', 'Cycling', 'Elliptical', 'Swimming',
  'Rowing', 'Jump Rope', 'Stair Climber', 'Walking',
  'HIIT', 'Martial Arts', 'Strength Training', 'Yoga', 'Other'
]
// Typed-in workouts that do not count toward the cardio target, matching how
// an imported one is classified (HealthPlugin.swift's workoutTypes): an hour of
// strength or yoga is real training, but it is not an hour of cardio.
// The Activity tiles' order on Today (Figma 32:51): steps, cardio, weight.
const TILE_ORDER = ['steps', 'cardio', 'weight']

const NON_CARDIO_TYPES = new Set(['Strength Training', 'Yoga'])

// Tape-measurement sites (body composition). Order = display order.
const MEASUREMENT_SITES = [
  { key: 'neck', label: 'Neck' },
  { key: 'chest', label: 'Chest' },
  { key: 'waist', label: 'Waist' },
  { key: 'hips', label: 'Hips' },
  { key: 'arm', label: 'Arm' },
  { key: 'thigh', label: 'Thigh' },
]

// A diary item (food row or meal container) that can be dragged into another
// meal section. Render-prop so the row markup stays in Log; the wrapper hands
// back the node ref, a style, and two ways in:
//   handleProps -- the desktop's grip. A mouse drags from the handle only, so
//                  text on the row stays selectable.
//   rowProps    -- touch, on the WHOLE row. Hold, then move: the iOS lift.
//                  There is no grip on a phone; the row is the handle.
// The row is not moved in place any more. It stays as a faded placeholder
// while a DragOverlay copy follows the finger (see Log), which is what lets
// the moving copy look lifted rather than half-transparent.
// Stable module-scope component → no remounts.
function DraggableItem({ id, item, lifted, children }) {
  const { listeners, attributes, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id, data: { item } })
  // Faded only once the item has actually been LIFTED (moved), not merely
  // held: a hold that opens the menu must not also look like a drag.
  const dragStyle = { opacity: isDragging && lifted ? 0.35 : 1, transition: 'opacity 150ms ease' }
  const handleProps = { ref: setActivatorNodeRef, ...listeners, ...attributes }
  const rowProps = { onTouchStart: listeners?.onTouchStart }
  return children({ setNodeRef, dragStyle, handleProps, rowProps })
}

// A meal section that accepts dropped items; tinted while a drag is over it.
// A uniform tint, no outline: it was a 2px dashed green border, and state is
// never a coloured border (design-system B2). The box-shadow spread carries
// the tint past the section's text the way a held row's does, without layout.
// `target` is false for the dragged item's own section and before anything
// has moved, so a still hold never flashes its own meal green.
function DroppableMeal({ slot, target, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot:${slot}`, data: { slot } })
  const tint = isOver && target ? 'var(--color-primary-dim)' : 'transparent'
  return (
    <div ref={setNodeRef} style={{
      borderRadius: 'var(--radius)',
      background: tint,
      boxShadow: `0 0 0 var(--space-8) ${tint}`,
      transition: 'background-color 120ms, box-shadow 120ms',
    }}>
      {children}
    </div>
  )
}

// The page's name for a day: "Today", or the day the strip moved to.
function dayTitleOf(date) {
  return date === toLocalDateString(new Date())
    ? 'Today'
    : parseLocalDateString(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function Log({ session, profile, hasSoloPremium = true }) {
  const [selectedDate, setSelectedDate] = useState(toLocalDateString(new Date()))

  function formatTime(timeStr) {
    if (!timeStr) return null
    const [hours, minutes] = timeStr.split(':')
    const h = parseInt(hours)
    const ampm = h >= 12 ? 'PM' : 'AM'
    const hour = h % 12 || 12
    return `${hour}:${minutes} ${ampm}`
  }

  // Nutrition state
  const [food, setFood] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [entries, setEntries] = useState([])
  const [editingEntry, setEditingEntry] = useState(null)
  const [feedback, setFeedback] = useState('')
  // Feedback belongs to the day it was given on: moving to another day clears
  // it during render (React's adjust-state-on-change pattern), not in an effect.
  const [feedbackDay, setFeedbackDay] = useState(selectedDate)
  if (feedbackDay !== selectedDate) {
    setFeedbackDay(selectedDate)
    setFeedback('')
  }
  const [loading, setLoading] = useState(false)
  const [showScanner, setShowScanner] = useState(false)
  const [barcodeInput, setBarcodeInput] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [nutritionErrors, setNutritionErrors] = useState({})
  const [showBarcodeInput, setShowBarcodeInput] = useState(false)
  const [servingSize, setServingSize] = useState('')
  const [servingUnit, setServingUnit] = useState('g')
  const [meal, setMeal] = useState(mealForHour(new Date().getHours()))
  const [baseNutrients, setBaseNutrients] = useState(null)
  const [baseServingSize, setBaseServingSize] = useState(null)
  const [baseServingLabel, setBaseServingLabel] = useState('')
  const [frequentFoods, setFrequentFoods] = useState([])
  const [quickAddKey, setQuickAddKey] = useState(null)
  const [dayComplete, setDayComplete] = useState(false)
  const [dayCompleteSaving, setDayCompleteSaving] = useState(false)
  const [savedMeals, setSavedMeals] = useState([])
  // Suggested meals the client holds (from any coach, read-only), and the
  // coach they are with now (null = none): inline rows show only that coach's.
  const [suggestions, setSuggestions] = useState([])
  const [activeCoachId, setActiveCoachId] = useState(null)
  const [suggestAnnounce, setSuggestAnnounce] = useState('')
  const pendingMealFocus = useRef(null)
  const savedMealsBodyRef = useRef(null)
  const [showSaveMeal, setShowSaveMeal] = useState(false)
  const [saveMealName, setSaveMealName] = useState('')
  const [savingMeal, setSavingMeal] = useState(false)
  const [loggingMealId, setLoggingMealId] = useState(null)
  const [logPickId, setLogPickId] = useState(null)        // saved meal showing its meal-slot picker
  const [editingSavedMealId, setEditingSavedMealId] = useState(null)
  const [savedMealDraft, setSavedMealDraft] = useState('')
  const [dialog, setDialog] = useState(null) // branded confirm/notice modal config, or null
  const [toast, setToast] = useState(null)   // transient error/success toast, or null
  // Surface a failed write so a save never fails silently (trust on the core loop).
  // A failed save or delete also gives one error tap in the iOS app (reel
  // polish, AC 14). Error toasts that are not a failed write (the Apple Health
  // pull, the duplicate saved-meal name, AI feedback) pass { haptic: false }.
  function showToast(message, type = 'success', action = null, { haptic = true } = {}) {
    if (type === 'error' && haptic) hapticError()
    setToast({ message, type, action })
  }

  // The Progress photos row: the last set's date.
  const [photoSheet, setPhotoSheet] = useState(false)
  const [photoInfo, setPhotoInfo] = useState({ last: null })
  const loadPhotoInfo = (uid) => supabase.from('progress_photos').select('taken_on').eq('user_id', uid)
    .order('taken_on', { ascending: false }).limit(1)
    .then(({ data }) => ({ last: data?.[0]?.taken_on || null }))
  const refreshPhotoInfo = () => { if (session?.user?.id) loadPhotoInfo(session.user.id).then(setPhotoInfo) }
  useEffect(() => {
    const uid = session?.user?.id
    if (!uid) return undefined
    let live = true
    loadPhotoInfo(uid).then(info => { if (live) setPhotoInfo(info) })
    return () => { live = false }
  }, [session?.user?.id])
  const shortDayLabel = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  // Deleting a logged row is one tap on a small ✕ and used to be silent and
  // irreversible. Re-inserting the captured row verbatim (same id, same
  // created_at) restores it in its original position.
  //
  // A row that came from Apple Health also leaves a tombstone, or the next sync
  // would put it straight back. The tombstone failing is not worth unwinding
  // the delete over: the row is gone, and the worst case is that it returns.
  async function deleteWithUndo({ table, match, rows, label, refresh }) {
    const { error } = await supabase.from(table).delete().match(match)
    if (error) {
      console.error(`Error deleting from ${table}:`, error)
      showToast('Couldn\'t delete that. Try again.', 'error')
      return
    }
    dismissDeviceRows(table, rows).catch(err => console.error('Error dismissing device row:', err))
    // A typed weigh-in Gardnr wrote to Apple Health leaves Health with it.
    if (table === 'weight_log') {
      for (const r of rows) removeWeighInFromHealth(r).catch(err => console.error('Error removing weigh-in from Health:', err))
    }
    refresh()
    if (['cardio_log', 'steps_log', 'weight_log'].includes(table)) bumpRecent()
    showToast(`${label} deleted.`, 'success', {
      label: 'Undo',
      onClick: async () => {
        // Lift the tombstone BEFORE restoring, or the restored row would sit
        // under a tombstone that the next sync honours by skipping its updates.
        await undismissDeviceRows(table, rows).catch(err => console.error('Error undismissing device row:', err))
        const { error: restoreErr } = await supabase.from(table).insert(rows)
        if (restoreErr) {
          console.error(`Error restoring ${table}:`, restoreErr)
          showToast('Couldn\'t undo that.', 'error')
        } else {
          // Its Health sample was deleted with it, so the restored row is
          // written again and takes the new sample's id.
          if (table === 'weight_log') {
            for (const r of rows) {
              writeWeighInToHealth({ ...r, health_sample_id: null }).catch(err => console.error('Error rewriting weigh-in to Health:', err))
            }
          }
          refresh()
        }
      },
    })
  }
  const [showSavedMeals, setShowSavedMeals] = useState(false)
  const [selectMode, setSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [moveMenu, setMoveMenu] = useState(false)
  const [groupMenu, setGroupMenu] = useState(false)
  const [moveItemId, setMoveItemId] = useState(null) // id of the row/meal whose per-item "move to" menu is open
  // Long press on a logged row opens its actions as a named list, instead of
  // making the reader decode four icons at the right edge. The icons STAY: a
  // hold cannot be performed with a keyboard or a screen reader, so this is a
  // second route to the same actions, never the only one.
  const [sheet, setSheet] = useState(null) // { title, actions } | null
  const bindLongPress = useLongPress()
  // Same breakpoint the bottom tab bar uses (components/NavBar.jsx).
  const isMobile = useMediaQuery('(max-width: 600px)')
  // Two columns, and the Saved meals + Log food pair in the Nutrition header
  // instead of pinned (design-verdict change 16).
  const isWide = useMediaQuery('(min-width: 1280px)')
  const keyboardOpen = useKeyboardOpen()
  // Where the Saved meals sheet was opened from (utils/savedMealsTarget).
  const [savedOrigin, setSavedOrigin] = useState(SAVED_FROM_PAGE)
  // Mouse drags from the grip after a few px. Touch lifts a row after the SAME
  // hold the menu uses, and a finger that travels 10px first is a scroll: the
  // sensor cancels without preventing anything, so the list scrolls as usual.
  // Once lifted the sensor blocks scrolling itself, so the row needs no
  // touch-action of its own (F4's trap was a row that could not scroll).
  const dndSensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 500, tolerance: 10 } }),
  )
  // Quick add can be folded away by someone who never uses it. Remembered per
  // device, like ClientView's collapsed sections; storage can throw (private
  // mode), so it falls back to open.
  const [quickAddOpen, setQuickAddOpen] = useState(() => {
    try { return localStorage.getItem('gardnr-log-quickadd') !== 'closed' } catch { return true }
  })
  function toggleQuickAdd() {
    setQuickAddOpen(open => {
      try { localStorage.setItem('gardnr-log-quickadd', open ? 'closed' : 'open') } catch { /* ignore */ }
      return !open
    })
  }
  const [dragItem, setDragItem] = useState(null) // the lifted diary item, for the overlay
  // A hold that ends where it began opens the sheet on release; the click the
  // browser synthesises from that same touch must not also toggle the row.
  const suppressClickUntil = useRef(0)
  const [expandedMeals, setExpandedMeals] = useState(new Set())
  const [addingToMeal, setAddingToMeal] = useState(null) // { id, name, meal } when adding a food into a logged meal
  const [foodResults, setFoodResults] = useState([])
  const [foodSearching, setFoodSearching] = useState(false)
  const [showFoodResults, setShowFoodResults] = useState(false)
  const searchTimer = useRef(null)
  const searchSeq = useRef(0)
  const [showCopyPanel, setShowCopyPanel] = useState(false)
  const [copyFromDate, setCopyFromDate] = useState('')
  const [copyEntries, setCopyEntries] = useState([])
  const [selectedCopyIds, setSelectedCopyIds] = useState(new Set())
  const [copyLoading, setCopyLoading] = useState(false)
  const [editingCardio, setEditingCardio] = useState(null)
  const [hideCalories, setHideCalories] = useState(false)
  // First-run: has this user ever logged a food of their own (imports don't
  // count)? null = not known yet, or the read failed: the first-meal action
  // never shows in that case.
  const [everLogged, setEverLogged] = useState(null)
  const [coachId, setCoachId] = useState(null) // null for solo users or on error
  const [coachFirst, setCoachFirst] = useState(null) // null = name read not settled
  // First-week states. Has this client ever marked a day complete (any
  // day_complete row)? null = not known yet or the read failed: no hint.
  const [everCompleted, setEverCompleted] = useState(null)
  // The check-in this client owes now, by the bell's own rule
  // (computeClientAlerts). null while loading or on error: no row.
  const [checkinOwed, setCheckinOwed] = useState(null)
  // Which records show under the Today panel: 'food', 'cardio', 'steps',
  // 'weight', or null. The meals by default, the thing most opened.
  const [openSection, setOpenSection] = useState(null)
  const [nutritionExpanded, setNutritionExpanded] = useState(false)
  const [savingEntry, setSavingEntry] = useState(false)
  const submittingEntryRef = useRef(false) // synchronous double-submit guard (state updates are async)
  const [cardioExpanded, setCardioExpanded] = useState(false)

  // Weight state
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState('lbs')
  const [savedWeight, setSavedWeight] = useState(null)

  // Cardio state
  const [exerciseType, setExerciseType] = useState(EXERCISE_TYPES[0])
  const [duration, setDuration] = useState('')
  const [caloriesBurned, setCaloriesBurned] = useState('')
  const [avgHeartRate, setAvgHeartRate] = useState('')
  const [cardioEntries, setCardioEntries] = useState([])

  // Steps state
  const [steps, setSteps] = useState('')
  const [distance, setDistance] = useState('')
  const [savedSteps, setSavedSteps] = useState(null)
  // The daily targets the Body and activity rows are read against -- the same
  // targets row My Progress reads. The Log compares a day with its GOALS only;
  // comparisons with earlier days are My Progress's job, not this page's.
  const [targets, setTargets] = useState(null)
  // The plan in force on any day (utils/targetHistory): a past day is shown
  // against the plan it was eaten under, a training day against its own.
  const [targetOn, setTargetOn] = useState(null)
  // Settled once the targets read has landed (or failed): until then a
  // coached client's tiles are not known, and the panel waits rather than
  // showing tiles it would then take away.
  const [targetsSettled, setTargetsSettled] = useState(false)
  // Which role the coach read below has settled for (null = not yet).
  const [coachSettledFor, setCoachSettledFor] = useState(null)
  // A coached client's last 14 days, for which activity tiles Today shows
  // (utils/activityVisibility): { cardio, steps, weight, lastWeighIn }, each
  // true / false or null when not read or failed (shows the tile). undefined
  // until read. Read on mount and after a cardio, steps or weight save or
  // delete, never per day stepped to.
  const [recent, setRecent] = useState(undefined)
  const [recentTick, setRecentTick] = useState(0)
  const bumpRecent = () => setRecentTick(t => t + 1)

  // Body-measurement state (one row per date; sites in MEASUREMENT_SITES)
  const [meas, setMeas] = useState({ unit: 'in', neck: '', chest: '', waist: '', hips: '', arm: '', thigh: '' })
  const [savedMeas, setSavedMeas] = useState(null)
  const [measExpanded, setMeasExpanded] = useState(false)
  // The form sheets ride on the keyboard: --kb-inset on <html>. Add food
  // (frame 6) in both materials; in glass the floating Workout, Steps, Weight
  // and Measurements sheets too (today-glass-upgrade §3.3 "Keyboard"). The
  // solid half sheets read nothing from it, so they behave as they ship.
  useKeyboardInset(nutritionExpanded || cardioExpanded || openSection === 'steps' || openSection === 'weight' || measExpanded)
  // The pinned glass pills a sheet grows out of (D2). Set by the pill's own
  // click, cleared when its sheet closes, so any other way in (a slot's "Add
  // food", Re-log, Quick Actions, Saved meals inside Add food) rises as before.
  const addFoodFrom = useRef(null)
  const savedFrom = useRef(null)
  useEffect(() => { if (!nutritionExpanded) addFoodFrom.current = null }, [nutritionExpanded])
  useEffect(() => { if (!showSavedMeals) savedFrom.current = null }, [showSavedMeals])
  // Most recent measurement across ALL days (for the "time to re-measure" nudge).
  // The client's reminder uses the steadier ~monthly cadence so it never nags;
  // the coach's ClientView read is the phase-precise one.
  const [lastMeasuredIso, setLastMeasuredIso] = useState(null)

  // The day's records load behind placeholder boxes, as My Progress does.
  // Rendering before they land showed "Not logged" and "Nothing logged yet
  // today" for a beat on every visit: an empty day and an unloaded one looked
  // identical. Only the reads that decide what the cards SAY are awaited; the
  // quick-add tiles, saved meals and the re-measure date fill in on their own.
  // `loadSeq` drops a slow load for a day the reader has already stepped past,
  // so it cannot lift the placeholders over the day now loading.
  const [pageLoading, setPageLoading] = useState(true)
  // Client setup guide: the Home Screen row. Dismissal is a per-device browser
  // flag (never sent anywhere); React state holds it when storage throws.
  const setupPlatform = useSetupPlatform()
  const [setupDismissed, setSetupDismissed] = useState(readSetupRowDismissed)
  const [setupSr, setSetupSr] = useState('')
  const dayTitleRef = useRef(null)
  // The day whose records are on screen, set when its load lands: a home
  // screen Quick Action waits on it (below), so it never acts on a form that
  // is about to be replaced by the day it asked for.
  const [loadedDate, setLoadedDate] = useState(null)
  const loadSeq = useRef(0)
  // Which way the day moved, for the content's slide: -1 back in time (the
  // new day comes in from the left, as the rail rolls), 1 forward.
  // Adjusted during render, React's pattern for derived state.
  const [dirFrom, setDirFrom] = useState(selectedDate)
  const [dayDir, setDayDir] = useState(0)
  if (dirFrom !== selectedDate) { setDayDir(selectedDate < dirFrom ? -1 : 1); setDirFrom(selectedDate) }
  // Every day-scoped read sets state only through the gate (utils/dayGate):
  // a reply for a day the reader has stepped past is dropped, and nothing
  // lands while the content is still sliding out.
  const [dayGate] = useState(() => createDayGate(selectedDate))
  useLayoutEffect(() => { dayGate.setLatest(selectedDate) }, [dayGate, selectedDate])
  // The day the content shows (its targets, "Today" or not). It moves to the
  // selected day once the content is hidden, never while it can be seen.
  const [contentDate, setContentDate] = useState(selectedDate)
  // The day's name for screen readers, once its content has landed. Not on
  // the first load: the page's own title is read then.
  const [dayLive, setDayLive] = useState('')
  const dayLiveReady = useRef(false)
  useEffect(() => {
    async function loadDay() {
      const date = selectedDate
      const seq = ++loadSeq.current
      const hidden = dayGate.commit(date).then((ok) => {
        if (!ok || seq !== loadSeq.current) return
        setPageLoading(true)
        setContentDate(date)
      })
      await Promise.allSettled([
        hidden,
        fetchEntries(), fetchDayComplete(), fetchWeight(),
        fetchCardioEntries(), fetchSteps(), fetchMeasurements(),
        // With the entries, so suggestion slots paint in the same frame.
        fetchSuggestions(),
      ])
      if (seq === loadSeq.current && dayGate.isLatest(date)) {
        setPageLoading(false); setLoadedDate(date)
        if (dayLiveReady.current) setDayLive(dayTitleOf(date))
        dayLiveReady.current = true
      }
    }
    loadDay()
    fetchFrequentFoods()
    fetchSavedMeals()
    fetchLastMeasured()
  }, [selectedDate, dayGate])

  // The day's content slides with the rail (useDaySwap, day-change motion
  // §2): out on the press, held until every read for the new day has landed,
  // then in from the side the rail rolled from. The figures arrive settled:
  // their roll key is the LANDED day, so nothing counts up on a day change
  // (§4), and a refill while the content is held is never seen.
  const colsRef = useRef(null)
  const dayLanded = !pageLoading && loadedDate === selectedDate
  const swapSkel = useDaySwap(colsRef, { day: selectedDate, dir: dayDir, landed: dayLanded, gate: dayGate })
  const figuresKey = pageLoading ? null : loadedDate

  // The earliest day with records (imported history included), for the day
  // rail's Home key and its slider minimum; the account's first day when
  // there are none yet.
  const [firstDay, setFirstDay] = useState(null)
  useEffect(() => {
    const uid = session?.user?.id
    if (!uid) return undefined
    let stale = false
    const first = (table) => supabase.from(table).select('logged_date').eq('user_id', uid)
      .order('logged_date', { ascending: true }).limit(1)
    Promise.all([first('nutrition_log'), first('weight_log')]).then((rs) => {
      if (stale) return
      const logged = rs.flatMap(r => r.data ?? []).map(r => r.logged_date).filter(Boolean).sort()
      const joined = profile?.created_at ? toLocalDateString(new Date(profile.created_at)) : null
      setFirstDay(logged[0] ?? joined)
    })
    return () => { stale = true }
  }, [session?.user?.id, profile?.created_at])

  // Back on this tab (kept alive): refresh in place, no placeholders. The day
  // shown is the day the reader left on, and something may have changed it
  // meanwhile (a coach, a device sync, another device).
  useTabReturn(() => {
    fetchEntries(); fetchDayComplete(); fetchWeight(); fetchCardioEntries()
    fetchSteps(); fetchMeasurements(); fetchFrequentFoods(); fetchSavedMeals(); fetchLastMeasured()
    fetchSuggestions(); readFirstWeek(); bumpRecent()
  })

  // Pull to refresh: Apple Health first, so what was just logged in Health or
  // Fitness is in the database before the page re-reads it. A failed sync
  // still refreshes the page -- the pull asked for the latest, and the rest of
  // the day is worth having even when Health is not.
  async function pullRefresh() {
    try {
      await syncAppleHealth(session?.user?.id, { force: true })
    } catch (err) {
      console.error('Apple Health sync failed:', err)
      showToast('Couldn\'t sync with Apple Health. Try again.', 'error', null, { haptic: false })
    }
    await Promise.allSettled([
      fetchEntries(), fetchDayComplete(), fetchWeight(), fetchCardioEntries(),
      fetchSteps(), fetchMeasurements(), fetchFrequentFoods(), fetchSavedMeals(), fetchLastMeasured(),
      fetchSuggestions(), readFirstWeek(),
    ])
    bumpRecent()
  }

  // Apple Health just wrote something. Re-read the three metrics it writes,
  // except one the reader is typing into: fetchWeight/fetchSteps reset the
  // field, and a sync landing mid-keystroke must not take a number out from
  // under them. The save pins their value anyway.
  const weightDirty = openSection === 'weight' && weight !== (savedWeight ? savedWeight.weight.toString() : '')
  const stepsDirty = openSection === 'steps' && steps !== (savedSteps ? savedSteps.steps.toString() : '')
  useEffect(() => {
    function onSynced() {
      fetchCardioEntries()
      if (!weightDirty) fetchWeight()
      if (!stepsDirty) fetchSteps()
      bumpRecent()
    }
    window.addEventListener(DEVICE_SYNC_EVENT, onSynced)
    return () => window.removeEventListener(DEVICE_SYNC_EVENT, onSynced)
  }, [selectedDate, weightDirty, stepsDirty]) // eslint-disable-line react-hooks/exhaustive-deps

  // Home screen Quick Actions arrive as /log?action=… (utils/quickActions).
  // Logging happens NOW, so each one moves the page to today; the action is
  // taken from the URL at once (so a reload cannot repeat it) and carried out
  // once today's records are on screen. Only while this is the tab on screen:
  // the Log is kept alive, and a hidden one must not act on another page's URL.
  const tabActive = useContext(TabActiveContext)
  // Liquid Glass on Today only, and only while Today is on screen (B4).
  const glassOn = useGlassMaterial(tabActive)
  const [searchParams, setSearchParams] = useSearchParams()
  const [pendingAction, setPendingAction] = useState(null)
  const foodInputRef = useRef(null)
  const caloriesInputRef = useRef(null)
  const weightInputRef = useRef(null)
  useEffect(() => {
    function takeAction() {
      const action = searchParams.get('action')
      if (!tabActive || !action) return
      const sp = new URLSearchParams(searchParams)
      sp.delete('action')
      setSearchParams(sp, { replace: true })
      setPendingAction(action)
      setSelectedDate(toLocalDateString(new Date()))
    }
    takeAction()
  }, [tabActive, searchParams, setSearchParams])
  useEffect(() => {
    function carryOut() {
      if (!pendingAction || pageLoading || loadedDate !== toLocalDateString(new Date())) return
      const action = pendingAction
      setPendingAction(null)
      if (action === 'add-food') { setShowCopyPanel(false); setNutritionExpanded(true) }
      if (action === 'scan') { setShowCopyPanel(false); setNutritionExpanded(true); setShowScanner(true) }
      if (action === 'log-weight') setOpenSection('weight')
      // From Progress's empty photos card: today's front / side / back.
      if (action === 'photos') setPhotoSheet(true)
      // Bring the field into view and give it the cursor once it has rendered.
      // (iOS raises the keyboard only for a focus that comes from a tap, so on
      // the phone this places the reader at the field; one tap types.)
      // Once the page is on screen and the field exists (revealWhenReady): a
      // shortcut from the background is handled while the app is still hidden.
      const target = action === 'add-food' ? foodInputRef : action === 'log-weight' ? weightInputRef : null
      if (target) revealWhenReady(() => target.current)
    }
    carryOut()
  }, [pendingAction, pageLoading, loadedDate])

  useEffect(() => {
    if (!session?.user?.id) return
    supabase.from('targets').select('steps, cardio_minutes, calories, protein, carbs, fat, day_plans, weight_goal, weight_goal_unit').eq('user_id', session.user.id).maybeSingle()
      .then(async ({ data, error }) => {
        if (error) { console.error(error); setTargetsSettled(true); return }
        setTargets(data)
        try {
          const lookup = await fetchTargetLookup(supabase, session.user.id, data)
          setTargetOn(() => lookup)
        } finally { setTargetsSettled(true) }
      })
  }, [session?.user?.id])

  useEffect(() => {
    async function loadHideCalories() {
      if (profile?.role !== 'client' || !session?.user?.id) {
        setHideCalories(false)
        setCoachId(null)
        setActiveCoachId(null)
        setCoachSettledFor(profile?.role ?? null)
        return
      }

      const { data, error } = await supabase
        .from('coach_clients')
        .select('hide_calories, coach_id')
        .eq('client_id', session.user.id)
        .eq('status', 'active')
        .maybeSingle()

      if (error) { console.error('Error fetching calorie visibility:', error); setCoachId(null) }
      else {
        setHideCalories(Boolean(data?.hide_calories))
        setCoachId(data?.coach_id || null)
        setActiveCoachId(data?.coach_id ?? null)
      }
      setCoachSettledFor('client')
    }

    loadHideCalories()
  }, [session?.user?.id, profile?.role])

  // A coached client's last 14 days of cardio, steps and weigh-ins: only the
  // reads a coach target does not already settle (most clients with targets
  // make no cardio or steps read). Each is a limit-1 index scan on the
  // client's own rows. Cardio counts only sessions that count as cardio, so a
  // lifter's strength log does not turn on a Cardio tile reading 0 min.
  const coachedClient = profile?.role === 'client' && Boolean(activeCoachId)
  useEffect(() => {
    const uid = session?.user?.id
    if (!coachedClient || !uid || !targetsSettled) return
    let cancelled = false
    const need = recentReadsNeeded(targets)
    const from = toLocalDateString(addDays(new Date(), -13))
    const has = (r) => (r.status === 'fulfilled' && !r.value?.error ? (r.value?.data?.length ?? 0) > 0 : null)
    Promise.allSettled([
      need.cardio ? supabase.from('cardio_log').select('id').eq('user_id', uid).gte('logged_date', from)
        .or('counts_as_cardio.is.null,counts_as_cardio.eq.true').limit(1) : Promise.resolve(null),
      need.steps ? supabase.from('steps_log').select('id').eq('user_id', uid).gte('logged_date', from).limit(1) : Promise.resolve(null),
      supabase.from('weight_log').select('logged_date').eq('user_id', uid).gte('logged_date', from)
        .order('logged_date', { ascending: false }).limit(1),
    ]).then(([c, st, w]) => {
      if (cancelled) return
      const weightOk = w.status === 'fulfilled' && !w.value?.error
      setRecent({
        cardio: need.cardio ? has(c) : true,
        steps: need.steps ? has(st) : true,
        weight: has(w),
        lastWeighIn: weightOk ? (w.value.data?.[0]?.logged_date ?? null) : null,
      })
    })
    return () => { cancelled = true }
  }, [session?.user?.id, coachedClient, targetsSettled, targets, recentTick])

  // The coach's first name for the first-meal line ("{coachFirst} sees what
  // you log."). Read only while that line can show; the same profiles read
  // onboarding makes. A failed read settles to '' (the fallback line).
  const firstMeal = isFirstMeal({ everLogged })
  const dayHint = showDayCompleteHint({ role: profile?.role, activeCoachId, everCompleted, hasEntries: entries.length > 0 }) && coachFirst !== null
  useEffect(() => {
    // Also read while the Mark-day-complete hint can show ("{coachFirst}
    // sees when you mark your day complete.").
    if ((!firstMeal && everCompleted !== false) || !coachId) return
    let live = true
    supabase.from('profiles').select('full_name').eq('id', coachId).maybeSingle()
      .then(({ data, error }) => {
        if (!live) return
        if (error) console.error('Error fetching coach name:', error)
        setCoachFirst(error ? '' : firstName(data?.full_name))
      })
    return () => { live = false }
  }, [firstMeal, everCompleted, coachId])

  // Derived from existing rows, no stored flag: the hint goes once any day
  // has been marked complete, and returns if the only one is undone.
  async function readEverCompleted(uid) {
    const { data, error } = await supabase.from('day_complete').select('logged_date').eq('user_id', uid).limit(1)
    if (error) { console.error('Error reading day-complete history:', error); setEverCompleted(null); return }
    setEverCompleted((data || []).length > 0)
  }

  // First-week reads for a coached client: day_complete history and the
  // check-in owed now. Both are about now, not the day being viewed. Called
  // on mount / user / coach change, on tab return and on pull to refresh, so
  // the check-in row goes once the client has submitted on Progress (and
  // appears when a due window opens while the app stays open). Each call
  // supersedes the previous one: only the latest read may set state.
  const firstWeekRead = useRef(0)
  function readFirstWeek() {
    const uid = session?.user?.id
    // Render gates on role and coach too, so stale values never show.
    if (profile?.role !== 'client' || !activeCoachId || !uid) return Promise.resolve()
    const gen = ++firstWeekRead.current
    const live = () => firstWeekRead.current === gen
    const history = supabase.from('day_complete').select('logged_date').eq('user_id', uid).limit(1)
      .then(({ data, error }) => {
        if (!live()) return
        if (error) { console.error('Error reading day-complete history:', error); return }
        setEverCompleted((data || []).length > 0)
      })
    const owed = computeClientAlerts(uid)
      .then(a => {
        if (!live()) return
        setCheckinOwed(a?.hasCoach && a.checkInDue
          ? { interval: a.checkinIntervalWeeks, dueDate: a.checkinDueDate }
          : null)
      })
      .catch(err => { console.error('Error reading check-in schedule:', err); if (live()) setCheckinOwed(null) })
    return Promise.allSettled([history, owed])
  }
  useEffect(() => {
    readFirstWeek()
    return () => { firstWeekRead.current++ }
  }, [session?.user?.id, profile?.role, activeCoachId])

  // Scale the macros to a new amount. Called from the amount and unit
  // fields, the only things that change the serving after a food is picked
  // (picking one sets its macros directly). It was an effect watching four
  // values and setting four others, which re-rendered the form twice a keystroke.
  function rescaleServing(size, unit) {
    if (!baseNutrients) return
    const multiplier = baseServingSize != null
      ? (parseFloat(size) || 1)
      : ((parseInt(size) || 100) * (unitConversions[unit] || 1)) / 100
    setCalories(Math.round(baseNutrients.calories * multiplier).toString())
    setProtein(Math.round(baseNutrients.protein * multiplier).toString())
    setCarbs(Math.round(baseNutrients.carbs * multiplier).toString())
    setFat(Math.round(baseNutrients.fat * multiplier).toString())
  }

  // Opens the add-food form. Shared by the toolbar's + Add food and the
  // first-meal button, so both do exactly the same thing.
  function openAddFood() {
    setNutritionExpanded(true)
    setShowCopyPanel(false)
  }

  // Nutrition functions
  async function fetchEntries() {
    const date = selectedDate
    const { data, error } = await supabase
      .from('nutrition_log').select('*')
      .eq('logged_date', date).order('created_at', { ascending: true })
    if (!(await dayGate.commit(date))) return
    if (error) console.error('Error fetching:', error)
    else setEntries(data)
  }

  // Most-frequently-logged distinct foods, each carrying the macros from its
  // most recent entry — powers the one-tap "Quick add" row. Derived purely from
  // the user's own nutrition_log, so no new schema.
  async function fetchFrequentFoods() {
    if (!session?.user?.id) return
    const { data, error } = await supabase
      .from('nutrition_log')
      .select('food, calories, protein, carbs, fat, serving_size, serving_unit, import_id')
      .eq('user_id', session.user.id)
      // Own rows before imported history, so a later history import can never
      // push the user's own logs out of the 300-row window. That keeps
      // everLogged exact and keeps quick-add on foods they actually logged.
      .order('import_id', { ascending: true, nullsFirst: true })
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) { console.error('Error fetching frequent foods:', error); return }
    setEverLogged(hasOwnLog(data))

    const byFood = new Map()
    for (const e of data || []) {
      const key = (e.food || '').trim().toLowerCase()
      if (!key) continue
      // First sighting wins (rows are newest-first), so we keep the latest macros.
      if (!byFood.has(key)) byFood.set(key, { ...e, count: 1 })
      else byFood.get(key).count += 1
    }
    const ranked = [...byFood.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
    setFrequentFoods(ranked)
  }

  async function quickAddFood(item, key) {
    setQuickAddKey(key)
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    // Into the sheet's Meal (utils/quickAdd), not the hour's.
    const { error } = await supabase.from('nutrition_log').insert([
      quickAddRow(item, { meal, date: selectedDate, userId: currentSession.user.id }),
    ])
    if (error) { console.error('Error quick-adding food:', error); showToast('Couldn\'t add that. Try again.', 'error') }
    else { fetchEntries(); fetchFrequentFoods(); refreshNotifications() }
    setQuickAddKey(null)
  }

  // The coach's suggested meals this client holds. RLS returns only their own
  // rows; with none (every solo user, most clients) this is an empty list and
  // nothing renders anywhere.
  async function fetchSuggestions() {
    if (!session?.user?.id) return
    const { data, error } = await supabase
      .from('suggested_meals')
      .select('id, coach_id, meal, name, day_types, other_days, items, created_at')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: true })
    if (error) { console.error('Error fetching suggested meals:', error); return }
    setSuggestions(data || [])
  }

  async function fetchSavedMeals() {
    if (!session?.user?.id) return
    const { data, error } = await supabase
      .from('saved_meals')
      .select('id, name, saved_meal_items(food, calories, protein, carbs, fat, serving_size, serving_unit)')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
    if (error) { console.error('Error fetching saved meals:', error); return }
    setSavedMeals((data || []).map(m => ({ id: m.id, name: m.name, items: m.saved_meal_items || [] })))
  }

  // True when a saved meal with this exact name AND content already exists, so
  // we don't pile up identical "Pre workout × N" entries. Returns the existing
  // match (for messaging) or null.
  function findDuplicateSavedMeal(name, items) {
    const sig = mealSignature(name, items)
    return savedMeals.find(m => mealSignature(m.name, m.items) === sig) || null
  }

  // Snapshot the current day's logged foods into a reusable saved meal.
  function toggleSelect(id) {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }
  function selectAllInDay() {
    setSelectedIds(prev => prev.size === entries.length ? new Set() : new Set(entries.map(e => e.id)))
  }
  function exitSelect() {
    setSelectMode(false); setSelectedIds(new Set()); setShowSaveMeal(false); setMoveMenu(false); setGroupMenu(false); setSaveMealName(''); setMoveItemId(null)
  }

  // Save the SELECTED entries as a reusable meal.
  async function saveSelectedAsMeal() {
    const name = saveMealName.trim()
    const chosen = entries.filter(e => selectedIds.has(e.id))
    if (!name || chosen.length === 0) return
    if (findDuplicateSavedMeal(name, chosen)) {
      showToast(`"${name}" is already in your saved meals.`, 'error', null, { haptic: false }); exitSelect(); return
    }
    setSavingMeal(true)
    const { data: { session: cs } } = await supabase.auth.getSession()
    const { data: created, error } = await supabase
      .from('saved_meals').insert({ user_id: cs.user.id, name }).select('id').single()
    if (error) { console.error('Error saving meal:', error); showToast('Couldn\'t save the meal. Try again.', 'error'); setSavingMeal(false); return }
    const { error: itemsErr } = await supabase
      .from('saved_meal_items').insert(itemsFromEntries(chosen, { savedMealId: created.id, userId: cs.user.id }))
    if (itemsErr) { console.error('Error saving meal items:', itemsErr); showToast('Couldn\'t save the meal. Try again.', 'error') }
    setSavingMeal(false); exitSelect(); fetchSavedMeals()
  }

  // Bulk re-categorize the selected entries to a meal slot ('other' clears the tag).
  async function moveSelectedToMeal(mealKey) {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    const { error } = await supabase.from('nutrition_log')
      .update({ meal: mealKey === 'other' ? null : mealKey }).in('id', ids)
    if (error) { console.error('Error moving entries:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
    exitSelect()
  }

  // Move one already-logged food row to another meal slot (in place).
  async function moveEntryToMeal(entryId, mealKey) {
    const { error } = await supabase.from('nutrition_log')
      .update({ meal: mealKey === 'other' ? null : mealKey }).eq('id', entryId)
    if (error) { console.error('Error moving entry:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
    setMoveItemId(null)
  }

  // Move a whole logged-meal container (all its rows) to another meal slot.
  async function moveLoggedMealToMeal(item, mealKey) {
    const { error } = await supabase.from('nutrition_log')
      .update({ meal: mealKey === 'other' ? null : mealKey }).in('id', item.entries.map(e => e.id))
    if (error) { console.error('Error moving meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
    setMoveItemId(null)
  }

  // A lifted item was let go. Two outcomes from one gesture, the way iOS does
  // it: a touch that never travelled was a long press, so the row's sheet
  // opens; one that ended over another meal section moves the item there.
  // ONE GESTURE, the way iOS does it: a touch held still for the hold time
  // opens the row's menu right then, finger still down (handleDiaryDragStart);
  // moving the finger after that dismisses the menu and LIFTS the row
  // (handleDiaryDragMove), and only from then is anything drawn as a drag --
  // the floating copy, the faded original, the target tint. Before, the drag
  // visuals appeared at the hold whether or not the finger moved, and the
  // menu snapped up only on release.
  const LIFT_PX = 8
  const [dragLifted, setDragLifted] = useState(false)
  function itemSlot(item) {
    return item.type === 'meal' ? (item.entries[0]?.meal || 'other') : (item.entry.meal || 'other')
  }
  function handleDiaryDragStart({ active, activatorEvent }) {
    const item = active.data.current?.item ?? null
    setDragItem(item)
    setDragLifted(false)
    if (activatorEvent?.type === 'touchstart' && item) {
      // The press tint is the hold's progress bar; the menu replaces it.
      document.querySelectorAll('[data-pressing]').forEach(el => { delete el.dataset.pressing })
      setSheet(item.type === 'meal' ? mealSheet(item) : foodSheet(item.entry))
    }
  }
  function handleDiaryDragMove({ delta }) {
    if (dragLifted || Math.hypot(delta.x, delta.y) < LIFT_PX) return
    setDragLifted(true)
    setSheet(null)
  }
  function handleDiaryDragEnd({ active, over, activatorEvent }) {
    const lifted = dragLifted
    setDragItem(null)
    setDragLifted(false)
    setMoveItemId(null)
    suppressClickUntil.current = Date.now() + 400
    // A touch that never lifted was the menu, already open: nothing to drop.
    if (activatorEvent?.type === 'touchstart' && !lifted) return
    if (!over) return
    const targetSlot = over.data.current?.slot
    const item = active.data.current?.item
    if (!targetSlot || !item) return
    const currentSlot = item.type === 'meal' ? (item.entries[0]?.meal || 'other') : (item.entry.meal || 'other')
    if (targetSlot === currentSlot) return
    if (item.type === 'meal') moveLoggedMealToMeal(item, targetSlot)
    else moveEntryToMeal(item.entry.id, targetSlot)
  }

  // How many distinct existing meal containers the selection spans (null ids =
  // loose foods, ignored). >1 means the user picked items already belonging to
  // different meals — grouping those would tear two meals apart, so we block it.
  function selectedContainerIds(excludeId = null) {
    const selected = entries.filter(e => selectedIds.has(e.id))
    return new Set(selected.map(e => e.logged_meal_id).filter(id => id && id !== excludeId))
  }

  // Group the selected (already-logged) entries into a NEW container in place —
  // no re-log. They cohere in one slot (the first selected item's).
  // The DB write for "group as new meal", run after any needed confirmation.
  async function performGroupAsMeal(name, ids) {
    setSavingMeal(true)
    const first = entries.find(e => selectedIds.has(e.id))
    const { error } = await supabase.from('nutrition_log')
      .update({ logged_meal_id: crypto.randomUUID(), logged_meal_name: name, meal: first?.meal ?? null })
      .in('id', ids)
    if (error) { console.error('Error grouping meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
    setSavingMeal(false); exitSelect()
  }

  async function groupSelectedAsMeal() {
    const name = saveMealName.trim()
    const ids = [...selectedIds]
    if (!name || ids.length === 0) return
    const containers = selectedContainerIds()
    if (containers.size > 1) {
      setDialog({ title: 'Items are in different meals', message: 'Choose items from one meal to group them.', confirmLabel: 'Got it' })
      return
    }
    // Grouping into a NEW meal pulls any already-grouped item out of its meal —
    // confirm first (naming it) so we never silently take an existing meal apart.
    if (containers.size === 1) {
      const fromName = entries.find(e => selectedIds.has(e.id) && e.logged_meal_id)?.logged_meal_name || 'another meal'
      setDialog({
        title: 'Move items out of a meal?',
        message: `This moves the selected item(s) out of "${fromName}" into the new meal.`,
        confirmLabel: 'Move', cancelLabel: 'Cancel',
        onConfirm: () => performGroupAsMeal(name, ids),
      })
      return
    }
    performGroupAsMeal(name, ids)
  }

  // Add the selected entries into an EXISTING logged meal container.
  async function groupSelectedIntoMeal(container) {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    if (selectedContainerIds(container.id).size > 0) {
      setDialog({ title: 'Items are in another meal', message: 'Some of these are already in a meal. Move them out first.', confirmLabel: 'Got it' })
      return
    }
    const { error } = await supabase.from('nutrition_log')
      .update({ logged_meal_id: container.id, logged_meal_name: container.name, meal: container.entries[0]?.meal ?? null })
      .in('id', ids)
    if (error) { console.error('Error adding to meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
    exitSelect()
  }

  async function deleteSelected() {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    const { error } = await supabase.from('nutrition_log').delete().in('id', ids)
    if (error) { console.error('Error deleting entries:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); fetchFrequentFoods(); refreshNotifications() }
    exitSelect()
  }

  // One-tap log: drop a saved meal's foods into the selected day + meal slot as
  // one expandable container (a logged meal).
  async function logSavedMeal(m, mealKey) {
    setLoggingMealId(m.id)
    const loggedMealId = crypto.randomUUID()
    const { data: { session: cs } } = await supabase.auth.getSession()
    const { error } = await supabase.from('nutrition_log').insert(
      entriesFromItems(m.items, {
        userId: cs.user.id, date: selectedDate, meal: mealKey === 'other' ? null : (mealKey || meal),
        loggedMealId, loggedMealName: m.name,
      }),
    )
    if (error) { console.error('Error logging saved meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else {
      // Focus the new container and announce it, as a logged suggestion does.
      const slot = mealKey === 'other' ? null : (mealKey || meal)
      pendingMealFocus.current = loggedMealId
      const announce = suggestedMealsCopy.client.today.loggedAnnounce(m.name, slot ? MEAL_LABEL[slot] : 'Other')
      setSuggestAnnounce('')
      setTimeout(() => setSuggestAnnounce(announce), 100)
      fetchEntries(); fetchFrequentFoods(); refreshNotifications(); setShowSavedMeals(false)
    }
    setLoggingMealId(null); setLogPickId(null)
    // The caller (Saved meals from inside Add food) closes both sheets on true.
    return !error
  }

  // One-tap log of a coach's suggested meal: the saved-meal path, linked to
  // the suggestion (nutrition_log.suggested_meal_id) so the coach's "Logged N
  // of last 14 days" counts it. An ordinary logged-meal container after that:
  // the client edits or deletes it like any other.
  async function logSuggestion(s, mealKey) {
    if (loggingMealId) return false
    setLoggingMealId(s.id)
    const slot = mealKey === 'other' ? null : (mealKey || s.meal)
    const loggedMealId = crypto.randomUUID()
    const { data: { session: cs } } = await supabase.auth.getSession()
    const { error } = await supabase.from('nutrition_log').insert(
      entriesFromItems(s.items, {
        userId: cs.user.id, date: selectedDate, meal: slot,
        loggedMealId, loggedMealName: s.name, suggestedMealId: s.id,
      }),
    )
    if (error) { console.error('Error logging suggested meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else {
      pendingMealFocus.current = loggedMealId
      // Clear, then set on a later tick: logging the same meal into the same
      // slot again would otherwise leave the live region's text unchanged, and
      // a screen reader would not announce it a second time. (Both updates in
      // one tick would batch into no change at all.)
      const announce = suggestedMealsCopy.client.today.loggedAnnounce(s.name, slot ? MEAL_LABEL[slot] : 'Other')
      setSuggestAnnounce('')
      setTimeout(() => setSuggestAnnounce(announce), 100)
      fetchEntries(); fetchFrequentFoods(); refreshNotifications(); setShowSavedMeals(false)
    }
    setLoggingMealId(null); setLogPickId(null)
    return !error
  }

  // After a suggestion lands, focus the new container's expand button.
  useEffect(() => {
    const id = pendingMealFocus.current
    if (!id) return
    const el = document.querySelector(`[data-meal-toggle="${id}"]`)
    if (el) { pendingMealFocus.current = null; el.focus() }
  }, [entries])

  // --- Logged meal containers (a meal logged into the diary as one item) ---
  function toggleMealExpand(id) {
    setExpandedMeals(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  // Repeat: re-log a container's current foods as a fresh instance today.
  async function repeatLoggedMeal(item) {
    const { data: { session: cs } } = await supabase.auth.getSession()
    const newId = crypto.randomUUID()
    const rows = item.entries.map(e => ({
      food: e.food, calories: e.calories, protein: e.protein || 0, carbs: e.carbs || 0, fat: e.fat || 0,
      serving_size: e.serving_size, serving_unit: e.serving_unit, meal: e.meal,
      logged_date: selectedDate, user_id: cs.user.id,
      logged_meal_id: newId, logged_meal_name: item.name,
      // Repeating a logged suggestion re-logs the coach's meal in one tap, so
      // it carries the link (design.md A8). Sent only when present.
      ...(e.suggested_meal_id ? { suggested_meal_id: e.suggested_meal_id } : {}),
    }))
    const { error } = await supabase.from('nutrition_log').insert(rows)
    if (error) { console.error('Error repeating meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else { fetchEntries(); refreshNotifications() }
  }

  async function deleteLoggedMeal(id) {
    const rows = entries.filter(e => e.logged_meal_id === id)
    if (!rows.length) return
    await deleteWithUndo({
      table: 'nutrition_log', match: { logged_meal_id: id }, rows,
      label: rows.length === 1 ? 'Meal' : `Meal (${rows.length} items)`,
      refresh: () => { fetchEntries(); fetchFrequentFoods(); refreshNotifications() },
    })
  }

  // Save a logged-meal container's foods as a reusable saved meal (named from
  // the container; rename later in the Saved meals modal).
  async function saveContainerAsMeal(item) {
    if (findDuplicateSavedMeal(item.name, item.entries)) {
      setDialog({ title: 'Already saved', message: `"${item.name}" is already in your saved meals.`, confirmLabel: 'OK' })
      return
    }
    const { data: { session: cs } } = await supabase.auth.getSession()
    const { data: created, error } = await supabase
      .from('saved_meals').insert({ user_id: cs.user.id, name: item.name }).select('id').single()
    if (error) { console.error('Error saving meal:', error); showToast('Couldn\'t save the meal. Try again.', 'error'); return }
    const { error: itemsErr } = await supabase
      .from('saved_meal_items').insert(itemsFromEntries(item.entries, { savedMealId: created.id, userId: cs.user.id }))
    if (itemsErr) console.error('Error saving meal items:', itemsErr)
    else fetchSavedMeals()
    setDialog({ title: 'Saved', message: `"${item.name}" was added to your saved meals.`, confirmLabel: 'OK' })
  }

  // Open the add-food form to add a new food into an existing logged meal.
  function addToMeal(item) {
    clearNutritionForm()
    setEditingEntry(null)
    setAddingToMeal({ id: item.id, name: item.name, meal: item.entries[0]?.meal ?? null })
    setMeal(item.entries[0]?.meal || mealForHour(new Date().getHours()))
    setNutritionExpanded(true)
  }

  async function deleteSavedMeal(id) {
    const { error } = await supabase.from('saved_meals').delete().eq('id', id)
    if (error) { console.error('Error deleting saved meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else fetchSavedMeals()
  }

  async function renameSavedMeal(id, name) {
    const trimmed = name.trim()
    setEditingSavedMealId(null)
    if (!trimmed) return
    const { error } = await supabase.from('saved_meals').update({ name: trimmed }).eq('id', id)
    if (error) { console.error('Error renaming saved meal:', error); showToast('Something went wrong. Try again.', 'error') }
    else fetchSavedMeals()
  }

  async function fetchDayComplete() {
    if (!session?.user?.id) return
    const date = selectedDate
    const { data } = await supabase
      .from('day_complete').select('logged_date')
      .eq('user_id', session.user.id).eq('logged_date', date).maybeSingle()
    if (!(await dayGate.commit(date))) return
    setDayComplete(Boolean(data))
  }

  // Toggle the "I'm done logging today" mark for the selected date.
  async function toggleDayComplete() {
    setDayCompleteSaving(true)
    const { data: { session: cs } } = await supabase.auth.getSession()
    if (dayComplete) {
      const { error } = await supabase.from('day_complete')
        .delete().eq('user_id', cs.user.id).eq('logged_date', selectedDate)
      if (error) { console.error('Error clearing day-complete:', error); showToast('Something went wrong. Try again.', 'error') }
      else { setDayComplete(false); if (everCompleted !== null) readEverCompleted(cs.user.id) }
    } else {
      const { error } = await supabase.from('day_complete')
        .upsert({ user_id: cs.user.id, logged_date: selectedDate }, { onConflict: 'user_id,logged_date' })
      if (error) { console.error('Error marking day complete:', error); showToast('Something went wrong. Try again.', 'error') }
      else { setDayComplete(true); setEverCompleted(v => (v === null ? null : true)); refreshNotifications(); hapticSuccess() }
    }
    setDayCompleteSaving(false)
  }

  // Food name search (USDA FDC via the food-search edge fn), debounced. Selecting
  // a result prefills the form through the same per-100g path barcode uses.
  function handleFoodInput(value) {
    setFood(value)
    setNutritionErrors(p => ({ ...p, food: '' }))
    // Typing a name = manual entry; drop any prefill-scaling base.
    setBaseNutrients(null); setBaseServingSize(null); setBaseServingLabel('')
    if (searchTimer.current) clearTimeout(searchTimer.current)
    const q = value.trim()
    if (q.length < 2) { setFoodResults([]); setShowFoodResults(false); setFoodSearching(false); return }
    setShowFoodResults(true); setFoodSearching(true)
    searchTimer.current = setTimeout(() => searchFoods(q), 350)
  }

  async function searchFoods(q) {
    const seq = ++searchSeq.current
    try {
      const foods = await fetchFoodResults(supabase, q)
      if (seq !== searchSeq.current) return // a newer keystroke superseded this
      setFoodResults(foods)
    } catch {
      if (seq === searchSeq.current) setFoodResults([])
    } finally {
      if (seq === searchSeq.current) setFoodSearching(false)
    }
  }

  function selectFoodResult(r) {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    setBaseNutrients({ calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat })
    setBaseServingSize(null)
    setBaseServingLabel('')
    setServingSize('100')
    setServingUnit('g')
    setFood(r.name)
    setCalories(r.calories.toString())
    setProtein(r.protein.toString())
    setCarbs(r.carbs.toString())
    setFat(r.fat.toString())
    setShowFoodResults(false)
    setFoodResults([])
  }

  async function fetchCopyEntries(date) {
    if (!date) return
    const { data, error } = await supabase
      .from('nutrition_log').select('*')
      .eq('logged_date', date)
      .order('created_at', { ascending: true })

    if (error) console.error('Error fetching copy entries:', error)
    else setCopyEntries(data || [])
  }

  async function copySelectedToToday() {
    if (selectedCopyIds.size === 0) return

    setCopyLoading(true)
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    const inserts = copyEntries
      .filter(e => selectedCopyIds.has(e.id))
      .map(e => ({
        food: e.food,
        calories: e.calories,
        protein: e.protein,
        carbs: e.carbs,
        fat: e.fat,
        serving_size: e.serving_size,
        serving_unit: e.serving_unit,
        meal: e.meal,
        logged_date: selectedDate,
        user_id: currentSession.user.id
      }))

    const { error } = await supabase.from('nutrition_log').insert(inserts)
    if (error) { console.error('Error copying entries:', error); showToast('Something went wrong. Try again.', 'error') }
    else {
      fetchEntries()
      refreshNotifications()
      setShowCopyPanel(false)
      setSelectedCopyIds(new Set())
      setCopyEntries([])
      setCopyFromDate('')
    }
    setCopyLoading(false)
  }

  async function handleSubmit() {
    const newErrors = {}
    if (!food.trim()) newErrors.food = 'Food name is required.'
    if (!calories) newErrors.calories = 'Calories is required.'
    else if (parseInt(calories) < 0) newErrors.calories = 'Calories must be a positive number.'

    if (Object.keys(newErrors).length > 0) {
      setNutritionErrors(newErrors)
      // Focus the first invalid field (Food, then Calories): WCAG 3.3.1.
      ;(newErrors.food ? foodInputRef : caloriesInputRef).current?.focus()
      return
    }
    setNutritionErrors({})
    // Prevent a rapid double-click / double-tap from inserting the food twice.
    if (submittingEntryRef.current) return
    submittingEntryRef.current = true
    setSavingEntry(true)
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      if (editingEntry) {
        const { error } = await supabase.from('nutrition_log').update({
          food, calories: parseInt(calories), protein: parseInt(protein) || 0,
          carbs: parseInt(carbs) || 0, fat: parseInt(fat) || 0,
          serving_size: parseFloat(servingSize) || 100, serving_unit: servingUnit, meal
        }).eq('id', editingEntry.id)
        if (error) { console.error('Error updating:', error); showToast('Couldn\'t save that food. Try again.', 'error') }
        else { setEditingEntry(null); clearNutritionForm(); setNutritionExpanded(false); fetchEntries(); refreshNotifications() }
      } else {
        const { error } = await supabase.from('nutrition_log').insert([{
          food, calories: parseInt(calories), protein: parseInt(protein) || 0,
          carbs: parseInt(carbs) || 0, fat: parseInt(fat) || 0,
          serving_size: parseFloat(servingSize) || 100, serving_unit: servingUnit, meal,
          logged_date: selectedDate, user_id: currentSession.user.id,
          ...(addingToMeal ? { logged_meal_id: addingToMeal.id, logged_meal_name: addingToMeal.name } : {}),
        }])
        if (error) { console.error('Error saving:', error); showToast('Couldn\'t save that food. Try again.', 'error') }
        else { clearNutritionForm(); setNutritionExpanded(false); fetchEntries(); refreshNotifications() }
      }
    } finally {
      submittingEntryRef.current = false
      setSavingEntry(false)
    }
  }

  function clearNutritionForm() {
    setFood(''); setCalories(''); setProtein('')
    setCarbs(''); setFat(''); setServingSize('')
    setServingUnit('g'); setBaseNutrients(null)
    setBaseServingSize(null); setBaseServingLabel('')
    setMeal(mealForHour(new Date().getHours()))
    setAddingToMeal(null)
    setNutritionErrors({})
    setShowFoodResults(false); setFoodResults([])
  }

  // Load a logged row back into the add-food form, ready to log again.
  // Named and lifted out of the Re-log button because the long-press sheet
  // offers the same action: two copies of eight setState calls would drift the
  // first time a field was added to the form.
  function prefillFromEntry(entry) {
    setFood(entry.food); setCalories(entry.calories.toString())
    setProtein(entry.protein.toString()); setCarbs(entry.carbs.toString()); setFat(entry.fat.toString())
    setServingSize(entry.serving_size.toString()); setServingUnit(entry.serving_unit || 'g')
    setMeal(entry.meal || mealForHour(new Date().getHours()))
    // The row's macros are totals for its own serving, but rescaleServing
    // reads the base as per-100g (or per-serving), so convert first. Handing it
    // the totals as-is re-logged "1 serving · 402 kcal" as 4 kcal.
    // Size is parsed the same way rescaleServing parses it, so the round trip is exact.
    const measured = (entry.serving_unit || 'g') in unitConversions
    const perUnit = measured
      ? 100 / ((parseInt(entry.serving_size) || 100) * unitConversions[entry.serving_unit || 'g'])
      : 1 / (parseFloat(entry.serving_size) || 1)
    setBaseNutrients({
      calories: entry.calories * perUnit, protein: entry.protein * perUnit,
      carbs: entry.carbs * perUnit, fat: entry.fat * perUnit,
    })
    setBaseServingSize(measured ? null : 1)
    setBaseServingLabel(''); setEditingEntry(null); setNutritionExpanded(true)
  }

  function startEdit(entry) {
    setEditingEntry(entry)
    setFood(entry.food)
    setCalories(entry.calories.toString())
    setProtein(entry.protein.toString())
    setCarbs(entry.carbs.toString())
    setFat(entry.fat.toString())
    setServingSize(entry.serving_size.toString())
    setServingUnit(entry.serving_unit || 'g')
    setMeal(entry.meal || mealForHour(new Date().getHours()))
    setBaseNutrients(null)
    setBaseServingSize(null)
    setBaseServingLabel('')
    setNutritionExpanded(true)
  }

  async function deleteEntry(id) {
    const row = entries.find(e => e.id === id)
    if (!row) return
    setFeedback('')
    await deleteWithUndo({
      table: 'nutrition_log', match: { id }, rows: [row], label: row.food_name || 'Entry',
      refresh: () => { fetchEntries(); refreshNotifications() },
    })
  }

  async function getAIFeedback() {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/nutrition-coach`,
        { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` }, body: JSON.stringify({ entries }) }
      )
      const data = await response.json().catch(() => ({}))
      if (!response.ok || data.error) {
        showToast(data.error || 'Something went wrong. Please try again.', 'error', null, { haptic: false })
        return
      }
      setFeedback(data.message)
    } catch (error) {
      console.error('AI feedback error:', error)
      showToast('Something went wrong. Please try again.', 'error', null, { haptic: false })
    } finally {
      setLoading(false)
    }
  }

  // What a lookup fills in, emptied when a lookup fails. Otherwise a scan
  // that found a product followed by one that found nothing left the FIRST
  // product's calories and macros beside an empty name, one tap from being
  // logged as something else. The meal choice is left alone.
  function clearLookupFill() {
    setFood(''); setCalories(''); setProtein(''); setCarbs(''); setFat('')
    setServingSize(''); setServingUnit('g')
    setBaseNutrients(null); setBaseServingSize(null); setBaseServingLabel('')
  }

  async function lookupBarcode(barcode) {
    setLookupError('')
    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`)
      const data = await response.json()
      if (data.status === 0) { clearLookupFill(); setLookupError('Product not found.'); return }

      const nutrients = data.product.nutriments
      const hasServingData = nutrients['energy-kcal_serving'] != null

      let base
      if (hasServingData) {
        base = {
          calories: Math.round(nutrients['energy-kcal_serving'] || 0),
          protein: Math.round(nutrients['proteins_serving'] || 0),
          carbs: Math.round(nutrients['carbohydrates_serving'] || 0),
          fat: Math.round(nutrients['fat_serving'] || 0),
        }
        setBaseServingSize(1)
        setBaseServingLabel(data.product.serving_size || '1 serving')
        setServingSize('1')
        setServingUnit('serving')
      } else {
        base = {
          calories: Math.round(nutrients['energy-kcal_100g'] || 0),
          protein: Math.round(nutrients['proteins_100g'] || 0),
          carbs: Math.round(nutrients['carbohydrates_100g'] || 0),
          fat: Math.round(nutrients['fat_100g'] || 0),
        }
        setBaseServingSize(null)
        setBaseServingLabel('')
        setServingSize('100')
        setServingUnit('g')
      }

      setBaseNutrients(base)
      setFood(data.product.product_name || '')
      setCalories(base.calories.toString())
      setProtein(base.protein.toString())
      setCarbs(base.carbs.toString())
      setFat(base.fat.toString())
      setShowBarcodeInput(false)
      setBarcodeInput('')
    } catch { clearLookupFill(); setLookupError('Lookup failed.') }
  }

  // Weight functions
  async function fetchWeight() {
    const date = selectedDate
    const { data, error } = await supabase
      .from('weight_log')
      .select('*')
      .eq('logged_date', date)
      .order('created_at', { ascending: false })
      .limit(1)
    if (!(await dayGate.commit(date))) return
    if (error) { console.error(error); return }
    const row = data?.[0] ?? null
    if (row) { setSavedWeight(row); setWeight(row.weight.toString()); setWeightUnit(row.unit) }
    else { setSavedWeight(null); setWeight(''); setWeightUnit('lbs') }
  }

  async function saveWeight() {
    if (!weight) return
    const { data: { session: currentSession } } = await supabase.auth.getSession()

    const now = new Date()
    const weighed_at = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`

    if (savedWeight) {
      // source: 'manual' pins this value — a later device sync will not
      // overwrite it (enforced in apply_device_metrics, not here). external_id
      // is deliberately LEFT ALONE: it is the dedupe key, so clearing it would
      // make the next sync find no match and insert a duplicate of the row the
      // client just corrected.
      const { data: updated, error } = await supabase
        .from('weight_log')
        .update({ weight: parseFloat(weight), unit: weightUnit, weighed_at, source: 'manual' })
        .eq('id', savedWeight.id)
        .select()
        .single()
      if (error) { console.error(error); showToast('Couldn\'t save your weight. Try again.', 'error'); return false } else {
        // Health follows the edit for a weigh-in typed here; a scale's reading
        // stays as the scale recorded it (isTypedWeighIn).
        rewriteWeighInInHealth(savedWeight, updated).catch(err => console.error('Error updating weigh-in in Health:', err)).finally(() => { fetchWeight(); bumpRecent() })
      }
    } else {
      const { data: inserted, error } = await supabase
        .from('weight_log')
        .insert([{
          weight: parseFloat(weight),
          unit: weightUnit,
          logged_date: selectedDate,
          user_id: currentSession.user.id,
          weighed_at,
        }])
        .select()
        .single()
      if (error) { console.error(error); showToast('Couldn\'t save your weight. Try again.', 'error'); return false } else {
        writeWeighInToHealth(inserted).catch(err => console.error('Error writing weigh-in to Health:', err)).finally(() => { fetchWeight(); bumpRecent() })
      }
    }
    // The editor is a sheet now (Today redesign): it closes on success only.
    return true
  }

  async function deleteWeight() {
    if (!savedWeight) return
    await deleteWithUndo({
      table: 'weight_log', match: { id: savedWeight.id }, rows: [savedWeight], label: 'Weight',
      refresh: fetchWeight,
    })
  }


  // Cardio functions
  async function fetchCardioEntries() {
    const date = selectedDate
    const { data, error } = await supabase.from('cardio_log').select('*')
      .eq('logged_date', date).order('created_at', { ascending: true })
    if (!(await dayGate.commit(date))) return
    if (error) console.error(error)
    else setCardioEntries(data)
  }

  async function logCardio() {
    if (!duration) return
    const { data: { session: currentSession } } = await supabase.auth.getSession()

    if (editingCardio) {
      const { error } = await supabase.from('cardio_log').update({
        exercise_type: exerciseType,
        // An unchanged name keeps the row's own classification: an imported
        // "Martial Arts" knows it is cardio, and the picker's short list
        // should not get a say in that.
        counts_as_cardio: exerciseType === editingCardio.exercise_type
          ? editingCardio.counts_as_cardio !== false
          : !NON_CARDIO_TYPES.has(exerciseType),
        duration: parseInt(duration),
        calories_burned: parseInt(caloriesBurned) || null,
        avg_heart_rate: parseInt(avgHeartRate) || null,
        source: 'manual', // pins the edit against later syncs; see saveWeight
      }).eq('id', editingCardio.id)
      if (error) { console.error(error); showToast('Couldn\'t save your workout. Try again.', 'error') }
      else { setEditingCardio(null); setDuration(''); setCaloriesBurned(''); setAvgHeartRate(''); fetchCardioEntries(); bumpRecent() }
    } else {
      const { error } = await supabase.from('cardio_log').insert([{
        exercise_type: exerciseType, duration: parseInt(duration),
        counts_as_cardio: !NON_CARDIO_TYPES.has(exerciseType),
        calories_burned: parseInt(caloriesBurned) || null,
        avg_heart_rate: parseInt(avgHeartRate) || null,
        logged_date: selectedDate, user_id: currentSession.user.id
      }])
      if (error) { console.error(error); showToast('Couldn\'t save your workout. Try again.', 'error') }
      else { setDuration(''); setCaloriesBurned(''); setAvgHeartRate(''); fetchCardioEntries(); bumpRecent() }
    }
  }

  async function deleteCardio(id) {
    const row = cardioEntries.find(e => e.id === id)
    if (!row) return
    await deleteWithUndo({
      table: 'cardio_log', match: { id }, rows: [row], label: row.exercise_type || 'Workout',
      refresh: fetchCardioEntries,
    })
  }

  function startEditCardio(entry) {
    setEditingCardio(entry)
    setExerciseType(entry.exercise_type)
    setDuration(entry.duration.toString())
    setCaloriesBurned(entry.calories_burned?.toString() || '')
    setAvgHeartRate(entry.avg_heart_rate?.toString() || '')
    setCardioExpanded(true)
  }

  // Steps functions
  async function fetchSteps() {
    if (!session?.user?.id) return

    const date = selectedDate
    const { data, error } = await supabase.from('steps_log').select('*')
      .eq('user_id', session.user.id)
      .eq('logged_date', date)
      .maybeSingle()
    if (!(await dayGate.commit(date))) return
    if (error) { console.error(error); return }
    if (data) { setSavedSteps(data); setSteps(data.steps.toString()); setDistance(data.distance?.toString() || '') }
    else { setSavedSteps(null); setSteps(''); setDistance('') }
  }

  async function saveSteps() {
    if (!steps) return
    const { data: { session: currentSession } } = await supabase.auth.getSession()

    const { error } = await supabase
      .from('steps_log')
      .upsert(
        {
          ...(savedSteps ? { id: savedSteps.id } : {}),
          user_id: currentSession.user.id,
          logged_date: selectedDate,
          steps: parseInt(steps),
          distance: parseFloat(distance) || null,
          // Typing a step count claims the day: this upsert deliberately
          // overwrites a device-synced value, and marking it manual stops any
          // later sync from taking it back. See saveWeight.
          source: 'manual',
        },
        { onConflict: 'user_id,logged_date' }
      )

    if (error) {
      console.error(error)
      showToast('Couldn\'t save your steps. Try again.', 'error')
      return false
    }
    fetchSteps()
    bumpRecent()
    return true
  }

  async function deleteSteps() {
    if (!savedSteps) return
    await deleteWithUndo({
      table: 'steps_log', match: { id: savedSteps.id }, rows: [savedSteps], label: 'Steps',
      refresh: fetchSteps,
    })
  }


  async function fetchLastMeasured() {
    if (!session?.user?.id) return
    const { data } = await supabase.from('body_measurements').select('logged_date')
      .eq('user_id', session.user.id).order('logged_date', { ascending: false }).limit(1).maybeSingle()
    setLastMeasuredIso(data?.logged_date ?? null)
  }

  async function fetchMeasurements() {
    if (!session?.user?.id) return
    const date = selectedDate
    const { data, error } = await supabase.from('body_measurements').select('*')
      .eq('user_id', session.user.id).eq('logged_date', date).maybeSingle()
    if (!(await dayGate.commit(date))) return
    if (error) { console.error(error); return }
    if (data) {
      setSavedMeas(data)
      setMeas({
        unit: data.unit || 'in',
        neck: data.neck?.toString() || '', chest: data.chest?.toString() || '',
        waist: data.waist?.toString() || '', hips: data.hips?.toString() || '',
        arm: data.arm?.toString() || '', thigh: data.thigh?.toString() || '',
      })
      setMeasExpanded(false)
    } else {
      setSavedMeas(null)
      setMeas({ unit: meas.unit, neck: '', chest: '', waist: '', hips: '', arm: '', thigh: '' })
      setMeasExpanded(false)
    }
  }

  async function saveMeasurements() {
    const sites = MEASUREMENT_SITES.map(s => s.key)
    if (!sites.some(k => meas[k] !== '')) return // nothing entered
    const { data: { session: cs } } = await supabase.auth.getSession()
    const row = { user_id: cs.user.id, logged_date: selectedDate, unit: meas.unit }
    sites.forEach(k => { row[k] = meas[k] === '' ? null : parseFloat(meas[k]) })
    const { error } = await supabase.from('body_measurements').upsert(row, { onConflict: 'user_id,logged_date' })
    if (error) { console.error(error); showToast('Couldn\'t save measurements. Try again.', 'error'); return }
    setMeasExpanded(false)
    fetchMeasurements()
    fetchLastMeasured()
  }

  async function deleteMeasurements() {
    if (!savedMeas) return
    await deleteWithUndo({
      table: 'body_measurements', match: { id: savedMeas.id }, rows: [savedMeas], label: 'Measurements',
      refresh: () => { fetchMeasurements(); fetchLastMeasured() },
    })
  }


  const totalCalories = entries.reduce((s, e) => s + (e.calories || 0), 0)
  const totalProtein = entries.reduce((s, e) => s + (e.protein || 0), 0)
  const totalCarbs = entries.reduce((s, e) => s + (e.carbs || 0), 0)
  const totalFat = entries.reduce((s, e) => s + (e.fat || 0), 0)

  // The panel at the top of the page (components/TodayPanel).
  // The content's day (contentDate), not the selected one: it changes only
  // while the content is hidden. The title's day type follows the press.
  const dayTargets = targetsOnDay(targets, targetOn, contentDate)
  const titleTargets = targetsOnDay(targets, targetOn, selectedDate)
  const isTodayView = contentDate === toLocalDateString(new Date())
  // Which activity tiles show (reel polish): a coached client sees only what
  // the coach turned on or the client logs; everyone else sees all three.
  const show = activityVisibility({
    coached: coachedClient, targets, dayTargets, recent,
    onDay: { cardio: cardioEntries.some(countsAsCardio), steps: savedSteps != null, weight: savedWeight != null },
  })
  // Not known yet: the coach read, the targets, or (coached) the 14-day read.
  // The skeleton holds until then, so a tile never shows and then goes.
  const tilesSettled = coachSettledFor === (profile?.role ?? null)
    && (!coachedClient || (targetsSettled && recent !== undefined))
  const panelCells = todayCells({
    totals: { calories: totalCalories, protein: totalProtein, carbs: totalCarbs, fat: totalFat },
    targets: dayTargets,
    hideCalories,
    cardioMinutes: cardioEntries.filter(countsAsCardio).reduce((sum, e) => sum + (e.duration || 0), 0),
    steps: savedSteps ? savedSteps.steps : null,
    weight: savedWeight,
    show,
    coached: coachedClient,
    // "Last Dec 6" only on today: on an earlier day it could name a weigh-in
    // that had not happened yet.
    lastWeighIn: isTodayView ? (recent?.lastWeighIn ?? null) : null,
    isToday: isTodayView,
    // false only when the 14-day read succeeded and found no weigh-in.
    recentWeight: recent?.weight ?? null,
  })
  // The link row: whatever is hidden can still be logged from Today, in the
  // fixed order Log a workout, Log steps, Log weight.
  const moreLinks = [
    !show.cardio && { key: 'cardio', label: REEL_TODAY.workoutLink },
    !show.steps && { key: 'steps', label: REEL_TODAY.stepsLink },
    !show.weight && { key: 'weight', label: REEL_TODAY.weightLink },
  ].filter(Boolean)

  // Today redesign: Activity and Workouts are ONE section (founder decision
  // 2026-12-10). The tiles act as its chart and each session is listed under
  // them. It renders when a tile shows or the day has a session; a solo user
  // always has it (all three tiles). When it renders, its "+ Log" header
  // button replaces the link row's "Log a workout" (design-verdict decision 4).
  const activityTiles = [...panelCells.activity].sort((a, b) => TILE_ORDER.indexOf(a.key) - TILE_ORDER.indexOf(b.key))
  const activityShown = activityTiles.length > 0 || cardioEntries.length > 0
  const activityLinks = activityShown ? moreLinks.filter(l => l.key !== 'cardio') : moreLinks

  // The workout form, fresh. (An open edit is dropped, as Cancel does.)
  function openWorkoutForm() {
    setEditingCardio(null); setDuration(''); setCaloriesBurned(''); setAvgHeartRate('')
    setCardioExpanded(true)
  }
  // A tile or a link opens its editor in a sheet: Steps and Weight their own,
  // Cardio the workout form (the same one the header's "+ Log" opens).
  function openEditor(key) {
    if (key === 'cardio') openWorkoutForm()
    else setOpenSection(key)
  }
  const openFromLink = openEditor
  // Closing a Steps or Weight sheet without saving puts the field back to what
  // is logged, so a half-typed number never waits for the next open.
  function closeEditor() {
    const was = openSection
    setOpenSection(null)
    if (was === 'weight') fetchWeight()
    if (was === 'steps') fetchSteps()
  }
  // The page is named for its day: "Today", or the day the strip moved to.
  // (No date line under it: founder 2026-12-11, the strip already shows it.)
  const dayTitle = dayTitleOf(selectedDate)

  // One canonical control style for the whole app (src/components/ui/Field.jsx).
  const inputStyle = controlStyle

  const iconBtnStyle = {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '4px 6px', fontSize: 'var(--text-base)', color: 'var(--color-muted)'
  }
  // The phone's one row control. The glyph is the same size as before, but
  // the press area is 44x44 (Apple's floor). Negative margins give the extra
  // area back, so the row's height and the glyph's position do not move.
  const moreBtnStyle = {
    ...iconBtnStyle, color: 'var(--color-text-dim)', width: 44, height: 44, padding: 0, margin: '-8px -8px -8px -8px',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  }

  // A labelled number field with its unit inside the box, as Add food's
  // macros (QA 7): the suffix is aria-hidden, so the unit rides in the
  // field's accessible name instead ("Duration, min").
  const unitField = (text, unit, { value, onChange, inputMode, placeholder, style, key } = {}) => fieldLabel(text, (
    <span className="af-unit-box">
      <input
        type="number"
        inputMode={inputMode}
        aria-label={`${text}, ${unit}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...inputStyle, paddingRight: unit.length > 2 ? 'calc(var(--space-32) + var(--space-16))' : 'var(--space-32)' }}
      />
      <span className="af-unit-suffix" aria-hidden="true">{unit}</span>
    </span>
  ), { ...style, key })

  // Saved meals' rename and delete: a 44x44 press area (QA 15). The -10px
  // top and bottom give the height back so the row does not grow; -4px each
  // side makes two neighbours meet across the row's 8px gap, not overlap.
  const savedIconStyle = {
    width: 44, height: 44, padding: 0, margin: '-10px -4px', justifyContent: 'center', flexShrink: 0,
  }

  // A form field with its name ABOVE it: a real <label>, so tapping it
  // focuses the field and a screen reader reads it.
  const fieldLabel = (text, input, { key, ...style } = {}) => (
    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', minWidth: 0, ...style }}>
      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>{text}</span>
      {input}
    </label>
  )

  // The workout and measurements sheets close from the header X, the
  // backdrop and the footer's Cancel alike.
  const closeWorkout = () => { setCardioExpanded(false); if (editingCardio) { setEditingCardio(null); setDuration(''); setCaloriesBurned(''); setAvgHeartRate('') } }
  const closeMeasurements = () => { setMeasExpanded(false); fetchMeasurements() }

  // Meal slots that already exist on this day (the only valid move targets — you
  // can't slide an item into a category that was never created).
  const presentMealSlots = groupEntriesByMeal(entries).map(g => g.key)

  // Suggested meals inline: each EMPTY slot of the day being viewed shows the
  // coach's suggestions for it that match the day's type (ux.md §5), only in
  // the diary's resting mode and only once the day has loaded, so nothing pops
  // in. The add-food and copy forms are sheets now, so they no longer hide the
  // slots behind them.
  const liveDayTypeNames = (targets?.day_plans || []).map(p => p?.name).filter(Boolean)
  const suggestionSlots = (!selectMode && !pageLoading)
    ? inlineForSlots(entries, suggestions, { dayType: dayTargets?.day_type ?? null, liveNames: liveDayTypeNames, activeCoachId })
    : []
  const SLOT_ORDER = [...MEALS.map(m => m.key), 'other']
  const diarySlots = [
    ...groupEntriesByMeal(entries),
    ...suggestionSlots.map(sl => ({ key: sl.key, label: sl.label, suggest: sl })),
  ].sort((a, b) => SLOT_ORDER.indexOf(a.key) - SLOT_ORDER.indexOf(b.key))
  // Saved meals modal groups: the coach's suggestions above the client's own.
  const sortedSuggestions = sortSuggestions(suggestions)
  const currentCoachSuggestions = activeCoachId ? sortedSuggestions.filter(x => x.coach_id === activeCoachId) : []
  const pastCoachSuggestions = sortedSuggestions.filter(x => !activeCoachId || x.coach_id !== activeCoachId)
  const savedCount = savedMeals.length + suggestions.length
  // The Saved meals sheet's mode: the shipped "Log to:" picker from the page,
  // or straight into the Add food sheet's meal (utils/savedMealsTarget).
  const savedMode = savedMealsMode(savedOrigin, meal)
  function openSavedMeals(origin) {
    setSavedOrigin(origin)
    setLogPickId(null)
    setShowSavedMeals(true)
  }
  function openSavedAtCoach() {
    openSavedMeals(SAVED_FROM_PAGE)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const body = savedMealsBodyRef.current
      const head = body?.querySelector('[data-saved-group]')
      head?.scrollIntoView({ block: 'start' })
      head?.parentElement?.querySelector('[data-saved-coach-log]')?.focus()
    }))
  }
  // Log from the Saved meals sheet. From inside Add food, a successful log
  // closes BOTH sheets: the saved meal was the food being added, and a
  // half-empty Add food form left open invites a duplicate. On error both
  // stay open (the shipped toast says why).
  async function logFromSaved(kind, item, slot) {
    const ok = kind === 'suggestion' ? await logSuggestion(item, slot) : await logSavedMeal(item, slot)
    if (ok && savedMode.closeAddFood) {
      setNutritionExpanded(false); setEditingEntry(null); clearNutritionForm()
    }
  }
  // Open the Add food sheet on a meal: the slot's "Add food to this meal", or
  // the pinned "Log food" (meal by the hour).
  function openAddFoodFor(mealKey) {
    clearNutritionForm()
    setEditingEntry(null)
    if (mealKey) setMeal(mealKey)
    setShowCopyPanel(false)
    setNutritionExpanded(true)
    revealWhenReady(() => foodInputRef.current)
  }
  function closeAddFood() {
    setNutritionExpanded(false); setEditingEntry(null); clearNutritionForm()
    setShowScanner(false); setShowBarcodeInput(false); setLookupError('')
  }
  function openCopyDay() {
    // Default to yesterday (the usual "copy yesterday's meals") so the field
    // isn't blank and its entries load immediately.
    const y = toLocalDateString(new Date(Date.now() - 86400000))
    setCopyEntries([]); setSelectedCopyIds(new Set())
    setCopyFromDate(y); fetchCopyEntries(y)
    setShowCopyPanel(true)
  }
  function closeCopyDay() {
    setShowCopyPanel(false); setCopyEntries([]); setSelectedCopyIds(new Set()); setCopyFromDate('')
  }
  // "Add food to this meal" under each slot: type-only, muted (~5:1, polish
  // pass), with a 44px press area. It opens Add food with this meal chosen.
  const slotAddRow = (group) => MEALS.some(m => m.key === group.key) && (
    <button
      type="button"
      className="diary-add ds-control"
      aria-label={`Add food to ${group.label}`}
      onClick={() => openAddFoodFor(group.key)}
    >
      <Icon name="plus" size={14} strokeWidth={2} /> Add food to this meal
    </button>
  )
  const slotLabel = (k) => MEALS.find(m => m.key === k)?.label ?? 'Other'
  // A slot's total on the right of its heading, only when it adds something:
  // over a single item it repeats that item's own number. With calories hidden
  // by the coach it is the slot's protein instead (design-verdict blocker 1).
  const slotTotal = (group) => {
    if (groupLoggedMeals(group.entries).length <= 1) return null
    if (!hideCalories) return `${Number(group.calories || 0).toLocaleString()} kcal`
    return `${group.entries.reduce((s, e) => s + (e.protein || 0), 0)}g P`
  }

  // One session row in the Activity card: title, minutes on the right, the
  // detail line under it (kcal, heart rate, distance, source), and the
  // actions: one "…" on a phone (the sheet a hold also opens), pencil and
  // trash on a desktop. `first` drops the hairline above it.
  function renderMetricRow({ key, title, sub, value, first = false, onEdit, onDelete }) {
    const openSheet = () => setSheet({
      title,
      actions: [
        { label: 'Edit', icon: 'pencil', onSelect: onEdit },
        { label: 'Delete', icon: 'trash', destructive: true, onSelect: onDelete },
      ],
    })
    return (
      <div key={key} {...bindLongPress(openSheet)} className={`long-pressable session-row${first ? ' is-first' : ''}`}>
        <p className="session-title">{title}</p>
        <span className="session-value tnum">{value}</span>
        <div data-no-longpress className="session-actions">
          {isMobile ? (
            <button onClick={openSheet} style={{ ...moreBtnStyle, margin: '-22px -8px' }} aria-label={`Actions for ${title}`}><Icon name="more" size={20} /></button>
          ) : (
            <>
              <button onClick={onEdit} style={iconBtnStyle} aria-label={`Edit ${title}`}><Icon name="pencil" /></button>
              <button onClick={onDelete} style={{ ...iconBtnStyle, color: 'var(--color-error)' }} aria-label={`Delete ${title}`}><Icon name="trash" /></button>
            </>
          )}
        </div>
        <p className="session-sub">{sub}</p>
      </div>
    )
  }

  // A synced value names its device; a hand-logged one says nothing, because
  // "Logged by hand" on every row of every client without a device is noise.
  const sourceOf = (row) => (row?.source && row.source !== 'manual' ? METRIC_SOURCES[row.source] : null)

  // The sheets, built in one place because two gestures open each: the row's
  // `more` button, and a hold released without moving (handleDiaryDragEnd).
  // No "Move to another meal": on a phone the row itself moves (hold, then
  // drag), and a food can also change meal in Edit, which is the route for
  // anyone who cannot drag (VoiceOver, switch control).
  function foodSheet(entry) {
    return {
      title: entry.food,
      actions: [
        { label: 'Re-log', icon: 'repeat', onSelect: () => prefillFromEntry(entry) },
        { label: 'Edit', icon: 'pencil', onSelect: () => startEdit(entry) },
        { label: 'Delete', icon: 'trash', destructive: true, onSelect: () => deleteEntry(entry.id) },
      ],
      note: 'Hold and drag a row to move it to another meal.',
    }
  }
  function mealSheet(item) {
    return {
      title: item.name,
      actions: [
        { label: 'Repeat meal', icon: 'repeat', onSelect: () => repeatLoggedMeal(item) },
        { label: 'Save as a reusable meal', icon: 'utensils', onSelect: () => saveContainerAsMeal(item) },
        { label: 'Delete meal', icon: 'trash', destructive: true, onSelect: () => deleteLoggedMeal(item.id) },
      ],
    }
  }

  function measSheet() {
    return {
      title: 'Measurements',
      actions: [
        { label: 'Edit', icon: 'pencil', onSelect: () => setMeasExpanded(true) },
        { label: 'Delete', icon: 'trash', destructive: true, onSelect: deleteMeasurements },
      ],
    }
  }

  // A single food entry row — selectable in select mode, with re-log/edit/delete
  // otherwise. Reused for loose foods and for the children inside a meal.
  // inMeal: a child of a logged-meal container — no per-row move (the whole
  // container moves together).
  function renderFoodEntry(entry, inMeal = false, drag = null) {
    const checked = selectedIds.has(entry.id)
    const currentSlot = entry.meal || 'other'
    const moveTargets = inMeal ? [] : presentMealSlots.filter(k => k !== currentSlot)
    const moveOpen = moveItemId === entry.id
    // A draggable row lifts on touch instead of opening the menu at 500ms;
    // the drag decides on release (handleDiaryDragEnd). A row inside a meal
    // is not draggable and keeps the plain hold-for-menu.
    const entryPress = selectMode ? {} : bindLongPress(() => setSheet(foodSheet(entry)), drag ? { touch: 'lift' } : undefined)
    return (
      <div key={entry.id} ref={drag?.setNodeRef} style={drag?.dragStyle}>
       <div
        {...entryPress}
        {...(selectMode ? {} : drag?.rowProps)}
        className="long-pressable food-row"
        role={selectMode ? 'checkbox' : undefined}
        aria-checked={selectMode ? checked : undefined}
        tabIndex={selectMode ? 0 : undefined}
        onKeyDown={selectMode ? (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleSelect(entry.id) } } : undefined}
        onClick={(e) => {
          // The hook's onClick swallows the click the browser synthesises after
          // a hold, so the row's own tap does not fire behind the open sheet.
          entryPress.onClick?.(e)
          if (!e.defaultPrevented && selectMode) toggleSelect(entry.id)
        }}
        style={{ cursor: selectMode ? 'pointer' : 'default' }}
      >
        {selectMode && (
          <span className={`food-check${checked ? ' is-on' : ''}`} aria-hidden="true">{checked && <Icon name="check" size={14} strokeWidth={3} />}</span>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="food-name">{entry.food}</p>
          <p className="log-macro-line food-meta">
            {formatServing(entry.serving_size, entry.serving_unit)}
            {` · ${entry.protein || 0}g P · ${entry.carbs || 0}g C · ${entry.fat || 0}g F`}
          </p>
        </div>
        {!hideCalories && (
          <span className="food-kcal tnum">{Number(entry.calories || 0).toLocaleString()} kcal</span>
        )}
        {/* A phone gets one control, not four: the same sheet the long press
            opens. A desktop keeps all four. */}
        {!selectMode && isMobile && (
          <div data-no-longpress style={{ flexShrink: 0 }}>
            <button onClick={() => setSheet(foodSheet(entry))} style={moreBtnStyle} aria-label={`Actions for ${entry.food}`}><Icon name="more" size={20} /></button>
          </div>
        )}
        {!selectMode && !isMobile && (
          <div data-no-longpress style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
            <button onClick={() => prefillFromEntry(entry)} style={{ ...iconBtnStyle, fontSize: 'var(--text-body)' }} aria-label={`Re-log ${entry.food}`}><Icon name="repeat" /></button>
            {moveTargets.length > 0 && (
              <button {...drag?.handleProps} onClick={() => setMoveItemId(moveOpen ? null : entry.id)} style={{ ...iconBtnStyle, fontSize: 'var(--text-body)', letterSpacing: '-2px', touchAction: 'none', cursor: 'grab', color: moveOpen ? 'var(--color-primary)' : 'var(--color-muted)' }} aria-label="Move to another meal"><Icon name="grip" /></button>
            )}
            <button onClick={() => startEdit(entry)} style={iconBtnStyle} aria-label="Edit entry"><Icon name="pencil" /></button>
            <button onClick={() => deleteEntry(entry.id)} style={{ ...iconBtnStyle, color: 'var(--color-error)' }} aria-label="Delete entry"><Icon name="trash" /></button>
          </div>
        )}
       </div>
        {!selectMode && moveOpen && moveTargets.length > 0 && (
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap', alignItems: 'center', padding: '0 0 10px' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Move to:</span>
            {moveTargets.map(k => (
              <Pill key={k} onClick={() => moveEntryToMeal(entry.id, k)}>{slotLabel(k)}</Pill>
            ))}
          </div>
        )}
      </div>
    )
  }

  // What follows the finger: the row's name and its one key number, on a
  // raised surface. Deliberately not the whole row -- no actions, no macro
  // line -- because nothing on it can be pressed mid-drag.
  function renderDragPreview(item) {
    const isMeal = item.type === 'meal'
    const title = isMeal ? item.name : item.entry.food
    const sub = isMeal
      ? `${item.entries.length} item${item.entries.length === 1 ? '' : 's'}${hideCalories ? '' : ` · ${item.calories} kcal`}`
      : `${formatServing(item.entry.serving_size, item.entry.serving_unit)}${hideCalories ? '' : ` · ${item.entry.calories} kcal`}`
    return (
      <div style={{
        background: 'var(--color-surface)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-dropdown)',
        padding: 'var(--space-10) var(--space-12)', transform: 'scale(1.03)', cursor: 'grabbing',
      }}>
        <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: 'var(--text-base)' }}>{title}</p>
        <p style={{ fontSize: 'var(--text-sm)', marginTop: '2px' }}>{sub}</p>
      </div>
    )
  }

  // A logged meal rendered as one collapsible container item: name and item
  // count, kcal on the right, a chevron that turns as it opens, then "…".
  function renderLoggedMeal(item, drag = null) {
    const open = expandedMeals.has(item.id)
    const currentSlot = item.entries[0]?.meal || 'other'
    const moveTargets = presentMealSlots.filter(k => k !== currentSlot)
    const moveOpen = moveItemId === item.id
    const mealPress = bindLongPress(() => setSheet(mealSheet(item)), drag ? { touch: 'lift' } : undefined)
    const protein = item.entries.reduce((s, e) => s + (e.protein || 0), 0)
    const count = `${item.entries.length} item${item.entries.length === 1 ? '' : 's'}`
    return (
      <div key={item.id} ref={drag?.setNodeRef} style={drag?.dragStyle}>
        <div {...mealPress} {...drag?.rowProps} className="long-pressable food-row">
          <button
            type="button"
            onClick={() => toggleMealExpand(item.id)}
            data-meal-toggle={item.id}
            aria-expanded={open}
            aria-label={`${open ? 'Collapse' : 'Expand'} ${item.name}`}
            className="meal-toggle ds-control"
          >
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className="food-name" style={{ display: 'block' }}>{item.name}</span>
              <span className="log-macro-line food-meta" style={{ display: 'block' }}>{hideCalories ? `${count} · ${protein}g P` : count}</span>
            </span>
            {!hideCalories && <span className="food-kcal tnum">{Number(item.calories || 0).toLocaleString()} kcal</span>}
            <Icon name="down" size={16} className={`meal-chev${open ? ' is-open' : ''}`} />
          </button>
          {isMobile ? (
            <div data-no-longpress style={{ flexShrink: 0 }}>
              <button onClick={() => setSheet(mealSheet(item))} style={moreBtnStyle} aria-label={`Actions for ${item.name}`}><Icon name="more" size={20} /></button>
            </div>
          ) : (
            <div data-no-longpress style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
              <button onClick={() => repeatLoggedMeal(item)} style={{ ...iconBtnStyle, fontSize: 'var(--text-body)' }} aria-label="Repeat meal"><Icon name="repeat" /></button>
              <button onClick={() => saveContainerAsMeal(item)} style={{ ...iconBtnStyle, display: 'inline-flex', alignItems: 'center' }} aria-label="Save as a reusable meal"><Icon name="bookmark" /></button>
              {moveTargets.length > 0 && (
                <button {...drag?.handleProps} onClick={() => setMoveItemId(moveOpen ? null : item.id)} style={{ ...iconBtnStyle, fontSize: 'var(--text-body)', letterSpacing: '-2px', touchAction: 'none', cursor: 'grab', color: moveOpen ? 'var(--color-primary)' : 'var(--color-muted)' }} aria-label="Move to another meal"><Icon name="grip" /></button>
              )}
              <button onClick={() => deleteLoggedMeal(item.id)} style={{ ...iconBtnStyle, color: 'var(--color-error)' }} aria-label="Delete meal"><Icon name="trash" /></button>
            </div>
          )}
        </div>
        {moveOpen && moveTargets.length > 0 && (
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap', alignItems: 'center', padding: '0 0 10px' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Move to:</span>
            {moveTargets.map(k => (
              <Pill key={k} onClick={() => moveLoggedMealToMeal(item, k)}>{slotLabel(k)}</Pill>
            ))}
          </div>
        )}
        <Reveal open={open}>
          <div style={{ paddingLeft: 'var(--space-16)' }}>
            {item.entries.map(e => renderFoodEntry(e, true))}
            <button onClick={() => addToMeal(item)} className="diary-add ds-control">
              <Icon name="plus" size={14} strokeWidth={2} /> Add food to {item.name}
            </button>
          </div>
        </Reveal>
      </div>
    )
  }

  // ---- Pieces of the page --------------------------------------------------

  // The Saved meals + Log food pair: pinned above the island below 1280, in
  // the Nutrition header from 1280 (design-verdict changes 12, 16). Saved
  // meals is muted (never outline), Log food the one filled green on the page.
  const savedBtn = savedCount > 0 && (
    <Button variant="muted" size={isWide ? 'sm' : 'md'} className="today-pin" onClick={(e) => { savedFrom.current = e.currentTarget; openSavedMeals(SAVED_FROM_PAGE) }} ariaLabel={`Saved meals, ${savedCount}`}>
      <Icon name="bookmark" /> Saved meals <span className="today-pin-count">({savedCount})</span>
    </Button>
  )
  const logFoodBtn = (
    <Button variant="primary" size={isWide ? 'sm' : 'md'} className="today-pin today-pin-accent" onClick={(e) => { addFoodFrom.current = e.currentTarget; openAddFoodFor(null) }}>
      <Icon name="plus" strokeWidth={2} /> Log food
    </Button>
  )
  // Placeholders only on the first load: after that a day change keeps the
  // page (and this bar) in place and slides the content across instead.
  const showPinnedBar = !isWide && !selectMode && tabActive && loadedDate !== null && tilesSettled
  useEffect(() => {
    if (!showPinnedBar) return undefined
    document.body.classList.add('has-today-bar')
    return () => document.body.classList.remove('has-today-bar')
  }, [showPinnedBar])

  // A glass chip: a small control sitting on the ambient layer takes the glass
  // card fill and edge (B4), never a thinner white. Solid: the shipped control.
  const chipStyle = {
    backgroundColor: 'var(--today-chip-bg)', border: '1px solid var(--today-chip-bd)', borderTopColor: 'var(--today-chip-bd-top)',
  }
  const sectionLog = (ariaLabel, onClick) => (
    <Button variant="muted" size="sm" ariaLabel={ariaLabel} onClick={onClick} style={chipStyle}>
      <Icon name="plus" strokeWidth={2} /> Log
    </Button>
  )

  const canAI = entries.length > 0 && profile?.role !== 'client'
  const dayHintCopy = coachFirst ? firstWeekCopy.client.today.dayCompleteHint(coachFirst) : firstWeekCopy.client.today.dayCompleteHintNoName

  // The diary footer, on ONE line (founder, round 4). Coached: Copy day, then
  // Mark day complete. Solo: AI, Copy day, Mark day complete; below 768 the AI
  // and Copy buttons are icon-only so the row fits at 320. Mark is always last
  // and takes the rest of the row on a phone. Hidden on an empty day, as
  // shipped, so the row is Copy day alone.
  const diaryFooter = (
    <div className="diary-foot-wrap">
      <div className={`diary-foot${canAI ? ' is-solo' : ''}`}>
        {canAI && hasSoloPremium && (
          <Button
            onClick={getAIFeedback}
            variant="ai"
            size="sm"
            loading={loading}
            className="diary-foot-btn diary-foot-iconic"
            ariaLabel={loading ? 'Analyzing' : 'Get AI feedback'}
            aria-busy={loading || undefined}
          >
            {!loading && <Icon name="sparkle" />}<span className="diary-foot-label">Get AI feedback</span>
          </Button>
        )}
        <Button
          onClick={openCopyDay}
          variant="muted"
          size="sm"
          className={`diary-foot-btn${canAI ? ' diary-foot-iconic' : ''}`}
          ariaLabel="Copy day"
          aria-haspopup="dialog"
        >
          <Icon name="copy" /><span className="diary-foot-label">Copy day</span>
        </Button>
        {entries.length > 0 && (
          <Button
            onClick={toggleDayComplete}
            variant={dayComplete ? 'primary' : 'muted'}
            size="sm"
            loading={dayCompleteSaving}
            className="diary-foot-btn diary-foot-mark"
            ariaLabel={dayComplete ? 'Day complete. Tap to undo' : undefined}
            aria-pressed={dayComplete}
            aria-describedby={dayHint ? 'day-complete-hint' : undefined}
          >
            <Icon name="check" className="diary-foot-check" />{dayComplete ? 'Day complete' : 'Mark day complete'}
          </Button>
        )}
      </div>
      {/* Until it has been used once: the coach sees it. Derived from
          day_complete rows, no stored flag. */}
      {entries.length > 0 && dayHint && (
        <p id="day-complete-hint" className="day-complete-hint">{dayHintCopy}</p>
      )}
      {canAI && !hasSoloPremium && <SoloUpgrade feature="AI nutrition feedback" compact />}
      {/* The AI result sits in the card under the row, after a hairline: a
          bordered box inside the card would be a nested surface (A1). */}
      <div role="status" aria-live="polite">
        {feedback && profile?.role !== 'client' && (
          <div className="diary-ai">
            <p>{feedback}</p>
            <Button onClick={() => setFeedback('')} variant="ghost" size="sm">Clear</Button>
          </div>
        )}
      </div>
    </div>
  )

  // Food entries, grouped by meal. Empty slots with a coach's suggested meal
  // render too (ux.md U4). Groups are separated by a hairline; rows are not.
  const diaryGroups = selectMode ? (
    groupEntriesByMeal(entries).map(group => (
      <div key={group.key} className="diary-group">
        <div className="diary-group-head">
          <span className="diary-eyebrow">{group.label}</span>
          {slotTotal(group) && <span className="diary-total tnum">{slotTotal(group)}</span>}
        </div>
        {group.entries.map(entry => renderFoodEntry(entry))}
      </div>
    ))
  ) : (
    <div onClickCapture={(e) => { if (Date.now() < suppressClickUntil.current) { e.preventDefault(); e.stopPropagation() } }}>
    <DndContext
      sensors={dndSensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDiaryDragStart}
      onDragMove={handleDiaryDragMove}
      onDragCancel={() => { setDragItem(null); setDragLifted(false) }}
      onDragEnd={handleDiaryDragEnd}
    >
      {diarySlots.map(group => (
        <div key={group.key} className="diary-group">
          <DroppableMeal slot={group.key} target={dragLifted && !!dragItem && itemSlot(dragItem) !== group.key}>
            {group.suggest ? (
              <SuggestionSlot
                slot={group.suggest}
                past={!activeCoachId}
                hideCalories={hideCalories}
                loggingId={loggingMealId}
                onLog={(sg) => logSuggestion(sg, group.key)}
                onMore={openSavedAtCoach}
                addButton={null}
              />
            ) : (
              <>
                <div className="diary-group-head">
                  <span className="diary-eyebrow">{group.label}</span>
                  {slotTotal(group) && <span className="diary-total tnum">{slotTotal(group)}</span>}
                </div>
                {groupLoggedMeals(group.entries).map(item => item.type === 'meal'
                  ? <DraggableItem key={item.id} id={item.id} item={item} lifted={dragLifted}>{d => renderLoggedMeal(item, d)}</DraggableItem>
                  : <DraggableItem key={item.entry.id} id={item.entry.id} item={item} lifted={dragLifted}>{d => renderFoodEntry(item.entry, false, d)}</DraggableItem>
                )}
              </>
            )}
            {slotAddRow(group)}
          </DroppableMeal>
        </div>
      ))}
      {/* The lifted copy that follows the finger. */}
      {/* No drop animation under reduced motion (MotionDragOverlay). */}
      <MotionDragOverlay>
        {dragItem && dragLifted && renderDragPreview(dragItem)}
      </MotionDragOverlay>
    </DndContext>
    </div>
  )

  // Select mode's bar: a glass card between the Nutrition card and the diary
  // (frame 32:346). The bulk actions are the shipped ones.
  const selectBar = selectMode && (
    <div className="today-card select-bar">
      <div className="select-bar-head">
        <span className="select-bar-count" aria-live="polite">{selectedIds.size} selected</span>
        <button onClick={selectAllInDay} className="diary-add ds-control select-bar-all">{selectedIds.size === entries.length ? 'Clear' : 'Select all'}</button>
      </div>
      {selectedIds.size > 0 && (showSaveMeal ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {fieldLabel('Meal name', <input type="text" value={saveMealName} onChange={e => setSaveMealName(e.target.value)} style={inputStyle} />)}
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
            <Button onClick={saveSelectedAsMeal} variant="primary" size="sm" loading={savingMeal} disabled={!saveMealName.trim()}>Save meal</Button>
            <Button onClick={() => setShowSaveMeal(false)} variant="muted" size="sm">Back</Button>
          </div>
        </div>
      ) : moveMenu ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Move to:</span>
            {[...MEALS, { key: 'other', label: 'Other' }].map(m => (
              <Pill key={m.key} onClick={() => moveSelectedToMeal(m.key)}>{m.label}</Pill>
            ))}
          </div>
          <div><Button onClick={() => setMoveMenu(false)} variant="muted" size="sm">Back</Button></div>
        </div>
      ) : groupMenu ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {selectedContainerIds().size > 1 ? (
            <>
              <p className="af-error">
                These are in different meals. Choose items from one meal to group them.
              </p>
              <div><Button onClick={() => setGroupMenu(false)} variant="muted" size="sm">Back</Button></div>
            </>
          ) : (
            <>
              {fieldLabel('Meal name', <input type="text" value={saveMealName} onChange={e => setSaveMealName(e.target.value)} style={inputStyle} />)}
              <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
                <Button onClick={groupSelectedAsMeal} variant="primary" size="sm" loading={savingMeal} disabled={!saveMealName.trim()}>Group as new meal</Button>
                <Button onClick={() => setGroupMenu(false)} variant="muted" size="sm">Back</Button>
              </div>
              {(() => {
                const containers = groupLoggedMeals(entries).filter(i => i.type === 'meal')
                return containers.length > 0 ? (
                  <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>or into:</span>
                    {containers.map(c => (
                      <Pill key={c.id} onClick={() => groupSelectedIntoMeal(c)}><Icon name="utensils" /> {c.name}</Pill>
                    ))}
                  </div>
                ) : null
              })()}
            </>
          )}
        </div>
      ) : (
        <div className="select-bar-actions">
          <Button onClick={() => setGroupMenu(true)} variant="primary" size="sm">Group as meal</Button>
          <Button onClick={() => setShowSaveMeal(true)} variant="muted" size="sm">Save as meal</Button>
          <Button onClick={() => setMoveMenu(true)} variant="muted" size="sm">Move to…</Button>
          {selectedIds.size === 1 && (
            <Button onClick={() => { const e = entries.find(x => selectedIds.has(x.id)); exitSelect(); if (e) startEdit(e) }} variant="muted" size="sm">Edit</Button>
          )}
          <Button onClick={deleteSelected} variant="danger" size="sm">Delete</Button>
        </div>
      ))}
    </div>
  )

  // Empty diary: the shipped prompt. A user who has never logged a food of
  // their own gets "Log your first meal"; otherwise the shipped hint line.
  const diaryEmpty = entries.length === 0 && suggestionSlots.length === 0 && (
    <div className="diary-empty">
      <p className="diary-empty-title">{emptyDayTitle(isTodayView, dayTitleOf(contentDate))}</p>
      {firstMeal ? (
        <>
          <Button variant="primary" size="md" onClick={openAddFood}>{copy('firstMeal.button')}</Button>
          {coachId && coachFirst !== null && (
            <p className="diary-empty-sub">
              {coachFirst ? copy('firstMeal.coachLine', { coachFirst }) : copy('firstMeal.coachLine.fallback')}
            </p>
          )}
        </>
      ) : (
        <p className="diary-empty-sub">Search a food or scan a barcode.</p>
      )}
    </div>
  )

  const isToday = selectedDate === toLocalDateString(new Date())
  const checkinRow = profile?.role === 'client' && activeCoachId && checkinOwed && isToday && (
    <Link to="/?focus=checkin" className="today-due ds-control">
      {firstWeekCopy.client.today.checkinDue(cadenceLabel(checkinOwed.interval), formatDueDay(checkinOwed.dueDate))}
      <Icon name="right" size={12} strokeWidth={2.5} aria-hidden="true" />
    </Link>
  )
  const setupRow = showSetupRow({
    role: profile?.role, platform: setupPlatform, dismissed: setupDismissed,
    isToday, loading: pageLoading,
  }) && (
    <div className="today-setup">
      <Link to="/profile/data#setup-guide" className="today-due today-setup-link ds-control">
        {TODAY_SETUP.row}
        <Icon name="right" size={12} strokeWidth={2.5} aria-hidden="true" />
      </Link>
      <IconButton
        aria-label={TODAY_SETUP.dismissAria}
        onClick={() => {
          writeSetupRowDismissed()
          setSetupDismissed(true)
          setSetupSr(TODAY_SETUP.dismissedSr)
          dayTitleRef.current?.focus({ preventScroll: true })
        }}
      >
        <Icon name="x" size={14} />
      </IconButton>
    </div>
  )

  const remeasure = measurementStatus({ lastMeasuredIso, cadenceDays: 28 })

  return (
    <PullToRefresh onRefresh={pullRefresh}>
    <div className={`page-fade-in today-page${isWide ? ' is-wide' : ''}`}>
      {glassOn && <AmbientLayer />}

      {/* Header: the day's name, the bell and the avatar on a phone (the phone
          top bar is gone on Today, founder round 3), then the week strip and
          the one or two things owed today. */}
      <header className="today-head">
        <div className="today-title-row">
          {/* Swaps on the press, with the rail (not the data): in only, from
              the side the new day came from (day-change motion §3). */}
          {/* The h1 itself stays mounted (it can hold focus, after the
              setup row's dismiss); only its text and the day type remount. */}
          <div style={{ minWidth: 0, '--title-dx': `${dayDir * TITLE_SHIFT}px` }}>
            <h1 ref={dayTitleRef} tabIndex={-1} style={{ whiteSpace: 'nowrap', outline: 'none' }}>
              <span key={selectedDate} className="today-title-roll">{dayTitle}</span>
            </h1>
            {/* The day type, when the plan has one: it is why today's targets
                differ from yesterday's. */}
            {titleTargets?.day_type && (
              <p key={selectedDate} className="today-daytype today-title-roll">{dayTypeLabel(titleTargets.day_type)}</p>
            )}
          </div>
          {isMobile && tabActive && (
            <div className="today-head-utils">
              <NotificationCenter profile={profile} />
              <Link to="/profile" aria-label="Your profile" className="today-head-avatar">
                <Avatar url={profile?.avatar_url} name={profile?.full_name} size={32} />
              </Link>
            </div>
          )}
        </div>
        <WeekStrip value={selectedDate} onChange={setSelectedDate} minDate={firstDay} />
        {(checkinRow || setupRow) && (
          <div className="today-owed">{checkinRow}{setupRow}</div>
        )}
        <p className="sr-only" aria-live="polite">{setupSr}</p>
        <p className="sr-only" aria-live="polite">{dayLive}</p>
      </header>

      {(pageLoading && loadedDate === null) || !tilesSettled ? (
        // The shapes of the cards to come: the ring card, the meals, one tile row.
        <div className="today-col-main" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <Skeleton height="152px" />
          {[...Array(4)].map((_, i) => <Skeleton key={i} height="52px" />)}
          <Skeleton height="112px" />
        </div>
      ) : (
      <div className="today-swap">
      {swapSkel && (
        <div className={`today-swap-skel${swapSkel === 'out' ? ' is-leaving' : ''}`} aria-hidden="true">
          <Skeleton height="152px" />
          {[...Array(4)].map((_, i) => <Skeleton key={i} height="52px" />)}
          <Skeleton height="112px" />
        </div>
      )}
      <div className="today-cols" ref={colsRef}>
        <div className="today-col-main">
          {/* Nutrition: the ring and the macros, then the diary. Select sits on
              the heading's line; in select mode it becomes Cancel. */}
          <section className="today-section" aria-labelledby="today-nutrition-h">
            <div className="today-section-head">
              <h2 id="today-nutrition-h">Nutrition</h2>
              {entries.length > 0 && !selectMode && (
                <Button
                  variant="muted"
                  size="sm"
                  onClick={() => setSelectMode(true)}
                  ariaLabel="Select entries to group, move or save as a meal"
                  style={chipStyle}
                >
                  <Icon name="check" strokeWidth={2} /> Select
                </Button>
              )}
              {selectMode && (
                <button type="button" className="diary-add ds-control today-head-cancel" onClick={exitSelect}>Cancel</button>
              )}
              {isWide && !selectMode && <span className="today-head-pair">{savedBtn}{logFoodBtn}</span>}
            </div>
            <NutritionCard macros={panelCells.macros} rollKey={figuresKey} />
            {selectBar}
            <div id="log-food" className="today-card diary-card">
              {(entries.length > 0 || suggestionSlots.length > 0) && diaryGroups}
              {diaryEmpty}
              {diaryFooter}
            </div>
          </section>
        </div>

        <div className="today-col-side">
          {/* Activity: the tiles act as the section's chart and each workout
              session is listed under them (founder 2026-12-10). Every session
              shows, cardio or not; only cardio ones count toward the tile. */}
          {activityShown ? (
            <section className="today-section" aria-labelledby="today-activity-h">
              <div className="today-section-head">
                <h2 id="today-activity-h">Activity</h2>
                {sectionLog('Log a workout', openWorkoutForm)}
              </div>
              {activityTiles.length > 0 && (
                <TodayPanel activity={activityTiles} onSelect={openEditor} rollKey={figuresKey} />
              )}
              <div id="log-cardio" className="today-card session-card">
                {cardioEntries.length === 0 && <p className="session-empty">No workouts yet.</p>}
                {cardioEntries.map((e, i) => renderMetricRow({
                  key: e.id, title: e.exercise_type, first: i === 0,
                  // What recorded it ("Apple Watch") says more than where it came
                  // through ("Apple Health"), so it wins when the device named one.
                  sub: [
                    e.calories_burned && `${e.calories_burned} kcal`,
                    e.avg_heart_rate && (e.max_heart_rate
                      ? `${e.avg_heart_rate} avg · ${e.max_heart_rate} max bpm`
                      : `${e.avg_heart_rate} bpm avg`),
                    e.distance && `${Number(e.distance)} mi`,
                    e.counts_as_cardio === false && 'Not cardio',
                    e.recorded_by || sourceOf(e),
                  ].filter(Boolean).join(' · ') || 'No calories or heart rate',
                  value: formatMinutes(e.duration),
                  onEdit: () => startEditCardio(e), onDelete: () => deleteCardio(e.id),
                }))}
              </div>
              {activityLinks.length > 0 && (
                <TodayPanel more={activityLinks} onMore={openFromLink} moreLabel={REEL_TODAY.linksLabel} />
              )}
            </section>
          ) : activityLinks.length > 0 && (
            // Coached, nothing on and nothing logged: no Activity heading, only
            // the shipped link row ("Log a workout · Log steps · Log weight").
            <TodayPanel more={activityLinks} onMore={openFromLink} moreLabel={REEL_TODAY.linksLabel} />
          )}

          {/* Measurements: "+ Log" on most days (a monthly habit); the 2x3 grid
              with its "…" on a measuring day; the re-measure reminder once the
              latest is past ~monthly. */}
          <section className="today-section" aria-labelledby="today-meas-h">
            <div className="today-section-head">
              <h2 id="today-meas-h">Measurements</h2>
              {!savedMeas && sectionLog('Log measurements', () => setMeasExpanded(true))}
              {savedMeas && (isMobile ? (
                <button onClick={() => setSheet(measSheet())} style={moreBtnStyle} aria-label="Actions for measurements"><Icon name="more" size={20} /></button>
              ) : (
                <div style={{ display: 'flex', gap: '2px' }}>
                  <button onClick={() => setMeasExpanded(true)} style={iconBtnStyle} aria-label="Edit measurements"><Icon name="pencil" /></button>
                  <button onClick={deleteMeasurements} style={{ ...iconBtnStyle, color: 'var(--color-error)' }} aria-label="Delete measurements"><Icon name="trash" /></button>
                </div>
              ))}
            </div>
            {remeasure.due && (
              <div className="today-card remeasure">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                <span>It's been {remeasure.daysSince} days since your last measurements. A good time to update them.</span>
              </div>
            )}
            {/* A 2 x 3 grid, the body read top to bottom; a skipped site says
                "–". Values only: change is a trend, and trends live on Progress. */}
            {savedMeas && (
              <div {...bindLongPress(() => setSheet(measSheet()))} className="long-pressable today-card meas-grid">
                {MEASUREMENT_SITES.map(m => (
                  <div key={m.key} style={{ minWidth: 0 }}>
                    <p className="meas-label">{m.label}</p>
                    <p style={{ marginTop: '2px', whiteSpace: 'nowrap' }}>
                      {savedMeas[m.key] != null ? (
                        <span className="tnum meas-value">
                          {Number(savedMeas[m.key]).toFixed(1)}<span className="meas-unit">{savedMeas.unit}</span>
                        </span>
                      ) : (
                        <span className="meas-value" style={{ color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)' }}>&ndash;</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {/* Progress photos: one row that opens the slots in a sheet. */}
            <button type="button" className="ds-control today-card log-photo-row" onClick={() => setPhotoSheet(true)} aria-haspopup="dialog">
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', textAlign: 'left' }}>
                <span style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }}>Progress photos</span>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                  {photoInfo.last ? `Last set ${shortDayLabel(photoInfo.last)}` : 'Front, side and back'}
                </span>
              </span>
              <Icon name="right" style={{ color: 'var(--color-text-dim)' }} />
            </button>
          </section>
        </div>
      </div>
      </div>
      )}

      {/* The pinned pair, above the island (phone) or the bottom edge (to
          1279). Hidden while a page text field has the keyboard up. */}
      {/* Portalled to body: inside .page-fade-in its backdrop-filter could
          only sample the page wrapper, never the content scrolling behind. */}
      {showPinnedBar && createPortal(
        <div className={`today-bar${keyboardOpen ? ' is-hidden' : ''}`} aria-hidden={keyboardOpen || undefined}>
          {savedBtn}{logFoodBtn}
        </div>,
        document.body,
      )}

      {/* ---- Sheets. In glass each is one glass panel (today-glass-upgrade
          §3): Add food and Saved meals full height, the rest floating half
          sheets. Without glass they render solid, as shipped. ---- */}

      {/* Add food (redesign 2026-12-11, design-verdict "Add food sheet
          redesign"): Meal, then a full-width Food search, Scan barcode +
          Saved meals, Serving, the four macros on one row, Quick add, and
          Cancel / Add entry pinned in the sheet's foot. Opened by Log food,
          a slot's "Add food to this meal", a row's Re-log / Edit, the
          first-meal button and the home-screen Quick Actions. 92dvh on a
          phone (`tall`): the redesign's large detent, and what the keyboard
          rule in today.css keys on. From the pinned Log food it grows out of
          the pill (glass, D2). */}
      <Modal
        open={nutritionExpanded}
        title={editingEntry ? editingEntry.food : 'Add food'}
        sheet
        tall
        origin={addFoodFrom}
        className="add-food-sheet"
        onClose={closeAddFood}
        footer={(
          <>
            <Button onClick={closeAddFood} variant="ghost" size="md">Cancel</Button>
            <Button onClick={handleSubmit} variant="primary" size="md" loading={savingEntry} disabled={savingEntry} className="af-submit">
              {submitLabel('addFood', Boolean(editingEntry))}
            </Button>
          </>
        )}
      >
        <div className="af">
          {/* Where it goes, always in this one place: the Meal, or the logged
              meal this food joins. */}
          {addingToMeal ? (
            <p className="af-adding">Adding to <strong>{addingToMeal.name}</strong></p>
          ) : (
            <div className="af-meal">
              <label htmlFor="af-meal" className="af-label">Meal</label>
              <WheelSelect id="af-meal" label="Meal" value={meal} onChange={(e) => setMeal(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }} className="af-meal-select">
                {MEALS.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
              </WheelSelect>
            </div>
          )}

          {/* Food: search by name and the manual name in one field. "Enter
              barcode #" is another way to fill it, so it sits on its label
              line (outside the <label>: a button in a label is invalid). */}
          <div className="af-group af-group-tight">
            <div className="af-label-line">
              <label htmlFor="af-food" className="af-label">Food</label>
              <button type="button" className="af-barcode-toggle ds-control" aria-expanded={showBarcodeInput} onClick={() => setShowBarcodeInput((v) => !v)}>
                {showBarcodeInput ? 'Hide barcode entry' : 'Enter barcode #'}
              </button>
            </div>
            <span className="af-search">
              <Icon name="search" size={18} className="af-search-glyph" aria-hidden="true" />
              <input
                id="af-food"
                ref={foodInputRef}
                type="text"
                role="combobox"
                aria-expanded={showFoodResults}
                aria-controls="af-results"
                aria-autocomplete="list"
                autoComplete="off"
                placeholder="Search a food"
                value={food}
                onChange={(e) => handleFoodInput(e.target.value)}
                aria-invalid={nutritionErrors.food ? true : undefined}
                aria-describedby={nutritionErrors.food ? 'af-food-error' : undefined}
                className={`af-input${nutritionErrors.food ? ' is-invalid' : ''}`}
                style={{ ...inputStyle, paddingLeft: 'calc(var(--space-32) + var(--space-8))' }}
              />
            </span>
            {nutritionErrors.food && <p id="af-food-error" className="af-error">{nutritionErrors.food}</p>}

            {/* Results (USDA FDC): the shipped rows and rules, max 244 tall so
                a cut fifth row says it scrolls. */}
            {showFoodResults && (
              <div id="af-results" role="listbox" aria-label="Food results" className="af-results">
                {foodSearching && foodResults.length === 0 && <p className="af-results-note">Searching…</p>}
                {!foodSearching && foodResults.length === 0 && <p className="af-results-note">No matches. Enter it manually below.</p>}
                {foodResults.map((r, i) => {
                  const macros = [
                    !hideCalories && `${r.calories} kcal`,
                    r.protein > 0 && `${r.protein}g P`,
                    `${r.carbs}g C`,
                    `${r.fat}g F`,
                  ].filter(Boolean).join(' · ')
                  return (
                    <button key={r.fdcId ?? i} type="button" role="option" aria-selected="false" onClick={() => selectFoodResult(r)} className="af-result ds-control">
                      <span className="af-result-name">{r.name}</span>
                      <span className="af-result-meta">{macros} / 100g</span>
                    </button>
                  )
                })}
              </div>
            )}
            <p className="sr-only" aria-live="polite">
              {showFoodResults ? (foodSearching && foodResults.length === 0 ? 'Searching…' : `${foodResults.length} result${foodResults.length === 1 ? '' : 's'}`) : ''}
            </p>

            {/* Barcode number, under Food when open. Lookup is muted: the
                sheet's one filled green is Add entry (D3). */}
            {showBarcodeInput && (
              <div className="af-barcode">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoFocus
                  aria-label="Barcode number"
                  placeholder="Enter barcode number"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && barcodeInput) lookupBarcode(barcodeInput) }}
                  className="af-input"
                  style={inputStyle}
                />
                <Button onClick={() => lookupBarcode(barcodeInput)} variant="muted" size="md" disabled={!barcodeInput} className="af-lookup" style={{ height: 44, minHeight: 44 }}>Lookup</Button>
              </div>
            )}
            {lookupError && showBarcodeInput && <p role="alert" className="af-error">{lookupError}</p>}
          </div>

          {/* Add from: Scan barcode and Saved meals (n), halves. Saved meals
              only with saved meals, not when editing or adding to a logged
              meal; it logs straight into this sheet's meal. */}
          <div className="af-group af-group-tight">
            <div className="af-from">
              <Button onClick={() => setShowScanner(true)} variant="muted" size="sm" fullWidth className="af-from-btn"><Icon name="barcode" /> Scan barcode</Button>
              {savedCount > 0 && !editingEntry && !addingToMeal && (
                <Button onClick={() => openSavedMeals(SAVED_FROM_ADD_FOOD)} variant="muted" size="sm" fullWidth aria-haspopup="dialog" className="af-from-btn">
                  <Icon name="bookmark" /> Saved meals <span className="af-count">({savedCount})</span>
                </Button>
              )}
            </div>
            {lookupError && !showBarcodeInput && <p role="alert" className="af-error">{lookupError}</p>}
          </div>

          {/* Serving, then the four macros on one row, each with its unit
              inside. A blank serving saves as 100, so 100 is its placeholder. */}
          <div className="af-group af-group-tight">
            <div className="af-serving">
              <span className="af-field">
                <label htmlFor="af-serving" className="af-label">{baseServingSize != null ? 'Servings' : 'Serving'}</label>
                <input
                  id="af-serving"
                  type="number"
                  inputMode="decimal"
                  placeholder={baseServingSize != null ? '1' : '100'}
                  value={servingSize}
                  onChange={(e) => { setServingSize(e.target.value); rescaleServing(e.target.value, servingUnit) }}
                  className="af-input"
                  style={inputStyle}
                />
              </span>
              {baseServingSize == null && (
                <WheelSelect aria-label="Unit" label="Unit" value={servingUnit} onChange={(e) => { setServingUnit(e.target.value); rescaleServing(servingSize, e.target.value) }} style={{ ...inputStyle, cursor: 'pointer' }} className="af-unit">
                  <option value="g">g</option>
                  <option value="oz">oz</option>
                  <option value="ml">ml</option>
                  <option value="cup">cup</option>
                  <option value="tbsp">tbsp</option>
                  <option value="tsp">tsp</option>
                </WheelSelect>
              )}
            </div>
            {baseServingLabel && <p className="af-note">1 serving = {baseServingLabel}</p>}
            <div className="af-macros">
              {[
                { key: 'calories', label: 'Calories', unit: 'kcal', value: calories, set: (v) => { setCalories(v); setNutritionErrors(p => ({ ...p, calories: '' })) }, ref: caloriesInputRef, invalid: !!nutritionErrors.calories },
                { key: 'protein', label: 'Protein', unit: 'g', value: protein, set: setProtein },
                { key: 'carbs', label: 'Carbs', unit: 'g', value: carbs, set: setCarbs },
                { key: 'fat', label: 'Fat', unit: 'g', value: fat, set: setFat },
              ].map(f => (
                <span key={f.key} className={`af-field af-macro-${f.key}`}>
                  <label htmlFor={`af-${f.key}`} className="af-label" aria-hidden="true">{f.label}</label>
                  <span className="af-unit-box">
                    <input
                      id={`af-${f.key}`}
                      ref={f.ref}
                      type="number"
                      inputMode="decimal"
                      aria-label={`${f.label}, ${f.unit}`}
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      aria-invalid={f.invalid || undefined}
                      aria-describedby={f.invalid ? 'af-cal-error' : undefined}
                      className={`af-input${f.invalid ? ' is-invalid' : ''}`}
                      style={{ ...inputStyle, paddingRight: f.unit === 'kcal' ? 'calc(var(--space-32) + var(--space-16))' : 'var(--space-32)' }}
                    />
                    <span className="af-unit-suffix" aria-hidden="true">{f.unit}</span>
                  </span>
                </span>
              ))}
            </div>
            {nutritionErrors.calories && <p id="af-cal-error" className="af-error">{nutritionErrors.calories}</p>}
          </div>

          {/* Quick add: one-tap re-log of frequent foods into this sheet's
              Meal. After the form, so a pick never makes the form jump. */}
          {!editingEntry && !addingToMeal && frequentFoods.length > 0 && (
            <div className="af-quick">
              <button
                type="button"
                className="af-quick-head ds-control"
                aria-expanded={quickAddOpen}
                aria-controls="quick-add-tiles"
                onClick={toggleQuickAdd}
              >
                Quick add
                <Icon name="down" size={12} className={`af-quick-chev${quickAddOpen ? ' is-open' : ''}`} />
              </button>
              <Reveal open={quickAddOpen}>
                <div id="quick-add-tiles" className="af-quick-tiles">
                  {frequentFoods.map(item => {
                    const key = item.food.trim().toLowerCase()
                    const pending = quickAddKey === key
                    const macroLine = [
                      !hideCalories && `${item.calories} kcal`,
                      item.protein > 0 && `${item.protein}g P`,
                    ].filter(Boolean).join(' · ')
                    return (
                      <Button
                        key={key}
                        variant="muted"
                        onClick={() => quickAddFood(item, key)}
                        disabled={pending}
                        ariaLabel={hideCalories ? `Add ${item.food}` : `Add ${item.food}, ${item.calories} kcal`}
                        className="af-tile"
                        fullWidth
                        style={{ height: 48, minHeight: 48, padding: '0 var(--space-12)', justifyContent: 'space-between', textAlign: 'left', minWidth: 0 }}
                      >
                        <span className="af-tile-text">
                          <span className="af-tile-name">{item.food}</span>
                          {macroLine && <span className="af-tile-meta">{macroLine}</span>}
                        </span>
                        <Icon name="plus" size={16} strokeWidth={2} className="af-tile-plus" />
                      </Button>
                    )
                  })}
                </div>
              </Reveal>
            </div>
          )}
        </div>
      </Modal>
      {/* The scanner sits above the sheets: it is not portalled itself, and a
          sheet is z-index 4000. */}
      {showScanner && createPortal(
        <div style={{ position: 'relative', zIndex: 5000 }}>
          <BarcodeScanner onDetected={(barcode) => { setShowScanner(false); lookupBarcode(barcode) }} onClose={() => setShowScanner(false)} />
        </div>,
        document.body,
      )}

      {/* Saved meals: opened from the page (shipped "Log to:" picker) or from
          inside Add food (straight into that sheet's meal, both close). */}
      <Modal open={showSavedMeals} title="Saved meals" sheet tall origin={savedFrom} onClose={() => { setShowSavedMeals(false); setLogPickId(null); setEditingSavedMealId(null) }}>
        <div ref={savedMealsBodyRef} className="saved-list">
          {savedMode.hint && <p className="saved-hint">{savedMode.hint}</p>}
          {/* The coach's suggested meals, read-only: no rename, no delete. */}
          {[
            { key: 'coach', label: suggestedMealsCopy.client.saved.groupCoach, list: currentCoachSuggestions },
            { key: 'past', label: suggestedMealsCopy.client.saved.groupPastCoach, list: pastCoachSuggestions },
          ].filter(g => g.list.length > 0).map(g => (
            <div key={g.key} className="saved-group">
              <span className="ds-colhead" data-saved-group={g.key} style={{ color: 'var(--color-muted)' }}>{g.label}</span>
              {g.list.map(sg => {
                const t = mealTotals(sg.items)
                const pickKey = `sg-${sg.id}`
                const picking = logPickId === pickKey
                const pending = loggingMealId === sg.id
                return (
                  <div key={sg.id} className="saved-row">
                    <div className="saved-row-main">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="saved-name">{sg.name}</p>
                        <p className="saved-meta">
                          {MEAL_LABEL[sg.meal]} · {sg.items.length}&nbsp;item{sg.items.length === 1 ? '' : 's'}{!hideCalories ? ` · ${Math.round(t.calories)}\u00a0kcal` : ''} · {Math.round(t.protein)}g&nbsp;P · {Math.round(t.carbs)}g&nbsp;C · {Math.round(t.fat)}g&nbsp;F
                        </p>
                      </div>
                      <Button
                        data-saved-coach-log
                        variant="muted"
                        size="sm"
                        disabled={pending}
                        ariaLabel={savedMode.picker ? undefined : `Log ${sg.name} to ${slotLabel(savedMode.target)}`}
                        onClick={() => (savedMode.picker ? setLogPickId(picking ? null : pickKey) : logFromSaved('suggestion', sg, savedMode.target))}
                      >{picking ? 'Cancel' : 'Log'}</Button>
                    </div>
                    {picking && (
                      <div className="saved-pick">
                        <span>Log to:</span>
                        {[...MEALS, { key: 'other', label: 'Other' }].map(sl => (
                          <Pill key={sl.key} onClick={() => logFromSaved('suggestion', sg, sl.key)}>{sl.label}</Pill>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
          <div className="saved-group">
            {suggestions.length > 0 && (
              <span className="ds-colhead" style={{ color: 'var(--color-muted)' }}>{suggestedMealsCopy.client.saved.groupOwn}</span>
            )}
            {savedMeals.length === 0 ? (
              <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', margin: 0 }}>No saved meals yet. Save one from any logged meal.</p>
            ) : savedMeals.map(m => {
              const t = mealTotals(m.items)
              const pending = loggingMealId === m.id
              const editing = editingSavedMealId === m.id
              const picking = logPickId === m.id
              return (
                <div key={m.id} className="saved-row">
                  <div className="saved-row-main">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {editing ? (
                        <input
                          autoFocus
                          aria-label="Saved meal name"
                          value={savedMealDraft}
                          onChange={e => setSavedMealDraft(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') renameSavedMeal(m.id, savedMealDraft); if (e.key === 'Escape') setEditingSavedMealId(null) }}
                          onBlur={() => renameSavedMeal(m.id, savedMealDraft)}
                          style={inputStyle}
                        />
                      ) : (
                        <p className="saved-name">{m.name}</p>
                      )}
                      <p className="saved-meta">
                        {m.items.length}&nbsp;item{m.items.length === 1 ? '' : 's'}{!hideCalories ? ` · ${t.calories}\u00a0kcal` : ''} · {t.protein}g&nbsp;P · {t.carbs}g&nbsp;C · {t.fat}g&nbsp;F
                      </p>
                    </div>
                    {!editing && (
                      <IconButton onClick={() => { setEditingSavedMealId(m.id); setSavedMealDraft(m.name) }} aria-label="Rename saved meal" className="saved-icon" style={savedIconStyle}><Icon name="pencil" size={16} /></IconButton>
                    )}
                    <IconButton danger onClick={() => deleteSavedMeal(m.id)} aria-label="Delete saved meal" className="saved-icon" style={savedIconStyle}><Icon name="trash" size={16} /></IconButton>
                    <Button
                      variant="muted"
                      size="sm"
                      disabled={pending}
                      ariaLabel={savedMode.picker ? `Log ${m.name}` : `Log ${m.name} to ${slotLabel(savedMode.target)}`}
                      onClick={() => (savedMode.picker ? setLogPickId(picking ? null : m.id) : logFromSaved('saved', m, savedMode.target))}
                    >{picking ? 'Cancel' : 'Log'}</Button>
                  </div>
                  {picking && (
                    <div className="saved-pick">
                      <span>Log to:</span>
                      {[...MEALS, { key: 'other', label: 'Other' }].map(sl => (
                        <Pill key={sl.key} onClick={() => logFromSaved('saved', m, sl.key)}>{sl.label}</Pill>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </Modal>

      {/* Copy day: the shipped copy panel, in its own sheet. */}
      <Modal
        open={showCopyPanel}
        title="Copy from another day"
        sheet
        onClose={closeCopyDay}
        footer={selectedCopyIds.size > 0 && (
          <Button onClick={copySelectedToToday} variant="primary" size="md" loading={copyLoading} className="sheet-submit">
            {copySubmitLabel(selectedCopyIds.size, isToday, dayTitle)}
          </Button>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {fieldLabel('Day', (
            <input
              type="date"
              value={copyFromDate}
              max={toLocalDateString(new Date())}
              onClick={(e) => { try { e.currentTarget.showPicker() } catch { /* unsupported */ } }}
              onChange={(e) => {
                setCopyFromDate(e.target.value)
                setCopyEntries([])
                setSelectedCopyIds(new Set())
                if (e.target.value) fetchCopyEntries(e.target.value)
              }}
              style={inputStyle}
            />
          ))}
          {/* Select all: the type-only control at the right end of a head
              line above the rows, out of the Day field's row (QA 16), with
              the count at its left (Figma "Copy from another day sheet"). */}
          {copyEntries.length > 0 && (
            <div className="copy-head">
              <span className="copy-count">
                {selectedCopyIds.size > 0 ? `${selectedCopyIds.size} of ${copyEntries.length} ticked` : `${copyEntries.length} ${copyEntries.length === 1 ? 'entry' : 'entries'}`}
              </span>
              <button
                type="button"
                className="diary-add ds-control"
                onClick={() => setSelectedCopyIds(selectedCopyIds.size === copyEntries.length ? new Set() : new Set(copyEntries.map(e => e.id)))}
              >
                {selectedCopyIds.size === copyEntries.length ? 'Deselect all' : 'Select all'}
              </button>
            </div>
          )}
          {copyFromDate && copyEntries.length === 0 && (
            <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', margin: 0 }}>No entries for this day.</p>
          )}
          {copyEntries.length > 0 && <div className="copy-list">{copyEntries.map(e => {
            const on = selectedCopyIds.has(e.id)
            const toggle = () => {
              const next = new Set(selectedCopyIds)
              next.has(e.id) ? next.delete(e.id) : next.add(e.id)
              setSelectedCopyIds(next)
            }
            return (
              <div
                key={e.id}
                role="checkbox"
                aria-checked={on}
                tabIndex={0}
                onClick={toggle}
                onKeyDown={(ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); toggle() } }}
                className="copy-row"
              >
                <span className={`food-check${on ? ' is-on' : ''}`} aria-hidden="true">{on && <Icon name="check" size={14} strokeWidth={3} />}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="food-name">{e.food}</p>
                  <p className="food-meta">{e.protein}g P · {e.carbs}g C · {e.fat}g F</p>
                </div>
                {!hideCalories && <span className="food-kcal tnum" style={{ color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)' }}>{e.calories} kcal</span>}
              </div>
            )
          })}</div>}
        </div>
      </Modal>

      {/* The workout form: "+ Log" on Activity, the Cardio tile, the link
          row's "Log a workout", and a session's Edit. */}
      <Modal
        open={cardioExpanded}
        title={editingCardio ? editingCardio.exercise_type : 'New workout'}
        sheet
        onClose={closeWorkout}
        footer={(
          <>
            <Button onClick={closeWorkout} variant="ghost" size="md">Cancel</Button>
            <Button onClick={() => { logCardio(); setCardioExpanded(false) }} variant="primary" size="md" className="sheet-submit">
              {submitLabel('workout', Boolean(editingCardio))}
            </Button>
          </>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {fieldLabel('Activity', <WheelSelect value={exerciseType} onChange={(e) => setExerciseType(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
            {/* An imported name the short list lacks ("Pickleball") stays
                selectable, or editing the row would quietly rename it. */}
            {(editingCardio && !EXERCISE_TYPES.includes(editingCardio.exercise_type)
              ? [editingCardio.exercise_type, ...EXERCISE_TYPES]
              : EXERCISE_TYPES
            ).map(t => <option key={t} value={t}>{t}</option>)}
          </WheelSelect>)}
          {/* align-items end: a label that wraps at 320 never shifts its field. */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--space-8)', alignItems: 'end' }}>
            {unitField('Duration', 'min', { value: duration, onChange: (e) => setDuration(e.target.value) })}
            {unitField('Calories burned', 'kcal', { value: caloriesBurned, onChange: (e) => setCaloriesBurned(e.target.value) })}
            {unitField('Avg heart rate', 'bpm', { value: avgHeartRate, onChange: (e) => setAvgHeartRate(e.target.value) })}
          </div>
        </div>
      </Modal>

      {/* Steps and Weight: one record a day each, so the sheet IS its editor,
          filled in with what is logged. The line under the title says only
          when and from where. */}
      <Modal
        open={openSection === 'steps'}
        title="Steps"
        sheet
        onClose={closeEditor}
        footer={(
          <>
            {savedSteps && <Button onClick={async () => { await deleteSteps(); setOpenSection(null) }} variant="danger" size="md">Delete</Button>}
            <Button onClick={async () => { if (await saveSteps()) setOpenSection(null) }} variant="primary" size="md" className="sheet-submit">{submitLabel('steps', Boolean(savedSteps))}</Button>
          </>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {savedSteps && sourceOf(savedSteps) && (
            <p style={{ fontSize: 'var(--text-sm)' }}>From {sourceOf(savedSteps)}</p>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
            {fieldLabel('Total', <input type="number" inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} style={inputStyle} />, { flex: 2 })}
            {unitField('Distance', 'mi', { value: distance, onChange: (e) => setDistance(e.target.value), inputMode: 'decimal', style: { flex: 1 } })}
          </div>
        </div>
      </Modal>

      <Modal
        open={openSection === 'weight'}
        title="Weight"
        sheet
        onClose={closeEditor}
        footer={(
          <>
            {savedWeight && <Button onClick={async () => { await deleteWeight(); setOpenSection(null) }} variant="danger" size="md">Delete</Button>}
            <Button onClick={async () => { if (await saveWeight()) setOpenSection(null) }} variant="primary" size="md" className="sheet-submit">{submitLabel('weight', Boolean(savedWeight))}</Button>
          </>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {savedWeight && (savedWeight.weighed_at || sourceOf(savedWeight)) && (
            <p style={{ fontSize: 'var(--text-sm)' }}>
              {[savedWeight.weighed_at && `Weighed ${formatTime(savedWeight.weighed_at)}`, sourceOf(savedWeight) && (savedWeight.source === 'import' ? 'Imported' : `from ${sourceOf(savedWeight)}`)].filter(Boolean).join(' ')}
            </p>
          )}
          {/* The Serving row's layout (QA 8): a labelled amount that fills,
              the unit select 96px beside it. */}
          <div className="af-serving">
            {fieldLabel('Weight', <input ref={weightInputRef} type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} style={inputStyle} />, { flex: '1 1 auto' })}
            <WheelSelect aria-label="Unit" label="Unit" value={weightUnit} onChange={(e) => { setWeight(convertGoalValue(weight, weightUnit, e.target.value)); setWeightUnit(e.target.value) }} style={{ ...inputStyle, width: '96px', flex: '0 0 96px', cursor: 'pointer' }}>
              <option value="lbs">lb</option>
              <option value="kg">kg</option>
            </WheelSelect>
          </div>
        </div>
      </Modal>

      {/* Measurements: the shipped form, in a sheet (B4 lists it). */}
      <Modal
        open={measExpanded}
        title="Measurements"
        sheet
        onClose={closeMeasurements}
        footer={(
          <>
            <Button onClick={closeMeasurements} variant="ghost" size="md">Cancel</Button>
            <Button onClick={saveMeasurements} variant="primary" size="md" className="sheet-submit">{submitLabel('measurements', Boolean(savedMeas))}</Button>
          </>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
          {/* Unit: a labelled select like Serving's and Weight's (QA 9).
              Switching converts the values already typed, as the chips did. */}
          {fieldLabel('Unit', (
            <WheelSelect
              label="Unit"
              value={meas.unit}
              onChange={(e) => { const u = e.target.value; setMeas(Object.fromEntries(Object.entries(meas).map(([k, v]) => [k, k === 'unit' ? u : convertLengthValue(v, meas.unit, u)]))) }}
              style={{ ...inputStyle, width: '96px', cursor: 'pointer' }}
            >
              <option value="in">in</option>
              <option value="cm">cm</option>
            </WheelSelect>
          ), { alignSelf: 'flex-start' })}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-8)' }}>
            {MEASUREMENT_SITES.map(s => (
              unitField(s.label, meas.unit, { value: meas[s.key], onChange: e => setMeas({ ...meas, [s.key]: e.target.value }), key: s.key })
            ))}
          </div>
        </div>
      </Modal>

      <Modal open={photoSheet} title="Progress photos" onClose={() => { setPhotoSheet(false); refreshPhotoInfo() }} maxWidth={480} sheet>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
          <PhotoSlots
            userId={session.user.id}
            date={selectedDate}
            privacyNote={profile?.role === 'client' ? 'Only you and your coach can see these.' : 'Only you can see these.'}
            onToast={showToast}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={!!dialog}
        title={dialog?.title}
        message={dialog?.message}
        confirmLabel={dialog?.confirmLabel}
        cancelLabel={dialog?.cancelLabel}
        danger={dialog?.danger}
        onConfirm={() => { const fn = dialog?.onConfirm; setDialog(null); fn?.() }}
        onCancel={() => setDialog(null)}
      />
      {/* The long-press menu for a logged row. One instance for the page. */}
      <ActionSheet
        open={Boolean(sheet)}
        title={sheet?.title}
        actions={sheet?.actions || []}
        note={sheet?.note}
        onClose={() => setSheet(null)}
      />

      <Toast message={toast?.message} type={toast?.type} action={toast?.action} onClose={() => setToast(null)} />
      {/* Suggested and saved meals: announces a one-tap log, once per log. */}
      <div aria-live="polite" className="sr-only">{suggestAnnounce}</div>
    </div>
    </PullToRefresh>
  )
}

export default Log

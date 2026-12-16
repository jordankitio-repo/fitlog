import { useState, useEffect, useRef, useContext } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabase'
import { useTabReturn, TabActiveContext } from '../hooks/useTabReturn'
import PullToRefresh from '../components/PullToRefresh'
import { syncAppleHealth } from '../utils/healthSync'
import TrendsPanel from '../components/TrendsPanel'
import Button from '../components/Button'
import Skeleton from '../components/Skeleton'
import SectionHeader from '../components/SectionHeader'
import { PhotoCompare, PhotoSlots } from '../components/ProgressPhotos'
import { usePhotos } from '../hooks/usePhotos'
import SoloUpgrade from '../components/SoloUpgrade'
import ComplianceHeatmap from '../components/ComplianceHeatmap'
import ComplianceSummary from '../components/ComplianceSummary'
import InfoTip from '../components/InfoTip'
import ChartColorToggle from '../components/ChartColorToggle'
import { CONSISTENCY_TIPS } from '../utils/consistencyTips'
import { metricBarData } from '../utils/metricBarChart'
import { windowTrend, hasTrend } from '../utils/progressTrends'
import { bucketHistory, padToWindow, rangeByKey, DEFAULT_RANGE, historyWindow, LONGEST_RANGE_DAYS } from '../utils/chartRange'
import RangePicker from '../components/RangePicker'
import { usePlainCharts } from '../utils/usePlainCharts'
import { CHART } from '../utils/chartTheme'
import { refreshNotifications } from '../utils/notifyRefresh'
import Reorderable from '../components/Reorderable'
import { resolveLockState } from '../utils/lockState'
import { checkinPeriod, toLocalDateString, DEFAULT_CHECKIN_WEEKDAY, WEEKDAYS } from '../utils/dateHelpers'
import { fetchTargetLookup, constantLookup, targetFn } from '../utils/targetHistory'
import { coversPeriod } from '../utils/checkinLookup'
import { measurementStatus } from '../utils/measurementCadence'
import { convertWeight, normUnit, unitLabel } from '../utils/weightTarget'
import { cadenceLabel } from '../utils/cadence'
import { checkinSchedule, firstDayTargetsKey, formatDueDay } from '../utils/firstWeek'
import { firstWeekCopy } from '../utils/firstWeekCopy'
import { blankValue, validateAnswers, buildAnswers, formatAnswer } from '../utils/checkinQuestions'
import ConfirmDialog from '../components/ConfirmDialog'
import NotificationCenter from '../components/NotificationCenter'
import Avatar from '../components/Avatar'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useChartInk } from '../hooks/useChartInk'
import { checkinStatus } from '../utils/checkinStatus'
import './progress.css'

import { Line, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Icon, Notice, Pill, Textarea, Field, IconButton } from '../components/ui'
import { scrollBehavior } from '../utils/motion'
import { hapticSuccess, hapticError } from '../utils/haptics'
import { milestoneTitle } from '../utils/reelPolishCopy'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
)

// TWICE the longest chart range.
//
// Every Trends row states its window against the window before it, so the Y
// range (12 months) needs a second 12 months behind it or the comparison is
// not "not enough history yet", it is "we never asked". A card that reports a
// gap it created itself is worse than one that reports nothing.
//
// Measured on a client logging ~3.7 nutrition rows a day, 730 days of the
// select this page makes is ~125KB uncompressed and well under that on the
// wire; the other three tables hold at most one row per day.
const HISTORY_DAYS = LONGEST_RANGE_DAYS * 2


// The milestone card used to be an ALWAYS-DARK gradient surface with pinned
// dark-mode literals. The Progress redesign (founder round 2, item 1) makes it
// one of the page's tinted see-through cards in its own tone, like the
// notices, so it now takes the theme's tokens and needs no literal at all.

// B1: one ramp for "how much of this window did you log?", used by every cell
// in the consistency strip. Stating it once is the point — the best-week cell
// carried its own thresholds and graded 5-of-7 amber while the cell beside it
// graded the same fraction green.
function ratioTone(ratio) {
  if (ratio >= 0.8) return 'var(--color-success)'
  if (ratio >= 0.5) return 'var(--color-warning)'
  return 'var(--color-error)'
}

// One cell of the consistency strip. Type carries the hierarchy (A5) and the
// hairline between cells comes from .ds-statcell, so no cell draws a box.
function ConsistencyStat({ label, hint, n, of, tone, sub }) {
  return (
    <span className="ds-statcell" style={{ flex: '1 1 160px', minWidth: 0, gap: 'var(--space-6)' }}>
      {/* F12: the LABEL is the trigger. The bare mark cost a glyph plus its
          margin in a 110px cell, which is what pushed these labels onto two
          lines and knocked the strip's numerals off a shared baseline. */}
      {/* .cons-label: faint on a solid card as shipped; text-dim on glass,
          where faint is never readable ink (B4, design.md 7a). */}
      <span className="cons-label" style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-faint)', fontWeight: 'var(--weight-medium)' }}>
        <InfoTip text={hint}>{label}</InfoTip>
      </span>
      <span className="tnum" style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', color: tone, lineHeight: 1.1 }}>
        {n}
        <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', fontWeight: 'var(--weight-normal)' }}>/{of}</span>
      </span>
      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{sub}</span>
    </span>
  )
}

// One cell of the streak card (the identity strip, roadmap 6.1, now inside
// one green see-through card: founder round 2 item 4, design.md 5.5). The
// label carries its glyph in front, sentence case. The numeral and its unit
// are ONE inline run, so "12 days" sits on one text baseline whatever the two
// sizes are (design.md 5.4), never box-bottom aligned. Current streak is the
// lead figure (semibold, text); the other two are medium text-dim, which gives
// one lead without breaking three equal columns (design.md 5.10).
function StreakStat({ label, icon, value, unit, sub, lead = false, reserveSub = true }) {
  return (
    <span className="ds-statcell" style={{ minWidth: 0 }}>
      <span className="streak-label">
        <Icon name={icon} size={13} />
        {label}
      </span>
      <span className={`streak-num tnum${lead ? ' is-lead' : ''}`}>
        {value}<span className="streak-unit"> {unit}</span>
      </span>
      {/* Reserved whether or not THIS cell has anything to say, so the
          numerals keep a shared baseline; dropped when no cell has one. */}
      {reserveSub && <span className="streak-sub">{sub || '\u00a0'}</span>}
    </span>
  )
}

// The chart's series is one slot per DAY now (padToWindow), so a window of
// seven slots is seven calendar days. It used to be the last seven weigh-ins,
// which for someone weighing in twice a week was a month labelled "7-day".
// Empty days are skipped, and draw no point of their own.
function computeRollingAverage(data, window = 7) {
  return data.map((d, i) => {
    if (d.weight == null) return null
    const vals = data.slice(Math.max(0, i - window + 1), i + 1).map(x => x.weight).filter(v => v != null)
    return Math.round((vals.reduce((sum, v) => sum + v, 0) / vals.length) * 10) / 10
  })
}

function Dashboard({ profile, hasSoloPremium = true }) {
  const [weightHistory, setWeightHistory] = useState([])
  const [plainCharts, togglePlain] = usePlainCharts()
  // The Trends window. One per card, chosen by the reader in the panel header.
  const [trendRangeKey, setTrendRangeKey] = useState(DEFAULT_RANGE)
  const [calorieHistory, setCalorieHistory] = useState([])
  const [targets, setTargets] = useState(null)
  // Who wrote the current targets, for the first-day card's sentence
  // (utils/firstWeek). Separate from `targets` so null keeps meaning "no row"
  // everywhere else; `loaded: false` withholds the sentence.
  const [targetsWriter, setTargetsWriter] = useState({ loaded: false, latestSetBy: null, failed: false, uid: null })
  // Pre-first check-in and not yet in a due window: no "To do" (AC 32).
  const [checkinNotYetOwed, setCheckinNotYetOwed] = useState(false)
  const [firstCheckinDueDate, setFirstCheckinDueDate] = useState(null)
  // This period's due day (YYYY-MM-DD): "To do" is muted before it, red from it.
  const [checkinDueDate, setCheckinDueDate] = useState(null)
  // The plan in force on any day (utils/targetHistory): past days are graded
  // against it, never against today's targets.
  const [targetOn, setTargetOn] = useState(() => constantLookup(null))
  const [cardioHistory, setCardioHistory] = useState([])
  const [stepsHistory, setStepsHistory] = useState([])
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [checkIn, setCheckIn] = useState({ adherence_rating: 5, energy_level: 5, obstacles: '', notes: '' })
  const [checkInSaved, setCheckInSaved] = useState(false)
  const [existingCheckIn, setExistingCheckIn] = useState(null)
  const [checkinInterval, setCheckinInterval] = useState(1)
  const [checkinWeekday, setCheckinWeekday] = useState(DEFAULT_CHECKIN_WEEKDAY)
  const [checkinRequested, setCheckinRequested] = useState(false)
  const [coveringCheckIn, setCoveringCheckIn] = useState(null)
  const [questions, setQuestions] = useState([])      // coach's custom check-in questions (empty = legacy form)
  const [answers, setAnswers] = useState({})          // { [questionId]: value }
  const [notice, setNotice] = useState(null)          // branded one-button notice message, or null
  const [streak, setStreak] = useState(0)
  // The other two identity facts, from the same one round trip as the streak.
  const [daysLogged, setDaysLogged] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)
  const [bestWeek, setBestWeek] = useState(null)
  const [consistency, setConsistency] = useState(null)
  const [heatmapData, setHeatmapData] = useState({})
  const [milestone, setMilestone] = useState(null)
  const [loggedToday, setLoggedToday] = useState(false)
  // The ONE sub-line the strip still carries, and the only one worth the row:
  // a run worth noticing. (A run "about to break" used to carry a keep-it
  // line: loss-aversion on a food streak, an eating-disorder risk pattern the
  // coach lead flagged, so a day not logged yet now says nothing.) The
  // standing labels that
  // used to sit beside it went -- "All time" restated DAYS LOGGED, and "Your
  // best yet" restated what the leaf and the tree showing the same number
  // already say. A caption that only repeats its own label is a line of noise
  // the eye has to clear before reaching the numerals.
  const streakSub = streak >= 7 && loggedToday ? "You're on a roll" : ''
  const [cardOrder, setCardOrder] = useState(profile?.layout?.dashboard || [])

  async function saveCardOrder(next) {
    setCardOrder(next)
    const { error } = await supabase
      .from('profiles')
      .update({ layout: { ...(profile?.layout || {}), dashboard: next } })
      .eq('id', profile.id)
    if (error) console.error(error)
  }
  const [pageLoading, setPageLoading] = useState(true)
  // The photos, fetched here so the Progress photos card shows only once
  // there is a photo (founder 2026-12-15: an empty card's "Add photos" only
  // hopped to Today). Adding one is Today's Measurements row, or the check-in.
  // A failed load still shows the card, with Try again, so an error never
  // reads as "no photos". The page waits on the list so the card never pops.
  const photoData = usePhotos(profile?.id)
  const showPhotos = photoData.error || (photoData.photos?.length ?? 0) > 0
  const [lockInfo, setLockInfo] = useState({ locked: false, days: 0, reason: 'active' })
  const [hideCalories, setHideCalories] = useState(false)
  const [showOffboardNotice, setShowOffboardNotice] = useState(false)
  const [offboardReason, setOffboardReason] = useState(null)
  const [showNudgeNotice, setShowNudgeNotice] = useState(false)
  const [nudgeTimestamp, setNudgeTimestamp] = useState('')
  // Re-measure reminder: surfaced here (their home) so it's actually seen, not
  // just on the Log page. Steady ~monthly cadence — a gentle prompt, never nags.
  const [lastMeasuredIso, setLastMeasuredIso] = useState(null)
  const [showMeasReminder, setShowMeasReminder] = useState(false)

  // Section collapse state.
  //
  // Two sections, where there were nine. Today and Trends do not collapse:
  // Today is the page's answer and Trends is four panels already folded into
  // one, so a chevron on either offers to hide the thing the reader came for.
  // The seven keys that went (stats, targets, weightChart, calorieChart,
  // cardioChart, stepsChart) named panels that no longer exist.
  const [sectionsCollapsed, setSectionsCollapsed] = useState({
    reports: false,
    checkin: false,
    consistency: false,
  })

  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  // Deep-link from a notification (?focus=reports): expand + scroll to it.
  // 'chat' is handled by ChatBubble.
  // Only the tab on screen may act on (and consume) ?focus: kept alive, a
  // hidden My Progress would otherwise eat a parameter meant for another page.
  const tabActive = useContext(TabActiveContext)
  // The phone title row carries the bell and avatar (the slim top bar is
  // hidden on / for client and solo: utils/pageChrome); desktop keeps its bar.
  const isMobile = useMediaQuery('(max-width: 600px)')
  // Chart axis, legend and title ink: the page's own --color-muted, so it
  // follows the glass retune (#888 fails on frost). See hooks/useChartInk.
  const chartInk = useChartInk()
  useEffect(() => {
    if (!tabActive) return
    const focus = searchParams.get('focus')
    if (!focus || focus === 'chat') return
    let timer, tries = 0
    const scrollWhenReady = () => {
      const el = document.getElementById('section-' + focus)
      if (el) {
        el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
        // Move focus with the view, so a keyboard or screen-reader user lands
        // on the section too (the sections carry tabIndex -1 for this).
        el.focus({ preventScroll: true })
      } else if (tries++ < 20) timer = setTimeout(scrollWhenReady, 100)
    }
    const raf = requestAnimationFrame(() => {
      setSectionsCollapsed(prev => ({ ...prev, [focus]: false }))
      timer = setTimeout(scrollWhenReady, 80)
    })
    const sp = new URLSearchParams(searchParams)
    sp.delete('focus')
    setSearchParams(sp, { replace: true })
    return () => { cancelAnimationFrame(raf); clearTimeout(timer) }
  }, [searchParams, setSearchParams, tabActive])

  function toggleSection(key) {
    setSectionsCollapsed(prev => ({ ...prev, [key]: !prev[key] }))
  }

  // Coming back to this tab (it is kept alive, see useTabReturn) re-runs the
  // load SILENTLY: the page the reader left stays on screen and updates in
  // place, rather than dropping back to placeholders.
  const [reloadTick, setReloadTick] = useState(0)
  const silentReload = useRef(false)
  useTabReturn(() => { silentReload.current = true; setReloadTick(t => t + 1) })

  // Pull to refresh: Apple Health first, then the same silent reload a tab
  // return does, so the page updates in place rather than blanking.
  async function pullRefresh() {
    await syncAppleHealth(profile?.id, { force: true })
      .catch(err => console.error('Apple Health sync failed:', err))
    silentReload.current = true
    setReloadTick(t => t + 1)
  }

  useEffect(() => {
    async function loadPage() {
      const silent = silentReload.current
      silentReload.current = false
      if (!silent) setPageLoading(true)
      await Promise.all([
        fetchWeightHistory(),
        fetchCalorieHistory(),
        fetchTargets(),
        fetchCardioHistory(),
        fetchStepsHistory(),
        fetchStreak(),
        fetchNutritionAnalytics(),
      ])
      if (profile?.role === 'client') {
        await Promise.all([fetchCheckIn(), fetchLockState(), fetchNudgeNotice()])
      }
      if (profile?.role === 'solo') {
        await fetchOffboardNotice()
      }
      if (profile?.role === 'client' || profile?.role === 'solo') {
        await fetchLastMeasured()
      }
      setPageLoading(false)
    }
    loadPage()
  }, [reloadTick])

  useEffect(() => {
    const MILESTONES = [7, 14, 30, 60, 90]
    // Clients and solo users both get the in-app celebration. The edge function
    // records the streak and only emails a coach when an active relationship
    // exists, so solo users (no coach) get the banner with no email side effect.
    if ((profile?.role !== 'client' && profile?.role !== 'solo') || !streak || !MILESTONES.includes(streak)) return

    async function fireMilestone() {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      if (!currentSession) return

      try {
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/milestone-reached`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${currentSession.access_token}`,
            },
            body: JSON.stringify({ streakCount: streak }),
          },
        )
        const result = await res.json()
        if (result?.ok && result?.milestone) {
          setMilestone(result.milestone)
        }
      } catch (error) {
        console.error('Milestone check failed:', error)
      }
    }

    fireMilestone()
  }, [streak, profile?.role])

  // The 30 MOST RECENT weigh-ins, not the 30 oldest.
  //
  // This was `ascending: true` with `limit(30)`, which asks the database for
  // the earliest 30 rows a user has ever logged — so the longer someone used
  // the app the further out of date their weight chart got. A client with 90
  // days of weigh-ins was shown July through September in October, and the
  // panel's own title said "Weight trend". It survived because the chart was
  // still full of plausible, correctly-drawn, steadily-falling data; nothing
  // about it looked broken unless you read the axis.
  async function fetchWeightHistory() {
    // Filtered by DATE, like its three siblings — not `limit(HISTORY_DAYS)`,
    // which counts ROWS. `fetchWeight` orders a single day's weigh-ins and
    // takes the newest, so more than one row per date is a state this table
    // supports; under a row limit a user who weighs in twice a day would reach
    // back only half as far and quietly lose the oldest months of the year
    // view. A day window asks for what the chart actually plots.
    const { from, to } = historyWindow(HISTORY_DAYS)
    const { data, error } = await supabase
      .from('weight_log').select('logged_date, weight, unit')
      .gte('logged_date', from).lte('logged_date', to)
      .order('logged_date', { ascending: true })
    if (error) console.error(error)
    // `date` is the MM-DD the charts plot; `iso` is the real date. Trends window
    // by calendar and cannot use the label — MM-DD has no year, so it can
    // neither be compared across one nor sorted through December into January.
    else setWeightHistory(data
      .map(d => ({ iso: d.logged_date, date: d.logged_date.slice(5), weight: parseFloat(d.weight), unit: d.unit })))
  }

  async function fetchCalorieHistory() {
    const { from, to } = historyWindow(HISTORY_DAYS)
    const { data, error } = await supabase
      .from('nutrition_log').select('logged_date, calories')
      .gte('logged_date', from).lte('logged_date', to)
    if (error) console.error(error)
    else {
      const grouped = {}
      data.forEach(e => { grouped[e.logged_date] = (grouped[e.logged_date] || 0) + e.calories })
      // Sorted on the ISO date, not the MM-DD label. A 30-day window that spans
      // a new year sorted "01-04" before "12-20" and drew the chart inside out;
      // it only ever misbehaved in the first weeks of January.
      setCalorieHistory(Object.entries(grouped).map(([date, calories]) => ({
        iso: date, date: date.slice(5), calories
      })).sort((a, b) => a.iso.localeCompare(b.iso)))
    }
  }

  // Logging-consistency self-analytics, all from one 90-day nutrition pull:
  // best week, weekday/weekend split, and the heatmap grid. Purely descriptive —
  // reports the user's own consistency, never prescribes or adjusts a plan.
  async function fetchNutritionAnalytics() {
    const start = new Date()
    start.setDate(start.getDate() - 97)
    const { data, error } = await supabase
      .from('nutrition_log').select('logged_date, calories')
      // Days logged here, not days brought in from another app.
      .is('import_id', null)
      .gte('logged_date', toLocalDateString(start))
    if (error) { console.error(error); return }

    // Heatmap: total calories per logged date.
    const byDate = {}
    data.forEach(e => {
      if (!byDate[e.logged_date]) byDate[e.logged_date] = { calories: 0 }
      byDate[e.logged_date].calories += e.calories || 0
    })
    setHeatmapData(byDate)

    const loggedDates = new Set(Object.keys(byDate))

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Best week: most logged days in any Sun–Sat window over the last 13 weeks.
    const currentWeekStart = new Date(today)
    currentWeekStart.setDate(today.getDate() - today.getDay())
    let best = null
    let bestCount = -1
    for (let w = 0; w < 13; w++) {
      const weekStart = new Date(currentWeekStart)
      weekStart.setDate(currentWeekStart.getDate() - w * 7)
      const count = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart); d.setDate(weekStart.getDate() + i)
        return toLocalDateString(d)
      }).filter(d => loggedDates.has(d)).length
      if (count > bestCount) {
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        bestCount = count
        best = { count, startDate: weekStart, endDate: weekEnd }
      }
    }
    setBestWeek(best)

    // Weekday vs weekend logging over the last 30 days.
    const last30 = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today); d.setDate(today.getDate() - i)
      return { dateStr: toLocalDateString(d), dow: d.getDay() }
    })
    const weekday = last30.filter(o => o.dow >= 1 && o.dow <= 5)
    const weekend = last30.filter(o => o.dow === 0 || o.dow === 6)
    setConsistency({
      weekdayLogged: weekday.filter(o => loggedDates.has(o.dateStr)).length,
      weekdayTotal: weekday.length,
      weekendLogged: weekend.filter(o => loggedDates.has(o.dateStr)).length,
      weekendTotal: weekend.length,
    })
  }

  async function fetchTargets() {
    const uid = (await supabase.auth.getSession()).data.session.user.id
    const [{ data, error }, versionRes] = await Promise.all([
      supabase.from('targets').select('*').eq('user_id', uid).maybeSingle(),
      // The writer of the latest graded change: honours plan-on-invite, and
      // is not overwritten when onboarding adds a goal weight to a coach's row.
      supabase.from('target_versions').select('set_by').eq('user_id', uid)
        .order('effective_date', { ascending: false }).limit(1).maybeSingle(),
    ])
    if (error) console.error(error)
    else setTargets(data)
    if (versionRes.error) console.error(versionRes.error)
    // Either read failing fails closed: no claim that the coach acted.
    setTargetsWriter({ loaded: true, latestSetBy: versionRes.data?.set_by ?? null, failed: Boolean(error || versionRes.error), uid })
    const lookup = await fetchTargetLookup(supabase, uid, data)
    setTargetOn(() => lookup)
  }

  async function fetchCardioHistory() {
    const { from, to } = historyWindow(HISTORY_DAYS)
    const { data, error } = await supabase
      .from('cardio_log').select('logged_date, duration')
      .eq('counts_as_cardio', true)
      .gte('logged_date', from).lte('logged_date', to)
    if (error) console.error(error)
    else {
      const grouped = {}
      data.forEach(e => { grouped[e.logged_date] = (grouped[e.logged_date] || 0) + e.duration })
      setCardioHistory(Object.entries(grouped).map(([date, minutes]) => ({
        iso: date, date: date.slice(5), minutes
      })).sort((a, b) => a.iso.localeCompare(b.iso)))
    }
  }

  async function fetchStepsHistory() {
    const { from, to } = historyWindow(HISTORY_DAYS)
    const { data, error } = await supabase
      .from('steps_log').select('logged_date, steps')
      .gte('logged_date', from).lte('logged_date', to)
    if (error) console.error(error)
    else setStepsHistory(data.map(d => ({
      iso: d.logged_date, date: d.logged_date.slice(5), steps: d.steps
    })).sort((a, b) => a.iso.localeCompare(b.iso)))
  }

  // Days logged, longest run and current run, in one round trip.
  //
  // This used to pull 60 days of `logged_date` and walk backwards through them
  // in the browser. That had a ceiling of 60 built into its own query window
  // while MILESTONES below lists 90, so a 90-day streak could not be reported
  // and that celebration was unreachable. It also could not answer "longest
  // ever" or "days logged" without shipping a user's entire history here to be
  // counted.
  //
  // The local date is passed in rather than read from the database, which
  // answers in UTC: west of Greenwich, an evening would otherwise be counted
  // as tomorrow and every streak would read as broken for the last hours of
  // each day.
  async function fetchStreak() {
    const { data, error } = await supabase.rpc('logging_identity', {
      p_today: toLocalDateString(new Date()),
    })
    if (error) { console.error(error); return }
    const row = data?.[0]
    if (!row) return
    setStreak(row.current_streak ?? 0)
    setLongestStreak(row.longest_streak ?? 0)
    setDaysLogged(row.days_logged ?? 0)
    setLoggedToday(Boolean(row.logged_today))
  }

  // Client messaging lives at /coach — a page, not a bubble. It passed through
  // a globally mounted <ClientChat> on the way, which is why this comment used
  // to name one; that component had no call site by the end and is now gone.

  async function fetchCheckIn() {
    const userId = (await supabase.auth.getSession()).data.session.user.id
    const { data: rel } = await supabase
      .from('coach_clients').select('coach_id, created_at, checkin_interval_weeks, checkin_weekday, checkin_requested_at')
      .eq('client_id', userId).eq('status', 'active').maybeSingle()
    const interval = rel?.checkin_interval_weeks || 1
    const weekday = rel?.checkin_weekday ?? DEFAULT_CHECKIN_WEEKDAY
    setCheckinInterval(interval)
    setCheckinWeekday(weekday)

    // The coach's custom questionnaire (empty → legacy 4-field form).
    let qs = []
    if (rel?.coach_id) {
      const { data: qData } = await supabase
        .from('checkin_questions').select('*')
        .eq('coach_id', rel.coach_id).eq('archived', false).order('position')
      qs = qData || []
    }
    setQuestions(qs)

    // The latest one, counted by the coach's rule (coversPeriod), not looked
    // up by this period's exact key: after the coach moves the check-in day
    // the key moves too, and a client who had already checked in was shown
    // "To do" and, on submitting, filed a second one for the same week.
    const period = checkinPeriod(interval, new Date(), weekday)
    const { data: rows, error } = await supabase
      .from('check_ins').select('*')
      .eq('client_id', userId)
      .order('week_of', { ascending: false }).limit(1)
    if (error) { console.error(error); return }
    const covering = coversPeriod(rows?.[0], period) ? rows[0] : null
    // A check-in the coach asked for off schedule, not yet answered: the card
    // asks for a NEW one even if this period's is already in.
    const requested = rel?.checkin_requested_at && !(rows?.[0]?.created_at && rows[0].created_at >= rel.checkin_requested_at)
    setCheckinRequested(Boolean(requested))
    // First-week states: the first check-in period after joining is still
    // open and not yet in its due window, so nothing is owed yet.
    const sched = checkinSchedule({ joinedAt: rel?.created_at, intervalWeeks: interval, weekday, latest: rows?.[0] })
    setCheckinNotYetOwed(sched.preFirst && !sched.due)
    setFirstCheckinDueDate(sched.firstDue)
    setCheckinDueDate(sched.dueDate)
    setCoveringCheckIn(covering)
    const data = requested ? null : covering
    setExistingCheckIn(data)

    if (qs.length) {
      const vals = {}
      qs.forEach(q => { vals[q.id] = blankValue(q.type, q.config) })
      if (Array.isArray(data?.answers)) data.answers.forEach(a => { if (a.question_id in vals) vals[a.question_id] = a.value })
      setAnswers(vals)
    } else if (data) {
      setCheckIn({
        adherence_rating: data.adherence_rating || 5,
        energy_level: data.energy_level || 5,
        obstacles: data.obstacles || '',
        notes: data.notes || ''
      })
    }
  }

  async function saveCheckIn() {
    const custom = questions.length > 0
    if (custom) {
      if (validateAnswers(questions, answers).length > 0) {
        setNotice('Please answer all required questions before submitting.')
        return
      }
    } else {
      if (!checkIn.obstacles.trim()) {
        setNotice('Please fill in the obstacles field before submitting.')
        return
      }
      if (!checkIn.notes.trim()) {
        setNotice('Please fill in the notes for your coach before submitting.')
        return
      }
    }

    const { data: { session: currentSession } } = await supabase.auth.getSession()
    // Editing this period's check-in updates THAT row, whatever key it was
    // filed under; a new one takes the current period's key.
    // A requested check-in when this period's is already in is a new one,
    // keyed by today; otherwise it is this period's.
    const weekOf = existingCheckIn?.week_of
      || (checkinRequested && coveringCheckIn ? toLocalDateString(new Date()) : checkinPeriod(checkinInterval, new Date(), checkinWeekday).weekOf)

    // Get coach info
    const { data: coachRelation } = await supabase
      .from('coach_clients')
      .select('coach_id')
      .eq('client_id', currentSession.user.id)
      .eq('status', 'active')
      .maybeSingle()

    // Used only to decide whether there's a coach to notify; the notify-checkin
    // function derives the recipient + names server-side from the caller.
    let coachEmail = null
    if (coachRelation) {
      const { data: coachProfile } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', coachRelation.coach_id)
        .single()
      coachEmail = coachProfile?.email
    }

    const answersSnapshot = custom ? buildAnswers(questions, answers) : null
    const payload = custom
      ? { client_id: currentSession.user.id, week_of: weekOf, answers: answersSnapshot }
      : {
          client_id: currentSession.user.id, week_of: weekOf,
          adherence_rating: checkIn.adherence_rating, energy_level: checkIn.energy_level,
          obstacles: checkIn.obstacles, notes: checkIn.notes,
        }
    const { error } = await supabase.from('check_ins').upsert(payload, { onConflict: 'client_id,week_of' })
    if (error) { console.error(error); hapticError(); setNotice('Could not submit your check-in. Please try again.') }
    else {
      hapticSuccess()
      setCheckInSaved(true); setShowCheckIn(false); fetchCheckIn(); refreshNotifications(); setTimeout(() => setCheckInSaved(false), 3000)
      // Notify coach by email
      if (coachEmail) {
        const body = custom
          ? { answers: answersSnapshot.map(a => ({ prompt: a.prompt, text: formatAnswer(a) })) }
          : { adherence: checkIn.adherence_rating, energy: checkIn.energy_level, obstacles: checkIn.obstacles, notes: checkIn.notes }
        fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-checkin`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentSession.access_token}`,
          },
          body: JSON.stringify(body),
        })
      }
    }
  }

  async function fetchLockState() {
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    const { data: connection } = await supabase
      .from('coach_clients')
      .select('id, created_at, lock_cleared_at, hide_calories, paused_until')
      .eq('client_id', currentSession.user.id)
      .eq('status', 'active')
      .maybeSingle()
    if (!connection) {
      setHideCalories(false)
      return // no active coach — lock never applies
    }
    setHideCalories(Boolean(connection.hide_calories))
    const { data: lastLog } = await supabase
      .from('nutrition_log')
      .select('logged_date')
      .eq('user_id', currentSession.user.id)
      .is('import_id', null) // imported history predates the coach; never a lapse
      .order('logged_date', { ascending: false })
      .limit(1)
      .maybeSingle()
    const result = resolveLockState({
      lastNutritionDate: lastLog?.logged_date || null,
      connectionCreatedAt: connection.created_at,
      lockClearedAt: connection.lock_cleared_at || null,
      pausedUntil: connection.paused_until || null,
    })
    setLockInfo(result)
  }

  async function fetchOffboardNotice() {
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    if (!currentSession) return

    const { data } = await supabase
      .from('profiles')
      .select('offboarded_at, offboard_reason')
      .eq('id', currentSession.user.id)
      .maybeSingle()

    const coachInitiated =
      data?.offboard_reason === 'coach_offboarded' ||
      data?.offboard_reason === 'coach_deleted'

    if (!data?.offboarded_at || !coachInitiated) return

    setOffboardReason(data.offboard_reason)
    setShowOffboardNotice(true)
  }

  async function fetchLastMeasured() {
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    const uid = currentSession?.user?.id
    if (!uid) return
    const { data } = await supabase.from('body_measurements').select('logged_date')
      .eq('user_id', uid).order('logged_date', { ascending: false }).limit(1).maybeSingle()
    const iso = data?.logged_date ?? null
    setLastMeasuredIso(iso)
    const dismissed = iso && localStorage.getItem(`meas_reminder_dismissed_${uid}_${iso}`) === 'true'
    setShowMeasReminder(measurementStatus({ lastMeasuredIso: iso, cadenceDays: 28 }).due && !dismissed)
  }

  async function fetchNudgeNotice() {
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    if (!currentSession?.user?.id) return

    const { data: connection, error: connectionError } = await supabase
      .from('coach_clients')
      .select('last_nudged_at')
      .eq('client_id', currentSession.user.id)
      .eq('status', 'active')
      .maybeSingle()

    if (connectionError) {
      console.error(connectionError)
      return
    }

    const lastNudgedAt = connection?.last_nudged_at
    if (!lastNudgedAt) {
      setShowNudgeNotice(false)
      return
    }

    const nudgeTime = new Date(lastNudgedAt).getTime()
    const isRecent = Date.now() - nudgeTime < 48 * 60 * 60 * 1000
    if (!isRecent) {
      setShowNudgeNotice(false)
      return
    }

    const dismissed = localStorage.getItem(`nudge_dismissed_${currentSession.user.id}_${lastNudgedAt}`)
    if (dismissed) {
      setShowNudgeNotice(false)
      return
    }

    const { data: todayLog, error: logError } = await supabase
      .from('nutrition_log')
      .select('id')
      .eq('user_id', currentSession.user.id)
      .eq('logged_date', toLocalDateString(new Date()))
      .limit(1)
      .maybeSingle()

    if (logError) {
      console.error(logError)
      return
    }

    setNudgeTimestamp(lastNudgedAt)
    setShowNudgeNotice(!todayLog)
  }

  const chartOptions = {
    responsive: true,
    animation: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: chartInk,
          boxWidth: 12,
          padding: 12,
          font: { size: 11 },
        }
      },
      tooltip: {
        backgroundColor: CHART.tooltipBg,
        borderColor: CHART.tooltipBorder,
        borderWidth: 1,
        titleColor: CHART.tooltipTitle,
        bodyColor: CHART.tooltipBody,
        padding: 10,
        cornerRadius: 6,
        displayColors: false,
      }
    },
    scales: {
      x: { ticks: { color: chartInk, maxRotation: 0, autoSkip: true, autoSkipPadding: 12 }, grid: { color: CHART.grid } },
      y: { ticks: { color: chartInk }, grid: { color: CHART.grid } }
    }
  }
  // Cards are `.progress-card` (pages/progress.css): cardStyle's solid values
  // exactly, padded 16 on a phone and 20 from 601 (design.md 5.2), and frosted
  // under the glass switch. An inline style would beat every glass rule.
  // Plot the weight trend in the coach-set goal's unit (falling back to the most
  // recent logged unit) so the chart tracks the goal instead of whatever unit
  // each weigh-in happened to be logged in. Convert every point into that unit.
  const weightDisplayUnit = targets?.weight_goal
    ? normUnit(targets.weight_goal_unit)
    : normUnit(weightHistory[weightHistory.length - 1]?.unit)
  const weightHistoryDisplay = weightHistory.map(d => ({
    ...d,
    weight: Math.round(convertWeight(d.weight, normUnit(d.unit || weightDisplayUnit), weightDisplayUnit) * 10) / 10,
  }))
  // Weight-trend chart labels its y-axis with the active unit so the scale reads
  // unambiguously (72 on a kg chart vs a lbs chart mean very different things).
  const weightChartOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      tooltip: { ...chartOptions.plugins.tooltip, callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y} ${unitLabel(weightDisplayUnit)}` } },
    },
    scales: {
      ...chartOptions.scales,
      y: { ...chartOptions.scales.y, title: { display: true, text: `Weight (${unitLabel(weightDisplayUnit)})`, color: chartInk } },
    },
  }
  // Value-axis title so every chart names its metric + unit (matches the
  // weight-trend chart). Same base options; only the y-axis title differs.
  const withYTitle = (base, text) => ({
    ...base,
    scales: { ...base.scales, y: { ...base.scales.y, title: { display: true, text, color: chartInk } } },
  })
  const calorieChartOptions = withYTitle(chartOptions, 'Calories (kcal)')
  const cardioChartOptions = withYTitle(chartOptions, 'Cardio (min)')
  const stepsChartOptions = withYTitle(chartOptions, 'Steps')


  // ── The Trends panel ───────────────────────────────────────────────────
  //
  // Replaces three full-width 30-day bar charts and the weight line chart —
  // four panels and ~2,400px that all left the comparison to the reader.
  // Each row states the move; the chart is the row's disclosure.
  // The window the whole card reads over — chips in the panel header, not a
  // constant here. See chartRange.js for why the sentence and the chart must
  // share it.
  const trendRange = rangeByKey(trendRangeKey)
  const TREND_DAYS = trendRange.days
  const TREND_SPAN = trendRange.span

  // The chart-colour toggle moved with its chart. It used to sit in each chart
  // panel's SectionHeader, and those panels are gone; dropping it would have
  // quietly removed a control rather than relocating one. Inside the disclosure
  // it has no section title to sit beside, so it takes a written label — the
  // bare switch alone said nothing about what it switched.
  const gradedChart = (key, chart) => (
    <>
      {/* Label left, switch right (frame D3; it was right-aligned as a pair). */}
      <div className="progress-chart-toggle">
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Color bars by target</span>
        <ChartColorToggle plain={plainCharts.has(key)} onToggle={() => togglePlain(key)} />
      </div>
      {chart}
    </>
  )

  // A chart is now a function of the selected range, not a fixed node: W and M
  // plot the logged days, Y plots one averaged point per month. `bucketHistory`
  // owns that reshaping so the four call sites below stay declarations.
  //
  // An EMPTY bucket is its own state and must not fall through to a chart with
  // no bars in it. A year view on an account three weeks old, or a week view
  // after seven quiet days, draws an axis around nothing and reads as broken
  // rather than as "no data here yet".
  // `targetKey` attaches each day's own plan to its row (chartRange targetFor).
  const rangedChart = (history, valueKey, render, targetKey = null) => (rangeKey) => {
    const targetFor = targetKey ? targetFn(targetOn, targetKey) : null
    const rows = bucketHistory(history, valueKey, rangeKey, { targetFor })
    if (rows.length === 0) {
      return (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: 'var(--space-16) 0', textAlign: 'center' }}>
          Nothing logged in the {rangeByKey(rangeKey).name.toLowerCase()}.
        </p>
      )
    }
    // Drawn over the whole window, empty days and all, so W and M are
    // visibly different spans even for a client who logs now and then.
    return render(padToWindow(rows, valueKey, rangeKey, { targetFor }), rangeKey)
  }
  const fmtDelta = (t, unit, digits = 0) => {
    if (!hasTrend(t)) return null
    // A move inside the dead band prints its SIZE as nothing useful: cardio
    // drifting 0.4 of a minute rendered "−0 min vs previous 14 days", a signed
    // zero that reads as a rounding bug rather than as steadiness. The flat
    // band already decided this is not a trend, so the row says so in words.
    if (t.direction === 'flat') return 'Steady'
    const sign = t.delta > 0 ? '+' : '−'
    const size = Math.abs(t.delta)
    // Thousands separator, or a step delta reads "−1358".
    const shown = digits > 0
      ? size.toFixed(digits)
      : Math.round(size).toLocaleString()
    // No "vs previous 30 days": the W/M/Y control above the rows already
    // names the window, and the arrow already names the direction. Apple's
    // Health trends say the change and nothing else.
    return `${sign}${shown}${unit}`
  }
  // The smallest change in each metric a person could actually act on, in that
  // metric's own unit. A move must clear this AND the client's own day-to-day
  // wobble before the card claims a direction (see progressTrends.js).
  //
  // These are not statistics, they are judgements about the unit, which is why
  // they live at the call site rather than in the util:
  //   calories  25/day  — below what food logging can resolve; portion
  //                       estimates are routinely out by more than this
  //   cardio     2 min  — shorter than the rounding on a logged session
  //   steps    250/day  — a few minutes' walking, inside normal day-to-day drift
  //   weight     0.4    — lb or kg; scale and hydration noise sit under this,
  //                       and a fortnightly move above it is real progress
  const MIN_MATERIAL = { calories: 25, minutes: 2, steps: 250, weight: 0.4 }
  const trendOf = (history, key) =>
    windowTrend(history, key, { days: TREND_DAYS, minMaterial: MIN_MATERIAL[key] })

  // F3: the row always carries a value, including when there is no trend to
  // report. "Average per logged day · 0 days" was the first draft of this and
  // it said nothing — an average over no days is not an average.
  const trendSub = (t, unit, digits = 0) => {
    const delta = fmtDelta(t, unit, digits)
    if (delta) return delta
    // One word, as Apple's Health rows do ("Average"): the window is the
    // W/M/Y control's job, and how many days fed it is not a question anyone
    // opening this card is asking.
    if (t.nCurrent === 0) return 'No data'
    return 'Average'
  }

  const trendMetrics = [
    ...(hideCalories ? [] : [(() => {
      const t = trendOf(calorieHistory, 'calories')
      return {
        key: 'calories', label: 'Calories', color: 'var(--color-calories)', trend: t,
        display: t.current != null ? `${Math.round(t.current).toLocaleString()}` : '—',
        sub: trendSub(t, ' cal'),
        chart: calorieHistory.length > 0 ? rangedChart(calorieHistory, 'calories', (rows) => gradedChart('calorieChart',
          <Bar data={metricBarData({ history: rows, valueKey: 'calories', label: 'Calories', target: null, fallback: (a) => `rgba(251, 191, 36, ${a})`, bidirectional: true, plain: plainCharts.has('calorieChart') })} options={calorieChartOptions} />
        ), 'calories') : null,
      }
    })()]),
    (() => {
      const t = trendOf(cardioHistory, 'minutes')
      return {
        key: 'cardio', label: 'Cardio', color: 'var(--color-cardio)', trend: t,
        display: t.current != null ? `${Math.round(t.current)} min` : '—',
        sub: trendSub(t, ' min'),
        chart: cardioHistory.length > 0 ? rangedChart(cardioHistory, 'minutes', (rows) => gradedChart('cardioChart',
          <Bar data={metricBarData({ history: rows, valueKey: 'minutes', label: 'Minutes', target: null, fallback: (a) => `rgba(59, 130, 246, ${a})`, plain: plainCharts.has('cardioChart') })} options={cardioChartOptions} />
        ), 'cardio_minutes') : null,
      }
    })(),
    (() => {
      const t = trendOf(stepsHistory, 'steps')
      return {
        key: 'steps', label: 'Steps', color: 'var(--color-steps)', trend: t,
        display: t.current != null ? Math.round(t.current).toLocaleString() : '—',
        sub: trendSub(t, ' steps'),
        chart: stepsHistory.length > 0 ? rangedChart(stepsHistory, 'steps', (rows) => gradedChart('stepsChart',
          <Bar data={metricBarData({ history: rows, valueKey: 'steps', label: 'Steps', target: null, fallback: (a) => `rgba(167, 139, 250, ${a})`, plain: plainCharts.has('stepsChart') })} options={stepsChartOptions} />
        ), 'steps') : null,
      }
    })(),
    (() => {
      // Weight trends on the DISPLAY series, so the average is in the same
      // unit as the goal rather than whatever unit each weigh-in was logged in.
      const t = windowTrend(weightHistoryDisplay, 'weight', { days: TREND_DAYS, minMaterial: MIN_MATERIAL.weight })
      return {
        // The direction mark is GREY for weight (founder rule, coach review
        // 1): up is good on a bulk and bad on a cut, so the mark never grades
        // it. The weight hue stays on the chart line only.
        key: 'weight', label: 'Weight', color: 'var(--color-muted)', trend: t,
        display: t.current != null ? `${t.current.toFixed(1)} ${unitLabel(weightDisplayUnit)}` : '—',
        sub: trendSub(t, ` ${unitLabel(weightDisplayUnit)}`, 1),
        chart: weightHistory.length > 1 ? rangedChart(weightHistoryDisplay, 'weight', (rows, rangeKey) => (
          <>
            <Line
              data={{
                labels: rows.map(d => d.date),
                datasets: [
                  {
                    label: 'Weight',
                    data: rows.map(d => d.weight),
                    // eslint-disable-next-line no-restricted-syntax -- chart.js renders to a canvas and cannot resolve a CSS var; kept matched to the metric token by hand.
                    borderColor: '#34d399',
                    backgroundColor: 'rgba(52, 211, 153, 0.15)',
                    // eslint-disable-next-line no-restricted-syntax -- chart.js renders to a canvas and cannot resolve a CSS var; kept matched to the metric token by hand.
                    pointBackgroundColor: '#34d399',
                    pointRadius: 3,
                    tension: 0.3,
                    fill: true,
                    // Weigh-ins are days apart; the line joins them across the
                    // empty days rather than breaking into dots.
                    spanGaps: true,
                  },
                  // The 7-day average is dropped on the YEAR view, deliberately.
                  // Those points are already monthly means, so a 7-point rolling
                  // mean over them is a smoothing of a smoothing covering seven
                  // MONTHS — it would render as a nearly flat line labelled
                  // "7-day avg", which is a chart saying something untrue about
                  // its own window.
                  ...(hasSoloPremium && rangeKey !== 'Y' ? [{
                    label: '7-day avg',
                    data: computeRollingAverage(rows),
                    borderColor: 'rgba(52, 211, 153, 0.45)',
                    backgroundColor: 'transparent',
                    borderDash: [4, 4],
                    pointRadius: 0,
                    tension: 0.3,
                    fill: false,
                    spanGaps: true,
                  }] : []),
                ]
              }}
              options={weightChartOptions}
            />
            {!hasSoloPremium && profile?.role !== 'client' && (
              <div style={{ marginTop: 'var(--space-16)' }}>
                <SoloUpgrade feature="The 7-day weight average" />
              </div>
            )}
          </>
        )) : null,
      }
    })(),
  ].filter(m => m.chart || m.trend.current != null)

  // First-run: a brand-new account with nothing logged yet (no nutrition,
  // weight, cardio or steps history, and nothing today). Drives a getting-
  // started card instead of a screen full of zeroed cards. Clears the moment
  // they log anything.
  const isEmptyAccount =
    !pageLoading &&
    calorieHistory.length === 0 &&
    weightHistory.length === 0 &&
    cardioHistory.length === 0 &&
    stepsHistory.length === 0 &&
    !loggedToday

  // Trends hides while a client is locked, and when no metric has anything.
  const trendsShown = !(profile?.role === 'client' && lockInfo.locked) && trendMetrics.length > 0
  const checkinBadge = checkinStatus({
    requested: checkinRequested,
    submitted: Boolean(existingCheckIn),
    notYetOwed: checkinNotYetOwed,
    dueDate: checkinDueDate,
    today: toLocalDateString(new Date()),
  })
  const paused = profile?.role === 'client' && (lockInfo.locked || lockInfo.reason === 'coach-unlocked')
  const anyNotice = Boolean(milestone || showOffboardNotice || showNudgeNotice || showMeasReminder || paused)
  // The date under the title, in the device's own locale (design.md 6a):
  // "Sunday, Dec 13".
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })

  return (
    <PullToRefresh onRefresh={pullRefresh}>
    <div className="page-fade-in progress-page" data-tab-surface>
      {/* THE LEAD CLUSTER: title block, the notices, the streak card, 12
          apart (design.md 5.1-5.2). The title block is the iOS Fitness
          "Summary" header (founder 2026-12-13, design.md 6a): "Progress" with
          today's date under it. E1: one name, on both sides and for both
          roles; the island tab says Progress too. No date CONTROL: picking a
          day is the Today tab's. */}
      <header className="progress-lead">
        <div className="progress-head">
          <div className="progress-head-text">
            <h1 className="progress-title">Progress</h1>
            <p className="progress-date">{dateLine}</p>
          </div>
          {/* Phone: the bell and avatar live here, the slim top bar is gone
              (NavBar, utils/pageChrome). Mounted only while this tab is on
              screen: NotificationCenter fetches on mount, and a second copy
              in the hidden kept tab would double the requests. */}
          {isMobile && tabActive && (
            <div className="page-head-utils">
              <NotificationCenter profile={profile} />
              <Link to="/profile" aria-label="Your profile" className="page-head-avatar">
                <Avatar url={profile?.avatar_url} name={profile?.full_name} size={32} />
              </Link>
            </div>
          )}
        </div>

        {pageLoading ? (
          <Skeleton height="69px" />
        ) : (
          <>
          {/* The notices and the paused card, one group 8 apart, under the
              title block and above the streak card (design.md 7c / 7d). */}
          {anyNotice && (
            <div className="progress-notices">
            {milestone && (
              // Behaviour, not identity (reel polish): one line, no emoji, no
              // second line. Praise for an unbroken food streak is an ED-risk
              // pattern. A tinted card like the notices (founder round 2).
              <div className="progress-card is-tint-primary progress-milestone">
                <p className="progress-tint-heading is-subhead">{milestoneTitle(milestone)}</p>
                <IconButton onClick={() => setMilestone(null)} aria-label="Dismiss">
                  <Icon name="x" size={18} />
                </IconButton>
              </div>
            )}
            {showOffboardNotice && (
              <Notice
                tone="warning"
                icon={<><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>}
                onDismiss={async () => {
                  const { data: { session } } = await supabase.auth.getSession()
                  if (session) {
                    const { error } = await supabase
                      .from('profiles')
                      .update({ offboarded_at: null, offboard_reason: null })
                      .eq('id', session.user.id)
                    if (error) console.warn('Failed to clear offboard notice:', error.message)
                  }
                  setShowOffboardNotice(false)
                }}
              >
                {offboardReason === 'coach_deleted'
                  ? "Your coach's account was closed. Your data is preserved. You're now on a solo plan and can keep tracking on your own."
                  : "Your coach ended the coaching relationship. Your data is preserved. You're now on a solo plan and can keep tracking on your own."
                }
              </Notice>
            )}

            {showNudgeNotice && (
              <Notice
                icon={<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>}
                onDismiss={() => {
                  localStorage.setItem(`nudge_dismissed_${profile.id}_${nudgeTimestamp}`, 'true')
                  setShowNudgeNotice(false)
                }}
              >
                Your coach checked in on you. Log your nutrition today to keep your progress on track.
              </Notice>
            )}

            {showMeasReminder && (
              <Notice
                icon={<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>}
                action={<Button onClick={() => navigate('/log')} variant="muted" size="sm">Update</Button>}
                onDismiss={() => {
                  if (lastMeasuredIso) localStorage.setItem(`meas_reminder_dismissed_${profile.id}_${lastMeasuredIso}`, 'true')
                  setShowMeasReminder(false)
                }}
              >
                {/* E-rule 0: the em dash here was a full stop wearing a costume. */}
                It's been {measurementStatus({ lastMeasuredIso, cadenceDays: 28 }).daysSince} days since your last measurements. A good time for a fresh set.
              </Notice>
            )}

            {paused && (
              <div className="progress-card is-tint-warning">
                <div className="progress-tint-headrow">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <h2 className="progress-tint-heading">Progress view paused</h2>
                </div>
                <p className="progress-tint-body">
                  {lockInfo.reason === 'coach-unlocked'
                    ? 'Your coach unlocked your account. You have 48 hours to log your nutrition before it locks again.'
                    : `No nutrition logged for ${lockInfo.days} ${lockInfo.days === 1 ? 'day' : 'days'}. Log today to bring your progress view back, or ask your coach to unlock it.`}
                </p>
                <p className="progress-tint-foot">
                  Your logging form is still fully available. Keep adding entries any time.
                </p>
              </div>
            )}
            </div>
          )}

          {/* THE STREAK CARD (roadmap 6.1's identity strip, inside one green
              see-through card: founder round 2 item 4). THREE CELLS, ALWAYS:
              dropping Longest when it matched Current made a column vanish at
              the moment of a personal best. The growth motif runs leaf -> tree
              (current run -> best run); Days logged is a tally and takes the
              calendar. Labels may wrap to two lines on a 320 phone (is-wrap),
              the numerals keep one line. */}
          <div className="progress-card is-tint-primary progress-streak">
            <div className="ds-statstrip is-compact is-wrap">
              <StreakStat
                label="Current streak"
                icon="leaf"
                value={streak}
                unit={streak === 1 ? 'day' : 'days'}
                sub={streakSub}
                lead
                reserveSub={Boolean(streakSub)}
              />
              <StreakStat
                label="Longest streak"
                icon="tree"
                value={longestStreak}
                unit={longestStreak === 1 ? 'day' : 'days'}
                reserveSub={Boolean(streakSub)}
              />
              <StreakStat
                label="Days logged"
                icon="calendar"
                value={daysLogged}
                unit={daysLogged === 1 ? 'day' : 'days'}
                reserveSub={Boolean(streakSub)}
              />
            </div>
          </div>
          </>
        )}
      </header>

      {pageLoading || photoData.photos === null ? (
        // The shapes of the sections to come (design.md Q4): check-in
        // (client), then Trends and photos, paired from 1024 as the page is.
        <>
          {profile?.role === 'client' && (
            <div className="progress-card">
              <Skeleton height="20px" width="160px" />
              <Skeleton height="14px" width="70%" />
              <Skeleton height="30px" width="80px" />
            </div>
          )}
          <div className="progress-cards is-paired">
            <div className="progress-card">
              <Skeleton height="20px" width="120px" />
              {[...Array(4)].map((_, i) => <Skeleton key={i} height="52px" />)}
            </div>
            <div className="progress-card">
              <Skeleton height="20px" width="140px" />
              <Skeleton height="30px" width="180px" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-12)' }}>
                <Skeleton height="209px" /><Skeleton height="209px" />
              </div>
            </div>
          </div>
        </>
      ) : (
      <>
      {isEmptyAccount && (
        <div className="progress-card is-tint-primary">
          <div className="progress-tint-headrow">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21V9" />
              <path d="M12 13C12 8.5 8.5 5.5 3.5 5.5 3.5 10 7 13 12 13z" />
              <path d="M12 11c0-3.5 3.2-6.5 8-6.5 0 4-3.2 6.5-8 6.5z" />
            </svg>
            {/* A5: a section heading on this page is --text-body / medium, which
                is what SectionHeader renders for every sibling card. The bare
                global h2 made these two the only --text-lg headings on screen. */}
            <h2 className="progress-tint-heading is-subhead">
              {profile?.role === 'client' ? "Let's get your first day in" : 'Welcome to Gardnr'}
            </h2>
          </div>
          {/* Says the coach set the targets only when the coach did. Withheld
              while loading, with the line's height kept so nothing jumps. */}
          <p className="progress-tint-body" style={{ minHeight: 'calc(var(--text-base) * 1.5)' }}>
            {profile?.role === 'client'
              ? (() => {
                  const key = firstDayTargetsKey({ targets: targetsWriter.loaded ? targets : undefined, latestSetBy: targetsWriter.latestSetBy, uid: targetsWriter.uid, failed: targetsWriter.failed })
                  return key ? firstWeekCopy.client.firstDay[key] : null
                })()
              : 'Log a meal to start your streak, then set your daily targets.'}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-10)', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={() => navigate('/log')}>Log your first meal <Icon name="right" /></Button>
            {profile?.role !== 'client' && (
              <Button variant="muted" onClick={() => navigate('/profile?focus=targets')}>Set your targets</Button>
            )}
          </div>
        </div>
      )}


      {/* Coach reports used to live here. They are correspondence, not
          progress data, and they now sit on /coach with the conversation. */}

      {/* Weekly check-in */}
      {profile?.role === 'client' && (
        <div id="section-checkin" tabIndex={-1} className="progress-card">
          <SectionHeader
            title={`${cadenceLabel(checkinInterval)} check-in`}
            collapsed={sectionsCollapsed.checkin}
            onToggle={() => toggleSection('checkin')}
            // Plain coloured status text (C1). A request is an ask, not a miss:
            // amber. "To do" is muted until the due day and red from it
            // (founder pick E2; utils/checkinStatus).
            badge={checkinBadge?.label}
            badgeColor={checkinBadge?.color}
            badgeTone="text"
            // At the right end, beside the chevron (Penpot row A).
            badgeAlign="end"
          >
              <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', margin: 'var(--space-8) 0' }}>
                {existingCheckIn
                  ? (checkinInterval > 1 ? <><Icon name="check" /> Submitted this period</> : <><Icon name="check" /> Submitted this week</>)
                  : checkinRequested
                    ? 'Your coach asked for a check-in now, outside your usual schedule.'
                    : checkinNotYetOwed && firstCheckinDueDate
                      // Pre-first and not yet due: name the first due day by
                      // the same rule and format the coach sees.
                      ? firstWeekCopy.client.progress.checkinFirstDue(formatDueDay(firstCheckinDueDate))
                      : `Due ${WEEKDAYS[checkinWeekday]}. Let your coach know how your week went.`}
              </p>
              <Button
                onClick={() => setShowCheckIn(!showCheckIn)}
                // Nothing owed yet: ghost, so it does not read as an ask.
                variant={existingCheckIn || (checkinNotYetOwed && !checkinRequested) ? 'ghost' : 'primary'}
                size="sm"
              >
                {existingCheckIn ? 'Edit' : 'Fill out'}
              </Button>
              {existingCheckIn?.coach_comment && (
                // A1/A3: this was a bordered, filled box inside the section card
                // — a second surface drawn to say "these two lines belong
                // together", which space already says. The eyebrow names it and
                // 24px of air separates it from the button above.
                <div style={{ marginTop: 'var(--space-24)' }}>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', fontWeight: 'var(--weight-medium)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 'var(--space-6)' }}>Coach's note</p>
                  <p style={{ fontSize: 'var(--text-base)', lineHeight: 1.6 }}>{existingCheckIn.coach_comment}</p>
                </div>
              )}
              {showCheckIn && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)', paddingTop: 'var(--space-16)', borderTop: '1px solid var(--color-border)', marginTop: 'var(--space-16)' }} className="ci-divider">
                  {questions.length > 0 ? (
                    questions.map(q => {
                      const val = answers[q.id]
                      const setAns = (v) => setAnswers(a => ({ ...a, [q.id]: v }))
                      const ratingMax = q.config?.max || 10
                      return (
                        <div key={q.id}>
                          <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)' }}>
                            {q.prompt}{q.required && <span style={{ color: 'var(--color-error)' }}> *</span>}
                            {q.type === 'rating' && <strong className="tnum"> {val ?? Math.ceil(ratingMax / 2)}/{ratingMax}</strong>}
                          </p>
                          {q.type === 'rating' && (
                            <input type="range" min="1" max={ratingMax} value={val ?? Math.ceil(ratingMax / 2)} onChange={(e) => setAns(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
                          )}
                          {/* D2: these were a local checkinPillStyle/-Active pair,
                              i.e. a second implementation of ui/Pill sitting two
                              files away from it — the exact copy that drifted on
                              the lenses and the banner CTA. Pill IS a Button, so
                              these now inherit its hover, press and height. */}
                          {q.type === 'boolean' && (
                            <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
                              {[['Yes', true], ['No', false]].map(([label, bv]) => (
                                <Pill key={label} type="button" active={val === bv} onClick={() => setAns(bv)}>{label}</Pill>
                              ))}
                            </div>
                          )}
                          {q.type === 'number' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
                              <Field type="number" value={val ?? ''} onChange={(e) => setAns(e.target.value)} style={{ maxWidth: '160px' }} />
                              {q.config?.unit && <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)' }}>{q.config.unit}</span>}
                            </div>
                          )}
                          {q.type === 'text' && (
                            <Textarea value={val ?? ''} onChange={(e) => setAns(e.target.value)} rows={3} placeholder="Your answer…" />
                          )}
                          {q.type === 'select' && (
                            <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
                              {(q.config?.options || []).map(opt => (
                                <Pill key={opt} type="button" active={val === opt} onClick={() => setAns(opt)}>{opt}</Pill>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <>
                      <div>
                        <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)' }}>Adherence: how well did you follow the plan? <strong className="tnum">{checkIn.adherence_rating}/10</strong></p>
                        <input type="range" min="1" max="10" value={checkIn.adherence_rating} onChange={(e) => setCheckIn({ ...checkIn, adherence_rating: parseInt(e.target.value) })} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)' }}>Energy levels this week <strong className="tnum">{checkIn.energy_level}/10</strong></p>
                        <input type="range" min="1" max="10" value={checkIn.energy_level} onChange={(e) => setCheckIn({ ...checkIn, energy_level: parseInt(e.target.value) })} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)' }}>Any obstacles or challenges?</p>
                        <Textarea value={checkIn.obstacles} onChange={(e) => setCheckIn({ ...checkIn, obstacles: e.target.value })} placeholder="Stress, travel, injury, time constraints..." rows={3} />
                      </div>
                      <div>
                        <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)' }}>Notes for your coach</p>
                        <Textarea value={checkIn.notes} onChange={(e) => setCheckIn({ ...checkIn, notes: e.target.value })} placeholder="Anything else you want your coach to know..." rows={3} />
                      </div>
                    </>
                  )}
                  {/* Photos ride along with the check-in, optional: one
                      rhythm, not a photo schedule beside the check-in's. They
                      save as they are picked, so a check-in sent without them
                      loses nothing; a coach who wants a set uses Request. */}
                  <div>
                    <p style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-8)', display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
                      Progress photos
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Optional</span>
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
                      <PhotoSlots userId={profile?.id} date={toLocalDateString(new Date())} privacyNote="Only you and your coach can see these." onToast={(m) => setNotice(m)} />
                    </div>
                  </div>
                  <Button onClick={saveCheckIn} variant="primary">Submit check-in</Button>
                </div>
              )}
              {checkInSaved && <p style={{ color: 'var(--color-success)', fontSize: 'var(--text-base)', display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}><Icon name="check" /> Check-in submitted successfully.</p>}
          </SectionHeader>
        </div>
      )}

      <div className={`progress-cards${trendsShown && showPhotos ? ' is-paired' : ''}`}>
      <Reorderable order={cardOrder} onReorder={saveCardOrder} enabled={profile?.role === 'solo' && hasSoloPremium}>

      {/* Trends — the question this page never answered: which way am I going?
          Replaces FOUR panels and ~2,400px: "Today vs target" (whose six rows
          restated Today's six numbers), the weight line chart, and the three
          near-identical 30-day bar charts for calories, cardio and steps. All
          four left the comparison to the reader; thirty bars are a picture of a
          series, not a statement about it. Each row now states the move, and
          the chart is the row's disclosure rather than a standing panel. */}
      {trendsShown && (
        <div key="trends" className="progress-card">
          {/* The window and the method hang off the title itself rather than
              sitting above the rows as a standing paragraph. This was a hand-
              placed InfoTip wrapping the title; SectionHeader does exactly that
              for every caller now, so it goes through `info` like the rest. */}
          <SectionHeader
            title="Trends"
            info={`Your last ${TREND_SPAN} against the ${TREND_SPAN} before. Averaged over the days you logged, not over the calendar, so a gap in logging does not read as a drop. A direction only shows when the move is bigger than your own day-to-day swing.`}
            action={<RangePicker value={trendRangeKey} onChange={setTrendRangeKey} />}
            // Right-aligned in the header row (Penpot row A).
            actionAlign="end"
          >
            <TrendsPanel metrics={trendMetrics} range={trendRangeKey} />
          </SectionHeader>
        </div>
      )}

      {/* Progress photos, compared: the change a scale and a tape miss. Only
          once there is one (see photoData above). */}
      {showPhotos && (
        <div key="photos" className="progress-card">
          <SectionHeader title="Progress photos">
            {/* No standing consent switch here any more: a coach asks per image,
                in the Coach thread, and what was allowed is listed in Profile ›
                Data (utils/photoShare). */}
            <PhotoCompare userId={profile?.id} data={photoData} unit={weightDisplayUnit}
              canExport onToast={(m) => setNotice(m)} />
          </SectionHeader>
        </div>
      )}

      {/* Logging consistency — Solo Premium self-analytics. Descriptive only:
          best week, weekday/weekend split, and a 90-day heatmap. Reports the
          user's own consistency, never prescribes or adjusts a plan. */}
      {profile?.role !== 'client' && (
        <div key="consistency" id="section-consistency" tabIndex={-1} className="progress-card">
          {/* This was the one section on the page with a bare <h3> and no
              SectionHeader, so it was the only card that could not be collapsed
              and the only heading a step off the ramp. */}
          <SectionHeader
            title="Logging consistency"
            collapsed={sectionsCollapsed.consistency}
            onToggle={() => toggleSection('consistency')}
            animated={false}
          >
          {/* Stays a visible subtitle rather than moving into SectionHeader's
              InfoTip: D5 reserves the bubble for what nothing else shows, and
              this names the window every number below it is measured over. */}
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: '0 0 var(--space-16)' }}>
            How steadily you've logged over the last 90 days.
          </p>
          {hasSoloPremium ? (
            <>
              {/* C1: three facts about one subject is a StatCell strip, not three
                  filled boxes. The boxes were --color-bg panels inside a
                  --color-surface card — A1 depth 2, and a surface drawn DARKER
                  than the card it sits in, which inverts D0's ramp. The grade
                  still lives on the numeral (B1), which is where it was; only
                  the container went. */}
              <div className="ds-statstrip">
                {consistency && (
                  <>
                    <ConsistencyStat
                      label="Weekdays"
                      hint={CONSISTENCY_TIPS.weekdays}
                      n={consistency.weekdayLogged}
                      of={consistency.weekdayTotal}
                      tone={ratioTone(consistency.weekdayLogged / (consistency.weekdayTotal || 1))}
                      sub={`${consistency.weekdayTotal > 0 ? Math.round((consistency.weekdayLogged / consistency.weekdayTotal) * 100) : 0}% of Mon–Fri`}
                    />
                    <ConsistencyStat
                      label="Weekends"
                      hint={CONSISTENCY_TIPS.weekends}
                      n={consistency.weekendLogged}
                      of={consistency.weekendTotal}
                      tone={ratioTone(consistency.weekendLogged / (consistency.weekendTotal || 1))}
                      sub={`${consistency.weekendTotal > 0 ? Math.round((consistency.weekendLogged / consistency.weekendTotal) * 100) : 0}% of Sat–Sun`}
                    />
                  </>
                )}
                {bestWeek && bestWeek.count > 0 && (
                  <ConsistencyStat
                    label="Best week"
                    hint={CONSISTENCY_TIPS.bestWeek}
                    n={bestWeek.count}
                    of={7}
                    // B1: a best week is graded against the seven days it had,
                    // so it takes the same ramp as the two cells beside it
                    // rather than a second set of thresholds. It used to grade
                    // 5-of-7 amber here and 5-of-7 green one cell to the left.
                    tone={ratioTone(bestWeek.count / 7)}
                    sub={`${bestWeek.startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${bestWeek.endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                  />
                )}
              </div>

              {/* 90-day heatmap (left) + summary totals (fills the space at right) */}
              <div style={{ marginTop: 'var(--space-16)', display: 'flex', gap: 'var(--space-20)', flexWrap: 'wrap', alignItems: 'stretch' }}>
                <div style={{ flex: '1 1 300px', minWidth: 0, maxWidth: '440px' }}>
                  <ComplianceHeatmap logsByDate={heatmapData} calorieTarget={targetOn} />
                </div>
                {/* Content height, not the heatmap's: stretched, the five
                    figures floated in a tall empty box (design QA fix 4). */}
                <div style={{ flex: '1 1 240px', minWidth: 0, alignSelf: 'flex-start' }}>
                  <ComplianceSummary logsByDate={heatmapData} calorieTarget={targetOn} variant="solo" />
                </div>
              </div>

              {!bestWeek?.count && Object.keys(heatmapData).length === 0 && (
                <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', margin: 'var(--space-12) 0 0' }}>
                  Log a few more days and your consistency trends will show up here.
                </p>
              )}
            </>
          ) : (
            <SoloUpgrade feature="Logging consistency" />
          )}
          </SectionHeader>
        </div>
      )}

      </Reorderable>
      </div>

      {/* "Leave coaching plan" moved to Profile > Account. */}
      </>
      )}
      <ConfirmDialog
        open={notice !== null}
        message={notice}
        confirmLabel="OK"
        onConfirm={() => setNotice(null)}
      />
    </div>
    </PullToRefresh>
  )
}

export default Dashboard

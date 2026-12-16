import { CHART } from './chartTheme'

// The Progress tab's chart options on the WEB (browser, PWA, mobile web).
//
// Moved here verbatim out of Dashboard.jsx when the iOS app got its own
// Apple-style charts (docs/features/ios-charts). The founder's call was that
// the web stays exactly as it was, so this file is frozen: the test beside it
// pins the object it returns. The iOS app's options are a separate builder
// (utils/iosChart.js), never a patch on these.
export function progressChartOptions(ink) {
  return {
    responsive: true,
    animation: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: ink,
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
      x: { ticks: { color: ink, maxRotation: 0, autoSkip: true, autoSkipPadding: 12 }, grid: { color: CHART.grid } },
      y: { ticks: { color: ink }, grid: { color: CHART.grid } }
    }
  }
}

// Value-axis title so every chart names its metric + unit (matches the
// weight-trend chart). Same base options; only the y-axis title differs.
export function withYTitle(base, text, ink) {
  return {
    ...base,
    scales: { ...base.scales, y: { ...base.scales.y, title: { display: true, text, color: ink } } },
  }
}

// Weight-trend chart labels its y-axis with the active unit so the scale reads
// unambiguously (72 on a kg chart vs a lbs chart mean very different things).
export function progressWeightChartOptions(base, unit, ink) {
  return {
    ...base,
    plugins: {
      ...base.plugins,
      tooltip: { ...base.plugins.tooltip, callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y} ${unit}` } },
    },
    scales: {
      ...base.scales,
      y: { ...base.scales.y, title: { display: true, text: `Weight (${unit})`, color: ink } },
    },
  }
}

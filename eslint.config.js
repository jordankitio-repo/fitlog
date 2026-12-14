import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// ---------------------------------------------------------------------------
// Design-system guardrails — the machine half of the design system. The human
// half is docs/design-system.md; these rules are what stop it being advisory.
// They cover ALL of src/: the hex rule used to name five pages explicitly,
// which meant every new file was born outside the system.
//
// Every rule has a deliberate escape hatch: eslint-disable-next-line WITH a
// reason. A literal with a stated reason is a decision; one without is a
// regression. Current exemptions: the always-dark Toast surface, the camera
// scrim in BarcodeScanner, the streak-card gradient palette, the decorative
// check-in badge in ClientView, the 9px "i" glyph (iconography, not text), and
// the page-title separator. (The streak-milestone emoji exemption was removed
// 2026-12-09 with the emoji: no emoji anywhere in the app.)
//
// Which corrections each rule enforces, with the commit that proved it fails
// on the real past mistake: docs/enforced-rules.md.
// ---------------------------------------------------------------------------

const TOKEN_RULES = [
  {
    // A raw hex as a `color:` value. `color:` is never a chart.js dataset
    // prop, so this never false-positives on charts — those live in
    // chartTheme.js and genuinely cannot resolve a CSS var.
    selector: "Property[key.name='color'] Literal[value=/#[0-9a-fA-F]{3,8}/]",
    message: 'Use a --color-* design token, not a raw hex. Chart colors belong in chartTheme.js. A genuine exception needs an eslint-disable-next-line with a reason.',
  },
  {
    // A raw font size. The ramp in src/index.css is the only allowed set.
    selector: "Property[key.name='fontSize'] Literal[value=/^[0-9.]+(rem|px|em)$/]",
    message: 'Use a --text-* token from the type ramp (src/index.css), not a raw size. Ten steps, --text-xs (11px, the floor) to --text-display (32px). If none fits, extend the ramp rather than one-off it.',
  },
  {
    // A hex in ANY object property, whatever the key is named. The rule
    // used to require the key be literally `color`, which meant a palette
    // keyed by anything else walked straight past it — that is how
    // `const LEVEL_COLOR = { red: '#f87171', yellow: '#fbbf24' }` sat in
    // NotificationCenter unflagged while every page around it was clean.
    // Covers a hex bound to a const too, so hoisting one out of a style
    // object is not a way around the rule — it just moves where the
    // reason has to be written. JSX attributes (SVG fill=/stroke=) are
    // deliberately NOT matched; those are their own documented category.
    selector: ":matches(Property, VariableDeclarator) > Literal[value=/^#[0-9a-fA-F]{3,8}$/]",
    message: 'Use a --color-* design token, not a raw hex — whatever the key is called. chart.js dataset colors belong in chartTheme.js. A genuine exception needs an eslint-disable-next-line with a reason.',
  },
]

// Patterns the founder rejected, that were removed by hand and then came back.
const REPEAT_MISTAKE_RULES = [
  {
    // The coloured side-edge accent bar, rejected pattern #1 ("that
    // AI-generated look with the one side colored edge"). Removed from the
    // ClientView status card, the Dashboard welcome card and the coach-nudge
    // card, then found five more times on Log (dc800e6). A 1px hairline is
    // a border, not an accent, so only 2px and up is matched.
    selector: "Property[key.name=/^border(Left|Right)$/] > :matches(Literal[value=/^\\s*[2-9]px\\s+solid/], TemplateLiteral[quasis.0.value.raw=/^\\s*[2-9]px\\s+solid/])",
    message: 'No coloured side-edge accent bar (rejected pattern #1 in docs/design-system.md). Leave the heading plain; nothing replaces the bar.',
  },
  {
    // A hand-rolled status dot: a tiny circle. Badge lost its `dot` prop in
    // eb3d6ce so the pill-with-a-dot could not come back through Badge, and
    // then it came back by hand in ClientView's re-measure cell (3f8bcfa).
    // (esquery can't take two child steps inside :has(), hence `value.value`.
    // And no comma inside a regex here: it splits the :matches() list.)
    selector: "ObjectExpression:has(> Property[key.name='borderRadius']:matches([value.value=/^(50%|9999?(px)?)$/], [value.value>=99])):has(> Property[key.name='width']:matches([value.value=/^([1-9]|10)px$/], [value.value<=10]))",
    message: 'No status dot. Status is plain coloured text: weight 700 in the tone colour for red/amber, muted 500 for fine (docs/design-system.md). If this circle is not a status dot, disable this line with the reason.',
  },
  {
    // Emoji standing in for icons: 🧮 🔖 ✅ 🍽 ☑ were each removed (dc800e6
    // and earlier). Matches pictographs above the BMP (surrogate pairs) and
    // the U+2600–27BF symbol/dingbat block.
    selector: ":matches(Literal[value=/[\\uD83C-\\uD83E][\\uDC00-\\uDFFF]|[\\u2600-\\u27BF]/], TemplateElement[value.raw=/[\\uD83C-\\uD83E][\\uDC00-\\uDFFF]|[\\u2600-\\u27BF]/], JSXText[value=/[\\uD83C-\\uD83E][\\uDC00-\\uDFFF]|[\\u2600-\\u27BF]/])",
    message: 'No emoji as icons. Use <Icon name="…" /> from src/components/ui/Icon.jsx (monochrome line set); add a glyph there if none fits.',
  },
]

// Copy rules. Not applied to legal prose or tests (see the override below).
const UI_COPY_RULES = [
  {
    // An em dash joining two clauses: the AI-copy tic swept from 47 UI
    // strings in eb3d6ce ("Something went wrong — try again."). A lone '—'
    // standing for a missing value is the app's EMPTY glyph and is fine;
    // only a dash with a word or number on both sides is matched.
    selector: ":matches(Literal[value=/[A-Za-z0-9.,)] *\\u2014 *[A-Za-z0-9(]/], TemplateElement[value.cooked=/[A-Za-z0-9.,)] *\\u2014 *[A-Za-z0-9(]/], JSXText[value=/[A-Za-z0-9.,)] *\\u2014 *[A-Za-z0-9(]/])",
    message: 'No em dash joining two clauses in UI copy. Use a full stop, or a colon before a list or example. A lone "—" for a missing value is fine.',
  },
]

export default defineConfig([
  // `ios` holds the native project, and inside it two piles of build output:
  // App/App/public (the Vite build, copied in by `cap sync`) and DerivedData
  // (Xcode's). Both are generated, both are gitignored, and linting them buries
  // the real findings under ~1300 errors from minified bundles.
  // docs and .claude hold design and agent scripts, not app code.
  globalIgnores(['dist', 'ios', 'android', 'docs', '.claude']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // Build/tooling config runs in Node, not the browser — give it Node globals
  // so process.env (gates the Sentry source-map upload) lints clean.
  {
    files: ['vite.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...TOKEN_RULES, ...REPEAT_MISTAKE_RULES, ...UI_COPY_RULES],
    },
  },
  // Legal pages are long-form prose, where an em dash is ordinary editorial
  // punctuation (eb3d6ce kept them on purpose). Tests quote copy and name
  // cases; neither is UI. Both keep every other rule.
  {
    files: ['src/pages/{Privacy,Terms,ConsumerHealthData}.jsx', 'src/**/*.test.{js,jsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...TOKEN_RULES, ...REPEAT_MISTAKE_RULES],
    },
  },
  // chart.js renders to a canvas and cannot resolve a CSS variable, so this one
  // file is literals by design — that IS its reason for existing. Exempting the
  // file beats repeating the identical disable comment on each of its lines.
  {
    files: ['src/utils/chartTheme.js'],
    rules: { 'no-restricted-syntax': 'off' },
  },
])

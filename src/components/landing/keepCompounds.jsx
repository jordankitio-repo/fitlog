// Wraps each hyphenated word in a nowrap span so it never breaks at its hyphen
// (design review F1). The text is unchanged, so the copy stays verbatim and
// screen readers hear the same words. Helpers live in ./compounds.js.
import { isCompound, splitCompounds } from './compounds'

export default function KeepCompounds({ text }) {
  return splitCompounds(text).map((p, i) => (isCompound(p) ? <span key={i} className="lp-nowrap">{p}</span> : p))
}

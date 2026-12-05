// Hyphenated words ("check-in") must not break at their hyphen: a line that
// ends "check-" and the next starting "in in one place" reads wrong (design
// review F1). These helpers find such words; KeepCompounds wraps them.

const COMPOUND = /([\p{L}\p{N}’']+(?:-[\p{L}\p{N}’']+)+)/u

export function splitCompounds(text) {
  return String(text).split(COMPOUND).filter((p) => p !== '')
}

export function isCompound(part) {
  return COMPOUND.test(part) && part.match(COMPOUND)[0] === part
}

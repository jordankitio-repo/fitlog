// A small CSV reader for the two imports (utils/inviteList, utils/historyImport).
// RFC 4180: quoted fields, "" inside quotes, CRLF or LF, and a leading BOM.
// The delimiter is sniffed from the first line, because text pasted from a
// spreadsheet is tab-separated and European exports use semicolons.

export function sniffDelimiter(text) {
  const first = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0] || ''
  if (first.includes('\t')) return '\t'
  const count = (ch) => first.split(ch).length - 1
  return count(';') > count(',') ? ';' : ','
}

// string -> string[][] (blank lines dropped; cells untrimmed).
export function parseCsv(text, delimiter = sniffDelimiter(text)) {
  const s = String(text || '').replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"' && cell === '') {
      quoted = true
    } else if (ch === delimiter) {
      row.push(cell); cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++
      row.push(cell); cell = ''
      rows.push(row); row = []
    } else {
      cell += ch
    }
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows.filter(r => r.some(c => c.trim() !== ''))
}

// "Energy (kcal)" -> "energy"; "Body  Weight" -> "body weight".
export function normHeader(h) {
  return String(h || '').toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[_\s]+/g, ' ').trim()
}

// The unit in a header's brackets, lower-cased: "Weight (lbs)" -> "lbs".
export function headerUnit(h) {
  const m = String(h || '').match(/[([]\s*([^)\]]+?)\s*[)\]]/)
  return m ? m[1].toLowerCase() : null
}

// "2,000" / " 2000 kcal " -> 2000; anything else -> null.
export function parseNumber(v) {
  const t = String(v ?? '').replace(/,/g, '').trim().match(/^-?\d+(\.\d+)?/)
  return t ? Number(t[0]) : null
}

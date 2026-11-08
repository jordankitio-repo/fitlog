import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { parseCsv, sniffDelimiter, normHeader, parseNumber } from './csv'
import { parseInviteList, planSummary, MAX_INVITES, INVITE_TEMPLATE } from './inviteList'
import { parseHistoryFiles, toPayload, parseDate, dateRangeLabel } from './historyImport'

describe('csv', () => {
  it('reads quotes, escaped quotes, CRLF and a BOM', () => {
    expect(parseCsv('\uFEFFa,"b, c","say ""hi"""\r\n1,2,3\r\n\r\n')).toEqual([['a', 'b, c', 'say "hi"'], ['1', '2', '3']])
  })
  it('sniffs tabs from a pasted spreadsheet and semicolons', () => {
    expect(sniffDelimiter('name\temail')).toBe('\t')
    expect(sniffDelimiter('a;b;c,d')).toBe(';')
    expect(sniffDelimiter('a,b')).toBe(',')
  })
  it('normalizes headers and numbers', () => {
    expect(normHeader(' Energy (kcal) ')).toBe('energy')
    expect(normHeader('First_Name')).toBe('first name')
    expect(parseNumber('2,000')).toBe(2000)
    expect(parseNumber(' 72.5 kg')).toBe(72.5)
    expect(parseNumber('n/a')).toBeNull()
  })
})

describe('parseInviteList', () => {
  it('reads bare emails, "name, email" pairs and "Name <email>"', () => {
    const { rows } = parseInviteList('sam@x.com\nAva Cole, AVA@x.com\nLeo Park <leo@x.com>')
    expect(rows.map(r => [r.name, r.email, r.problem])).toEqual([
      ['', 'sam@x.com', null], ['Ava Cole', 'ava@x.com', null], ['Leo Park', 'leo@x.com', null],
    ])
  })
  it('splits a line of several addresses', () => {
    expect(parseInviteList('a@x.com, b@x.com').rows.map(r => r.email)).toEqual(['a@x.com', 'b@x.com'])
  })
  it('reads a header with targets, first + last name, and reports ignored columns', () => {
    const { rows, ignored } = parseInviteList('First Name,Last Name,Email,Phone,Calories,Protein (g)\nSam,Lee,sam@x.com,555,"2,200",160')
    expect(rows[0]).toMatchObject({ name: 'Sam Lee', email: 'sam@x.com', plan: { calories: 2200, protein: 160 }, problem: null })
    expect(ignored).toEqual(['Phone'])
  })
  it('reads tab-separated text pasted from a spreadsheet', () => {
    expect(parseInviteList('name\temail\tsteps\nSam\tsam@x.com\t9000').rows[0]).toMatchObject({ name: 'Sam', plan: { steps: 9000 } })
  })
  it('names what is wrong with a row', () => {
    const { rows } = parseInviteList('name,email,calories\nA,not-an-email,\nB,b@x.com,300\nC,b@x.com,\nD,,')
    expect(rows.map(r => r.problem)).toEqual([
      'Not an email', 'Calories: enter a whole number from 500 to 10,000', 'Listed twice', 'No email',
    ])
  })
  it('a row without targets has no plan', () => {
    expect(parseInviteList('name,email,calories\nA,a@x.com,').rows[0].plan).toBeNull()
  })
  it(`stops at ${MAX_INVITES} and counts the rest`, () => {
    const text = Array.from({ length: 53 }, (_, i) => `c${i}@x.com`).join('\n')
    const { rows, overflow } = parseInviteList(text)
    expect(rows).toHaveLength(MAX_INVITES)
    expect(overflow).toBe(3)
  })
  it('the template parses clean', () => {
    const { rows } = parseInviteList(INVITE_TEMPLATE)
    expect(rows[0].problem).toBeNull()
    expect(planSummary(rows[0].plan)).toBe('2,200 cal · 160 P · 240 C · 70 F · 9,000 steps · 30 min cardio')
  })
})

describe('parseDate', () => {
  it.each([
    ['2024-03-01', '2024-03-01'], ['2024-03-01 08:15:00', '2024-03-01'], ['2024/3/1', '2024-03-01'],
    ['3/1/2024', '2024-03-01'], ['3/1/24', '2024-03-01'], ['2024-02-30', null], ['March 1', null], ['', null],
  ])('%s -> %s', (input, out) => expect(parseDate(input)).toBe(out))
})

describe('parseHistoryFiles', () => {
  it('sums MyFitnessPal per-meal rows into days', () => {
    const text = 'Date,Meal,Calories,Fat (g),Saturated Fat,Carbohydrates (g),Protein (g),Note\n'
      + '2026-03-01,Breakfast,400,10,3,50,20,\n2026-03-01,Dinner,800,30,9,70,50,\n2026-03-02,Lunch,600,20,5,60,40,'
    const p = parseHistoryFiles([{ name: 'Nutrition-Summary-2026-03-01-to-2026-03-02.csv', text }])
    expect(p.food).toEqual({
      '2026-03-01': { calories: 1200, protein: 70, carbs: 120, fat: 40 },
      '2026-03-02': { calories: 600, protein: 40, carbs: 60, fat: 20 },
    })
    expect(p.source).toBe('myfitnesspal')
  })
  it('reads a Cronometer daily summary without mistaking net carbs or saturated fat', () => {
    const text = 'Date,Energy (kcal),Protein (g),Net Carbs (g),Carbs (g),Saturated (g),Fat (g)\n2026-03-01,2100,150,180,200,20,70\n2026-03-02,0,0,0,0,0,0'
    const p = parseHistoryFiles([{ name: 'dailysummary.csv', text }])
    expect(p.food).toEqual({ '2026-03-01': { calories: 2100, protein: 150, carbs: 200, fat: 70 } })
    expect(p.source).toBe('cronometer')
  })
  it('reads Cronometer biometrics, weight rows only, with their unit', () => {
    const text = 'Day,Time,Group,Metric,Unit,Amount\n2026-03-01,08:00,Body,Weight,lbs,181.4\n2026-03-01,08:00,Body,Body Fat,%,20'
    const p = parseHistoryFiles([{ name: 'biometrics.csv', text }])
    expect(p.weights).toEqual({ '2026-03-01': { weight: 181.4, unit: 'lbs' } })
    expect(p.needsUnit).toBe(false)
  })
  it('a weight column with no unit asks for one', () => {
    const p = parseHistoryFiles([{ name: 'Measurement-Summary.csv', text: 'Date,Weight\n3/1/2026,180\n3/2/2026,179.6' }])
    expect(p.needsUnit).toBe(true)
    expect(Object.keys(p.weights)).toEqual(['2026-03-01', '2026-03-02'])
  })
  it('reads a spreadsheet with food and weight together, unit in the header', () => {
    const p = parseHistoryFiles([{ name: 'log.csv', text: 'day,kcal,protein,weight (kg)\n2026-03-01,1900,140,82.1' }])
    expect(p.food['2026-03-01']).toMatchObject({ calories: 1900, protein: 140, carbs: null })
    expect(p.weights['2026-03-01']).toEqual({ weight: 82.1, unit: 'kg' })
    expect(p.source).toBe('spreadsheet')
  })
  it('the first file wins a date two files both have', () => {
    const a = { name: 'a.csv', text: 'date,calories\n2026-03-01,2000' }
    const b = { name: 'b.csv', text: 'date,calories\n2026-03-01,2000\n2026-03-02,1800' }
    expect(parseHistoryFiles([a, b]).food).toMatchObject({ '2026-03-01': { calories: 2000 }, '2026-03-02': { calories: 1800 } })
  })
  it('names a file it could not read', () => {
    expect(parseHistoryFiles([{ name: 'notes.csv', text: 'foo,bar\n1,2' }]).unread).toEqual(['notes.csv'])
  })
})

describe('toPayload', () => {
  const parsed = {
    food: {
      '2024-01-01': { calories: 2000, protein: null, carbs: null, fat: null },
      '2026-03-01': { calories: 2100.4, protein: 150.6, carbs: null, fat: 70 },
      '2026-03-02': { calories: 20000, protein: 10, carbs: 10, fat: 10 },
      '2026-11-01': { calories: 1800, protein: 1, carbs: 1, fat: 1 },
    },
    weights: { '2026-03-01': { weight: 180.456, unit: null }, '2026-03-02': { weight: 12, unit: 'kg' } },
  }
  it('keeps the window, rounds, and counts what it leaves out', () => {
    const out = toPayload(parsed, { floor: '2024-10-31', cutoff: '2026-11-01', unit: 'lbs' })
    expect(out.food).toEqual([{ date: '2026-03-01', calories: 2100, protein: 151, carbs: null, fat: 70 }])
    expect(out.weights).toEqual([{ date: '2026-03-01', weight: 180.46, unit: 'lbs' }])
    expect(out).toMatchObject({ before: 1, after: 1, unusable: 2 })
  })
})

describe('dateRangeLabel', () => {
  it('drops the first year when both ends share it', () => {
    expect(dateRangeLabel('2026-03-01', '2026-08-30')).toBe('Mar 1 – Aug 30, 2026')
    expect(dateRangeLabel('2025-12-03', '2026-02-01')).toBe('Dec 3, 2025 – Feb 1, 2026')
  })
})

// The SQL plan check and the JS targets form must agree on what a valid
// target is, or the sheet accepts a row the database refuses.
describe('invite plan bounds match targetChecks', () => {
  it('valid_invite_plan uses BOUNDS', () => {
    const sql = readFileSync('supabase/migrations/20261107000000_client_migration.sql', 'utf8')
    const js = readFileSync('src/utils/targetChecks.js', 'utf8')
    const bounds = Object.fromEntries([...js.matchAll(/(\w+): \[(\d+), (\d+)\]/g)].map(m => [m[1], [m[2], m[3]]]))
    const lo = sql.match(/lateral \(values \(case e\.key([\s\S]*?)end,/)[1]
    const hi = sql.match(/end,\s*case e\.key([\s\S]*?)end\)\)/)[1]
    for (const k of ['calories', 'protein', 'carbs', 'fat', 'cardio_minutes', 'steps']) {
      expect(lo).toMatch(new RegExp(`'${k}' then ${bounds[k][0]}\\b`))
      expect(hi).toMatch(new RegExp(`'${k}' then ${bounds[k][1]}\\b`))
    }
  })
})

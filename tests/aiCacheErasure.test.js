// ai_cache erasure + expiry.
//
// ai_cache holds Haiku replies generated from a user's food log, so it is
// consumer health data under WA MHMDA. Two promises are checked here without the
// stack up:
//   * expired rows are DELETED (swept on write), not merely skipped on read;
//   * account deletion reaches the table, both through delete-account's explicit
//     list and through an ON DELETE CASCADE FK to auth.users.
// The helper is the shipped Deno source; it only touches Deno.env, fetch and
// crypto, so Deno.env is stubbed and fetch is mocked.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { getCached, setCached, purgeExpired } from '../supabase/functions/_shared/aiCache.ts'

const URL_BASE = 'http://supabase.test'

let calls
beforeEach(() => {
  calls = []
  globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: URL_BASE, SUPABASE_SERVICE_ROLE_KEY: 'svc' })[k] } }
  globalThis.fetch = vi.fn(async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? 'GET', body: init.body })
    return new Response('[]', { status: 200 })
  })
})
afterEach(() => {
  delete globalThis.Deno
  vi.restoreAllMocks()
})

describe('aiCache helper', () => {
  it('writes user_id on every row so erasure can find it', async () => {
    await setCached('nutrition-coach:v1', 'user-1', 'hash', { message: 'hi' }, 60)
    const write = calls.find((c) => c.method === 'POST')
    expect(JSON.parse(write.body).user_id).toBe('user-1')
  })

  it('sweeps expired rows after a write', async () => {
    await setCached('nutrition-coach:v1', 'user-1', 'hash', { message: 'hi' }, 60)
    const purge = calls.find((c) => c.method === 'DELETE')
    expect(purge).toBeDefined()
    expect(purge.url).toMatch(/\/rest\/v1\/ai_cache\?expires_at=lte\./)
  })

  it('a failed sweep never throws into the request', async () => {
    globalThis.fetch = vi.fn(async () => { throw new Error('network down') })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(purgeExpired()).resolves.toBeUndefined()
    await expect(setCached('fn', 'u', 'h', {}, 60)).resolves.toBeUndefined()
  })

  it('reads only unexpired rows for the same user', async () => {
    await getCached('nutrition-coach:v1', 'user-1', 'hash')
    expect(calls[0].url).toContain('user_id=eq.user-1')
    expect(calls[0].url).toMatch(/expires_at=gt\./)
  })
})

describe('erasure reaches ai_cache', () => {
  it('delete-account lists ai_cache by user_id', () => {
    const src = readFileSync('supabase/functions/delete-account/index.ts', 'utf8')
    const list = src.slice(src.indexOf('const deletions = ['), src.indexOf('const failedDeletions'))
    expect(list).toContain('`ai_cache?user_id=eq.${uid}`')
  })

  it('the migration cascades ai_cache from auth.users and purges orphans', () => {
    const sql = readFileSync('supabase/migrations/20261210000000_ai_cache_erasure.sql', 'utf8')
    expect(sql).toMatch(/foreign key \(user_id\) references auth\.users \(id\) on delete cascade/i)
    expect(sql).toMatch(/delete from public\.ai_cache c\s+where not exists \(select 1 from auth\.users/i)
    expect(sql).toMatch(/revoke all on public\.ai_cache from anon, authenticated/i)
  })
})

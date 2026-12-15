import assert from 'node:assert/strict'
import test from 'node:test'

import {
  cleanCookieHeader,
  describeConsoleError,
  normalizeConsoleUser,
  normalizePersonalUsage,
  normalizeTeamList,
  normalizeTeamUsage,
  parseCsvRows,
} from '../console.js'

test('cleanCookieHeader accepts a Cookie request header and strips its prefix', () => {
  assert.equal(cleanCookieHeader('Cookie: session=abc; ok_csrf=def'), 'session=abc; ok_csrf=def')
  assert.equal(cleanCookieHeader('  session=abc; ok_csrf=def\n'), 'session=abc; ok_csrf=def')
})

test('cleanCookieHeader rejects unsafe or incomplete values', () => {
  assert.equal(cleanCookieHeader(''), '')
  assert.equal(cleanCookieHeader('session=abc\r\nX-Injected: 1'), '')
  assert.equal(cleanCookieHeader('not a cookie header'), '')
  assert.equal(cleanCookieHeader('x=' + 'a'.repeat(9000)), '')
  assert.equal(cleanCookieHeader(undefined), '')
})

test('normalizeConsoleUser accepts a wrapped or bare user object', () => {
  assert.deepEqual(
    normalizeConsoleUser({ user: { id: 7, email: 'user@example.com', name: 'User' } }),
    { email: 'user@example.com', name: 'User', id: '7' },
  )
  assert.deepEqual(
    normalizeConsoleUser({ email: 'user@example.com' }),
    { email: 'user@example.com', name: '', id: '' },
  )
  assert.equal(normalizeConsoleUser({}), null)
  assert.equal(normalizeConsoleUser(null), null)
})

test('normalizeTeamList normalizes team pool fields and member counts', () => {
  const teams = normalizeTeamList({
    teams: [
      {
        id: 'team-1',
        name: 'Shared Pool',
        role: 'owner',
        member_count: 3,
        paused_at: null,
        model_access: ['flash', 'glm'],
        monthly_budget_micros: 10_000_000,
        spent_micros: 2_500_000,
        credit_pool_enabled: true,
        credit_balance_micros: 7_500_000,
      },
      {
        id: 'team-2',
        name: '',
        role: 'viewer',
        member_count: 0,
        paused_at: '2026-12-01T00:00:00Z',
        credit_pool_enabled: false,
      },
      { id: 'team-1', name: 'Duplicate', role: 'viewer' },
      { id: '', name: 'No id' },
      null,
    ],
  })
  assert.equal(teams.length, 2)
  assert.deepEqual(teams[0], {
    id: 'team-1',
    name: 'Shared Pool',
    role: 'owner',
    memberCount: 4,
    pausedAt: '',
    modelAccessCount: 2,
    monthlyBudgetMicros: 10_000_000,
    spentMicros: 2_500_000,
    creditPoolEnabled: true,
    creditBalanceMicros: 7_500_000,
  })
  assert.equal(teams[1].name, 'Team')
  assert.equal(teams[1].memberCount, 1)
  assert.equal(teams[1].pausedAt, '2026-12-01T00:00:00.000Z')
  assert.equal(teams[1].creditPoolEnabled, false)
})

test('normalizeTeamUsage normalizes totals and sorts by-key spend', () => {
  const usage = normalizeTeamUsage({
    usage: {
      requests: 100,
      succeeded: 98,
      failed: 2,
      input_tokens: 5000,
      output_tokens: '600',
      cached_tokens: 1000,
      cost_micros: 2_500_000,
    },
    by_key: [
      { key_id: 'key-ci', key_name: 'CI', requests: 20, cost_micros: 900_000, last_used_at: '2026-12-14T10:00:00Z' },
      { key_id: 'key-laptop', key_name: 'Laptop', requests: '80', cost_micros: 1_600_000, last_used_at: 'not-a-date' },
      { key_id: 3, key_name: '', requests: 1, cost_micros: 50_000 },
      { key_name: '   ', requests: 1 },
      null,
    ],
  }, 30, '2026-12-15T12:00:00.000Z')

  assert.equal(usage.days, 30)
  assert.equal(usage.fetchedAt, '2026-12-15T12:00:00.000Z')
  assert.deepEqual(usage.usage, {
    requests: 100,
    succeeded: 98,
    failed: 2,
    inputTokens: 5000,
    outputTokens: 600,
    cachedTokens: 1000,
    costMicros: 2_500_000,
  })
  assert.deepEqual(usage.byKey.map(key => key.keyName || key.keyId), ['Laptop', 'CI', '3'])
  assert.equal(usage.byKey[0].costMicros, 1_600_000)
  assert.equal(usage.byKey[0].lastUsedAt, '')
  assert.equal(usage.byKey[1].lastUsedAt, '2026-12-14T10:00:00.000Z')
})

test('normalizeTeamUsage tolerates empty and malformed payloads', () => {
  const empty = normalizeTeamUsage(null, 7)
  assert.equal(empty.days, 7)
  assert.equal(empty.usage.requests, 0)
  assert.equal(empty.usage.costMicros, 0)
  assert.deepEqual(empty.byKey, [])

  const fallbackDays = normalizeTeamUsage({ by_key: 'not-an-array' }, 12)
  assert.equal(fallbackDays.days, 30)
  assert.deepEqual(fallbackDays.byKey, [])
})

test('describeConsoleError explains session and network failures', () => {
  assert.match(describeConsoleError({ status: 401 }), /session has expired/i)
  assert.match(describeConsoleError({ status: 403 }), /refused/i)
  assert.match(describeConsoleError({ status: 429 }), /rate limit/i)
  assert.match(describeConsoleError({ status: 503 }), /temporarily unavailable/i)
  assert.match(describeConsoleError({ code: 'timeout' }), /timed out/i)
  assert.match(describeConsoleError({ code: 'network' }), /Could not reach/i)
  assert.match(describeConsoleError(new Error('specific detail')), /specific detail/)
})

test('parseCsvRows reads quoted fields, embedded commas, quotes, and CRLF', () => {
  const rows = parseCsvRows('\ufeffname,cost\r\n"Laptop, work",1.25\r\n"say ""hi""",2\r\n')
  assert.deepEqual(rows, [
    ['name', 'cost'],
    ['Laptop, work', '1.25'],
    ['say "hi"', '2'],
  ])
})

test('normalizePersonalUsage aggregates CSV rows by api_key', () => {
  const csv = [
    '\ufeffcreated_at,request_id,api_key,cost_usd,input_tokens,output_tokens,cached_tokens',
    '2026-12-14T10:00:00Z,r1,"Laptop, work",0.123456,1000,100,50',
    '2026-12-15T09:00:00Z,r2,CI,0.250000,2000,200,100',
    '2026-12-15T10:00:00Z,r3,"Laptop, work",0.020000,10,5,0',
    '2026-12-15T11:00:00Z,r4,,0.010000,0,0,0',
  ].join('\r\n')
  const result = normalizePersonalUsage(csv, 30, '2026-12-15T12:00:00.000Z')

  assert.equal(result.days, 30)
  assert.equal(result.fetchedAt, '2026-12-15T12:00:00.000Z')
  assert.deepEqual(result.usage, {
    requests: 4,
    costMicros: 403456,
    inputTokens: 3010,
    outputTokens: 305,
    cachedTokens: 150,
  })
  assert.deepEqual(result.byKey.map(key => key.keyName), ['CI', 'Laptop, work', ''])
  assert.equal(result.byKey[0].costMicros, 250000)
  assert.equal(result.byKey[1].requests, 2)
  assert.equal(result.byKey[1].costMicros, 143456)
  assert.equal(result.byKey[1].lastUsedAt, '2026-12-15T10:00:00.000Z')
})

test('normalizePersonalUsage rejects exports without the key/cost columns', () => {
  assert.equal(normalizePersonalUsage('', 30), null)
  assert.equal(normalizePersonalUsage('created_at,model\n2026-12-15T10:00:00Z,model-a\n', 30), null)
  const empty = normalizePersonalUsage('api_key,cost_usd\n', 7, '2026-12-15T12:00:00.000Z')
  assert.equal(empty.days, 7)
  assert.equal(empty.usage.requests, 0)
  assert.deepEqual(empty.byKey, [])
})

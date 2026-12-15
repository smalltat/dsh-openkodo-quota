import assert from 'node:assert/strict'
import test from 'node:test'

import { describeError, normalizeUsage, toIsoTime } from '../normalize.js'

const SAMPLE = {
  api_version: 1,
  cost_5h_micros: 93029,
  cost_7d_micros: 93029,
  credits_included_micros: 60000000,
  credits_per_5h_micros: 10000000,
  credits_per_week_micros: 15000000,
  credits_remaining_micros: 59906971,
  email: 'user@example.com',
  model_window: { limit: 4830, model: 'deepseek-v4.1-flash-1214', used: 70 },
  model_windows: [{ limit: 4830, model: 'deepseek-v4.1-flash-1214', used: 70 }],
  oldest_5h: '2026-12-15T11:07:11.18033Z',
  oldest_7d: '2026-12-15T11:07:11.18033Z',
  period_end: '2027-01-14T11:07:11.18033Z',
  plan: 'Lite',
  plan_code: 'lite',
  plan_used_pct: 0.15,
  requests_5h: 70,
  requests_7d: 70,
  requests_limit_5h: 30000,
  resets_5h_at: '2026-12-15T16:07:11.18033Z',
  resets_7d_at: '2026-12-22T11:07:11.18033Z',
  usage: {
    requests: 70, succeeded: 70, failed: 0,
    input_tokens: 10463262, output_tokens: 38722, cached_tokens: 10201750,
    cost_micros: 93029,
  },
  window_5h_used_pct: 0.93,
  window_7d_used_pct: 0.62,
}

test('normalizes live-shape payload into three windows', () => {
  const account = normalizeUsage(SAMPLE, { id: 'primary', label: '', source: 'credential' })
  assert.equal(account.ok, true)
  assert.equal(account.email, 'user@example.com')
  assert.equal(account.plan, 'Lite')
  assert.equal(account.remainingMicros, 59906971)
  assert.equal(account.remainingPercent, 99.845)
  assert.equal(account.windows.length, 3)
  const by = Object.fromEntries(account.windows.map(w => [w.key, w]))
  assert.equal(by['5h'].remainingPercent, 99.0697)
  assert.equal(by['7d'].remainingPercent, 99.3798)
  assert.equal(by.plan.remainingPercent, 99.845)
  assert.equal(by['5h'].resetsAt, '2026-12-15T16:07:11.180Z')
  assert.equal(by.plan.resetsAt, '2027-01-14T11:07:11.180Z')
  assert.deepEqual(account.modelWindows, [
    { model: 'deepseek-v4.1-flash-1214', used: 70, limit: 4830 },
  ])
  assert.equal(account.requests.fiveHour.used, 70)
  assert.equal(account.requests.fiveHour.limit, 30000)
  assert.ok(!('key' in account))
})

test('computes percentages from micros when pct fields are absent', () => {
  const payload = {
    credits_remaining_micros: 87500000,
    credits_included_micros: 100000000,
    credits_per_5h_micros: 25000000,
    cost_5h_micros: 12500000,
    credits_per_week_micros: 50000000,
    cost_7d_micros: 20000000,
  }
  const account = normalizeUsage(payload)
  const by = Object.fromEntries(account.windows.map(w => [w.key, w]))
  assert.equal(by['5h'].usedPercent, 50)
  assert.equal(by['5h'].remainingPercent, 50)
  assert.equal(by['7d'].usedPercent, 40)
  assert.equal(by['7d'].remainingPercent, 60)
  assert.equal(by.plan.usedPercent, 12.5)
  assert.equal(by.plan.remainingPercent, 87.5)
})

test('an account without a plan has no plan or 5h/7d windows', () => {
  const account = normalizeUsage({
    plan: 'No plan',
    credits_remaining_micros: 0,
    credits_included_micros: 0,
    credits_per_5h_micros: 0,
    credits_per_week_micros: 0,
    cost_5h_micros: 0,
    cost_7d_micros: 0,
    requests_5h: 0,
    requests_limit_5h: 60,
    model_window: {},
  })
  assert.deepEqual(account.windows, [])
  assert.equal(account.remainingPercent, null)
  assert.equal(account.requests.fiveHour.limit, 60)
})

test('truncated, zero and second-precision timestamps are handled', () => {
  assert.equal(toIsoTime('0001-01-01T00:00:00Z'), null)
  assert.equal(toIsoTime('not-a-date'), null)
  assert.equal(toIsoTime(1763524800), '2025-11-19T04:00:00.000Z')
  assert.equal(toIsoTime('1763524800'), '2025-11-19T04:00:00.000Z')
  assert.equal(toIsoTime('2026-12-18T00:00:00Z'), '2026-12-18T00:00:00.000Z')
})

test('legacy block starts derive block ends', () => {
  const account = normalizeUsage({
    credits_per_5h_micros: 25000000,
    cost_5h_micros: 0,
    credits_per_week_micros: 50000000,
    cost_7d_micros: 0,
    oldest_5h: 1763424000,
    oldest_7d: '1763424000',
  })
  const by = Object.fromEntries(account.windows.map(w => [w.key, w]))
  assert.equal(by['5h'].resetsAt, '2025-11-18T05:00:00.000Z')
  assert.equal(by['7d'].resetsAt, '2025-11-25T00:00:00.000Z')
})

test('error messages stay user-readable', () => {
  assert.equal(describeError({ status: 401, message: 'Invalid API key.' }), 'OpenKodo rejected this API key (401)')
  assert.equal(describeError({ status: 429 }), 'OpenKodo rate limit reached (429)')
  assert.equal(describeError({ code: 'timeout' }), 'OpenKodo request timed out')
  assert.equal(describeError(new Error('boom')), 'boom')
})

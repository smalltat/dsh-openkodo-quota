import assert from 'node:assert/strict'
import http from 'node:http'
import test from 'node:test'

import { apply } from '../index.js'

const SECRET_COOKIE = 'ok_session=very-secret-session; ok_csrf=csrf-token'

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

test('console routes save a session, read team by-key usage, and disconnect', async t => {
  const records = new Map()
  const credentials = {
    async resolve() {
      return undefined
    },
    async readRecord(key) {
      return records.get(key)
    },
    async modifyRecord(key, mutate) {
      const next = await mutate(records.get(key))
      if (next !== undefined) records.set(key, next)
    },
    async deleteRecord(key) {
      records.delete(key)
    },
  }

  let handler = null
  const context = {
    get(name) {
      if (name === 'credentials') return credentials
      return undefined
    },
    effect(fn) {
      fn()
    },
    inject(_names, callback) {
      callback(context)
    },
    webServer: {
      register(options) {
        handler = options.handler
        return () => {}
      },
    },
  }
  apply(context)
  assert.equal(typeof handler, 'function')

  const server = http.createServer((req, res) => handler(req, res))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))

  const base = `http://127.0.0.1:${server.address().port}/api/openkodo-quota`
  const realFetch = globalThis.fetch
  const consoleCalls = []
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input instanceof URL ? input.href : input.url)
    if (!url.startsWith('https://openkodo.ai/')) return realFetch(input, init)

    const headers = new Headers(init.headers)
    consoleCalls.push({ url, method: init.method || 'GET', cookie: headers.get('cookie') })
    assert.equal(init.method, 'GET')
    assert.equal(headers.get('cookie'), SECRET_COOKIE)

    if (url === 'https://openkodo.ai/api/auth/me') {
      return jsonResponse(200, { user: { id: 42, email: 'team@example.com', name: 'Team User' } })
    }
    if (url === 'https://openkodo.ai/api/user/teams') {
      return jsonResponse(200, {
        teams: [{
          id: 'team-1',
          name: 'Shared Pool',
          role: 'owner',
          member_count: 2,
          monthly_budget_micros: 10_000_000,
          spent_micros: 2_500_000,
          credit_pool_enabled: true,
          credit_balance_micros: 7_500_000,
        }],
      })
    }
    if (url.startsWith('https://openkodo.ai/api/user/teams/team-1/usage?days=')) {
      return jsonResponse(200, {
        usage: { requests: 100, input_tokens: 5000, output_tokens: 600, cost_micros: 2_500_000 },
        by_key: [
          { key_id: 'key-ci', key_name: 'CI', requests: 20, cost_micros: 900_000 },
          { key_id: 'key-laptop', key_name: 'Laptop', requests: 80, cost_micros: 1_600_000 },
        ],
      })
    }
    if (url === 'https://openkodo.ai/api/user/usage/export?days=30') {
      assert.match(headers.get('accept') || '', /csv/i)
      const csv = [
        'created_at,request_id,api_key,cost_usd,input_tokens,output_tokens,cached_tokens',
        '2026-12-14T10:00:00Z,r1,Laptop,0.123456,1000,100,50',
        '2026-12-15T09:00:00Z,r2,CI,0.250000,2000,200,100',
        '2026-12-15T10:00:00Z,r3,Laptop,0.020000,10,5,0',
      ].join('\r\n')
      return new Response(csv, { status: 200, headers: { 'content-type': 'text/csv; charset=utf-8' } })
    }
    return jsonResponse(404, { error: { message: 'not found in test stub' } })
  }
  t.after(() => {
    globalThis.fetch = realFetch
  })

  const empty = await (await realFetch(base + '/console')).json()
  assert.equal(empty.configured, false)
  assert.deepEqual(empty.teams, [])

  const saved = await realFetch(base + '/console/session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cookie: SECRET_COOKIE }),
  })
  assert.equal(saved.status, 200, await saved.clone().text())
  const savedBody = await saved.json()
  assert.equal(savedBody.configured, true)
  assert.equal(savedBody.user.email, 'team@example.com')
  assert.ok(!JSON.stringify(savedBody).includes('very-secret-session'))
  assert.equal(records.get('dsh-openkodo-quota/console').kind, 'grant')

  const state = await (await realFetch(base + '/console')).json()
  assert.equal(state.configured, true)
  assert.equal(state.error, null)
  assert.equal(state.teams.length, 1)
  assert.equal(state.teams[0].name, 'Shared Pool')
  assert.equal(state.teams[0].memberCount, 3)
  assert.equal(state.teams[0].creditBalanceMicros, 7_500_000)
  assert.ok(!JSON.stringify(state).includes('very-secret-session'))

  const usageResponse = await realFetch(base + '/console/usage?team=team-1&days=30')
  assert.equal(usageResponse.status, 200)
  const usage = await usageResponse.json()
  assert.equal(usage.teamId, 'team-1')
  assert.equal(usage.days, 30)
  assert.equal(usage.usage.costMicros, 2_500_000)
  assert.deepEqual(usage.byKey.map(key => key.keyName), ['Laptop', 'CI'])

  const invalidDays = await realFetch(base + '/console/usage?team=team-1&days=12')
  assert.equal(invalidDays.status, 400)
  assert.match((await invalidDays.json()).error, /7, 30 or 90/)

  const personalResponse = await realFetch(base + '/console/personal-usage?days=30')
  assert.equal(personalResponse.status, 200)
  const personal = await personalResponse.json()
  assert.equal(personal.days, 30)
  assert.equal(personal.usage.requests, 3)
  assert.equal(personal.usage.costMicros, 393456)
  assert.deepEqual(personal.byKey.map(key => key.keyName), ['CI', 'Laptop'])
  assert.equal(personal.byKey[1].requests, 2)
  assert.equal(personal.byKey[1].lastUsedAt, '2026-12-15T10:00:00.000Z')

  const badPersonalDays = await realFetch(base + '/console/personal-usage?days=12')
  assert.equal(badPersonalDays.status, 400)
  assert.match((await badPersonalDays.json()).error, /7, 30 or 90/)

  assert.ok(consoleCalls.length >= 4)
  assert.ok(consoleCalls.every(call => call.method === 'GET' && call.cookie === SECRET_COOKIE))

  const disconnected = await (await realFetch(base + '/console/disconnect', { method: 'POST' })).json()
  assert.equal(disconnected.configured, false)
  assert.equal(records.has('dsh-openkodo-quota/console'), false)

  const after = await (await realFetch(base + '/console')).json()
  assert.equal(after.configured, false)
})

test('a console request with a rejected Cookie is not saved', async t => {
  const records = new Map()
  const credentials = {
    async resolve() { return undefined },
    async readRecord(key) { return records.get(key) },
    async modifyRecord(key, mutate) {
      const next = await mutate(records.get(key))
      if (next !== undefined) records.set(key, next)
    },
    async deleteRecord(key) { records.delete(key) },
  }
  let handler = null
  const context = {
    get(name) { return name === 'credentials' ? credentials : undefined },
    effect(fn) { fn() },
    inject(_names, callback) { callback(context) },
    webServer: { register(options) { handler = options.handler; return () => {} } },
  }
  apply(context)
  const server = http.createServer((req, res) => handler(req, res))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = `http://127.0.0.1:${server.address().port}/api/openkodo-quota`

  const realFetch = globalThis.fetch
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input instanceof URL ? input.href : input.url)
    if (url === 'https://openkodo.ai/api/auth/me') {
      return jsonResponse(401, { error: { code: 'unauthorized', message: 'Sign in to continue.' } })
    }
    return realFetch(input, init)
  }
  t.after(() => { globalThis.fetch = realFetch })

  const response = await realFetch(base + '/console/session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cookie: 'ok_session=expired' }),
  })
  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /session has expired/i)
  assert.equal(records.has('dsh-openkodo-quota/console'), false)
})

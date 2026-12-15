/**
 * Pure helpers for the optional OpenKodo console (session-cookie) team usage
 * integration.
 *
 * The public API-key endpoint is account-level only. Per-key consumption lives
 * in the signed-in console, so this module only normalizes its read-only
 * responses. Cookie handling and network requests stay in the Host half.
 */

import { toNumber } from './normalize.js'

export const CONSOLE_ORIGIN = 'https://openkodo.ai'
export const CONSOLE_DAYS = Object.freeze([7, 30, 90])
export const MAX_CONSOLE_COOKIE_LENGTH = 8192

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function micros(value) {
  return Math.max(0, toNumber(value, 0))
}

function count(value) {
  return Math.max(0, Math.floor(toNumber(value, 0)))
}

function timestamp(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  const ms = Date.parse(value)
  return Number.isFinite(ms) ? new Date(ms).toISOString() : ''
}

function objectOrNull(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null
}

/**
 * Accept a Cookie request header as copied from browser devtools. The optional
 * "Cookie:" prefix is accepted, but values containing line breaks or control
 * characters are rejected instead of being forwarded to OpenKodo.
 */
export function cleanCookieHeader(value) {
  if (typeof value !== 'string') return ''
  const header = value.trim().replace(/^cookie\s*:\s*/i, '').trim()
  if (!header || header.length > MAX_CONSOLE_COOKIE_LENGTH) return ''
  if (/[\u0000-\u001f\u007f]/.test(header)) return ''
  if (!header.includes('=')) return ''
  return header
}

/** `/api/auth/me` wraps the account in a `user` object; accept both shapes. */
export function normalizeConsoleUser(payload) {
  const root = objectOrNull(payload)
  const user = objectOrNull(root?.user) ?? root
  if (!user) return null
  const email = text(user.email)
  const name = text(user.name)
  const id = user.id === undefined || user.id === null ? '' : String(user.id)
  if (!email && !name && !id) return null
  return { email, name, id }
}

function normalizeTeam(raw) {
  const team = objectOrNull(raw)
  if (!team) return null
  const id = team.id === undefined || team.id === null ? '' : String(team.id).trim()
  if (!id) return null

  // The console shows `member_count + 1`; the stored count excludes the owner.
  const others = team.member_count === undefined || team.member_count === null
    ? null
    : count(team.member_count)

  return {
    id,
    name: text(team.name) || 'Team',
    role: text(team.role),
    memberCount: others === null ? 0 : others + 1,
    pausedAt: timestamp(team.paused_at),
    modelAccessCount: Array.isArray(team.model_access) ? team.model_access.length : 0,
    monthlyBudgetMicros: micros(team.monthly_budget_micros),
    spentMicros: micros(team.spent_micros),
    creditPoolEnabled: team.credit_pool_enabled === true,
    creditBalanceMicros: micros(team.credit_balance_micros),
  }
}

export function normalizeTeamList(payload) {
  const root = objectOrNull(payload)
  const list = Array.isArray(root?.teams) ? root.teams : (Array.isArray(payload) ? payload : [])
  const seen = new Set()
  const teams = []
  for (const raw of list) {
    const team = normalizeTeam(raw)
    if (!team || seen.has(team.id)) continue
    seen.add(team.id)
    teams.push(team)
  }
  return teams
}

export function normalizeConsoleTeams(payload) {
  const teams = normalizeTeamList(payload)
  return { teams }
}

/**
 * Normalize the console's `/api/user/teams/:id/usage?days=N` response.
 * Cost is micro-USD (1,000,000 = US$1). The by-key rows are the only place
 * OpenKodo currently exposes per-key consumption.
 */
export function normalizeTeamUsage(payload, days, fetchedAt = new Date().toISOString()) {
  const root = objectOrNull(payload) ?? {}
  const usage = objectOrNull(root.usage) ?? {}
  const totalCostMicros = micros(usage.cost_micros)

  const byKey = (Array.isArray(root.by_key) ? root.by_key : [])
    .map((raw, index) => {
      const entry = objectOrNull(raw)
      if (!entry) return null
      const keyName = text(entry.key_name)
      const keyId = entry.key_id === undefined || entry.key_id === null ? '' : String(entry.key_id)
      if (!keyId && !keyName) return null
      return {
        keyId: keyId || `key-${index}`,
        keyName,
        requests: count(entry.requests),
        costMicros: micros(entry.cost_micros),
        lastUsedAt: timestamp(entry.last_used_at),
      }
    })
    .filter(Boolean)
    .sort((a, b) => b.costMicros - a.costMicros
      || b.requests - a.requests
      || a.keyName.localeCompare(b.keyName))

  return {
    days: CONSOLE_DAYS.includes(days) ? days : 30,
    fetchedAt,
    usage: {
      requests: count(usage.requests),
      succeeded: count(usage.succeeded),
      failed: count(usage.failed),
      inputTokens: count(usage.input_tokens),
      outputTokens: count(usage.output_tokens),
      cachedTokens: count(usage.cached_tokens),
      costMicros: totalCostMicros,
    },
    byKey,
  }
}

/**
 * Parse the console CSV export. It is ordinary RFC-4180-style CSV with a
 * header row; quoted fields and embedded commas/quotes are supported.
 */
export function parseCsvRows(input) {
  if (typeof input !== 'string') return []
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          quoted = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field.replace(/\r$/, ''))
      if (row.length > 1 || row[0] !== '') rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''))
    if (row.length > 1 || row[0] !== '') rows.push(row)
  }
  return rows
}

/**
 * Aggregate the personal console CSV export by `api_key`. This is the only
 * per-key consumption source for ordinary (non-Team) keys. It reports spend
 * and request counts, never a per-key remaining quota.
 */
export function normalizePersonalUsage(csvText, days, fetchedAt = new Date().toISOString()) {
  const table = parseCsvRows(csvText)
  if (table.length === 0) return null
  const header = table[0].map(cell => cell.trim())
  const column = name => header.indexOf(name)
  const keyColumn = column('api_key')
  const costColumn = column('cost_usd')
  if (keyColumn < 0 || costColumn < 0) return null

  const createdColumn = column('created_at')
  const inputColumn = column('input_tokens')
  const outputColumn = column('output_tokens')
  const cachedColumn = column('cached_tokens')

  const totals = {
    requests: 0,
    costMicros: 0,
    inputTokens: 0,
    outputTokens: 0,
    cachedTokens: 0,
  }
  const byKey = new Map()
  for (const row of table.slice(1)) {
    if (!row || row.length <= Math.max(keyColumn, costColumn)) continue
    totals.requests += 1
    const costMicros = Math.max(0, Math.round((Number(row[costColumn]) || 0) * 1_000_000))
    totals.costMicros += costMicros
    const inputTokens = count(row[inputColumn])
    const outputTokens = count(row[outputColumn])
    const cachedTokens = count(row[cachedColumn])
    totals.inputTokens += inputTokens
    totals.outputTokens += outputTokens
    totals.cachedTokens += cachedTokens

    const keyName = text(row[keyColumn])
    const current = byKey.get(keyName) || {
      keyName,
      requests: 0,
      costMicros: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      lastUsedAt: '',
    }
    current.requests += 1
    current.costMicros += costMicros
    current.inputTokens += inputTokens
    current.outputTokens += outputTokens
    current.cachedTokens += cachedTokens
    const usedAt = createdColumn >= 0 ? timestamp(row[createdColumn]) : ''
    if (usedAt && (!current.lastUsedAt || usedAt > current.lastUsedAt)) current.lastUsedAt = usedAt
    byKey.set(keyName, current)
  }

  return {
    days: CONSOLE_DAYS.includes(days) ? days : 30,
    fetchedAt,
    usage: totals,
    byKey: [...byKey.values()].sort((a, b) => b.costMicros - a.costMicros
      || b.requests - a.requests
      || a.keyName.localeCompare(b.keyName)),
  }
}

export function describeConsoleError(error) {
  const status = Number.isInteger(error?.status) ? error.status : 0
  if (status === 401) return 'OpenKodo console session has expired. Sign in again and paste a fresh Cookie header.'
  if (status === 403) return 'OpenKodo console refused this request (403). The session may have expired or it may lack team access.'
  if (status === 404) return 'That team or console endpoint was not found (404).'
  if (status === 429) return 'OpenKodo console rate limit reached (429). Try again later.'
  if (status >= 500) return `OpenKodo console is temporarily unavailable (${status}).`
  if (error?.code === 'timeout') return 'OpenKodo console request timed out.'
  if (error?.code === 'network') return 'Could not reach the OpenKodo console.'
  if (error?.code === 'console-response') return 'OpenKodo console returned an unexpected response.'
  const message = error instanceof Error ? error.message : String(error ?? '')
  return message.trim() || 'OpenKodo console request failed.'
}

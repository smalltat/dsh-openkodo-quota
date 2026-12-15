/**
 * Host half of dsh-openkodo-quota.
 *
 * It reads OpenKodo keys from the DSH credential store, asks OpenKodo's
 * read-only usage endpoint for each key, and serves the normalized, key-free
 * snapshot to the browser half over a named, authenticated route.
 */
import { createHash, randomUUID } from 'node:crypto'

import { describeError, normalizeUsage } from './normalize.js'
import {
  CONSOLE_DAYS,
  CONSOLE_ORIGIN,
  cleanCookieHeader,
  describeConsoleError,
  normalizeConsoleUser,
  normalizePersonalUsage,
  normalizeTeamList,
  normalizeTeamUsage,
} from './console.js'
import {
  buildPiAiModelList,
  modelsEndpoint,
  publicCatalogEndpoint,
  sameModelList,
} from './models.js'

const PACKAGE_NAME = 'dsh-openkodo-quota'
const USAGE_URL = 'https://api.openkodo.dev/api/plugin/usage'
const PRIMARY_REF = 'OPENKODO_API_KEY'
const RECORD_KEY = 'dsh-openkodo-quota/accounts'
const CONSOLE_RECORD_KEY = 'dsh-openkodo-quota/console'
const ROUTE_PREFIX = '/api/openkodo-quota'
const CACHE_MS = 5 * 60 * 1000
const REQUEST_TIMEOUT_MS = 20_000
const MAX_BODY_BYTES = 32 * 1024

export const name = PACKAGE_NAME

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex')
}

function sendJson(res, status, payload) {
  if (res.writableEnded || res.destroyed) return
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let settled = false
    const fail = error => {
      if (settled) return
      settled = true
      reject(error)
    }
    req.on('data', chunk => {
      if (settled) return
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        fail(httpError(413, 'Request body is too large'))
        req.resume()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        const body = text ? JSON.parse(text) : {}
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
          reject(httpError(400, 'Request body must be a JSON object'))
          return
        }
        resolve(body)
      } catch {
        reject(httpError(400, 'Request body is not valid JSON'))
      }
    })
    req.on('error', fail)
  })
}

function requestPath(req) {
  try {
    return new URL(req.url ?? '/', 'http://localhost').pathname
  } catch {
    return ''
  }
}

async function readPrimaryKey(ctx) {
  const credentials = ctx.get('credentials')
  if (credentials !== undefined) {
    try {
      const hit = await credentials.resolve(PRIMARY_REF)
      if (typeof hit?.value === 'string' && hit.value.trim()) return hit.value.trim()
    } catch {
      // fall through to the ambient environment
    }
  }
  return String(process.env[PRIMARY_REF] ?? '').trim()
}

function normalizeStoredList(list) {
  if (!Array.isArray(list)) return []
  return list
    .filter(entry => entry && typeof entry === 'object' && typeof entry.key === 'string' && entry.key.trim())
    .map(entry => ({
      id: typeof entry.id === 'string' && entry.id ? entry.id : randomUUID(),
      label: typeof entry.label === 'string' ? entry.label.trim().slice(0, 60) : '',
      key: entry.key.trim(),
      addedAt: Number(entry.addedAt) || 0,
    }))
}

async function readStoredAccounts(ctx) {
  const credentials = ctx.get('credentials')
  if (credentials === undefined) return []
  try {
    const record = await credentials.readRecord(RECORD_KEY)
    if (!record || record.kind !== 'grant') return []
    return normalizeStoredList(record.payload?.accounts)
  } catch {
    return []
  }
}

async function writeStoredAccounts(ctx, accounts) {
  const credentials = ctx.get('credentials')
  if (credentials === undefined) throw httpError(500, 'DSH credential store is unavailable')
  await credentials.modifyRecord(RECORD_KEY, async () => ({
    kind: 'grant',
    payload: { accounts },
  }))
}

function storedConsoleUser(user) {
  if (!user || typeof user !== 'object') return { email: '', name: '', id: '' }
  return {
    email: typeof user.email === 'string' ? user.email : '',
    name: typeof user.name === 'string' ? user.name : '',
    id: typeof user.id === 'string' ? user.id : '',
  }
}

async function readConsoleSession(ctx) {
  const credentials = ctx.get('credentials')
  if (credentials === undefined) return null
  try {
    const record = await credentials.readRecord(CONSOLE_RECORD_KEY)
    if (!record || record.kind !== 'grant') return null
    const payload = record.payload && typeof record.payload === 'object' ? record.payload : {}
    if (typeof payload.cookie !== 'string' || !cleanCookieHeader(payload.cookie)) return null
    return {
      cookie: payload.cookie,
      savedAt: Number(payload.savedAt) || 0,
      user: storedConsoleUser(payload.user),
    }
  } catch {
    return null
  }
}

async function writeConsoleSession(ctx, session) {
  const credentials = ctx.get('credentials')
  if (credentials === undefined) throw httpError(500, 'DSH credential store is unavailable')
  await credentials.modifyRecord(CONSOLE_RECORD_KEY, async () => ({
    kind: 'grant',
    payload: {
      cookie: session.cookie,
      savedAt: session.savedAt,
      user: storedConsoleUser(session.user),
    },
  }))
}

async function clearConsoleSession(ctx) {
  const credentials = ctx.get('credentials')
  if (credentials === undefined) throw httpError(500, 'DSH credential store is unavailable')
  if (typeof credentials.deleteRecord === 'function') {
    await credentials.deleteRecord(CONSOLE_RECORD_KEY)
    return
  }
  // Providers without deleteRecord still get a tombstone that reads as absent.
  await credentials.modifyRecord(CONSOLE_RECORD_KEY, async () => ({ kind: 'grant', payload: {} }))
}

async function loadAccounts(ctx) {
  const [primaryKey, stored] = await Promise.all([readPrimaryKey(ctx), readStoredAccounts(ctx)])
  const accounts = []
  const seen = new Set()
  if (primaryKey) {
    accounts.push({ id: 'primary', label: '', key: primaryKey, source: 'credential' })
    seen.add(primaryKey)
  }
  for (const account of stored) {
    if (seen.has(account.key)) continue
    seen.add(account.key)
    accounts.push({ id: account.id, label: account.label, key: account.key, source: 'stored' })
  }
  return accounts
}

async function fetchOpenKodoJson(url, key) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let response
  let text
  try {
    const headers = { accept: 'application/json' }
    if (key) headers.authorization = `Bearer ${key}`
    response = await fetch(url, {
      method: 'GET',
      headers,
      redirect: 'error',
      signal: controller.signal,
    })
    text = await response.text()
  } catch (error) {
    if (error?.name === 'AbortError' || controller.signal.aborted) {
      const timeout = new Error('OpenKodo request timed out')
      timeout.code = 'timeout'
      throw timeout
    }
    const network = new Error('Could not reach OpenKodo')
    network.code = 'network'
    network.cause = error
    throw network
  } finally {
    clearTimeout(timer)
  }

  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }

  if (!response.ok) {
    const detail = body?.error?.message ?? body?.error ?? body?.message
    const error = new Error(typeof detail === 'string' && detail.trim() ? detail.trim() : `HTTP ${response.status}`)
    error.status = response.status
    throw error
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(502, 'OpenKodo returned an unexpected response')
  }
  return body
}

/**
 * Read an endpoint on the OpenKodo console with the user's console Cookie
 * header. Only GET is used here; redirects are rejected so the cookie cannot
 * leave the OpenKodo origin. The cookie is never logged or returned.
 */
async function fetchConsoleText(pathname, cookie, accept = 'application/json') {
  const url = new URL(pathname, CONSOLE_ORIGIN)
  if (url.origin !== CONSOLE_ORIGIN) {
    const error = new Error('Invalid OpenKodo console path')
    error.code = 'console-path'
    throw error
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let response
  let text
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        accept,
        cookie,
        referer: `${CONSOLE_ORIGIN}/dashboard/teams`,
      },
      redirect: 'error',
      signal: controller.signal,
    })
    text = await response.text()
  } catch (error) {
    if (error?.name === 'AbortError' || controller.signal.aborted) {
      const timeout = new Error('OpenKodo console request timed out')
      timeout.code = 'timeout'
      throw timeout
    }
    const network = new Error('Could not reach the OpenKodo console')
    network.code = 'network'
    network.cause = error
    throw network
  } finally {
    clearTimeout(timer)
  }

  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }

  if (!response.ok) {
    const detail = body?.error?.message ?? (typeof body?.error === 'string' ? body.error : body?.message)
    const error = new Error(typeof detail === 'string' && detail.trim() ? detail.trim() : `HTTP ${response.status}`)
    error.status = response.status
    error.code = typeof body?.error?.code === 'string' ? body.error.code : 'console-http'
    throw error
  }
  return { text, contentType: response.headers.get('content-type') || '' }
}

async function fetchConsoleJson(pathname, cookie) {
  const { text } = await fetchConsoleText(pathname, cookie)
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('OpenKodo console returned a non-JSON response')
    error.code = 'console-response'
    throw error
  }
  return body
}

function createQuotaService(ctx) {
  let cache = null
  let inflight = null
  let closed = false
  let modelSync = {
    state: 'idle',
    count: 0,
    updatedAt: null,
    changed: false,
    error: null,
    code: null,
    status: null,
  }
  let modelSyncInflight = null

  async function buildSnapshot(accounts) {
    const fetchedAt = new Date().toISOString()
    const results = await Promise.all(accounts.map(async account => {
      try {
        const json = await fetchOpenKodoJson(USAGE_URL, account.key)
        return normalizeUsage(json, {
          id: account.id,
          label: account.label,
          source: account.source,
        }, fetchedAt)
      } catch (error) {
        return {
          id: account.id,
          label: account.label,
          source: account.source,
          ok: false,
          error: describeError(error),
          fetchedAt,
        }
      }
    }))
    return { updatedAt: fetchedAt, accounts: results }
  }

  async function snapshotFor(force) {
    const accounts = await loadAccounts(ctx)
    const print = sha256(JSON.stringify(accounts.map(account => [account.id, account.label, account.key])))
    if (!force && cache !== null && cache.print === print && Date.now() - cache.at < CACHE_MS) {
      return cache.snapshot
    }
    if (inflight !== null && inflight.print === print) return inflight.promise
    const promise = buildSnapshot(accounts)
      .then(snapshot => {
        if (!closed) cache = { print, at: Date.now(), snapshot }
        return snapshot
      })
      .finally(() => {
        if (inflight?.promise === promise) inflight = null
      })
    inflight = { print, promise }
    return promise
  }

  async function addAccount(body) {
    const label = typeof body?.label === 'string' ? body.label.trim().slice(0, 60) : ''
    const key = typeof body?.key === 'string' ? body.key.trim().slice(0, 512) : ''
    if (!key) throw httpError(400, 'Enter an OpenKodo API key')

    const [primaryKey, stored] = await Promise.all([readPrimaryKey(ctx), readStoredAccounts(ctx)])
    if (primaryKey && primaryKey === key) throw httpError(409, 'This key is already used by OPENKODO_API_KEY')
    if (stored.some(account => account.key === key)) throw httpError(409, 'This key is already in the list')

    try {
      await fetchOpenKodoJson(USAGE_URL, key)
    } catch (error) {
      throw httpError(400, describeError(error))
    }

    stored.push({ id: randomUUID(), label, key, addedAt: Date.now() })
    await writeStoredAccounts(ctx, stored)
    return snapshotFor(true)
  }

  async function deleteAccount(body) {
    const id = typeof body?.id === 'string' ? body.id : ''
    if (!id) throw httpError(400, 'Account id is required')
    const stored = await readStoredAccounts(ctx)
    const next = stored.filter(account => account.id !== id)
    if (next.length === stored.length) throw httpError(404, 'Account not found')
    await writeStoredAccounts(ctx, next)
    return snapshotFor(true)
  }

  function consoleView(session) {
    return {
      savedAt: session.savedAt ? new Date(session.savedAt).toISOString() : null,
      user: {
        email: session.user.email,
        name: session.user.name,
      },
    }
  }

  /**
   * Return the console connection state and, when connected, the teams that
   * the console session can read. An expired session is reported in the body
   * instead of throwing, so the panel can keep its reconnect form visible.
   */
  async function getConsoleState() {
    const session = await readConsoleSession(ctx)
    if (!session) {
      return { configured: false, user: null, teams: [], fetchedAt: new Date().toISOString(), error: null }
    }
    const base = { configured: true, ...consoleView(session) }
    try {
      const payload = await fetchConsoleJson('/api/user/teams', session.cookie)
      return {
        ...base,
        teams: normalizeTeamList(payload),
        fetchedAt: new Date().toISOString(),
        error: null,
        status: null,
        code: null,
      }
    } catch (error) {
      return {
        ...base,
        teams: [],
        fetchedAt: new Date().toISOString(),
        error: describeConsoleError(error),
        status: Number.isInteger(error?.status) ? error.status : null,
        code: typeof error?.code === 'string' ? error.code : null,
      }
    }
  }

  async function saveConsoleSession(body) {
    const cookie = cleanCookieHeader(body?.cookie)
    if (!cookie) {
      throw httpError(400, 'Paste the complete Cookie request header copied from an openkodo.ai console request.')
    }

    let me
    try {
      me = await fetchConsoleJson('/api/auth/me', cookie)
    } catch (error) {
      throw httpError(400, describeConsoleError(error))
    }
    const user = normalizeConsoleUser(me)
    if (!user) {
      throw httpError(400, 'OpenKodo did not return a signed-in console account for this Cookie header.')
    }

    const session = {
      cookie,
      savedAt: Date.now(),
      user: { email: user.email, name: user.name, id: user.id },
    }
    try {
      await writeConsoleSession(ctx, session)
    } catch (error) {
      throw httpError(500, error instanceof Error ? error.message : String(error))
    }
    return {
      configured: true,
      user: { email: user.email, name: user.name },
      savedAt: new Date(session.savedAt).toISOString(),
    }
  }

  async function disconnectConsole() {
    try {
      await clearConsoleSession(ctx)
    } catch (error) {
      throw httpError(500, error instanceof Error ? error.message : String(error))
    }
    return { configured: false, user: null, teams: [] }
  }

  async function getTeamUsage(teamId, daysRaw) {
    const team = typeof teamId === 'string' ? teamId.trim() : ''
    if (!team || team.length > 200) throw httpError(400, 'Team id is required')
    const days = Number(daysRaw ?? 30)
    if (!CONSOLE_DAYS.includes(days)) throw httpError(400, 'days must be 7, 30 or 90')

    const session = await readConsoleSession(ctx)
    if (!session) throw httpError(400, 'Connect an OpenKodo console session first')

    try {
      const path = `/api/user/teams/${encodeURIComponent(team)}/usage?days=${days}`
      const payload = await fetchConsoleJson(path, session.cookie)
      return { teamId: team, ...normalizeTeamUsage(payload, days) }
    } catch (error) {
      const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 502
      const wrapped = httpError(status, describeConsoleError(error))
      wrapped.console = true
      throw wrapped
    }
  }

  async function getPersonalUsage(daysRaw) {
    const days = Number(daysRaw ?? 30)
    if (!CONSOLE_DAYS.includes(days)) throw httpError(400, 'days must be 7, 30 or 90')

    const session = await readConsoleSession(ctx)
    if (!session) throw httpError(400, 'Connect an OpenKodo console session first')

    try {
      const { text } = await fetchConsoleText(
        `/api/user/usage/export?days=${days}`,
        session.cookie,
        'text/csv',
      )
      const normalized = normalizePersonalUsage(text, days)
      if (normalized === null) {
        const error = new Error('OpenKodo console returned an unexpected usage export')
        error.code = 'console-response'
        throw error
      }
      return normalized
    } catch (error) {
      const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 502
      const wrapped = httpError(status, describeConsoleError(error))
      wrapped.console = true
      throw wrapped
    }
  }

  function present(snapshot) {
    return { ...snapshot, models: { ...modelSync } }
  }

  function findOpenKodoProfile(editor) {
    let entries
    try {
      entries = editor.entries()
    } catch {
      return null
    }
    for (const entry of entries) {
      const name = String(entry?.options?.name ?? '')
      if (!name.includes('dsh-llm-pi-ai')) continue
      const config = entry?.options?.config
      if (!config || typeof config !== 'object') continue
      if (config.providers && typeof config.providers === 'object'
        && config.providers.openkodo && typeof config.providers.openkodo === 'object') {
        return { entry, style: 'providers', route: config.providers.openkodo }
      }
      if (config.openkodo && typeof config.openkodo === 'object') {
        return { entry, style: 'route', route: config.openkodo }
      }
    }
    return null
  }

  /**
   * Refresh the OpenKodo chat catalog in the pi-ai provider row. The update is
   * written only when the resulting model list differs from the current one.
   */
  async function syncModels() {
    if (modelSyncInflight !== null) return modelSyncInflight
    modelSync = { ...modelSync, state: 'syncing', error: null, code: null, status: null }
    modelSyncInflight = (async () => {
      try {
        if (closed) throw Object.assign(new Error('Plugin is unloading'), { code: 'closed' })
        const editor = ctx.get('configEditor')
        if (!editor || typeof editor.entries !== 'function' || typeof editor.edit !== 'function') {
          throw Object.assign(new Error('DSH configuration editor is unavailable'), { code: 'no-editor' })
        }
        const found = findOpenKodoProfile(editor)
        if (!found) throw Object.assign(new Error('OpenKodo provider row was not found'), { code: 'no-row' })

        const primaryKey = await readPrimaryKey(ctx)
        const key = primaryKey || (await readStoredAccounts(ctx))[0]?.key || ''
        if (!key) throw Object.assign(new Error('No OpenKodo API key is configured'), { code: 'no-key' })

        const baseURL = typeof found.route.baseURL === 'string' ? found.route.baseURL : undefined
        const [accountResult, publicResult] = await Promise.allSettled([
          fetchOpenKodoJson(modelsEndpoint(baseURL), key),
          fetchOpenKodoJson(publicCatalogEndpoint(baseURL), ''),
        ])
        if (accountResult.status !== 'fulfilled') throw accountResult.reason
        const publicPayload = publicResult.status === 'fulfilled' ? publicResult.value : null
        const nextModels = buildPiAiModelList(accountResult.value, publicPayload)
        if (nextModels.length === 0) {
          throw Object.assign(new Error('OpenKodo returned no chat models'), { code: 'empty' })
        }

        const currentModels = Array.isArray(found.route.models) ? found.route.models : []
        const changed = !sameModelList(currentModels, nextModels)
        if (changed) {
          if (closed) throw Object.assign(new Error('Plugin is unloading'), { code: 'closed' })
          try {
            await editor.edit(found.entry, current => {
              const config = current && typeof current === 'object' ? current : {}
              if (found.style === 'providers') {
                const providers = config.providers && typeof config.providers === 'object' ? config.providers : {}
                const openkodo = providers.openkodo && typeof providers.openkodo === 'object' ? providers.openkodo : {}
                return { ...config, providers: { ...providers, openkodo: { ...openkodo, models: nextModels } } }
              }
              const openkodo = config.openkodo && typeof config.openkodo === 'object' ? config.openkodo : {}
              return { ...config, openkodo: { ...openkodo, models: nextModels } }
            })
          } catch (error) {
            const wrapped = new Error(error instanceof Error ? error.message : String(error))
            wrapped.code = 'config'
            throw wrapped
          }
          try {
            ctx.emit('llm/models-updated', 'openkodo')
          } catch {
            // The config write itself is the durable result; the notification is best effort.
          }
        }

        modelSync = {
          state: 'ok',
          count: nextModels.length,
          updatedAt: new Date().toISOString(),
          changed,
          error: null,
          code: null,
          status: null,
        }
        return modelSync
      } catch (error) {
        modelSync = {
          ...modelSync,
          state: 'error',
          updatedAt: new Date().toISOString(),
          changed: false,
          error: error?.status ? describeError(error) : (error instanceof Error ? error.message : String(error)),
          code: typeof error?.code === 'string' ? error.code : (error?.status ? 'fetch' : 'error'),
          status: typeof error?.status === 'number' ? error.status : null,
        }
        return modelSync
      } finally {
        modelSyncInflight = null
      }
    })()
    return modelSyncInflight
  }

  async function handle(req, res) {
    try {
      const path = requestPath(req)
      const sub = path.startsWith(ROUTE_PREFIX) ? (path.slice(ROUTE_PREFIX.length) || '/') : ''

      if (req.method === 'GET' && (sub === '/' || sub === '/state')) {
        if (modelSync.state === 'idle') void syncModels()
        sendJson(res, 200, present(await snapshotFor(false)))
        return
      }
      if (req.method === 'POST' && sub === '/refresh') {
        req.resume()
        if (modelSync.state === 'idle') void syncModels()
        sendJson(res, 200, present(await snapshotFor(true)))
        return
      }
      if (req.method === 'POST' && sub === '/models/refresh') {
        req.resume()
        await syncModels()
        sendJson(res, 200, present(await snapshotFor(false)))
        return
      }
      if (req.method === 'GET' && sub === '/console') {
        sendJson(res, 200, await getConsoleState())
        return
      }
      if (req.method === 'GET' && sub === '/console/usage') {
        const query = new URL(req.url ?? '/', 'http://localhost').searchParams
        sendJson(res, 200, await getTeamUsage(query.get('team') ?? '', query.get('days') ?? '30'))
        return
      }
      if (req.method === 'GET' && sub === '/console/personal-usage') {
        const query = new URL(req.url ?? '/', 'http://localhost').searchParams
        sendJson(res, 200, await getPersonalUsage(query.get('days') ?? '30'))
        return
      }
      if (req.method === 'POST' && sub === '/console/session') {
        sendJson(res, 200, await saveConsoleSession(await readJsonBody(req)))
        return
      }
      if (req.method === 'POST' && sub === '/console/disconnect') {
        req.resume()
        sendJson(res, 200, await disconnectConsole())
        return
      }
      if (req.method === 'POST' && sub === '/accounts') {
        sendJson(res, 200, present(await addAccount(await readJsonBody(req))))
        return
      }
      if (req.method === 'POST' && sub === '/accounts/delete') {
        sendJson(res, 200, present(await deleteAccount(await readJsonBody(req))))
        return
      }
      sendJson(res, 404, { error: 'Not found' })
    } catch (error) {
      if (res.writableEnded || res.destroyed) return
      const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500
      const message = error?.console === true || status !== 500 ? error.message : describeError(error)
      sendJson(res, status, { error: message })
    }
  }

  function dispose() {
    closed = true
    cache = null
    inflight = null
  }

  return { handle, dispose, syncModels }
}

export function apply(ctx) {
  const service = createQuotaService(ctx)
  ctx.effect(() => () => service.dispose(), 'openkodo-quota: quota cache')
  ctx.inject(['webServer'], scoped => {
    scoped.effect(
      () => scoped.webServer.register({
        kind: 'prefix',
        path: ROUTE_PREFIX,
        auth: 'required',
        handler: (req, res) => service.handle(req, res),
      }),
      'openkodo-quota: HTTP routes',
    )
  })
}

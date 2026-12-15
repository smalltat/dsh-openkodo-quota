/**
 * Pure helpers for turning an OpenKodo `/api/plugin/usage` payload into the
 * small, key-free shape the browser half renders.
 */

export const FIVE_HOURS_MS = 5 * 60 * 60 * 1000
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export function toNumber(value, fallback = 0) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

function hasValue(value) {
  return value !== undefined && value !== null && value !== ''
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function round4(value) {
  return Math.round(value * 10000) / 10000
}

/** Accepts ISO strings, epoch seconds and epoch milliseconds; rejects zero-ish dates. */
export function toIsoTime(value) {
  if (!hasValue(value)) return null
  let ms
  if (typeof value === 'number') {
    ms = value < 1e12 ? value * 1000 : value
  } else {
    const text = String(value).trim()
    if (!text) return null
    if (/^\d+(?:\.\d+)?$/.test(text)) {
      const number = Number(text)
      ms = number < 1e12 ? number * 1000 : number
    } else {
      ms = Date.parse(text)
    }
  }
  if (!Number.isFinite(ms)) return null
  const date = new Date(ms)
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() <= 2000) return null
  return date.toISOString()
}

function addMs(iso, span) {
  if (!iso) return null
  const time = Date.parse(iso)
  if (!Number.isFinite(time)) return null
  return new Date(time + span).toISOString()
}

function remainingPercentOf(limitMicros, usedMicros, fallbackUsedPct) {
  if (limitMicros > 0) {
    const left = Math.max(0, limitMicros - usedMicros)
    return round4(clamp((left / limitMicros) * 100, 0, 100))
  }
  return round4(clamp(100 - fallbackUsedPct, 0, 100))
}

function normalizeModelWindows(source) {
  let entries = []
  if (Array.isArray(source.model_windows)) entries = source.model_windows
  else if (source.model_window && typeof source.model_window === 'object' && source.model_window.model) entries = [source.model_window]
  return entries
    .filter(entry => entry && typeof entry === 'object' && String(entry.model ?? '').trim())
    .map(entry => ({
      model: String(entry.model).trim(),
      used: Math.max(0, toNumber(entry.used, 0)),
      limit: Math.max(0, toNumber(entry.limit, 0)),
    }))
}

/**
 * Normalize one usage payload. The returned object never contains the API key.
 */
export function normalizeUsage(json, account = {}, fetchedAt = new Date().toISOString()) {
  const source = json && typeof json === 'object' && !Array.isArray(json) ? json : {}

  const includedMicros = Math.max(0, toNumber(source.credits_included_micros, 0))
  const remainingMicros = Math.max(0, toNumber(source.credits_remaining_micros, 0))
  const creditsPer5h = Math.max(0, toNumber(source.credits_per_5h_micros, 0))
  const cost5h = Math.max(0, toNumber(source.cost_5h_micros, 0))
  const creditsPerWeek = Math.max(0, toNumber(source.credits_per_week_micros, 0))
  const cost7d = Math.max(0, toNumber(source.cost_7d_micros, 0))

  const has5h = hasValue(source.window_5h_used_pct) || creditsPer5h > 0
  const has7d = hasValue(source.window_7d_used_pct) || creditsPerWeek > 0
  const hasPlan = hasValue(source.plan_used_pct) || includedMicros > 0

  const used5hPct = clamp(
    hasValue(source.window_5h_used_pct)
      ? toNumber(source.window_5h_used_pct, 0)
      : (creditsPer5h > 0 ? (cost5h / creditsPer5h) * 100 : 0),
    0,
    100,
  )
  const used7dPct = clamp(
    hasValue(source.window_7d_used_pct)
      ? toNumber(source.window_7d_used_pct, 0)
      : (creditsPerWeek > 0 ? (cost7d / creditsPerWeek) * 100 : 0),
    0,
    100,
  )
  const planUsedPct = clamp(
    hasValue(source.plan_used_pct)
      ? toNumber(source.plan_used_pct, 0)
      : (includedMicros > 0 ? ((includedMicros - remainingMicros) / includedMicros) * 100 : 0),
    0,
    100,
  )

  const windows = []
  if (has5h) {
    const limitMicros = creditsPer5h > 0 ? creditsPer5h : null
    windows.push({
      key: '5h',
      usedPercent: round4(used5hPct),
      remainingPercent: remainingPercentOf(creditsPer5h, cost5h, used5hPct),
      limitMicros,
      usedMicros: hasValue(source.cost_5h_micros) ? cost5h : null,
      remainingMicros: limitMicros === null ? null : Math.max(0, limitMicros - cost5h),
      resetsAt: toIsoTime(source.resets_5h_at) ?? addMs(toIsoTime(source.oldest_5h), FIVE_HOURS_MS),
    })
  }
  if (has7d) {
    const limitMicros = creditsPerWeek > 0 ? creditsPerWeek : null
    windows.push({
      key: '7d',
      usedPercent: round4(used7dPct),
      remainingPercent: remainingPercentOf(creditsPerWeek, cost7d, used7dPct),
      limitMicros,
      usedMicros: hasValue(source.cost_7d_micros) ? cost7d : null,
      remainingMicros: limitMicros === null ? null : Math.max(0, limitMicros - cost7d),
      resetsAt: toIsoTime(source.resets_7d_at) ?? addMs(toIsoTime(source.oldest_7d), SEVEN_DAYS_MS),
    })
  }
  if (hasPlan) {
    windows.push({
      key: 'plan',
      usedPercent: round4(planUsedPct),
      remainingPercent: includedMicros > 0
        ? round4(clamp((remainingMicros / includedMicros) * 100, 0, 100))
        : round4(clamp(100 - planUsedPct, 0, 100)),
      limitMicros: includedMicros > 0 ? includedMicros : null,
      usedMicros: includedMicros > 0 ? Math.max(0, includedMicros - remainingMicros) : null,
      remainingMicros: includedMicros > 0 ? remainingMicros : null,
      resetsAt: toIsoTime(source.period_end),
    })
  }

  const usage = source.usage && typeof source.usage === 'object'
    ? {
        requests: toNumber(source.usage.requests, 0),
        succeeded: toNumber(source.usage.succeeded, 0),
        failed: toNumber(source.usage.failed, 0),
        inputTokens: toNumber(source.usage.input_tokens, 0),
        outputTokens: toNumber(source.usage.output_tokens, 0),
        cachedTokens: toNumber(source.usage.cached_tokens, 0),
        costMicros: toNumber(source.usage.cost_micros, 0),
      }
    : null

  const planRemainingPercent = hasPlan
    ? (includedMicros > 0
        ? round4(clamp((remainingMicros / includedMicros) * 100, 0, 100))
        : round4(clamp(100 - planUsedPct, 0, 100)))
    : null

  return {
    id: typeof account.id === 'string' ? account.id : 'primary',
    label: typeof account.label === 'string' ? account.label : '',
    source: typeof account.source === 'string' ? account.source : 'credential',
    ok: true,
    error: null,
    fetchedAt,
    email: typeof source.email === 'string' ? source.email : '',
    plan: typeof source.plan === 'string' ? source.plan : '',
    planCode: typeof source.plan_code === 'string' ? source.plan_code : '',
    includedMicros,
    remainingMicros,
    remainingPercent: planRemainingPercent,
    planUsedPercent: round4(planUsedPct),
    windows,
    modelWindows: normalizeModelWindows(source),
    requests: {
      fiveHour: {
        used: Math.max(0, toNumber(source.requests_5h, 0)),
        limit: Math.max(0, toNumber(source.requests_limit_5h, 0)),
      },
      sevenDay: {
        used: Math.max(0, toNumber(source.requests_7d, 0)),
      },
    },
    usage,
  }
}

export function describeError(error) {
  const status = typeof error?.status === 'number' ? error.status : undefined
  if (status === 401) return 'OpenKodo rejected this API key (401)'
  if (status === 402) return 'OpenKodo credit balance is exhausted (402)'
  if (status === 403) return 'This account is not allowed to use the model (403)'
  if (status === 404) return 'OpenKodo usage endpoint was not found (404)'
  if (status === 429) return 'OpenKodo rate limit reached (429)'
  if (status >= 500) return `OpenKodo is temporarily unavailable (${status})`
  if (error?.code === 'timeout') return 'OpenKodo request timed out'
  if (error?.code === 'network') return 'Could not reach OpenKodo'
  const message = error instanceof Error ? error.message : String(error ?? '')
  return message.trim() || 'OpenKodo request failed'
}

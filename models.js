/**
 * OpenKodo model catalog -> DSH pi-ai provider model entries.
 *
 * The authenticated `/v1/models` listing describes the account's catalog;
 * the public `/api/public/models` catalog adds the `kind` that separates chat
 * models from image and video models. Both are merged per id, descriptor
 * fields winning, and only chat models become DSH model entries.
 */

export const DEFAULT_MODEL_BASE_URL = 'https://api.openkodo.ai/v1'
export const DEFAULT_CONTEXT_WINDOW = 1_000_000
export const DEFAULT_MAX_TOKENS = 65_536

const ALLOWED_EFFORTS = new Set(['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'])
const CHAT_PARAMETERS = ['tools', 'tool_choice', 'messages', 'reasoning', 'reasoning_effort', 'response_format']

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function positiveInteger(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? Math.trunc(number) : null
}

function hasCapability(model, name) {
  const capabilities = model?.capabilities
  if (Array.isArray(capabilities)) return capabilities.map(String).includes(name)
  if (isRecord(capabilities)) return capabilities[name] === true
  return false
}

function mergeModel(publicModel, descriptor) {
  const merged = { ...(isRecord(publicModel) ? publicModel : {}) }
  for (const [key, value] of Object.entries(isRecord(descriptor) ? descriptor : {})) {
    if (value === null || value === undefined) continue
    if (typeof value === 'string' && value.trim() === '') continue
    merged[key] = value
  }
  return merged
}

function isChatModel(model) {
  const kind = typeof model?.kind === 'string' ? model.kind.trim() : ''
  if (kind) return kind === 'chat'
  if (model?.is_active === false) return false
  if (model?.coming_soon === true) return false
  if (typeof model?.tool_call === 'boolean') return model.tool_call
  const parameters = Array.isArray(model?.supported_parameters) ? model.supported_parameters.map(String) : null
  if (parameters !== null) return parameters.some(parameter => CHAT_PARAMETERS.includes(parameter))
  return true
}

function inputModalitiesOf(model) {
  const declared = Array.isArray(model?.architecture?.input_modalities)
    ? model.architecture.input_modalities.map(String)
    : []
  const input = declared.filter(value => value === 'text' || value === 'image')
  if ((hasCapability(model, 'vision') || hasCapability(model, 'image')) && !input.includes('image')) {
    input.push('image')
  }
  if (input.includes('image') && !input.includes('text')) input.unshift('text')
  if (input.length === 0) input.push('text')
  return input
}

function effortsOf(model) {
  const declared = model?.reasoning?.efforts ?? model?.reasoning_efforts
  if (!Array.isArray(declared)) return undefined
  const efforts = {}
  for (const value of declared) {
    const name = typeof value === 'string' ? value.trim().toLowerCase() : ''
    if (!name) continue
    const key = name === 'none' || name === 'off' ? 'off' : name
    if (!ALLOWED_EFFORTS.has(key)) continue
    efforts[key] = name
  }
  return Object.keys(efforts).length > 0 ? efforts : undefined
}

export function modelsEndpoint(baseURL) {
  let base = typeof baseURL === 'string' && baseURL.trim() ? baseURL.trim().replace(/\/+$/, '') : DEFAULT_MODEL_BASE_URL
  if (!/\/v1$/i.test(base)) base += '/v1'
  return base + '/models'
}

export function publicCatalogEndpoint(baseURL) {
  let origin
  try {
    origin = new URL(modelsEndpoint(baseURL)).origin
  } catch {
    origin = 'https://api.openkodo.ai'
  }
  return origin + '/api/public/models'
}

export function accountModelsOf(payload) {
  if (Array.isArray(payload?.data)) return payload.data.filter(isRecord)
  if (Array.isArray(payload?.models)) return payload.models.filter(isRecord)
  return []
}

export function publicModelsOf(payload) {
  return Array.isArray(payload?.models) ? payload.models.filter(isRecord) : []
}

/**
 * Build the `models` list for the OpenKodo profile of the DSH pi-ai provider.
 * Returns entries sorted by the authenticated catalog order; unknown and
 * non-chat models are skipped.
 */
export function buildPiAiModelList(accountPayload, publicPayload) {
  const descriptors = accountModelsOf(accountPayload)
  if (descriptors.length === 0) return []
  const catalog = new Map()
  for (const entry of publicModelsOf(publicPayload)) {
    const id = String(entry.code ?? entry.id ?? '').trim()
    if (id) catalog.set(id, entry)
  }

  const seen = new Set()
  const models = []
  for (const descriptor of descriptors) {
    const id = String(descriptor.id ?? descriptor.code ?? '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    const merged = mergeModel(catalog.get(id), descriptor)
    if (merged.is_active === false || merged.coming_soon === true) continue
    if (!isChatModel(merged)) continue

    const model = {
      id,
      name: String(merged.name ?? merged.display_name ?? id).trim() || id,
      contextWindow: positiveInteger(merged.context_length)
        ?? positiveInteger(merged.context_window)
        ?? positiveInteger(merged.limit?.context)
        ?? DEFAULT_CONTEXT_WINDOW,
      maxTokens: positiveInteger(merged.max_completion_tokens)
        ?? positiveInteger(merged.max_output_tokens)
        ?? positiveInteger(merged.max_output)
        ?? positiveInteger(merged.limit?.output)
        ?? DEFAULT_MAX_TOKENS,
      input: inputModalitiesOf(merged),
    }
    const efforts = effortsOf(merged)
    if (efforts !== undefined) model.reasoningEfforts = efforts
    models.push(model)
  }
  return models
}

export function sameModelList(left, right) {
  return JSON.stringify(left ?? []) === JSON.stringify(right ?? [])
}

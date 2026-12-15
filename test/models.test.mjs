import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildPiAiModelList,
  modelsEndpoint,
  publicCatalogEndpoint,
  sameModelList,
} from '../models.js'

const ACCOUNT = {
  object: 'list',
  data: [
    {
      id: 'deepseek-v4.1-flash-1214',
      name: 'DeepSeek V4.1 Flash 1214',
      context_length: 1000000,
      max_output_tokens: 65536,
      max_completion_tokens: 65536,
      reasoning: { supported: true, efforts: ['none', 'low', 'high', 'max'] },
      architecture: { input_modalities: ['text', 'image'] },
      supported_parameters: ['stream', 'tools', 'reasoning', 'reasoning_effort'],
    },
    {
      id: 'glm-5.3',
      name: 'GLM-5.3',
      context_length: 1000000,
      max_output_tokens: 131072,
      reasoning: { supported: true, efforts: ['low', 'medium', 'high'] },
      architecture: { input_modalities: ['text'] },
      supported_parameters: ['stream', 'tools'],
    },
    {
      id: 'kling-3.0',
      name: 'Kling 3.0',
      context_length: 1000000,
      architecture: { input_modalities: ['text'] },
      supported_parameters: ['stream', 'max_tokens', 'temperature', 'top_p'],
    },
  ],
}

const PUBLIC = {
  models: [
    { code: 'deepseek-v4.1-flash-1214', kind: 'chat', is_active: true, capabilities: ['text', 'reasoning', 'vision', 'tools'] },
    { code: 'glm-5.3', kind: 'chat', is_active: true, capabilities: ['text', 'reasoning', 'tools'] },
    { code: 'kling-3.0', kind: 'video', is_active: true, capabilities: ['text'] },
  ],
}

test('builds pi-ai entries for chat models only', () => {
  const models = buildPiAiModelList(ACCOUNT, PUBLIC)
  assert.deepEqual(models.map(m => m.id), ['deepseek-v4.1-flash-1214', 'glm-5.3'])
  assert.deepEqual(models[0], {
    id: 'deepseek-v4.1-flash-1214',
    name: 'DeepSeek V4.1 Flash 1214',
    contextWindow: 1000000,
    maxTokens: 65536,
    input: ['text', 'image'],
    reasoningEfforts: { off: 'none', low: 'low', high: 'high', max: 'max' },
  })
  assert.deepEqual(models[1].reasoningEfforts, { low: 'low', medium: 'medium', high: 'high' })
  assert.deepEqual(models[1].input, ['text'])
})

test('falls back to descriptor capabilities when the public catalog is unavailable', () => {
  const models = buildPiAiModelList({
    data: [
      { id: 'chat-model', name: 'Chat', context_length: 128000, max_output_tokens: 4096, supported_parameters: ['tools'] },
      { id: 'video-model', name: 'Video', context_length: 128000, supported_parameters: ['stream', 'temperature'] },
      { id: 'flagged-video', name: 'Flagged', supported_parameters: ['tools'] },
    ],
  }, { models: [{ code: 'flagged-video', kind: 'video' }] })
  assert.deepEqual(models.map(m => m.id), ['chat-model'])
  assert.equal(models[0].contextWindow, 128000)
  assert.equal(models[0].maxTokens, 4096)
})

test('returns an empty list for a malformed account listing', () => {
  assert.deepEqual(buildPiAiModelList(null, PUBLIC), [])
  assert.deepEqual(buildPiAiModelList({ data: 'nope' }, PUBLIC), [])
})

test('endpoint helpers accept both /v1 and bare origins', () => {
  assert.equal(modelsEndpoint('https://api.openkodo.ai/v1'), 'https://api.openkodo.ai/v1/models')
  assert.equal(modelsEndpoint('https://api.openkodo.ai/v1/'), 'https://api.openkodo.ai/v1/models')
  assert.equal(modelsEndpoint('https://api.openkodo.ai'), 'https://api.openkodo.ai/v1/models')
  assert.equal(modelsEndpoint(undefined), 'https://api.openkodo.ai/v1/models')
  assert.equal(publicCatalogEndpoint('https://api.openkodo.ai/v1'), 'https://api.openkodo.ai/api/public/models')
  assert.equal(publicCatalogEndpoint('https://api.openkodo.dev/v1'), 'https://api.openkodo.dev/api/public/models')
})

test('sameModelList compares serialized lists', () => {
  const models = buildPiAiModelList(ACCOUNT, PUBLIC)
  assert.equal(sameModelList(models, structuredClone(models)), true)
  assert.equal(sameModelList(models, models.slice(1)), false)
})

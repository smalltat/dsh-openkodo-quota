/**
 * Manual diagnostic: print the model list that the plugin would write.
 *
 *   OK_KEY=ok_live_... node scripts/check-models.mjs
 *
 * The OpenKodo API key is only read from the process environment and is never
 * written to disk by this script.
 */

import { buildPiAiModelList } from '../models.js'

const key = process.env.OK_KEY
if (!key) {
  console.error('Set OK_KEY to an OpenKodo API key before running this script.')
  process.exit(1)
}

const account = await (await fetch('https://api.openkodo.ai/v1/models', {
  headers: { Authorization: `Bearer ${key}` },
})).json()
const pub = await (await fetch('https://api.openkodo.ai/api/public/models')).json()
const models = buildPiAiModelList(account, pub)

console.log('count', models.length)
for (const model of models) {
  console.log(
    model.id,
    '|', model.name,
    '|', model.contextWindow,
    '|', model.maxTokens,
    '|', model.input.join(','),
    '|', model.reasoningEfforts ? Object.keys(model.reasoningEfforts).join(',') : '-',
  )
}

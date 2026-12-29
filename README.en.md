# dsh-openkodo-quota

[![Test](https://github.com/smalltat/dsh-openkodo-quota/actions/workflows/test.yml/badge.svg)](https://github.com/smalltat/dsh-openkodo-quota/actions/workflows/test.yml)
English · [简体中文](README.md)

> Unofficial project. Not affiliated with OpenKodo or DeepSeek.

An OpenKodo quota panel for DeepSeek Harness (DSH). The sidebar shows the remaining plan allowance and the 5-hour, weekly and monthly windows. Click the card to see a quota card for every configured API key, per-model request guardrails, and optional per-API-key spend and Team usage read from the OpenKodo console.

## Features

- **Sidebar card** — plan, remaining amount, the three quota windows and compact progress bars. When the sidebar is collapsed it turns into an icon with a status dot.
- **Quota panel** — each configured key gets a card with its plan, remaining amount, window percentages, amounts and reset times. When `model_windows` is present, the per-model 5-hour request guardrail is listed too.
- **Key manager** — the primary key comes from `OPENKODO_API_KEY`; more keys can be added and removed in the panel. Keys stay in the local DSH credential store and are never returned to the page.
- **Console usage (optional)**
  - **Personal API key spend** — the console usage CSV is summed by `api_key` for the last 7, 30 or 90 days: spend, requests, share of spend and last use.
  - **Team usage** — shared credit pool, monthly budget and spend, plus the Team usage view's per-key spend, requests and share.
- **Model catalog sync** — the OpenKodo chat catalog is refreshed whenever a DSH page opens; the panel footer also has a manual **Sync models** button.
- **Read-only** — the plugin never creates keys, changes plans, buys credits or spends credits.

## What “quota” and “spend” mean here

OpenKodo scopes quota to an account or a Team, not to an individual API key.

- The public `/api/plugin/usage` endpoint is account-level. It has no `by_key` breakdown, so several keys on the same account show the same 5-hour / weekly / monthly numbers.
- **Personal API key spend** comes from the console usage export. It is *spend*, not a per-key remaining limit.
- A Team's shared pool and monthly budget are also one number for the Team. The per-key rows only show consumption.
- The plugin therefore does not invent a remaining amount per key or separate per-key time windows. If OpenKodo does not expose a number, the plugin does not pretend to calculate it.

## Install

1. Open the [latest release](https://github.com/smalltat/dsh-openkodo-quota/releases/latest) and download `dsh-openkodo-quota-1.2.0.tgz`.
2. Install that tarball from DSH's **Plugins** page and enable it. (The DSH plugin manager you normally use can also install a local tarball.)
3. If `OPENKODO_API_KEY` exists in the DSH credential store, the sidebar card appears immediately. Otherwise open it and use **Manage keys** to add one.

Tested with DSH 0.4.0-alpha.1 on Windows. Tests require Node.js 20 or later; the plugin itself has no runtime dependencies.

## Using the panel

- **Refresh** re-reads all key quotas and console usage.
- **Sync models** immediately calls the OpenKodo model endpoints and updates the pi-ai model list.
- **Manage keys** adds a label and API key, or removes an extra key.
- The panel reads `/api/openkodo-quota/state` every 60 seconds. The quota endpoint is already cached, so there is no need to refresh constantly.

## Console usage (optional)

The public API does not expose per-key usage, but the signed-in OpenKodo console does. The plugin can read it through an optional read-only connection:

1. Open and sign in to `https://openkodo.ai/dashboard/teams`.
2. Open DevTools → **Network**, select any `/api/user/teams` request and copy its **Cookie** request header.
3. In the DSH quota panel, expand **Console usage (API keys / Team)** → **Connect console**, paste the Cookie header and confirm.
4. Personal API key spend defaults to 30 days and can switch between 7, 30 and 90 days. Pick a Team and a period for the Team section.

Security and limits:

- This is a **console session cookie, not an API key**. It grants full console access, so treat it like a password and never paste it into an issue, screenshot or public repository.
- The Cookie is stored only in the local DSH credential record `dsh-openkodo-quota/console` and is never returned to the browser. **Disconnect** removes that local record; it does not sign you out of OpenKodo.
- The Host sends only GET requests to `https://openkodo.ai`: `/api/auth/me`, `/api/user/teams`, `/api/user/teams/{id}/usage` and `/api/user/usage/export`. Redirects are rejected, the Cookie is not logged, and no write endpoint is called.
- These console endpoints are not a public plugin API and may change or expire the session. The panel offers a reconnect flow when the session is no longer accepted.
- Keys with the same label are combined in the CSV aggregation. Give keys distinct names if you want distinct rows.
- The Team by-key rows exist only when the Team has key usage. When the Team credit pool is not enabled, Team keys use the owner's plan allowance.
- A CSV is generated by the console at a point in time, so its totals can differ slightly from the live quota snapshot.

## Model catalog refresh

Whenever the DSH Web UI opens (including every start), the browser half asks the Host to refresh the OpenKodo catalog:

1. It calls `GET /v1/models` with the current key.
2. It merges `GET /api/public/models` and keeps active chat models.
3. It writes `providers.openkodo.models` in the `@deepseek-ai/dsh-llm-pi-ai` profile row.

Entries include `id`, `name`, `contextWindow`, `maxTokens`, `input` and `reasoningEfforts`. The configuration is written only when the list changes. The write replaces exactly that model array (manual edits to it are overwritten) while other provider fields are preserved. A failed fetch leaves the existing list alone; the manual button sits in the panel footer.

## Privacy

- No telemetry, analytics or project-owned server.
- API keys are used only for quota and model requests on `api.openkodo.ai`; the console Cookie is used only for the GET requests above on `openkodo.ai`.
- Both credentials live in the local DSH credential store and are never sent to the page.

## Development

```sh
npm test
```

The tests use Node's built-in test runner and global `fetch`, with no third-party dependencies. To inspect the live model catalog manually:

```sh
OK_KEY=ok_live_... npm run check:models
```

The repository uses DSH's direct module format, so there is no build step. After editing the source, reload the linked plugin through your DSH plugin manager.

## Known limits

- Only per-key **spend** is available; per-key remaining quota is not.
- The console endpoints are not an official public API and can change.
- OpenKodo decides how monthly and time-window credits are debited across models. The plugin displays the returned numbers and does not re-interpret billing.
- Model sync replaces the whole `providers.openkodo.models` array.

## License

[MIT](LICENSE)

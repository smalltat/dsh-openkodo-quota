# Changelog

## 1.2.0 — 2026-12-25

### Changed

- Updated `engines.dsh` to `^0.4.0-alpha.1` so DSH 0.4.0-alpha.1 loads the plugin again. The previous `^0.3.0-rc.2` range excluded 0.4.x, and DSH refused the bundle as incompatible.
- Re-verified the Host routes, credential-backed key storage, configuration editor model sync and sidebar slot against DSH 0.4.0-alpha.1.

## 1.1.0 — 2026-12-15

### Added

- Optional **Console usage** section for DSH.
- Personal per-API-key spend from the OpenKodo console CSV export, with 7, 30 and 90 day periods and share of spend.
- Team usage card with the shared credit pool, monthly budget and spend, plus per-key consumption from the Team usage view.
- Console session connection flow that stores the Cookie in the DSH credential store, never returns it to the browser, and can be disconnected.

### Changed

- Split the live catalog diagnostic out of the test suite into `scripts/check-models.mjs`.
- Added a GitHub Actions test workflow and a smaller, publication-ready README in Chinese and English.

## 1.0.0 — 2026-12-15

### Added

- Sidebar footer quota card for OpenKodo in DeepSeek Harness.
- Quota panel with per-API-key cards, plan balance, 5-hour / weekly / monthly windows and per-model 5-hour request guardrails.
- API key management backed by the local DSH credential store.
- Automatic chat model catalog sync for the pi-ai provider row, plus a manual **Sync models** action.
- Normalizer, model catalog and console route tests.

[1.1.0]: https://github.com/smalltat/dsh-openkodo-quota/releases/tag/v1.1.0
[1.2.0]: https://github.com/smalltat/dsh-openkodo-quota/releases/tag/v1.2.0

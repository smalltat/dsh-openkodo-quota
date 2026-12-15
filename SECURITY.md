# Security

## Reporting

Please do not open a public issue for a security problem. Use the repository's **Security → Report a vulnerability** flow to send a private report.

Include the plugin version, what an attacker could do and the smallest steps to reproduce it. Do not include real API keys or console Cookies; use obviously fake values.

## What this plugin stores

- OpenKodo API keys, in the local DSH credential store: the `OPENKODO_API_KEY` reference and its own `dsh-openkodo-quota/accounts` record.
- When the optional console connection is enabled, the OpenKodo console session Cookie in the DSH credential record `dsh-openkodo-quota/console`.

Neither value is returned to the browser. Console requests are GET-only and go to `https://openkodo.ai`; API requests go to OpenKodo's API hosts.

The console Cookie has full console access. Treat it like a password and disconnect it from the panel if you no longer want the plugin to keep it. Disconnecting does not sign out the browser session.

## Scope

This file covers the plugin's own code. OpenKodo's service or website security is outside this project; report those issues to OpenKodo directly.

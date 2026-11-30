# Test report — v1.25

- Node.js: 145 unit tests passed (138 legacy + 7 cloud). The new tests cover extraction/deduplication, limits, permission checks, incomplete upload rejection, idempotent finalization, quota concurrency, expiration cleanup, rate limits, Turnstile fail-closed behavior, data URL reconstruction and corruption detection. R2 and Durable Object storage are mocked, not deployed.
- Syntax check: `editor-core.js`, `cloud-storage.mjs`, `cloud-manager.mjs`, `worker.mjs` passed.
- Wrangler TOML parsed locally. Wrangler CLI deploy/dry-run not executed; actual Cloudflare configuration needs deployment and acceptance testing.
- Two existing browser smoke suites attempted (`browser-smoke.py`, `workspace-smoke.py`): both blocked at local navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. No browser UI regression result can be claimed.
- 500 MB is enforced as a server protocol limit. Maximum-size real upload, memory benchmark, actual Turnstile, real R2 and live Vercel/Reader compatibility were not tested.

# CODEX_RUNBOOK.md

## Current Phase

Zero-cost Userscripts implementation. Do not allocate paid resources or reopen the native iOS lane unless Artem explicitly asks.

## Work Mode

- Use a short-lived branch for code or doc changes.
- Work locally on Windows for source edits, GitHub PRs, and static validation.
- Do not use AWS, Xcode, TestFlight, Apple Developer enrollment, `codex-vps`, package installs, or paid infrastructure for the active product.

## Read First

1. `AGENTS.md`
2. `README.md`
3. `docs/product-contract.md`
4. `docs/architecture.md`
5. `docs/install-on-iphone.md`

## Validation

Run these from Windows:

```powershell
node --check userscripts/instagram-hide-reels-nav.user.js
node Tests/userscript-fixture.test.js
Select-String -Path userscripts/instagram-hide-reels-nav.user.js -Pattern 'fetch\\(|XMLHttpRequest|sendBeacon|import\\(|@require|@connect|localStorage|sessionStorage|indexedDB|cookie|chrome\\.storage|browser\\.storage'
```

The security/scope scan should return no matches.

## On-Device Acceptance

Local validation proves syntax and deterministic selector behavior only. Production acceptance requires Artem to install the userscript on iPhone, allow Userscripts on Instagram, refresh Instagram in Safari, confirm the dedicated Reels navigation entry is hidden, and confirm a direct Reel URL still opens.

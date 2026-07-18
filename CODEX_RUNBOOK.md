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
node --check userscripts/instagram-hide-reels-nav.meta.js
node Tests/userscript-fixture.test.js
Select-String -Path userscripts/instagram-hide-reels-nav.user.js -Pattern 'fetch\\(|XMLHttpRequest|sendBeacon|import\\(|@require|@connect|localStorage|sessionStorage|indexedDB|document\\.cookie|chrome\\.storage|browser\\.storage|console\\.'
```

The security/scope scan should return no matches.

The fixture test also verifies that the `.meta.js` and `.user.js` metadata blocks are identical and use the stable raw `main` URLs. Before merging a metadata change, verify both raw URLs are anonymously reachable with HTTP 200.

## Remote Updates

- The installed script checks the stable `main` metadata URL through Userscripts' update mechanism.
- A one-time manual reinstall from the raw `.user.js` URL is required to add the update metadata to an existing installation.
- Userscripts periodically checks installed scripts and shows available updates. Artem may still need to approve or apply an update in the extension UI; do not promise silent replacement.
- Keep the `.meta.js` and `.user.js` metadata blocks identical and increment `@version` for every remotely delivered update.

## On-Device Acceptance

On Artem's iPhone:

- Userscripts extension is installed and enabled for Safari.
- The script is enabled for Instagram.
- `https://www.instagram.com/` loads normally in Safari.
- The dedicated Reels and Search/Explore navigation entries are hidden after initial load and after SPA navigation/rerenders.
- On mobile, Home, Messages/Direct, and Profile are evenly distributed across the remaining bottom-navigation row.
- Direct Reel URLs such as `https://www.instagram.com/reel/{id}/` and `https://www.instagram.com/reels/{id}/` still open when visited directly.

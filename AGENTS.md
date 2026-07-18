# AGENTS.md

## Source Of Truth

- Canonical local checkout: `H:\GitHub-projects\instagram-reels-blocker-ios`.
- Canonical remote: private GitHub repo `avkotds/instagram-reels-blocker-ios`.
- `main` is protected by convention after the initial bootstrap push. Future code work uses short-lived branches or worktrees.
- Do not create public repositories or mirror this project into unrelated folders.

## Platform Boundary

- This project is now a zero-cost Safari Userscripts implementation.
- Work locally on Windows unless a future task explicitly asks otherwise.
- Do not use AWS, Xcode, TestFlight, Apple Developer enrollment, `codex-vps`, or paid infrastructure for the active product.

## Secret Handling

- Never print, store, or commit Instagram credentials, cookies, tokens, browser data, or private account data.
- The userscript must not collect, transmit, log, store, or sync browsing data.
- The userscript must not load remote code.
- Keep `.gitignore` excluding secrets, credentials, and local environment files.

## Product Contract

- Personal Safari friction tool for Artem's iPhone.
- Runs through the App Store Userscripts Safari extension.
- Matches only `instagram.com` and `www.instagram.com`.
- Hides the dedicated Instagram Reels and Search/Explore navigation entries on Instagram web.
- Preserves direct Reel links such as `/reel/...` and `/reels/<id>/...`, plus direct `/explore/...` content links outside navigation.
- Does not block the native Instagram app because Artem has deleted/offloaded it.
- No cross-app overlay, injection into native apps, MDM trick, VPN interception, credential capture, telemetry, storage, or remote code.

## Target Contract

- Required active artifact:
  - `userscripts/instagram-hide-reels-nav.user.js`: installable Userscripts file.
- Required docs:
  - `docs/install-on-iphone.md`: concise iPhone installation, acceptance, and rollback steps.
- Historical native iOS/AWS work belongs only under `docs/archive/`.

## Done Rules

- Local acceptance requires syntax validation and focused fixture tests for the userscript.
- Production acceptance is on-device: iPhone Safari with Userscripts enabled for Instagram shows the dedicated Reels and Search/Explore navigation entries hidden while direct Reel and Explore content URLs still open.

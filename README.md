# Instagram Reels Navigation Hider

Zero-cost Safari Userscripts solution for Artem's iPhone.

The active product is a single installable userscript that runs only on Instagram web and hides the dedicated Reels and Search/Explore navigation entries. Direct Reel and Explore content URLs remain accessible.

## Active Artifact

- `userscripts/instagram-hide-reels-nav.user.js`
- `userscripts/instagram-hide-reels-nav.meta.js` supplies the matching remote-update metadata.

## Install

Follow `docs/install-on-iphone.md`.

## Behavior

- Matches only `https://instagram.com/*` and `https://www.instagram.com/*`.
- Hides the dedicated navigation controls that route to `/reels/` and `/explore/`.
- On mobile, verifies the bottom bar from exact Home, Explore, and Direct routes plus the profile slot, then redistributes Home, Messages/Direct, and Profile evenly across the row.
- Reapplies after Instagram single-page-app history changes, rerenders, and client-side DOM updates.
- Preserves direct Reel pages and links such as `/reel/<id>/` and `/reels/<id>/`, plus direct `/explore/...` content links outside navigation.
- Does not collect, transmit, log, store, or sync browsing data.
- Does not load remote code.
- Uses no package manager and no runtime dependencies.

## Current Scope

Artem has deleted/offloaded the native Instagram app and is using Instagram in iPhone Safari. The App Store Userscripts Safari extension is installed and enabled.

This repository no longer tracks an active native iOS, AWS EC2 Mac, Xcode, TestFlight, Apple Developer Program, FamilyControls, ManagedSettings, DeviceActivity, or Safari Web Extension implementation. The previous paid native plan is archived in `docs/archive/native-ios-plan.md`.

## Verification

Run from the repository root:

```powershell
node --check userscripts/instagram-hide-reels-nav.user.js
node --check userscripts/instagram-hide-reels-nav.meta.js
node Tests/userscript-fixture.test.js
Select-String -Path userscripts/instagram-hide-reels-nav.user.js -Pattern 'fetch\\(|XMLHttpRequest|sendBeacon|import\\(|@require|@connect|localStorage|sessionStorage|indexedDB|document\\.cookie|chrome\\.storage|browser\\.storage|console\\.'
```

The `Select-String` command should return no matches.

Authenticated Instagram verification is not claimed from this repo. Final acceptance happens on Artem's iPhone using the steps in `docs/install-on-iphone.md`.

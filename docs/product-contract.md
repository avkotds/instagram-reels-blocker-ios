# Product Contract

## Goal

Reduce Instagram Reels browsing friction on Artem's iPhone without blocking all Instagram use.

## Required Behavior

- Run only through the App Store Userscripts Safari extension.
- Match only `instagram.com` and `www.instagram.com`.
- Hide the dedicated Instagram navigation entries that route to the Reels browsing surface at `/reels/` and the Search/Explore surface at `/explore/`.
- Cover current mobile Safari bottom navigation and desktop equivalents where the Reels or Search/Explore navigation entry is safely identifiable.
- Preserve direct Reel links and pages such as `/reel/<id>/` and `/reels/<id>/`, plus direct `/explore/...` content links outside navigation.
- On mobile only, redistribute the remaining semantic Home, Messages/Direct, and Profile bottom-navigation controls evenly across the row after hiding Reels and Search/Explore.
- Reapply after Instagram dynamic DOM mutations, history changes, and single-page-app rerenders.
- Avoid unbounded observer loops and visible layout instability.
- Use conservative selectors based on href and accessible/navigation semantics, not primary `nth-child` positioning.

## Non-Goals And Hard Limits

- No native iOS app.
- No AWS EC2 Mac.
- No Xcode, TestFlight, Apple Developer enrollment, FamilyControls, ManagedSettings, DeviceActivity, or signing lane.
- No native Instagram app modification, shielding, overlays, swizzling, MDM configuration, VPN interception, DNS tricks, credential capture, or browser data collection.
- No telemetry, remote imports, remote code, logs, storage, sync, or non-Instagram matches.

## Acceptance

Local repository acceptance:

- The installable userscript exists at `userscripts/instagram-hide-reels-nav.user.js`.
- Syntax validation passes.
- Fixture tests prove the dedicated `/reels/` and `/explore/` navigation entries are hidden, direct `/reel/<id>/`, `/reels/<id>/`, and outside-navigation `/explore/...` links remain usable, the remaining mobile Home, Messages/Direct, and Profile controls receive equal layout slots, SPA/history-triggered scans run, dynamically replaced navigation gets layout, and unrelated navigation and search inputs remain visible.
- Static scan finds no network calls, remote imports, telemetry, secrets, storage, or broad non-Instagram matches.

Production acceptance:

- On Artem's iPhone, Userscripts is allowed on Instagram.
- Instagram in Safari loads with the dedicated Reels and Search/Explore navigation entries hidden.
- The navigation entries remain hidden after moving between Instagram tabs/pages without a full reload.
- Direct Reel and Explore content URLs still open.
- Disabling or deleting the userscript restores the original Instagram navigation.

This is friction, not enforcement. Instagram markup changes may require selector maintenance.

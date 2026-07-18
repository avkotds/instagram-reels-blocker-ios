# Product Contract

## Goal

Reduce Instagram Reels browsing friction on Artem's iPhone without blocking all Instagram use.

## Required Behavior

- Run only through the App Store Userscripts Safari extension.
- Match only `instagram.com` and `www.instagram.com`.
- Hide the dedicated Instagram navigation entry that routes to the Reels browsing surface at `/reels/`.
- Cover current mobile Safari bottom navigation and desktop equivalents where the Reels navigation entry is safely identifiable.
- Preserve direct Reel links and pages such as `/reel/<id>/` and `/reels/<id>/`.
- Reapply after Instagram dynamic DOM mutations and single-page-app rerenders.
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
- Fixture tests prove the dedicated `/reels/` navigation entry is hidden, a direct `/reel/<id>/` link remains usable, dynamically inserted Reels navigation is hidden, and unrelated navigation remains visible.
- Static scan finds no network calls, remote imports, telemetry, secrets, storage, or broad non-Instagram matches.

Production acceptance:

- On Artem's iPhone, Userscripts is allowed on Instagram.
- Instagram in Safari loads with the dedicated Reels navigation entry hidden.
- Direct Reel URLs still open.

This is friction, not enforcement. Instagram markup changes may require selector maintenance.

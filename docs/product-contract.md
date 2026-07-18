# Product Contract

## Goal

Reduce scheduled Instagram Reels exposure without blocking all Instagram use.

## Required Behavior

- Artem can define weekly blocked windows.
- During active windows, the native Instagram app is shielded using Apple's Screen Time frameworks:
  - FamilyControls for user authorization and app selection.
  - DeviceActivity for schedule monitoring.
  - ManagedSettings for shielding.
  - ManagedSettingsUI for shield configuration.
- Instagram remains usable in Safari.
- In Safari, only the dedicated Reels navigation entry is hidden during active windows.
- Direct Reel links remain usable. The Safari extension must not block `/reel/...` or deep linked Reel pages.

## Non-Goals And Hard Limits

- No native Instagram UI modification.
- No cross-app overlays.
- No screen scraping, accessibility automation, swizzling, VPN interception, DNS tricks, MDM configuration, or credential capture.
- No attempt to hide content inside the native Instagram app. Native app handling is all-or-nothing shielding through Apple APIs.
- No storage of Instagram credentials, cookies, or private browsing data.

## Acceptance

Final product acceptance requires TestFlight on Artem's physical iPhone:

- A scheduled active window starts.
- Opening native Instagram shows the configured shield.
- Opening Instagram in Safari still works.
- The Safari dedicated Reels navigation entry is hidden.
- Direct Reel links still open in Safari.
- When the active window ends, native Instagram shielding clears and Safari nav behavior returns to normal.

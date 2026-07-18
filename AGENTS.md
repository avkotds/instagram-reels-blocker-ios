# AGENTS.md

## Source Of Truth

- Canonical local checkout: `H:\GitHub-projects\instagram-reels-blocker-ios`.
- Canonical remote: private GitHub repo `avkotds/instagram-reels-blocker-ios`.
- `main` is protected by convention after the initial bootstrap push. Future code work uses short-lived branches or worktrees.
- Do not create public repositories or mirror this project into unrelated folders.

## Platform Boundary

- Windows is the source/control environment: docs, Git, GitHub, AWS readiness checks, and non-secret planning.
- macOS on AWS EC2 Mac is the build/signing/runtime environment: Xcode project creation, iOS Simulator, physical iPhone validation, signing, archives, and TestFlight uploads.
- Do not run Xcode, iOS builds, signing, Simulator, or device validation on Windows, Ubuntu, or `codex-vps`.
- Do not allocate an EC2 Mac Dedicated Host unless Artem explicitly starts the Mac execution lane.

## Secret Handling

- Never print, store, or commit AWS secret keys, Apple credentials, signing certificates, provisioning profiles, Instagram credentials, cookies, tokens, browser data, or private TestFlight artifacts.
- Keep all signing material outside the repo. If automation later needs paths, document env var names only.
- `.gitignore` must continue excluding certificates, profiles, `.env*`, archives, and credentials folders.

## Product Contract

- Personal iOS 16+ app.
- Schedules weekly blocked windows.
- During active windows, shields the native Instagram app with FamilyControls, ManagedSettings, and DeviceActivity.
- Keeps Instagram usable in Safari.
- Removes only the dedicated Reels navigation entry from Instagram in Safari during active windows.
- Preserves direct Reel links such as `/reel/...` and `/reels/<id>/...`.
- No cross-app overlay, injection, swizzling, MDM trick, VPN interception, credential capture, or attempt to modify the native Instagram UI.

## Target Contract

- Xcode project is created on macOS only.
- Required bundle targets:
  - `ReelsBlockerApp`: SwiftUI app and FamilyControls authorization flow.
  - `ReelsBlockerDeviceActivityMonitor`: Device Activity Monitor extension that starts and ends shielding.
  - `ReelsBlockerShieldConfiguration`: ManagedSettingsUI shield configuration extension.
  - `ReelsBlockerSafariExtension`: Safari Web Extension that hides the dedicated Instagram Reels nav entry in Safari only.
  - `ReelsBlockerCore`: shared Swift package/library for schedule and policy decisions.

## Done Rules

- Bootstrap/docs work can be validated on Windows with Git and static file checks.
- iOS runtime acceptance requires macOS Xcode validation and TestFlight on Artem's physical iPhone.
- Production acceptance is TestFlight install on Artem's iPhone showing native Instagram shielded during a scheduled active window while Safari Instagram remains usable and its dedicated Reels nav entry is hidden.

# Architecture

## Source Boundary

The repository contains durable source, target contracts, and shared Swift policy code. The Xcode project must be created on macOS because target capabilities, entitlements, signing, and extension wiring are Xcode-owned.

## Components

### ReelsBlockerCore

Swift package for schedule and policy logic:

- Weekly windows.
- Active-window evaluation.
- Policy flags for native shielding, Safari Reels nav hiding, and direct Reel link preservation.

### ReelsBlockerApp

SwiftUI app target:

- FamilyControls authorization.
- Instagram app token selection.
- Weekly schedule editor.
- DeviceActivity schedule registration.
- App group storage for schedule/policy state.
- Setup and readiness UI.

### ReelsBlockerDeviceActivityMonitor

Device Activity Monitor extension:

- Starts shielding when a scheduled interval begins.
- Clears shielding when a scheduled interval ends.
- Reads only app-group policy state.

### ReelsBlockerShieldConfiguration

ManagedSettingsUI extension:

- Provides shield copy and optional actions supported by Apple.
- Does not try to redirect into app-specific bypass flows unless supported by the framework.

### ReelsBlockerSafariExtension

Safari Web Extension:

- Runs on `instagram.com` and `www.instagram.com`.
- Hides only the dedicated Reels navigation link when native state says the schedule is active.
- Leaves direct Reel URLs untouched.

## Entitlements And Identifiers

Final identifiers are assigned in Xcode/macOS lane:

- App bundle ID: `com.avkot.reelsblocker`
- Device Activity Monitor extension: `com.avkot.reelsblocker.device-activity-monitor`
- Shield Configuration extension: `com.avkot.reelsblocker.shield-configuration`
- Safari Web Extension: `com.avkot.reelsblocker.safari-extension`
- App group: `group.com.avkot.reelsblocker`

Required capabilities:

- Family Controls entitlement on the app and Screen Time extensions as required by Apple.
- App Groups for sharing schedule/policy state.
- Safari Web Extension capability for the Safari target.

## Data Policy

Local-only by default:

- Weekly schedule.
- Selected application token references.
- Active/inactive state for Safari extension.
- Setup status.

Do not add analytics, cloud sync, crash upload, or remote config without a separate privacy review.

## External Documentation Checked

- Apple Family Controls documentation.
- Apple Family Controls entitlement request documentation.
- Apple Device Activity documentation.
- Apple Safari Web Extensions documentation.

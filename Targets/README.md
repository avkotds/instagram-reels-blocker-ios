# Xcode Target Layout

These folders are the source contract for the future macOS-created Xcode project. Do not hand-maintain a `.xcodeproj` on Windows.

## Targets

- `ReelsBlockerApp`: SwiftUI app, schedule editor, FamilyControls authorization, app group coordination, and Safari extension settings entry point.
- `ReelsBlockerDeviceActivityMonitor`: Device Activity Monitor extension that applies and clears ManagedSettings shields at schedule boundaries.
- `ReelsBlockerShieldConfiguration`: ManagedSettingsUI shield configuration extension for Instagram during active windows.
- `ReelsBlockerSafariExtension`: Safari Web Extension that hides only the dedicated Instagram Reels navigation entry in Safari during active windows.

## Shared Module

`Sources/ReelsBlockerCore` remains a Swift package/library consumed by the Xcode app and tested independently.

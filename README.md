# Instagram Reels Blocker iOS

Personal iOS 16+ app for scheduled Instagram Reels avoidance.

The app will schedule weekly blocked windows, shield the native Instagram app during those windows with Apple's Screen Time frameworks, and keep Instagram usable in Safari with only the dedicated Reels navigation entry hidden while direct Reel links still work.

## Status

Bootstrap repository and environment readiness. No Xcode project is committed yet because the project must be created and validated on macOS.

## Source Of Truth

- Local control checkout: `H:\GitHub-projects\instagram-reels-blocker-ios`
- Remote: `avkotds/instagram-reels-blocker-ios`
- Build/signing machine: AWS EC2 Mac
- iOS target: iOS 16+
- Distribution path: TestFlight to Artem's physical iPhone

## Key Constraints

- FamilyControls, ManagedSettings, ManagedSettingsUI, and DeviceActivity require Apple entitlement handling.
- Paid Apple Developer Program enrollment is required before distribution.
- Family Controls distribution entitlement approval is required before TestFlight/App Store distribution.
- Xcode, signing, Simulator, device tests, archives, and TestFlight upload happen on macOS only.
- The app must not modify the native Instagram UI. Native app behavior is limited to Apple-supported shielding.
- Safari behavior is limited to Instagram pages opened in Safari through a Safari Web Extension.

## Repository Layout

```text
Package.swift
Sources/ReelsBlockerCore/
Tests/ReelsBlockerCoreTests/
Targets/
  ReelsBlockerApp/
  ReelsBlockerDeviceActivityMonitor/
  ReelsBlockerShieldConfiguration/
  ReelsBlockerSafariExtension/
docs/
```

`ReelsBlockerCore` is a Swift package that can hold schedule and policy logic before the Xcode app exists. `Targets/` records the Xcode target contracts and Safari extension scaffold that the macOS lane will import.

## References

- [Family Controls](https://developer.apple.com/documentation/familycontrols)
- [Requesting the Family Controls entitlement](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement)
- [Device Activity](https://developer.apple.com/documentation/deviceactivity)
- [Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions)

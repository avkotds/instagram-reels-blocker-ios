# ReelsBlockerDeviceActivityMonitor

Device Activity Monitor extension target to be created in Xcode on macOS.

Responsibilities:

- Receive interval start and end callbacks from DeviceActivity.
- Apply ManagedSettings shields to the selected native Instagram app during active windows.
- Clear shields after active windows.
- Avoid network calls, credential access, analytics uploads, or browser data access.

Acceptance requires testing on macOS/Xcode with real Screen Time capabilities and TestFlight/device behavior.

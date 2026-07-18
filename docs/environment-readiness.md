# Environment Readiness

Last updated: 2026-07-19.

## Current State

- Artem deleted/offloaded the native Instagram app.
- Artem is successfully using `instagram.com` in iPhone Safari.
- The App Store Userscripts Safari extension is installed and enabled.
- The active repository product is the zero-cost Userscripts implementation.

## Ready

- Windows local checkout for source edits and validation.
- GitHub private repository `avkotds/instagram-reels-blocker-ios`.
- Node.js for syntax and fixture validation.

## Not Required

- AWS CLI, AWS SSO, AWS EC2 Mac quota, or AWS budget approval.
- Apple Developer Program enrollment.
- Family Controls entitlement approval.
- Xcode, TestFlight, signing certificates, provisioning profiles, or macOS build host.

## Remaining Acceptance Step

Install `userscripts/instagram-hide-reels-nav.user.js` on Artem's iPhone, allow Userscripts on Instagram, refresh Instagram in Safari, confirm the dedicated Reels navigation entry is hidden, and confirm a direct Reel URL still opens.

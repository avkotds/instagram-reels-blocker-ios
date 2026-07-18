# Environment Readiness

Last checked: 2026-07-19 from Windows checkout `H:\GitHub-projects\instagram-reels-blocker-ios`.

## Required Before Mac Lane

- Apple Developer Program: blocked, Artem has Apple account only.
- Family Controls distribution entitlement: blocked until paid developer enrollment and Apple approval.
- AWS EC2 Mac quota: unknown until AWS quota check succeeds.
- AWS budget approval for EC2 Mac Dedicated Host: not approved for bootstrap.
- macOS/Xcode version: pending Mac lane selection.
- Physical iPhone/TestFlight: pending Apple Developer enrollment and TestFlight setup.

## Readiness Check Results

Fill this table after running the bootstrap checks:

| Check | Result | Notes |
| --- | --- | --- |
| Local Git | Ready | `git version 2.53.0.windows.2`; repository initialization/push handled in bootstrap commit. |
| GitHub CLI auth | Ready | `gh auth status` succeeds for active account `avkotds` with repo scope. |
| GitHub private repo | Ready | `avkotds/instagram-reels-blocker-ios` exists, visibility is `PRIVATE`, default branch is `main`, and `origin/main` tracks it. |
| AWS CLI | Blocked | `aws` command is not installed or not on Windows `PATH`. |
| AWS account identity | Blocked | Cannot run `aws sts get-caller-identity` until AWS CLI is available and configured. |
| AWS EC2 Mac quota visibility | Blocked | Cannot query Service Quotas until AWS CLI is available and configured. |
| SSH tooling | Ready | `OpenSSH_for_Windows_9.5p2, LibreSSL 3.8.2`. |
| Swift toolchain on Windows | Not expected | `swift` not found; Swift/Xcode validation belongs to macOS lane. |
| Xcode tooling on Windows | Not expected | `xcodebuild` not found; Xcode validation belongs to macOS lane. |

## Exact Blockers To Resolve

1. Enroll in the paid Apple Developer Program.
2. Request and receive Family Controls distribution entitlement approval.
3. Confirm AWS EC2 Mac Dedicated Host quota for the intended instance family and region.
4. Approve AWS spend before allocating any EC2 Mac Dedicated Host.
5. Provide or confirm macOS build host access only after the above are ready.

# CODEX_RUNBOOK.md

## Current Phase

Bootstrap and environment readiness only. Do not allocate paid AWS resources, do not enroll Apple Developer Program on Artem's behalf, and do not create signing assets in this phase.

## Work Mode

- Initial bootstrap: work directly on `main` until the first clean push.
- After bootstrap: create a branch or worktree for every change.
- Use Windows for source control and documentation.
- Use AWS EC2 Mac for Xcode, iOS builds, signing, Simulator/device validation, archives, and TestFlight.
- Do not use `codex-vps` for iOS builds.

## Read First

1. `AGENTS.md`
2. `README.md`
3. `docs/product-contract.md`
4. `docs/architecture.md`
5. `docs/environment-readiness.md`

## Bootstrap Readiness Checks

Run these from Windows. They must not print secrets:

```powershell
git --version
gh auth status
gh repo view avkotds/instagram-reels-blocker-ios --json nameWithOwner,visibility,defaultBranchRef,url
aws --version
aws sts get-caller-identity
aws configure get region
aws service-quotas list-service-quotas --service-code ec2 --query "Quotas[?contains(QuotaName, 'mac') || contains(QuotaName, 'Mac')].[QuotaName,Value,QuotaCode]" --output table
ssh -V
```

If `aws sts get-caller-identity` succeeds, report only account/user/ARN shape when needed. Never print access keys or session tokens.

## Mac Execution Lane

Start this only after Artem confirms:

- Paid Apple Developer Program enrollment is active.
- Family Controls distribution entitlement request is approved or ready to test in development mode.
- AWS account has EC2 Mac Dedicated Host quota and budget approval.
- Required macOS/Xcode version is chosen.

Mac lane acceptance:

- Clone the private GitHub repo on EC2 Mac.
- Create the Xcode project from the documented target layout.
- Add capabilities and entitlements in Xcode, not by hand on Windows.
- Run unit tests for `ReelsBlockerCore`.
- Validate Simulator behavior where available.
- Archive and upload to TestFlight.
- Install on Artem's physical iPhone and verify the product contract.

## Blocker Log

Keep exact blockers in `docs/environment-readiness.md`. Do not bury account, entitlement, quota, or credential blockers only in chat.

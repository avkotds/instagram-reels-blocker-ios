# Environment Readiness

Last checked: 2026-07-19 from Windows checkout `H:\GitHub-projects\instagram-reels-blocker-ios`.

## Required Before Mac Lane

- Apple Developer Program: blocked, Artem has Apple account only.
- Family Controls distribution entitlement: blocked until paid developer enrollment and Apple approval.
- AWS EC2 Mac quota: unknown until AWS CLI install and AWS SSO/profile setup succeed.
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
| AWS CLI | Blocked | `aws` command was absent from `PATH`. Official AWS CLI v2 MSI was downloaded from `https://awscli.amazonaws.com/AWSCLIV2.msi`, but quiet install failed with Windows Installer exit code `1603` / error `1925`: admin rights are required for the all-users install. `winget` is not installed. |
| AWS auth/session presence | Blocked | No `~\.aws` directory, no `~\.aws\config`, no `~\.aws\credentials`, no `~\.aws\sso\cache`, and no AWS environment variable names were present. Credential file contents were not read. |
| AWS account identity | Blocked | Cannot run `aws sts get-caller-identity` until AWS CLI v2 is installed with admin rights and an AWS SSO/profile login exists. |
| AWS configured/default region | Blocked | Cannot inspect via AWS CLI because the CLI is not installed and no AWS config file exists. Do not lock a region yet. |
| AWS EC2 Mac availability | Blocked | Cannot run read-only EC2 instance offering checks until AWS CLI and authentication are ready. First EU candidates to test from Tbilisi are `eu-central-1`, `eu-south-1`, `eu-central-2`, and `eu-west-3`; select only with instance offering and quota evidence. |
| AWS EC2 Mac quota visibility | Blocked | Cannot query Service Quotas until AWS CLI and authentication are ready. Check Dedicated Host / Mac quota in each candidate region before any Mac lane allocation. |
| SSH tooling | Ready | `OpenSSH_for_Windows_9.5p2, LibreSSL 3.8.2`. |
| Swift toolchain on Windows | Not expected | `swift` not found; Swift/Xcode validation belongs to macOS lane. |
| Xcode tooling on Windows | Not expected | `xcodebuild` not found; Xcode validation belongs to macOS lane. |

## Exact Blockers To Resolve

1. Enroll in the paid Apple Developer Program.
2. Request and receive Family Controls distribution entitlement approval.
3. Install AWS CLI v2 on Windows using an elevated/admin shell or GUI run of the official MSI.
4. Configure a browser-based AWS SSO/profile login; do not paste access keys into chat or commit credential files.
5. Confirm AWS EC2 Mac Dedicated Host quota for the intended instance family and region.
6. Approve AWS spend before allocating any EC2 Mac Dedicated Host.
7. Provide or confirm macOS build host access only after the above are ready.

## Exact Next AWS Action

Run this locally in an elevated/admin Windows terminal or by opening the downloaded MSI through the GUI:

```powershell
msiexec.exe /i https://awscli.amazonaws.com/AWSCLIV2.msi
aws --version
```

Then configure a browser-based SSO profile:

```powershell
aws configure sso --profile reels-blocker
aws sso login --profile reels-blocker
aws sts get-caller-identity --profile reels-blocker
```

After identity succeeds, run only read-only checks. Replace the region list only if AWS account policy requires a different EU region:

```powershell
$regions = @('eu-central-1', 'eu-south-1', 'eu-central-2', 'eu-west-3')
foreach ($region in $regions) {
  aws ec2 describe-instance-type-offerings --profile reels-blocker --region $region --location-type availability-zone --filters Name=instance-type,Values=mac2.metal,mac2-m2.metal,mac2-m2pro.metal --output table
  aws service-quotas list-service-quotas --profile reels-blocker --region $region --service-code ec2 --query "Quotas[?contains(QuotaName, 'mac') || contains(QuotaName, 'Mac') || contains(QuotaName, 'Dedicated Host')].[QuotaName,Value,QuotaCode]" --output table
}
```

Do not allocate a Dedicated Host, launch an instance, create a reservation, or start the Mac execution lane until spend is approved explicitly.

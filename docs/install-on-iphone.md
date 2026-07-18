# Install On iPhone

Use this with the App Store Userscripts Safari extension that is already installed and enabled.

## Install

1. In iPhone Safari, open `https://raw.githubusercontent.com/avkotds/instagram-reels-blocker-ios/main/userscripts/instagram-hide-reels-nav.user.js`.
2. Open the Userscripts extension popup and accept the install or replacement prompt for `Instagram Hide Reels Navigation`.
3. In Userscripts, confirm the script is enabled.
4. Open iOS Settings -> Safari -> Extensions -> Userscripts.
5. Allow Userscripts on `instagram.com`.
6. Open `https://www.instagram.com/` in Safari and refresh the page.

The script only matches `https://instagram.com/*` and `https://www.instagram.com/*`. It does not run on other sites.

## Updates

The first remotely updateable release requires the one-time manual reinstall above. After that, Userscripts periodically checks the script's stable `.meta.js` URL. When it finds a higher version, the update appears in the extension's Available Updates view; approve or apply it there if prompted. This does not guarantee silent background replacement.

### Force The 1.3.1 Compatibility Update

If Userscripts still shows version 1.3.0, open the raw `.user.js` install URL from step 1 in iPhone Safari, accept the replacement prompt, confirm version 1.3.1 in Userscripts, then fully refresh Instagram. This one-time replacement bypasses update-check timing while preserving the same script identity and stable update URLs.

## Acceptance Check

1. In iPhone Safari, open Instagram home.
2. Confirm the dedicated Reels and Search/Explore navigation buttons are gone from the bottom navigation.
3. Confirm Home, Messages/Direct, and Profile remain in the same order and are evenly spaced across the full bottom row without a large middle gap.
4. Confirm search inputs and other unrelated navigation remain visible.
5. Move between Instagram pages or tabs in Safari without fully reloading the site.
6. Confirm the hidden entries and even spacing persist after the SPA rerender.
7. Open a direct Reel URL such as `https://www.instagram.com/reel/<id>/`.
8. Confirm the direct Reel page still opens.
9. Open a direct Reel URL shaped like `https://www.instagram.com/reels/<id>/` if one is available.
10. Confirm that direct `/reels/<id>` page opens.
11. Open a direct `/explore/...` content link outside navigation and confirm it still opens.

## Removal Or Rollback

1. Open Userscripts.
2. Disable or delete `Instagram Hide Reels Navigation`.
3. Refresh Instagram in Safari, or force quit Safari if the old page state is sticky.
4. Confirm the original Reels and Search/Explore navigation entries are visible again.

You can also revoke site access in iOS Settings -> Safari -> Extensions -> Userscripts.

## Known Limits

- This is friction, not enforcement. Instagram can change its markup, labels, or routes, and the selector may need maintenance.
- Safari's native Smart App Banner is outside normal page-DOM control. If Safari shows an Instagram app banner, tap `X` to dismiss it.
- The script does not collect, transmit, log, store, or sync browsing data.

# Install On iPhone

Use this with the App Store Userscripts Safari extension that is already installed and enabled.

## Install

1. Open `userscripts/instagram-hide-reels-nav.user.js` on the iPhone.
2. Share or open the file into Userscripts.
3. In Userscripts, confirm the script is enabled.
4. Open iOS Settings -> Safari -> Extensions -> Userscripts.
5. Allow Userscripts on `instagram.com`.
6. Open `https://www.instagram.com/` in Safari and refresh the page.

The script only matches `https://instagram.com/*` and `https://www.instagram.com/*`. It does not run on other sites.

## Acceptance Check

1. In iPhone Safari, open Instagram home.
2. Confirm the dedicated Reels navigation button is gone from the bottom navigation.
3. Confirm Home, Search, Create, Notifications, Profile, and other unrelated navigation remain visible.
4. Open a direct Reel URL such as `https://www.instagram.com/reel/<id>/`.
5. Confirm the direct Reel page still opens.

## Removal Or Rollback

1. Open Userscripts.
2. Disable or delete `Instagram Hide Reels Navigation`.
3. Refresh Instagram in Safari.

You can also revoke site access in iOS Settings -> Safari -> Extensions -> Userscripts.

## Known Limits

- This is friction, not enforcement. Instagram can change its markup, labels, or routes, and the selector may need maintenance.
- Safari's native Smart App Banner is outside normal page-DOM control. If Safari shows an Instagram app banner, tap `X` to dismiss it.
- The script does not collect, transmit, log, store, or sync browsing data.

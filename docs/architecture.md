# Architecture

## Active Product

The active product is a single Userscripts-compatible userscript:

- `userscripts/instagram-hide-reels-nav.user.js`

It is installed into the App Store Userscripts Safari extension on iPhone. There is no build step, server, package manager, native app, or cloud dependency.

## Runtime Scope

The userscript metadata limits execution to:

- `https://instagram.com/*`
- `https://www.instagram.com/*`

The script also checks `window.location.hostname` at runtime and exits unless the host is exactly `instagram.com` or `www.instagram.com`.

## Selector Strategy

The script hides Reels anchors only when both conditions are true:

- The anchor route resolves to the dedicated Reels browsing path `/reels`.
- The anchor is in a navigation context or has an accessible name/title/text of `Reels`.

Direct Reel links such as `/reel/<id>/` and `/reels/<id>/` do not match the dedicated `/reels` route and remain visible.

On mobile, Search/Explore does not depend on its accessible label. The script first verifies a nearest common container with separate exact-route slots for Home (`/`), Explore (`/explore`), and Messages/Direct (`/direct` or `/direct/inbox`), plus one same-origin profile route slot. The verified container must be outside `header` and `aside`, have exactly the expected four slots or five when a dedicated `/reels` slot is present, and sit at the bottom of the mobile viewport when layout geometry is available. Only then is the exact Explore slot hidden. This also supports structural `div` containers without requiring a `nav`, `role=navigation`, or Reels control.

Accessible-name matching remains a conservative fallback for dedicated Search/Explore links in other navigation contexts. Search inputs, search results, and direct `/explore/...` content links outside the verified bottom bar remain visible.

## Dynamic Updates

Instagram is a single-page app, so the script watches DOM changes with one `MutationObserver`, patches `history.pushState` and `history.replaceState`, and listens for `popstate`. Scans are coalesced into one `requestAnimationFrame` pass, with a short timeout fallback.

The observer ignores the script's own marker attribute, so marking and unmarking hidden targets does not create observer churn. The CSS is injected locally by the userscript and hides marked elements with a single attribute selector.

## Mobile Bottom Navigation Layout

Only on a mobile viewport, the script uses the verified route structure and nearest common container described above. It does not require Reels to exist or remain visible. After hiding the exact Explore slot and any exact dedicated Reels slot in that container, it marks Home, Messages/Direct, and Profile and applies a three-column grid. This leaves hidden slots out of layout while preserving control order and full-width nested tap targets. Top navigation, sidebars, post action rows, content links, non-bottom route groups, and desktop layouts are not marked.

## Data And Network Policy

The userscript:

- Does not collect browsing data.
- Does not read cookies.
- Does not use storage.
- Does not make network requests.
- Does not load remote code.
- Does not use extension APIs or special grants.

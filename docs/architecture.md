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

Search/Explore anchors must meet stricter conditions: their route resolves exactly to `/explore`, their accessible name/title/text is exactly `Search` or `Explore`, and they are in a navigation context. Search inputs, search results, and direct `/explore/...` content links remain visible.

## Dynamic Updates

Instagram is a single-page app, so the script watches DOM changes with one `MutationObserver`, patches `history.pushState` and `history.replaceState`, and listens for `popstate`. Scans are coalesced into one `requestAnimationFrame` pass, with a short timeout fallback.

The observer ignores the script's own marker attribute, so marking and unmarking hidden targets does not create observer churn. The CSS is injected locally by the userscript and hides marked elements with a single attribute selector.

## Mobile Bottom Navigation Layout

Only on a mobile viewport, the script finds a `nav` or `role=navigation` container outside `header` and `aside` that contains the classified Reels, Search/Explore, Home, Messages/Direct, and Profile controls. After hiding Reels and Search/Explore, it marks the Home, Messages/Direct, and Profile slots and applies a three-column grid. This leaves the hidden slots out of layout while preserving control order and full-width tap targets. Top navigation, sidebars, post action rows, content links, and desktop layouts are not marked.

## Data And Network Policy

The userscript:

- Does not collect browsing data.
- Does not read cookies.
- Does not use storage.
- Does not make network requests.
- Does not load remote code.
- Does not use extension APIs or special grants.

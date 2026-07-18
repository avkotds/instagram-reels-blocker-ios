// ==UserScript==
// @name         Instagram Hide Reels Navigation
// @namespace    https://github.com/avkotds/instagram-reels-blocker-ios
// @version      1.3.1
// @description  Hide Instagram's Reels and Search/Explore navigation entries and rebalance the mobile bottom navigation.
// @updateURL    https://raw.githubusercontent.com/avkotds/instagram-reels-blocker-ios/main/userscripts/instagram-hide-reels-nav.meta.js
// @downloadURL  https://raw.githubusercontent.com/avkotds/instagram-reels-blocker-ios/main/userscripts/instagram-hide-reels-nav.user.js
// @match        https://instagram.com/*
// @match        https://www.instagram.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function instagramHideReelsAndExploreNavigation() {
  "use strict";

  const allowedHosts = new Set(["instagram.com", "www.instagram.com"]);
  const markerAttribute = "data-instagram-nav-entry-hidden";
  const bottomNavigationAttribute = "data-instagram-mobile-bottom-nav";
  const bottomNavigationControlAttribute = "data-instagram-mobile-bottom-nav-control";
  const bottomNavigationLinkAttribute = "data-instagram-mobile-bottom-nav-link";
  const styleId = "instagram-nav-entry-hide-style";
  const directPaths = new Set(["/direct", "/direct/inbox"]);
  const reservedSingleSegmentPaths = new Set([
    "about", "accounts", "challenge", "developer", "direct", "explore", "legal",
    "p", "reels", "stories", "tv", "web"
  ]);
  let scanQueued = false;

  if (!allowedHosts.has(window.location.hostname)) {
    return;
  }

  function normalizePath(pathname) {
    if (pathname.length > 1 && pathname.endsWith("/")) {
      return pathname.slice(0, -1);
    }

    return pathname;
  }

  function hasExactPath(href, expectedPath) {
    try {
      const url = new URL(href, window.location.href);
      return allowedHosts.has(url.hostname) && normalizePath(url.pathname) === expectedPath;
    } catch {
      return false;
    }
  }

  function hasExactPathIn(href, expectedPaths) {
    try {
      const url = new URL(href, window.location.href);
      return allowedHosts.has(url.hostname) && expectedPaths.has(normalizePath(url.pathname));
    } catch {
      return false;
    }
  }

  function hasAccessibleName(anchor, acceptedNames) {
    const label = anchor.getAttribute("aria-label") || anchor.getAttribute("title") || "";
    if (acceptedNames.test(label)) {
      return true;
    }

    const labelledBy = anchor.getAttribute("aria-labelledby");
    if (labelledBy) {
      const text = labelledBy
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent || "")
        .join(" ");
      if (acceptedNames.test(text)) {
        return true;
      }
    }

    return acceptedNames.test(anchor.textContent || "");
  }

  function isNavigationContext(anchor) {
    return Boolean(anchor.closest("nav, [role='navigation'], header, aside"));
  }

  function isDedicatedReelsNavigation(anchor) {
    return hasExactPath(anchor.getAttribute("href") || "", "/reels") &&
      (isNavigationContext(anchor) || hasAccessibleName(anchor, /^\s*reels\s*$/i));
  }

  function isDedicatedExploreNavigation(anchor) {
    return isNavigationContext(anchor) &&
      hasExactPath(anchor.getAttribute("href") || "", "/explore") &&
      hasAccessibleName(anchor, /^\s*(search|explore)\s*$/i);
  }

  function getHideTarget(anchor) {
    const listItem = anchor.closest("li");
    if (listItem && listItem.querySelectorAll("a[href]").length === 1) {
      return listItem;
    }

    const tab = anchor.closest("[role='tab']");
    return tab || anchor;
  }

  function getNavigationSlot(container, anchor) {
    let slot = anchor;
    while (slot.parentElement && slot.parentElement !== container) {
      slot = slot.parentElement;
    }

    return slot.parentElement === container ? slot : null;
  }

  function isMobileViewport() {
    return typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches;
  }

  function isProfileNavigation(anchor) {
    return hasAccessibleName(anchor, /^\s*profile\s*$/i);
  }

  function isLikelyProfileNavigation(anchor) {
    if (isProfileNavigation(anchor)) {
      return true;
    }

    try {
      const url = new URL(anchor.getAttribute("href") || "", window.location.href);
      if (!allowedHosts.has(url.hostname)) {
        return false;
      }

      const match = normalizePath(url.pathname).match(/^\/([^/]+)$/);
      return Boolean(match && !reservedSingleSegmentPaths.has(match[1].toLowerCase()));
    } catch {
      return false;
    }
  }

  function isAncestorOf(ancestor, element) {
    let current = element;
    while (current) {
      if (current === ancestor) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  function getNearestCommonContainer(elements) {
    let candidate = elements[0]?.parentElement || null;
    while (candidate) {
      if (elements.every((element) => isAncestorOf(candidate, element))) {
        return candidate;
      }
      candidate = candidate.parentElement;
    }
    return null;
  }

  function isNearViewportBottom(container) {
    if (typeof container.getBoundingClientRect !== "function") {
      return true;
    }

    const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
    const rect = container.getBoundingClientRect();
    if (!viewportHeight || (!rect.width && !rect.height)) {
      return true;
    }

    const bottomTolerance = Math.max(120, viewportHeight * 0.2);
    return rect.top >= viewportHeight * 0.45 && rect.bottom >= viewportHeight - bottomTolerance;
  }

  function getMobileBottomNavigation() {
    const anchors = Array.from(document.querySelectorAll("a[href]"))
      .filter((anchor) => !anchor.closest("header, aside"));
    const homes = anchors.filter((anchor) => hasExactPath(anchor.getAttribute("href") || "", "/"));
    const explores = anchors.filter((anchor) => hasExactPath(anchor.getAttribute("href") || "", "/explore"));
    const directs = anchors.filter((anchor) => hasExactPathIn(anchor.getAttribute("href") || "", directPaths));

    for (const home of homes) {
      for (const explore of explores) {
        for (const direct of directs) {
          const container = getNearestCommonContainer([home, explore, direct]);
          if (!container || container === document.body || container === document.documentElement ||
              container.closest("header, aside") || !isNearViewportBottom(container)) {
            continue;
          }

          const homeSlot = getNavigationSlot(container, home);
          const exploreSlot = getNavigationSlot(container, explore);
          const directSlot = getNavigationSlot(container, direct);
          const routeSlots = new Set([homeSlot, exploreSlot, directSlot]);
          if (!homeSlot || !exploreSlot || !directSlot || routeSlots.size !== 3) {
            continue;
          }

          const containerAnchors = Array.from(container.querySelectorAll("a[href]"));
          const profile = containerAnchors.find((anchor) => {
            const slot = getNavigationSlot(container, anchor);
            return slot && !routeSlots.has(slot) && isLikelyProfileNavigation(anchor);
          });
          const profileSlot = profile && getNavigationSlot(container, profile);
          if (!profileSlot) {
            continue;
          }

          const reels = containerAnchors.filter((anchor) =>
            hasExactPath(anchor.getAttribute("href") || "", "/reels"));
          const reelsSlots = new Set(reels.map((anchor) => getNavigationSlot(container, anchor)).filter(Boolean));
          const allowedSlots = new Set([...routeSlots, profileSlot, ...reelsSlots]);
          const occupiedSlots = new Set(containerAnchors.map((anchor) =>
            getNavigationSlot(container, anchor)).filter(Boolean));
          const directChildren = Array.from(container.children || []);

          if (allowedSlots.size < 4 || allowedSlots.size > 5 ||
              directChildren.length !== allowedSlots.size ||
              directChildren.some((slot) => !allowedSlots.has(slot)) ||
              Array.from(occupiedSlots).some((slot) => !allowedSlots.has(slot))) {
            continue;
          }

          return {
            container,
            home,
            exploreSlot,
            direct,
            profile,
            homeSlot,
            directSlot,
            profileSlot,
            reelsSlots
          };
        }
      }
    }

    return null;
  }

  function ensureStyle() {
    if (document.getElementById(styleId)) {
      return;
    }

    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      [${markerAttribute}="true"] { display: none !important; }
      [${bottomNavigationAttribute}="true"] {
        display: grid !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        align-items: stretch !important;
        justify-items: stretch !important;
      }
      [${bottomNavigationAttribute}="true"] > [${bottomNavigationControlAttribute}="true"] {
        display: flex !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: none !important;
        align-items: stretch !important;
        justify-content: center !important;
      }
      [${bottomNavigationControlAttribute}="true"][${bottomNavigationLinkAttribute}="true"],
      [${bottomNavigationControlAttribute}="true"] [${bottomNavigationLinkAttribute}="true"] {
        display: flex !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        width: 100% !important;
        align-items: center !important;
        justify-content: center !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function scan() {
    ensureStyle();

    for (const element of document.querySelectorAll(`[${markerAttribute}="true"]`)) {
      element.removeAttribute(markerAttribute);
    }

    for (const element of document.querySelectorAll(`[${bottomNavigationAttribute}="true"], [${bottomNavigationControlAttribute}="true"], [${bottomNavigationLinkAttribute}="true"]`)) {
      element.removeAttribute(bottomNavigationAttribute);
      element.removeAttribute(bottomNavigationControlAttribute);
      element.removeAttribute(bottomNavigationLinkAttribute);
    }

    for (const anchor of document.querySelectorAll("a[href]")) {
      if (isDedicatedReelsNavigation(anchor) || isDedicatedExploreNavigation(anchor)) {
        getHideTarget(anchor).setAttribute(markerAttribute, "true");
      }
    }

    if (!isMobileViewport()) {
      return;
    }

    const bottomNavigation = getMobileBottomNavigation();
    if (!bottomNavigation) {
      return;
    }

    bottomNavigation.exploreSlot.setAttribute(markerAttribute, "true");
    for (const reelsSlot of bottomNavigation.reelsSlots) {
      reelsSlot.setAttribute(markerAttribute, "true");
    }

    bottomNavigation.container.setAttribute(bottomNavigationAttribute, "true");
    const visibleControls = [
      [bottomNavigation.home, bottomNavigation.homeSlot],
      [bottomNavigation.direct, bottomNavigation.directSlot],
      [bottomNavigation.profile, bottomNavigation.profileSlot]
    ];
    for (const [anchor, slot] of visibleControls) {
      slot.setAttribute(bottomNavigationControlAttribute, "true");
      anchor.setAttribute(bottomNavigationLinkAttribute, "true");
    }
  }

  function scheduleScan() {
    if (scanQueued) {
      return;
    }

    scanQueued = true;
    const runScan = () => {
      scanQueued = false;
      scan();
    };

    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(runScan);
    } else {
      window.setTimeout(runScan, 75);
    }
  }

  function patchHistoryMethod(methodName) {
    const original = window.history && window.history[methodName];
    if (typeof original !== "function") {
      return;
    }

    window.history[methodName] = function patchedHistoryMethod(...args) {
      const result = original.apply(this, args);
      scheduleScan();
      return result;
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan, { once: true });
  } else {
    scan();
  }

  const observerRoot = document.documentElement || document.body;
  if (observerRoot) {
    new MutationObserver(scheduleScan).observe(observerRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href", "aria-label", "title", "aria-labelledby"]
    });
  }

  patchHistoryMethod("pushState");
  patchHistoryMethod("replaceState");
  window.addEventListener("popstate", scheduleScan);
})();

// ==UserScript==
// @name         Instagram Hide Reels Navigation
// @namespace    https://github.com/avkotds/instagram-reels-blocker-ios
// @version      1.3.0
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

  function getNavigationContainer(anchor) {
    return anchor.closest("nav, [role='navigation']");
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

  function isHomeNavigation(anchor) {
    return hasExactPath(anchor.getAttribute("href") || "", "/") &&
      hasAccessibleName(anchor, /^\s*home\s*$/i);
  }

  function isDirectNavigation(anchor) {
    return hasExactPath(anchor.getAttribute("href") || "", "/direct/inbox") &&
      hasAccessibleName(anchor, /^\s*(messages|direct)\s*$/i);
  }

  function isProfileNavigation(anchor) {
    return hasAccessibleName(anchor, /^\s*profile\s*$/i);
  }

  function getBottomNavigationControls(container) {
    const controls = {
      home: null,
      direct: null,
      profile: null,
      reels: null,
      explore: null
    };

    for (const anchor of container.querySelectorAll("a[href]")) {
      if (getNavigationContainer(anchor) !== container) {
        continue;
      }

      if (!controls.home && isHomeNavigation(anchor)) {
        controls.home = anchor;
      } else if (!controls.direct && isDirectNavigation(anchor)) {
        controls.direct = anchor;
      } else if (!controls.profile && isProfileNavigation(anchor)) {
        controls.profile = anchor;
      } else if (!controls.reels && isDedicatedReelsNavigation(anchor)) {
        controls.reels = anchor;
      } else if (!controls.explore && isDedicatedExploreNavigation(anchor)) {
        controls.explore = anchor;
      }
    }

    return controls;
  }

  function isMobileBottomNavigation(container, controls) {
    return Boolean(container &&
      !container.closest("header, aside") &&
      controls.home &&
      controls.direct &&
      controls.profile &&
      controls.reels &&
      controls.explore);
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
      [${bottomNavigationControlAttribute}="true"] > [${bottomNavigationLinkAttribute}="true"] {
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

    for (const container of document.querySelectorAll("nav, [role='navigation']")) {
      const controls = getBottomNavigationControls(container);
      if (!isMobileBottomNavigation(container, controls)) {
        continue;
      }

      const controlSlots = [controls.home, controls.direct, controls.profile]
        .map((anchor) => ({ anchor, slot: getNavigationSlot(container, anchor) }));
      if (controlSlots.some(({ slot }) => !slot)) {
        continue;
      }

      container.setAttribute(bottomNavigationAttribute, "true");
      for (const { anchor, slot } of controlSlots) {
        slot.setAttribute(bottomNavigationControlAttribute, "true");
        anchor.setAttribute(bottomNavigationLinkAttribute, "true");
      }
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

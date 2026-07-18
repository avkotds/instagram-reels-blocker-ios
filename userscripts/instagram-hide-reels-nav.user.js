// ==UserScript==
// @name         Instagram Hide Reels Navigation
// @namespace    https://github.com/avkotds/instagram-reels-blocker-ios
// @version      1.1.0
// @description  Hide Instagram's dedicated Reels and Search/Explore navigation entries while preserving direct links.
// @match        https://instagram.com/*
// @match        https://www.instagram.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function instagramHideReelsAndExploreNavigation() {
  "use strict";

  const allowedHosts = new Set(["instagram.com", "www.instagram.com"]);
  const markerAttribute = "data-instagram-nav-entry-hidden";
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

  function ensureStyle() {
    if (document.getElementById(styleId)) {
      return;
    }

    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `[${markerAttribute}="true"] { display: none !important; }`;
    (document.head || document.documentElement).appendChild(style);
  }

  function scan() {
    ensureStyle();

    for (const element of document.querySelectorAll(`[${markerAttribute}="true"]`)) {
      element.removeAttribute(markerAttribute);
    }

    for (const anchor of document.querySelectorAll("a[href]")) {
      if (isDedicatedReelsNavigation(anchor) || isDedicatedExploreNavigation(anchor)) {
        getHideTarget(anchor).setAttribute(markerAttribute, "true");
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

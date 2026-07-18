(() => {
  const rootClass = "reels-blocker-hide-reels-nav";
  const dedicatedReelsPaths = new Set(["/reels/", "/reels"]);

  function normalizePath(pathname) {
    return pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0, -1) : pathname;
  }

  function isDedicatedReelsNavLink(anchor) {
    try {
      const url = new URL(anchor.href, window.location.href);
      return url.hostname.endsWith("instagram.com") &&
        dedicatedReelsPaths.has(normalizePath(url.pathname));
    } catch {
      return false;
    }
  }

  function markDedicatedReelsNav() {
    for (const anchor of document.querySelectorAll("a[href]")) {
      if (!isDedicatedReelsNavLink(anchor)) {
        continue;
      }

      const navItem = anchor.closest("nav li, nav div, [role='link']") || anchor;
      navItem.setAttribute("data-reels-blocker-nav", "true");
    }
  }

  async function isActiveWindow() {
    if (!globalThis.browser?.storage?.local) {
      return false;
    }

    const state = await globalThis.browser.storage.local.get("reelsBlockerActive");
    return state.reelsBlockerActive === true;
  }

  async function refresh() {
    const active = await isActiveWindow();
    document.documentElement.classList.toggle(rootClass, active);
    if (active) {
      markDedicatedReelsNav();
    }
  }

  refresh();
  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();

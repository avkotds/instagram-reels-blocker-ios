const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const repoRoot = path.resolve(__dirname, "..");
const scriptPath = path.join(repoRoot, "userscripts", "instagram-hide-reels-nav.user.js");
const metadataPath = path.join(repoRoot, "userscripts", "instagram-hide-reels-nav.meta.js");
const source = fs.readFileSync(scriptPath, "utf8");
const metadataSource = fs.readFileSync(metadataPath, "utf8");
const markerAttribute = "data-instagram-nav-entry-hidden";
const bottomNavigationAttribute = "data-instagram-mobile-bottom-nav";
const bottomNavigationControlAttribute = "data-instagram-mobile-bottom-nav-control";
const bottomNavigationLinkAttribute = "data-instagram-mobile-bottom-nav-link";

assert.match(source, /@match\s+https:\/\/instagram\.com\/\*/);
assert.match(source, /@match\s+https:\/\/www\.instagram\.com\/\*/);
assert.doesNotMatch(source, /@match\s+https?:\/\/\*\./);

const expectedUpdateUrl = "https://raw.githubusercontent.com/avkotds/instagram-reels-blocker-ios/main/userscripts/instagram-hide-reels-nav.meta.js";
const expectedDownloadUrl = "https://raw.githubusercontent.com/avkotds/instagram-reels-blocker-ios/main/userscripts/instagram-hide-reels-nav.user.js";

function extractMetadataBlock(content) {
  const match = content.match(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/);
  assert.ok(match, "userscript metadata block is present");
  return match[0];
}

function metadataValue(block, key) {
  const match = block.match(new RegExp(`^// @${key}\\s+(.+)$`, "m"));
  assert.ok(match, `@${key} is present`);
  return match[1].trim();
}

function assertUpdateMetadata() {
  const scriptMetadata = extractMetadataBlock(source);
  const updateMetadata = extractMetadataBlock(metadataSource);
  assert.equal(metadataSource.trim(), updateMetadata, ".meta.js contains metadata only");
  assert.equal(updateMetadata, scriptMetadata, ".meta.js and .user.js metadata blocks are identical");

  const version = metadataValue(scriptMetadata, "version");
  const updateUrl = metadataValue(scriptMetadata, "updateURL");
  const downloadUrl = metadataValue(scriptMetadata, "downloadURL");
  assert.equal(version, "1.3.1", "version is bumped beyond installed 1.3.0");
  assert.equal(updateUrl, expectedUpdateUrl, "@updateURL uses the stable main-branch metadata URL");
  assert.equal(downloadUrl, expectedDownloadUrl, "@downloadURL uses the stable main-branch script URL");
  assert.equal(new URL(updateUrl).pathname.endsWith(".meta.js"), true, "@updateURL path ends in .meta.js");
  assert.equal(new URL(downloadUrl).pathname.endsWith(".user.js"), true, "@downloadURL path ends in .user.js");
}

class Element {
  constructor(tagName, attributes = {}, textContent = "") {
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map();
    this.children = [];
    this.parentElement = null;
    this.textContent = textContent;
    this.ownerDocument = null;

    for (const [key, value] of Object.entries(attributes)) {
      this.setAttribute(key, value);
    }
  }

  appendChild(child) {
    child.parentElement = this;
    child.ownerDocument = this.ownerDocument;
    this.children.push(child);
    return child;
  }

  remove() {
    if (!this.parentElement) {
      return;
    }

    this.parentElement.children = this.parentElement.children.filter((child) => child !== this);
    this.parentElement = null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  get id() {
    return this.getAttribute("id") || "";
  }

  set id(value) {
    this.setAttribute("id", value);
  }

  get href() {
    return this.getAttribute("href") || "";
  }

  closest(selectorList) {
    let current = this;
    while (current) {
      if (selectorList.split(",").some((selector) => current.matches(selector.trim()))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  querySelectorAll(selector) {
    const matches = [];
    const selectors = selector.split(",").map((part) => part.trim());
    const visit = (node) => {
      if (selectors.some((part) => node.matches(part))) {
        matches.push(node);
      }
      for (const child of node.children) {
        visit(child);
      }
    };

    for (const child of this.children) {
      visit(child);
    }
    return matches;
  }

  matches(selector) {
    if (selector === "a[href]") {
      return this.tagName === "A" && this.attributes.has("href");
    }
    if (selector === "li") {
      return this.tagName === "LI";
    }
    if (selector === "nav") {
      return this.tagName === "NAV";
    }
    if (selector === "header") {
      return this.tagName === "HEADER";
    }
    if (selector === "aside") {
      return this.tagName === "ASIDE";
    }
    if (selector === "[role='navigation']") {
      return this.getAttribute("role") === "navigation";
    }
    if (selector === "[role='tab']") {
      return this.getAttribute("role") === "tab";
    }
    const attributeMatch = selector.match(/^\[([^=]+)=['"]?([^'"]+)['"]?\]$/);
    if (attributeMatch) {
      return this.getAttribute(attributeMatch[1]) === attributeMatch[2];
    }
    if (selector === `[${markerAttribute}="true"]`) {
      return this.getAttribute(markerAttribute) === "true";
    }
    return false;
  }
}

class Document {
  constructor() {
    this.readyState = "complete";
    this.documentElement = this.createElement("html");
    this.head = this.createElement("head");
    this.body = this.createElement("body");
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
  }

  createElement(tagName) {
    const element = new Element(tagName);
    element.ownerDocument = this;
    return element;
  }

  addEventListener() {}

  getElementById(id) {
    return this.querySelectorAll("*").find((element) => element.id === id) || null;
  }

  querySelectorAll(selector) {
    if (selector === "*") {
      const all = [];
      const visit = (node) => {
        all.push(node);
        for (const child of node.children) {
          visit(child);
        }
      };
      visit(this.documentElement);
      return all;
    }

    return this.documentElement.querySelectorAll(selector);
  }
}

function makeAnchor(href, label) {
  return new Element("a", { href, "aria-label": label }, label);
}

function isHidden(element) {
  return element.getAttribute(markerAttribute) === "true";
}

function isBottomNavigation(element) {
  return element.getAttribute(bottomNavigationAttribute) === "true";
}

function isBottomNavigationControl(element) {
  return element.getAttribute(bottomNavigationControlAttribute) === "true";
}

function isBottomNavigationLink(element) {
  return element.getAttribute(bottomNavigationLinkAttribute) === "true";
}

function runFixture() {
  const document = new Document();
  const header = document.body.appendChild(new Element("header"));
  const topNav = header.appendChild(new Element("nav"));
  const topHome = topNav.appendChild(makeAnchor("/", "Home"));
  const topDirect = topNav.appendChild(makeAnchor("/direct/inbox/", "Messages"));
  const topProfile = topNav.appendChild(makeAnchor("/someone/", "Profile"));
  const sidebar = document.body.appendChild(new Element("aside"));
  const sidebarNav = sidebar.appendChild(new Element("nav"));
  sidebarNav.appendChild(makeAnchor("/", "Home"));
  sidebarNav.appendChild(makeAnchor("/reels/", "Reels"));
  sidebarNav.appendChild(makeAnchor("/explore/", "Explore"));
  sidebarNav.appendChild(makeAnchor("/direct/inbox/", "Direct"));
  sidebarNav.appendChild(makeAnchor("/sidebar-profile/", "Profile"));
  const nav = document.body.appendChild(new Element("nav"));
  const home = nav.appendChild(makeAnchor("/", "Home"));
  const reelsNav = nav.appendChild(makeAnchor("/reels/", "Reels"));
  const searchNav = nav.appendChild(makeAnchor("/explore/", "Search"));
  const direct = nav.appendChild(makeAnchor("/direct/inbox/", "Messages"));
  const profile = nav.appendChild(makeAnchor("/someone/", "Profile"));
  const directReel = document.body.appendChild(makeAnchor("/reel/abc123/", "Direct Reel"));
  const directPluralReel = document.body.appendChild(makeAnchor("/reels/abc123/", "Direct Reels Link"));
  const searchInput = document.body.appendChild(new Element("input", { type: "search", "aria-label": "Search" }));
  const exploreContent = document.body.appendChild(makeAnchor("/explore/", "Explore"));
  const directExplore = document.body.appendChild(makeAnchor("/explore/topics/photography/", "Explore photography"));
  const pluralReelInNav = topNav.appendChild(makeAnchor("/reels/abc123/", "Reels"));

  const timers = [];
  const animationFrames = [];
  const listeners = new Map();
  let isMobileViewport = true;
  const context = {
    document,
    window: {
      location: {
        href: "https://www.instagram.com/",
        hostname: "www.instagram.com"
      },
      history: {
        pushState() {},
        replaceState() {}
      },
      requestAnimationFrame(callback) {
        animationFrames.push(callback);
        return animationFrames.length;
      },
      setTimeout(callback) {
        timers.push(callback);
        return timers.length;
      },
      addEventListener(type, callback) {
        listeners.set(type, callback);
      },
      matchMedia() {
        return { matches: isMobileViewport };
      }
    },
    URL,
    MutationObserver: class MutationObserver {
      constructor(callback) {
        this.callback = callback;
        context.__observer = this;
      }

      observe() {}
    }
  };
  context.globalThis = context;

  function drainScheduledScans() {
    while (animationFrames.length) {
      animationFrames.shift()();
    }
    while (timers.length) {
      timers.shift()();
    }
  }

  vm.runInNewContext(source, context, { filename: scriptPath });

  assert.equal(isHidden(reelsNav), true, "dedicated /reels/ nav entry is hidden");
  assert.equal(isHidden(directReel), false, "direct /reel/{id} link is preserved");
  assert.equal(isHidden(directPluralReel), false, "direct /reels/{id} link is preserved");
  assert.equal(isHidden(pluralReelInNav), false, "direct /reels/{id} link in nav is preserved");
  assert.equal(isHidden(home), false, "home nav remains visible");
  assert.equal(isHidden(searchNav), true, "dedicated /explore/ Search nav entry is hidden");
  assert.equal(isHidden(searchInput), false, "search input remains visible");
  assert.equal(isHidden(exploreContent), false, "exact /explore/ content link outside nav is preserved");
  assert.equal(isHidden(directExplore), false, "direct /explore/{id} content link outside nav is preserved");
  assert.equal(isBottomNavigation(nav), true, "mobile bottom navigation is identified from its semantic controls");
  assert.equal(isBottomNavigationControl(home), true, "Home occupies a bottom-navigation third");
  assert.equal(isBottomNavigationControl(direct), true, "Messages occupies a bottom-navigation third");
  assert.equal(isBottomNavigationControl(profile), true, "Profile occupies a bottom-navigation third");
  assert.equal(isBottomNavigationLink(home), true, "Home tap target fills its bottom-navigation third");
  assert.equal(isBottomNavigationLink(direct), true, "Messages tap target fills its bottom-navigation third");
  assert.equal(isBottomNavigationLink(profile), true, "Profile tap target fills its bottom-navigation third");
  assert.equal(isBottomNavigationControl(reelsNav), false, "hidden Reels navigation retains no layout slot");
  assert.equal(isBottomNavigationControl(searchNav), false, "hidden Search navigation retains no layout slot");
  assert.equal(isBottomNavigation(topNav), false, "top navigation is untouched");
  assert.equal(isBottomNavigationControl(topHome), false, "top navigation controls are untouched");
  assert.equal(isBottomNavigationControl(topDirect), false, "top navigation controls are untouched");
  assert.equal(isBottomNavigationControl(topProfile), false, "top navigation controls are untouched");
  assert.equal(isBottomNavigation(sidebarNav), false, "sidebar navigation is untouched");
  assert.equal(isBottomNavigationControl(directReel), false, "non-navigation links are untouched");

  const dynamicReelsNav = nav.appendChild(makeAnchor("https://www.instagram.com/reels/", "Reels"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isHidden(dynamicReelsNav), true, "dynamically inserted /reels/ nav entry is hidden");

  const dynamicSearchNav = nav.appendChild(makeAnchor("https://www.instagram.com/explore/", "Search"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isHidden(dynamicSearchNav), true, "dynamically inserted /explore/ Search nav entry is hidden");

  const replacementNav = document.body.appendChild(new Element("nav"));
  const replacementHome = replacementNav.appendChild(makeAnchor("/", "Home"));
  const replacementReels = replacementNav.appendChild(makeAnchor("/reels/", "Reels"));
  const replacementSearch = replacementNav.appendChild(makeAnchor("/explore/", "Explore"));
  const replacementDirect = replacementNav.appendChild(makeAnchor("/direct/inbox/", "Direct"));
  const replacementProfile = replacementNav.appendChild(makeAnchor("/another-person/", "Profile"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isHidden(replacementReels), true, "replacement bottom nav hides Reels");
  assert.equal(isHidden(replacementSearch), true, "replacement bottom nav hides Search/Explore");
  assert.equal(isBottomNavigation(replacementNav), true, "replacement mobile bottom nav gets layout");
  assert.equal(isBottomNavigationControl(replacementHome), true, "replacement Home gets an equal layout slot");
  assert.equal(isBottomNavigationControl(replacementDirect), true, "replacement Direct gets an equal layout slot");
  assert.equal(isBottomNavigationControl(replacementProfile), true, "replacement Profile gets an equal layout slot");
  assert.equal(isBottomNavigationControl(replacementReels), false, "replacement hidden Reels has no layout slot");
  assert.equal(isBottomNavigationControl(replacementSearch), false, "replacement hidden Search has no layout slot");

  const historyInsertedReelsNav = nav.appendChild(makeAnchor("/reels/", "Reels"));
  assert.equal(isHidden(historyInsertedReelsNav), false, "new nav is visible before scheduled SPA scan");
  context.window.history.pushState({}, "", "/explore/");
  context.window.history.replaceState({}, "", "/");
  listeners.get("popstate")();
  assert.equal(animationFrames.length, 1, "history events coalesce into one animation-frame scan");
  drainScheduledScans();

  assert.equal(isHidden(historyInsertedReelsNav), true, "history-triggered scan hides /reels/ nav entry");

  isMobileViewport = false;
  const desktopNav = document.body.appendChild(new Element("nav"));
  const desktopHome = desktopNav.appendChild(makeAnchor("/", "Home"));
  desktopNav.appendChild(makeAnchor("/reels/", "Reels"));
  desktopNav.appendChild(makeAnchor("/explore/", "Search"));
  const desktopDirect = desktopNav.appendChild(makeAnchor("/direct/inbox/", "Messages"));
  const desktopProfile = desktopNav.appendChild(makeAnchor("/desktop-profile/", "Profile"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isBottomNavigation(desktopNav), false, "desktop navigation gets no mobile layout");
  assert.equal(isBottomNavigationControl(desktopHome), false, "desktop Home gets no mobile layout slot");
  assert.equal(isBottomNavigationControl(desktopDirect), false, "desktop Direct gets no mobile layout slot");
  assert.equal(isBottomNavigationControl(desktopProfile), false, "desktop Profile gets no mobile layout slot");
}

function runCurrentMobileStructureFixture() {
  const document = new Document();
  const outsideExplore = document.body.appendChild(makeAnchor("/explore/", "Open Explore content"));
  const searchInput = document.body.appendChild(new Element("input", { type: "search", "aria-label": "Search" }));

  function appendControl(container, href, label = "") {
    const slot = container.appendChild(new Element("div"));
    const wrapper = slot.appendChild(new Element("div"));
    const attributes = label ? { href, "aria-label": label } : { href };
    const anchor = wrapper.appendChild(new Element("a", attributes, label));
    return { slot, anchor };
  }

  function makeCurrentBottomNavigation(attributes = {}) {
    const container = document.body.appendChild(new Element("div", attributes));
    const home = appendControl(container, "/");
    const explore = appendControl(container, "/explore/");
    const direct = appendControl(container, "/direct/");
    const profile = appendControl(container, "/fixture-profile/");
    return { container, home, explore, direct, profile };
  }

  const current = makeCurrentBottomNavigation();
  const timers = [];
  const animationFrames = [];
  const context = {
    document,
    window: {
      innerHeight: 800,
      location: {
        href: "https://www.instagram.com/",
        hostname: "www.instagram.com"
      },
      history: {
        pushState() {},
        replaceState() {}
      },
      requestAnimationFrame(callback) {
        animationFrames.push(callback);
        return animationFrames.length;
      },
      setTimeout(callback) {
        timers.push(callback);
        return timers.length;
      },
      addEventListener() {},
      matchMedia() {
        return { matches: true };
      }
    },
    URL,
    MutationObserver: class MutationObserver {
      constructor(callback) {
        this.callback = callback;
        context.__observer = this;
      }

      observe() {}
    }
  };
  context.globalThis = context;

  function drainScheduledScans() {
    while (animationFrames.length) {
      animationFrames.shift()();
    }
    while (timers.length) {
      timers.shift()();
    }
  }

  vm.runInNewContext(source, context, { filename: scriptPath });

  assert.equal(isHidden(current.explore.slot), true,
    "unlabelled Explore slot is hidden after route-structure verification");
  assert.equal(isBottomNavigation(current.container), true,
    "plain structural container is accepted as the mobile bottom navigation");
  assert.equal(isBottomNavigationControl(current.home.slot), true,
    "structural Home slot gets equal layout");
  assert.equal(isBottomNavigationControl(current.direct.slot), true,
    "structural Direct slot gets equal layout");
  assert.equal(isBottomNavigationControl(current.profile.slot), true,
    "unlabelled profile route slot gets equal layout");
  assert.equal(isBottomNavigationLink(current.home.anchor), true,
    "nested Home tap target fills its slot");
  assert.equal(isBottomNavigationLink(current.direct.anchor), true,
    "nested Direct tap target fills its slot");
  assert.equal(isBottomNavigationLink(current.profile.anchor), true,
    "nested Profile tap target fills its slot");
  assert.equal(isHidden(outsideExplore), false,
    "non-bottom exact /explore link remains visible");
  assert.equal(isHidden(searchInput), false, "search input remains visible in current mobile fixture");

  current.container.remove();
  const contentControls = makeCurrentBottomNavigation();
  contentControls.container.getBoundingClientRect = () => ({
    top: 100,
    bottom: 160,
    width: 390,
    height: 60
  });
  const replacement = makeCurrentBottomNavigation({ role: "navigation" });
  replacement.container.getBoundingClientRect = () => ({
    top: 740,
    bottom: 800,
    width: 390,
    height: 60
  });
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isBottomNavigation(contentControls.container), false,
    "same route structure away from the viewport bottom is rejected");
  assert.equal(isHidden(contentControls.explore.slot), false,
    "non-bottom structural Explore slot remains visible");
  assert.equal(isHidden(replacement.explore.slot), true,
    "replacement unlabelled Explore slot is hidden after a DOM mutation");
  assert.equal(isBottomNavigation(replacement.container), true,
    "replacement role=navigation bottom bar gets layout");
  assert.equal(isBottomNavigationControl(replacement.home.slot), true,
    "replacement Home gets an equal layout slot");
  assert.equal(isBottomNavigationControl(replacement.direct.slot), true,
    "replacement Direct gets an equal layout slot");
  assert.equal(isBottomNavigationControl(replacement.profile.slot), true,
    "replacement Profile gets an equal layout slot");
}

function assertNoBannedCapabilities() {
  const bannedPatterns = [
    /fetch\s*\(/,
    /XMLHttpRequest/,
    /sendBeacon/,
    /import\s*\(/,
    /@require/,
    /@connect/,
    /localStorage/,
    /sessionStorage/,
    /indexedDB/,
    /document\.cookie/,
    /chrome\.storage/,
    /browser\.storage/,
    /console\./
  ];

  for (const pattern of bannedPatterns) {
    assert.equal(pattern.test(source), false, `unexpected userscript capability: ${pattern}`);
  }
}

assertNoBannedCapabilities();
assertUpdateMetadata();
assert.match(source, /grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/);
runFixture();
runCurrentMobileStructureFixture();
console.log("userscript fixture tests passed");

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const repoRoot = path.resolve(__dirname, "..");
const scriptPath = path.join(repoRoot, "userscripts", "instagram-hide-reels-nav.user.js");
const source = fs.readFileSync(scriptPath, "utf8");
const markerAttribute = "data-instagram-nav-entry-hidden";

assert.match(source, /@match\s+https:\/\/instagram\.com\/\*/);
assert.match(source, /@match\s+https:\/\/www\.instagram\.com\/\*/);
assert.doesNotMatch(source, /@match\s+https?:\/\/\*\./);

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
    const visit = (node) => {
      if (node.matches(selector)) {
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

function runFixture() {
  const document = new Document();
  const nav = document.body.appendChild(new Element("nav"));
  const home = nav.appendChild(makeAnchor("/", "Home"));
  const reelsNav = nav.appendChild(makeAnchor("/reels/", "Reels"));
  const searchNav = nav.appendChild(makeAnchor("/explore/", "Search"));
  const directReel = document.body.appendChild(makeAnchor("/reel/abc123/", "Direct Reel"));
  const directPluralReel = document.body.appendChild(makeAnchor("/reels/abc123/", "Direct Reels Link"));
  const searchInput = document.body.appendChild(new Element("input", { type: "search", "aria-label": "Search" }));
  const exploreContent = document.body.appendChild(makeAnchor("/explore/", "Explore"));
  const directExplore = document.body.appendChild(makeAnchor("/explore/topics/photography/", "Explore photography"));
  const pluralReelInNav = nav.appendChild(makeAnchor("/reels/abc123/", "Reels"));

  const timers = [];
  const animationFrames = [];
  const listeners = new Map();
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

  const dynamicReelsNav = nav.appendChild(makeAnchor("https://www.instagram.com/reels/", "Reels"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isHidden(dynamicReelsNav), true, "dynamically inserted /reels/ nav entry is hidden");

  const dynamicSearchNav = nav.appendChild(makeAnchor("https://www.instagram.com/explore/", "Search"));
  context.__observer.callback();
  drainScheduledScans();

  assert.equal(isHidden(dynamicSearchNav), true, "dynamically inserted /explore/ Search nav entry is hidden");

  const historyInsertedReelsNav = nav.appendChild(makeAnchor("/reels/", "Reels"));
  assert.equal(isHidden(historyInsertedReelsNav), false, "new nav is visible before scheduled SPA scan");
  context.window.history.pushState({}, "", "/explore/");
  context.window.history.replaceState({}, "", "/");
  listeners.get("popstate")();
  assert.equal(animationFrames.length, 1, "history events coalesce into one animation-frame scan");
  drainScheduledScans();

  assert.equal(isHidden(historyInsertedReelsNav), true, "history-triggered scan hides /reels/ nav entry");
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
runFixture();
console.log("userscript fixture tests passed");

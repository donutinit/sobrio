const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const style = require('../style.js');
const settings = require('../settings.js');

const FILES = ['page.js', 'speed.js', 'shortcuts.js', 'magnet.js'];
const code = FILES.map((name) => [name, readFileSync(join(__dirname, '..', name), 'utf8')]);
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
const STORED = {
  settings: { shortcuts: [{ keys: 'Ctrl+Shift+U', action: 'openUrl', param: 'https://a.example/' }], speed: { speed: 1.5 }, media: { pauseAutoplay: true } },
  switcherKey: 'Ctrl+Space',
  magnetEnabled: true,
};

// The scripts of a page, over one with a video that plays. script: excluded.js came before them.
// type: what the browser took the address for.
// use(): what sobrio took from the page as a person used it: keys, a magnet link, the video's speed.
async function open(address, { stored = STORED, top = address, script = false, type = 'text/html' } = {}) {
  const nodes = new Set();
  const added = [];
  const events = {};
  const taken = [];
  const listen = (type, listener) => (events[type] ??= new Set()).add(listener);
  const unlisten = (type, listener) => events[type]?.delete(listener);
  const element = () => {
    const node = {
      get isConnected() { return nodes.has(node); },
      remove: () => nodes.delete(node), after: (other) => nodes.add(other), compareDocumentPosition: () => 4,
    };
    return node;
  };
  class HTMLMediaElement {
    constructor() { Object.assign(this, { playbackRate: 1, defaultPlaybackRate: 1, paused: false, volume: 1, readyState: 4, currentSrc: 'a' }); }
    pause() { this.paused = true; }
  }
  const video = new HTMLMediaElement();
  const url = new URL(address);
  const reader = { setFetchMethod() {}, setRenderingListener() {}, isRendering: () => false, enable: () => added.push('dark mode'), disable() {} };
  const context = {
    console, setTimeout, clearTimeout, URL, structuredClone, HTMLMediaElement, performance, queueMicrotask,
    location: { hostname: url.hostname, protocol: url.protocol, href: url.href, ancestorOrigins: [new URL(top).protocol === 'file:' ? 'file://' : new URL(top).origin] },
    navigator: { userActivation: { hasBeenActive: false } },
    document: {
      location: { protocol: url.protocol }, contentType: type,
      documentElement: { append: (node) => { nodes.add(node); added.push(node.id); }, hasAttribute: () => false, offsetWidth: 1 },
      body: {}, readyState: 'complete', hidden: false, styleSheets: [], createElement: element,
      addEventListener: listen, removeEventListener: unlisten,
      querySelector: () => null, querySelectorAll: (selector) => (selector.includes('video') ? [video] : []), getElementsByTagName: () => [],
    },
    addEventListener: listen, removeEventListener: unlisten, requestAnimationFrame: (callback) => setTimeout(callback),
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
    Node: { DOCUMENT_POSITION_FOLLOWING: 4 },
    chrome: {
      i18n: { getMessage: (key) => key },
      runtime: { onMessage: { addListener() {} } },
      storage: {
        local: { get: async () => ({ ...structuredClone(stored), page: JSON.stringify(stored) }), set: async () => {} },
        onChanged: { addListener() {} },
      },
    },
    sobrio: {
      settings, ...style,
      send: async (message) => { taken.push(message.sobrio); return { ok: true }; },
      toast() {}, toggleSwitcher: () => taken.push('switcher'), warmSwitcher() {},
      darkReader: () => reader,
      detector: {
        seenKey: () => 'seen0', seenAs: () => 'light', seenLight: () => true, withSeen: () => ({}), hintFromPage: () => null, canCheck: () => true,
        whenReady: (doc, callback) => callback(), styleSignature: () => '', look: () => ({ dark: false, letGo() {} }), detectDark: () => false,
      },
      ...(script && { excluded: true }),
    },
  };
  context.window = context;
  context.top = top === address ? context : {};
  vm.createContext(context);
  const [page, ...others] = code;
  vm.runInContext(page[1], context, { filename: page[0] });
  const before = added.length; // what went in before storage answered
  for (const [filename, text] of others) vm.runInContext(text, context, { filename });
  const fire = (type, event) => events[type]?.forEach((listener) => listener(event));
  const press = (key, modifiers = {}) => {
    const event = {
      isTrusted: true, type: 'keydown', key, code: /^[a-z]$/i.test(key) ? `Key${key.toUpperCase()}` : key === ' ' ? 'Space' : 'BracketRight',
      ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, ...modifiers,
      getModifierState: () => false, composedPath: () => [{}], stopImmediatePropagation() {},
      preventDefault: () => taken.push(`key ${key}`),
    };
    fire('keydown', event);
  };
  press(']'); // storage has not answered yet
  await settled();
  return {
    added, before, video,
    on: () => [...nodes].map((node) => node.id),
    async use() {
      press(']');
      press('U', { ctrlKey: true, shiftKey: true });
      press(' ', { ctrlKey: true });
      const link = { localName: 'a', hasAttribute: () => true, getAttribute: () => 'magnet:?xt=urn:btih:a' };
      fire('click', { isTrusted: true, button: 0, composedPath: () => [link], preventDefault: () => taken.push('click'), stopImmediatePropagation() {} });
      await settled();
      return taken;
    },
  };
}

test('a site like any other: sobrio is there', async () => {
  const page = await open('https://example.com/');
  assert.ok(page.before > 0);
  assert.ok(page.on().includes('sobrio-css') && page.added.includes('dark mode'));
  assert.equal(page.video.paused, true);
  assert.equal(page.video.playbackRate, 1.5);
  assert.deepEqual([...await page.use()].sort(), ['click', 'key  ', 'key ]', 'key U', 'magnet', 'shortcut', 'switcher'].sort());
});

test('an excluded site gets nothing: no look, no playback, no keys, no clicks', async () => {
  const local = ['http://localhost/', 'http://127.0.0.1:8080/', 'https://192.168.1.20/', 'https://10.0.0.5:8443/', 'http://[::1]:3000/', 'http://nas.local:5000/'];
  const pages = [
    ...local.map((address) => [address]),
    ['https://www.songsterr.com/a/wsa/song', { script: true }],
    ['https://vondiego.com/', { script: true }],
    ['https://soli.vondiego.com/', { script: true }],
    ['https://a.example/', { script: true, stored: { ...STORED, excluded: ['a.example'] } }],
    // What it frames too: a video of another site, or a local page inside one on the internet.
    ['https://player.example/', { top: 'http://192.168.1.20:8096/' }],
    ['http://127.0.0.1:8080/', { top: 'https://example.com/' }],
    // The files from the disk, with what they frame, and those the browser shows by itself.
    ['file:///home/a/notes.html'],
    ['file:///home/a/film.mp4', { type: 'video/mp4' }],
    ['https://player.example/', { top: 'file:///home/a/notes.html' }],
    ['https://example.com/get?paper=3', { type: 'application/pdf' }],
    ['https://example.com/paper.pdf', { type: 'application/pdf', top: 'https://example.com/' }],
    ['https://example.com/photo', { type: 'image/webp' }],
  ];
  for (const [address, options] of pages) {
    const page = await open(address, options);
    assert.deepEqual(page.added, [], address);
    assert.equal(page.video.paused, false, address);
    assert.equal(page.video.playbackRate, 1, address);
    assert.deepEqual(await page.use(), [], address);
  }
});

test('taken out of the list, or with the switch for local addresses off, it is a site like any other', async () => {
  const songs = await open('https://www.songsterr.com/', { stored: { ...STORED, excluded: [] } });
  assert.ok(songs.on().includes('sobrio-css'));
  const settingsOff = { ...STORED.settings, exceptions: { local: false } };
  const local = await open('http://127.0.0.1:8080/', { stored: { ...STORED, settings: settingsOff } });
  assert.ok(local.on().includes('sobrio-css'));
  assert.equal(local.video.playbackRate, 1.5);
  const paper = await open('https://example.com/paper.pdf', { type: 'application/pdf', stored: { ...STORED, settings: settingsOff } });
  assert.ok(paper.on().includes('sobrio-css'));
  // Its name says nothing, and a video on its own has a speed to set.
  for (const [address, type] of [['https://example.com/notes.html'], ['https://example.com/paper.pdf'], ['https://example.com/film.mp4', 'video/mp4']]) {
    const page = await open(address, { type });
    assert.ok(page.on().includes('sobrio-css'), address);
    assert.equal(page.video.playbackRate, 1.5, address);
  }
});

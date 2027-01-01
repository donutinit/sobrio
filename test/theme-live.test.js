const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const guard = require('../guard.js');
const match = require('../match.js');
const settings = require('../settings.js');

const read = (name) => readFileSync(join(__dirname, '..', name), 'utf8');
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
const manifest = JSON.parse(read('manifest.json'));

const CSS = { '--sobrio-background': '#07090f', '--sobrio-text': '#edf1ff' };
const VIOLET = {
  hook: { '--sobrio-background': '#0c0611', '--sobrio-scheme': 'dark' },
  browser: { colors: { frame: '#160c1d' }, properties: { color_scheme: 'dark' } },
};
const PAPER = {
  hook: { '--sobrio-background': '#eef4ff', '--sobrio-scheme': 'light' },
  browser: { colors: { frame: '#d2ddf2' }, properties: { color_scheme: 'light' } },
};

// The background page of Firefox, with CSS as its userContent.css. given: it has the permission from
// before. themes: what the browser was painted with, null for a reset. ports: each one opened.
function background({ given = false, stored = {}, session = {} } = {}) {
  const events = { onAdded: [], onRemoved: [] };
  const event = (name) => ({ addListener: (listener) => events[name]?.push(listener) });
  const ports = [];
  const themes = [];
  const scripts = new Set();
  const area = (values) => ({
    get: async (keys) => Object.fromEntries([keys].flat().filter((key) => key in values).map((key) => [key, structuredClone(values[key])])),
    set: async (more) => { Object.assign(values, JSON.parse(JSON.stringify(more))); },
    remove: async (key) => { delete values[key]; },
  });
  const context = vm.createContext({
    sobrio: { guard, match },
    console: { warn() {} },
    document: { documentElement: {} },
    getComputedStyle: () => ({ getPropertyValue: (name) => CSS[name] ?? '' }),
    chrome: {
      commands: { getAll: async () => [], onCommand: event(), onChanged: event() },
      permissions: { contains: async () => given, onAdded: event('onAdded'), onRemoved: event('onRemoved') },
      // As the browser does: the same id twice is an error.
      scripting: {
        getRegisteredContentScripts: async ({ ids }) => ids.filter((id) => scripts.has(id)).map((id) => ({ id })),
        registerContentScripts: async ([{ id }]) => { assert.ok(!scripts.has(id)); scripts.add(id); },
        unregisterContentScripts: async ({ ids }) => ids.forEach((id) => scripts.delete(id)),
      },
      storage: { local: area(stored), session: area(session), onChanged: event() },
      bookmarks: {},
      theme: {
        update: (theme) => {
          if (typeof theme.colors.frame !== 'string') throw new Error('Type error');
          themes.push(JSON.parse(JSON.stringify(theme)));
          return Promise.resolve();
        },
        reset: async () => { themes.push(null); },
      },
      runtime: {
        id: 'sobrio',
        connectNative(name) {
          const port = { name, open: true, sent: 0, postMessage: () => port.sent++, disconnect: () => (port.open = false) };
          port.onMessage = { addListener: (listener) => (port.tell = listener) };
          port.onDisconnect = { addListener: (listener) => (port.end = () => listener({ error: new Error('no such program') })) };
          ports.push(port);
          return port;
        },
        getPlatformInfo: async () => ({ os: 'linux' }),
        getURL: (path) => `moz-extension://sobrio/${path}`,
        onInstalled: event(), onStartup: event(), onMessage: event(),
      },
    },
  });
  for (const filename of ['settings.js', 'background.js', 'theme-live.js']) vm.runInContext(read(filename), context, { filename });
  const change = (name, permissions) => events[name].forEach((listener) => listener({ permissions, origins: [] }));
  return { stored, session, ports, themes, light: () => scripts.has('light'), change };
}

test('without the permission no program is opened, and the theme is the one of userContent.css', async () => {
  const { ports, themes, stored, session, change } = background();
  await settled();
  change('onAdded', ['other']);
  change('onRemoved', []);
  await settled();
  assert.deepEqual([ports, themes], [[], []]);
  assert.equal(stored.theme.background, '#07090f');
  assert.equal('liveTheme' in session, false);
});

test('each message goes to the browser as it is and to the pages, and nothing is sent back', async () => {
  const { ports: [port], themes, stored, session, light } = await started({ given: true });
  assert.equal(port.name, 'sobrio.theme');
  port.tell(VIOLET);
  await settled();
  assert.deepEqual(themes, [VIOLET.browser]);
  assert.deepEqual(stored.theme, { background: '#0c0611', scheme: 'dark' });
  assert.deepEqual(session.liveTheme, stored.theme);
  assert.equal(light(), false);
  // Several at once: the last one stays, and light.js is registered once.
  for (const message of [PAPER, VIOLET, PAPER]) port.tell(message);
  await settled();
  assert.equal(stored.theme.background, '#eef4ff');
  assert.deepEqual(session.liveTheme, stored.theme);
  assert.equal(light(), true);
  assert.equal(port.sent, 0);
});

test('only colors and properties reach the browser', async () => {
  const { ports: [port], themes } = await started({ given: true });
  port.tell({ ...VIOLET, browser: { ...VIOLET.browser, images: { theme_frame: 'a.png' } } });
  await settled();
  assert.deepEqual(themes, [VIOLET.browser]);
});

test('the browser refuses its part: the websites follow all the same, and the other way around', async () => {
  const { ports: [port], themes, stored } = await started({ given: true });
  port.tell({ ...VIOLET, browser: { colors: { frame: {} } } });
  await settled();
  assert.deepEqual([themes, stored.theme.background], [[], '#0c0611']);
  port.tell({ browser: PAPER.browser });
  await settled();
  assert.deepEqual([themes, stored.theme.background], [[PAPER.browser], '#0c0611'], 'without a hook the theme stays');
  port.tell(PAPER);
  await settled();
  assert.equal(stored.theme.background, '#eef4ff', 'and the next one is followed');
});

test('the permission given opens the program once; taken back, all is as userContent.css says', async () => {
  const { ports, themes, stored, session, light, change } = await started();
  change('onAdded', ['nativeMessaging']);
  change('onAdded', ['nativeMessaging']);
  assert.equal(ports.length, 1);
  ports[0].tell(PAPER);
  change('onRemoved', ['nativeMessaging']); // with the last message still on its way to storage
  await settled();
  assert.equal(ports[0].open, false);
  assert.equal(themes.at(-1), null);
  assert.deepEqual(stored.theme, { background: '#07090f', text: '#edf1ff', scheme: 'dark' });
  assert.equal('liveTheme' in session, false);
  assert.equal(light(), false);
  change('onAdded', ['nativeMessaging']);
  assert.equal(ports.length, 2, 'and it can be given again');
});

test('a program that ends leaves its theme, and is opened again when the background starts', async () => {
  const first = await started({ given: true });
  first.ports[0].tell(PAPER);
  await settled();
  first.ports[0].end();
  await settled();
  assert.deepEqual([first.ports.length, first.themes.length, first.stored.theme.background], [1, 1, '#eef4ff']);
  // Awake again in the same session: userContent.css, older than the live theme, is not read.
  const again = await started({ given: true, stored: first.stored, session: first.session });
  assert.deepEqual([again.ports.length, again.stored.theme.background], [1, '#eef4ff']);
});

async function started(options) {
  const all = background(options);
  await settled();
  return all;
}

// theme-page.js over an <html> that only has a style.
async function page(liveTheme) {
  const style = new Map();
  let heard;
  vm.runInNewContext(read('theme-page.js'), {
    document: { documentElement: { style: { setProperty: (name, value) => style.set(name, String(value)), removeProperty: (name) => style.delete(name) } } },
    chrome: { storage: { session: { get: async () => ({ liveTheme }) }, onChanged: { addListener: (listener) => (heard = listener) } } },
  });
  await settled();
  return { style, change: (changes, area = 'session') => heard(changes, area) };
}

test("sobrio's pages: the live theme goes back into the variables it came from, and out with it", async () => {
  const hook = {
    '--sobrio-scheme': 'dark', '--sobrio-background': '#0c0611', '--sobrio-text': '#f6eefc', '--sobrio-text-muted': '#9a86a8',
    '--sobrio-selection': '#22152c', '--sobrio-border': '#5a3d6e', '--sobrio-accent': '#d59bff', '--sobrio-corners': 'round',
    '--sobrio-radius': '10px', '--sobrio-radius-small': '6px', '--sobrio-corner-power': '6', '--sobrio-font': '"Inter"',
  };
  const theme = settings.parseThemeHook((name) => hook[name]);
  const { style, change } = await page(theme);
  assert.deepEqual([...style.keys()].sort(), Object.keys(hook).sort());
  assert.deepEqual(settings.parseThemeHook((name) => style.get(name)), theme);
  change({ liveTheme: { newValue: { background: '#eef4ff' } } });
  assert.deepEqual([...style], [['--sobrio-background', '#eef4ff']]);
  change({ bookmarks: { newValue: '[]' } });
  change({ liveTheme: { newValue: { background: '#ffffff' } } }, 'local');
  assert.equal(style.get('--sobrio-background'), '#eef4ff');
  change({ liveTheme: { oldValue: {} } }); // the permission was taken back
  assert.equal(style.size, 0);
  assert.equal((await page(undefined)).style.size, 0);
});

test('every page of sobrio takes the live theme in its <head>, ahead of its styles, and pack.sh takes the files', () => {
  for (const name of ['newtab', 'popup', 'options', 'welcome', 'blocked']) {
    const [head] = read(`${name}.html`).split('</head>');
    const at = head.indexOf('<script src="theme-page.js"></script>');
    assert.ok(at > 0 && at < head.search(/<link rel="stylesheet"|<style>/), name);
  }
  const packed = read('scripts/pack.sh').split(/[\s\\]+/);
  for (const file of ['theme-page.js', ...manifest.background.scripts]) assert.ok(packed.includes(file), file);
});

test('Chrome, which has no theme API, does not load theme-live.js', () => {
  assert.equal(manifest.background.scripts.at(-1), 'theme-live.js');
  assert.ok(!/importScripts\([^)]*theme-live/.test(read('background.js')));
});

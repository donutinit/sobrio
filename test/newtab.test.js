const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { mergeSettings } = require('../settings.js');

const read = (name) => readFileSync(join(__dirname, '..', name), 'utf8');
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
const scripts = (html) => [...html.matchAll(/<script src="([^"]+)">/g)].map(([, src]) => src);
const TAB = { id: 7, index: 3, windowId: 2, active: true, groupId: -1 };

// newtab-start.js in the page the browser opens or, with focus, in the one that takes its place.
// calls: what it asked of the tabs; ran: the scripts of the <template> it let run; fonts: the ones it
// asked for. ready(): what it waits for before letting them run has come.
async function open({ focus = false, state = focus ? 'loading' : 'complete', settings, stored = { page: JSON.stringify({ settings }) },
  tab = TAB, history = 1, create } = {}) {
  const calls = [];
  const ran = [];
  const fonts = [];
  const asked = [];
  let ready;
  const template = { content: { children: [{ src: 'settings.js' }, { src: 'newtab.js' }] } };
  const context = vm.createContext({
    console: { warn: (...args) => calls.push(['warn', ...args.map(String)]) },
    location: { search: focus ? '?focus' : '' },
    URLSearchParams,
    history: { length: history },
    addEventListener: (type, listener) => (type === 'load' ? (ready = listener) : assert.fail(type)),
    document: {
      readyState: state,
      addEventListener: (type, listener) => (type === 'DOMContentLoaded' ? (ready = listener) : assert.fail(type)),
      createElement: (name) => ({ name }),
      head: { append: (node) => fonts.push(node.href) },
      body: { append: (nodes) => ran.push(...nodes.children.map(({ src, async }) => [src, async])) },
      querySelector: (selector) => (selector === 'template' ? template : assert.fail(selector)),
      importNode: (node) => node,
    },
    chrome: {
      i18n: { getMessage: (key) => key },
      runtime: { getURL: (path) => `ext://sobrio/${path}` },
      storage: { local: { get: async (keys) => { asked.push(keys); return Object.fromEntries([keys].flat().filter((key) => key in stored).map((key) => [key, stored[key]])); } } },
      tabs: {
        getCurrent: async () => tab,
        create: create ?? (async (options) => { calls.push(['create', { ...options }]); return { id: 8 }; }),
        remove: async (id) => calls.push(['remove', id]),
        group: async (options) => calls.push(['group', { ...options }]),
      },
    },
  });
  vm.runInContext(read('newtab-start.js'), context);
  await settled();
  return { calls, ran, fonts, asked, ready, sobrio: context.sobrio, title: context.document.title };
}
const ALL = [['settings.js', false], ['newtab.js', false]];

test('newtab-start.js goes first, then the live theme, and the other scripts wait in the <template>', () => {
  const html = read('newtab.html');
  const [first, second, ...rest] = scripts(html);
  assert.deepEqual([first, second], ['newtab-start.js', 'theme-page.js']);
  assert.ok(html.indexOf(first) < html.indexOf('rel="stylesheet"'));
  assert.deepEqual(scripts(/<template>[^]+<\/template>/.exec(html)[0]), rest);
});

test('pack.sh takes every file the new tab loads', () => {
  const packed = read('scripts/pack.sh').match(/^zip [^]+?newtab[^]+?welcome\.js$/m)[0].split(/[\s\\]+/);
  for (const file of ['newtab.html', ...scripts(read('newtab.html'))]) assert.ok(packed.includes(file), file);
});

test('focusPage: a new tab in the same place takes over, and nothing else of the page runs', async () => {
  const { calls, ran, fonts, title } = await open();
  assert.deepEqual(calls, [
    ['create', { url: 'ext://sobrio/newtab.html?focus', windowId: 2, index: 3, active: true }],
    ['remove', 7],
  ]);
  assert.deepEqual(ran, []);
  assert.deepEqual(fonts, []);
  assert.equal(title, 'newTab');
});

test('focusPage: the group and the opener go along', async () => {
  const { calls } = await open({ tab: { ...TAB, groupId: 5, openerTabId: 1 } });
  assert.deepEqual(calls.map(([name]) => name), ['create', 'group', 'remove']);
  assert.equal(calls[0][1].openerTabId, 1);
  assert.deepEqual(calls[1][1], { groupId: 5, tabIds: 8 });
});

test('the page stays, and its scripts run in order, where there is no focus to take', async () => {
  const cases = {
    'focusPage off': { settings: { newtab: { focusPage: false } } },
    'in the background': { tab: { ...TAB, active: false } },
    'in a container': { tab: { ...TAB, cookieStoreId: 'firefox-container-1' } },
    'the home button': { history: 2 },
    'no tab': { tab: undefined },
  };
  for (const [name, options] of Object.entries(cases)) {
    const { calls, ran } = await open('tab' in options && !options.tab ? { ...options, tab: null } : options);
    assert.deepEqual(calls, [], name);
    assert.deepEqual(ran, ALL, name);
  }
  const { calls } = await open({ tab: { ...TAB, cookieStoreId: 'firefox-private' } });
  assert.deepEqual(calls.map(([name]) => name), ['create', 'remove'], 'a private window is no container');
});

test('the first page, if it stays, lets its scripts run after its load event', async () => {
  const { ran, ready } = await open({ state: 'interactive', settings: { newtab: { focusPage: false } } });
  assert.deepEqual(ran, []);
  ready();
  assert.deepEqual(ran, ALL);
});

test('focusPage is read as mergeSettings reads it', async () => {
  for (const value of [undefined, null, 0, 'false', true, false]) {
    const settings = { newtab: { focusPage: value } };
    const { calls } = await open({ settings });
    assert.equal(calls.length > 0, mergeSettings(settings).newtab.focusPage, String(value));
  }
});

test('a tab that cannot be made leaves the page in its place', async () => {
  const { calls, ran } = await open({ create: async () => { throw new Error('no'); } });
  assert.deepEqual(calls, [['warn', 'sobrio: cannot take the focus', 'Error: no']]);
  assert.deepEqual(ran, ALL);
});

test('the page with ?focus never gives its place, and runs its scripts once it has been read', async () => {
  const { calls, ran, ready } = await open({ focus: true });
  assert.deepEqual(ran, []);
  ready();
  assert.deepEqual(ran, ALL);
  assert.deepEqual(calls, []);
});

test('the page that stays asks for the fonts of its style', async () => {
  const css = read('fonts.css');
  for (const focus of [true, false]) {
    const at = async (style) => (await open({ focus, settings: { newtab: { focusPage: false, style } } })).fonts;
    for (const style of ['editorial', 'suizo', 'maquina', 'libro']) {
      const asked = await at(style);
      assert.ok(asked.length, style);
      for (const file of asked) assert.ok(existsSync(join(__dirname, '..', file)) && css.includes(`url(${file})`), file);
    }
    assert.deepEqual(await at(undefined), await at('editorial'));
    for (const style of ['tema', 'custom', 'constructor', 7]) assert.deepEqual(await at(style), []);
  }
});

test('the first time, before the background has kept its text, the keys are read', async () => {
  const { calls, asked, sobrio } = await open({ stored: { settings: { newtab: { focusPage: false } }, theme: null } });
  assert.deepEqual(asked.map((keys) => [keys].flat()[0]), ['page', 'settings']);
  assert.deepEqual(calls, []);
  assert.deepEqual({ ...(await sobrio.newtab.stored) }, { settings: { newtab: { focusPage: false } }, theme: null });
});

test('the open page hears of settings, theme and pause by themselves, without the text of the background', async () => {
  const node = () => new Proxy({ dataset: {}, style: { setProperty() {}, removeProperty() {} } }, {
    get: (target, key) => (key in target ? target[key] : ['querySelector', 'attachShadow'].includes(key) ? node : () => {}),
  });
  const stored = { settings: {} };
  const used = [];
  let changed;
  const context = vm.createContext({
    setTimeout: () => 0,
    clearTimeout() {},
    document: { querySelector: node, documentElement: node(), createElement: node, addEventListener() {} },
    chrome: {
      i18n: { getMessage: (key) => key },
      runtime: { onMessage: { addListener() {} } },
      storage: {
        local: { get: async (keys) => Object.fromEntries(keys.filter((key) => key in stored).map((key) => [key, stored[key]])) },
        onChanged: { addListener: (listener) => { changed = listener; } },
      },
    },
    sobrio: {
      settings: { mergeSettings },
      clock: require('../clock.js'),
      newtab: { stored: Promise.resolve({ ...stored }), listeners: [] },
      mountSwitcher: () => ({ onKey() {}, use: (answer) => used.push({ ...answer }) }),
    },
  });
  vm.runInContext(read('newtab.js'), context);
  await settled();
  for (const [key, value] of Object.entries({ darkPause: 5, theme: { text: '#fff' }, settings: { newtab: { greeting: true } } })) {
    stored[key] = value;
    changed({ [key]: { newValue: value } }, 'local');
    await settled();
    assert.deepEqual(used.pop()?.[key], value, key);
  }
  delete stored.darkPause;
  changed({ darkPause: { oldValue: 5 } }, 'local');
  await settled();
  assert.equal(used.pop()?.darkPause, undefined);
  changed({ memory: {} }, 'local');
  await settled();
  assert.deepEqual(used, []);
});

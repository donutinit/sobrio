const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const FILES = ['blocking.js', 'settings.js', 'guard.js', 'stats.js', 'match.js', 'icons.js', 'options.js'];
const code = FILES.map((name) => [name, readFileSync(join(__dirname, '..', name), 'utf8')]);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// As much of an element as the settings page uses.
function element(tag) {
  const listeners = {};
  const node = {
    click() {}, remove() {},
    children: [], style: { setProperty() {}, removeProperty() {} }, dataset: {},
    classList: { toggle() {} },
    append(...nodes) { node.children.push(...nodes); },
    replaceChildren(...nodes) { node.children = nodes; },
    setAttribute() {},
    addEventListener(type, listener) { (listeners[type] ??= []).push(listener); },
    fire(type) {
      node[`on${type}`]?.({ type, target: node });
      for (const listener of listeners[type] ?? []) listener({ type, target: node });
    },
    all: () => [node, ...node.children.flatMap((child) => child?.all?.() ?? [])],
    querySelector: () => element('span'), querySelectorAll: () => [], closest: () => ({ hidden: false }),
  };
  return node;
}

// The settings page over storage that answers when told, as it does with the disk busy: answer(1) lets go
// the first thing asked for, and answer() everything until nothing more is asked.
// theme: the browser has a theme API, as Firefox does; given: the optional permissions it has.
async function open({ stored = {}, hash = '', consent, allow = true, theme, given = [] } = {}) {
  const saved = structuredClone(stored);
  const heard = [];
  const waiting = [];
  const main = element('main');
  const files = [];
  const requests = [];
  const changed = [];
  const change = (list) => { given = list; for (const listener of changed) listener({}); };
  const context = vm.createContext({
    console, setTimeout, clearTimeout, location: { hash },
    URL: Object.assign(class extends URL {}, { createObjectURL: () => 'blob:', revokeObjectURL() {} }),
    Blob: class { constructor(parts) { files.push(parts.join('')); } },
    addEventListener() {}, requestAnimationFrame: (callback) => setTimeout(callback),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      documentElement: element('html'), createElement: element, createElementNS: (_, tag) => element(tag), addEventListener() {},
      querySelector: () => main, querySelectorAll: () => [], body: { append() {} },
    },
    chrome: {
      i18n: { getMessage: (key) => key, getUILanguage: () => 'en' },
      runtime: { getManifest: () => ({ version: '1' }) },
      permissions: {
        getAll: async () => ({ origins: [], ...(consent && { data_collection: consent }) }),
        request: async (what) => {
          requests.push(JSON.parse(JSON.stringify(what)));
          if (allow && what.permissions) change([...given, ...what.permissions]);
          return allow;
        },
        remove: async ({ permissions }) => change(given.filter((one) => !permissions.includes(one))),
        contains: async ({ permissions }) => permissions.every((one) => given.includes(one)),
        onAdded: { addListener: (listener) => changed.push(listener) },
        onRemoved: { addListener: (listener) => changed.push(listener) },
      },
      ...(theme && { theme: {} }),
      storage: {
        onChanged: { addListener: (listener) => heard.push(listener) },
        local: {
          get: (keys) => new Promise((resolve) => {
            const found = Object.fromEntries([keys].flat().filter((key) => key in saved).map((key) => [key, structuredClone(saved[key])]));
            waiting.push(() => resolve(found));
          }),
          set: async (values) => {
            Object.assign(saved, JSON.parse(JSON.stringify(values)));
            for (const listener of heard) listener(Object.fromEntries(Object.keys(values).map((key) => [key, {}])), 'local');
          },
          remove: async (key) => delete saved[key],
        },
      },
    },
  });
  for (const [filename, text] of code) vm.runInContext(text, context, { filename });
  await wait(5);
  return {
    saved, files, requests, change,
    live: () => main.all().find((node) => node.id === 'live-theme'),
    named: (text) => main.all().find((node) => node.textContent === text),
    picker: () => main.all().find((node) => node.type === 'file'),
    details: () => main.all().find((node) => node.className === 'backup-details').children.map((node) => node.textContent),
    save: context.chrome.storage.local.set,
    field: (path) => main.all().find((node) => node.id === `field-${path}`),
    panels: () => main.all().find((node) => node.className === 'panels'),
    button: (title, count) => main.all().filter((node) => node.title === title)[count],
    async answer(count = Infinity) {
      await wait(1);
      for (let n = 0; n < count && waiting.length; n++) {
        waiting.shift()();
        await wait(1);
      }
    },
  };
}
function click(box) {
  box.checked = !box.checked;
  box.fire('change');
}

test('nothing can be changed until what is saved is on the page', async () => {
  const page = await open({ stored: { settings: { css: { corners: false } } } });
  assert.equal(page.panels().inert, true);
  await page.answer();
  assert.equal(page.panels().inert, false);
  assert.equal(page.field('css.corners').checked, false);
});

test('switches one after another while storage takes its time: none is lost', async () => {
  const { saved, field, answer } = await open({ stored: { settings: { css: { blur: false } } } });
  await answer();
  click(field('css.corners'));
  click(field('css.shadows'));
  await answer(1); // from before the second one
  assert.equal(field('css.shadows').checked, false, 'it stays as it was left');
  click(field('css.animations'));
  await answer();
  const { corners, shadows, animations, blur } = saved.settings.css;
  assert.deepEqual({ corners, shadows, animations, blur }, { corners: false, shadows: false, animations: false, blur: false });
  assert.deepEqual(['corners', 'shadows', 'animations'].map((name) => field(`css.${name}`).checked), [false, false, false]);
});

test('what another page saves shows here', async () => {
  const { saved, save, field, answer } = await open();
  await answer();
  assert.equal(field('css.corners').checked, true);
  await save({ settings: { css: { corners: false } }, theme: null });
  await answer();
  assert.equal(field('css.corners').checked, false);
  assert.deepEqual(saved.settings, { css: { corners: false } }, 'and is not saved again');
});

test('a page taken out of the memory is not kept in what 0.8.2 left, either', async () => {
  const entry = { count: 1, last: 5, title: '' };
  const { saved, button, answer } = await open({ stored: { stats: { 'https://a.example/': entry, 'https://b.example/': entry } }, hash: '#stats' });
  await answer();
  button('statsReset', 0).fire('click');
  await answer();
  assert.deepEqual(Object.keys(JSON.parse(saved.memory)), ['https://b.example/']);
  assert.equal('stats' in saved, false);
});

test('two sites taken out of a list one after another: both are out', async () => {
  const { saved, button, answer } = await open({ stored: { excluded: ['a.example', 'b.example', 'c.example'] }, hash: '#exceptions' });
  await answer();
  button('remove', 0).fire('click');
  button('remove', 1).fire('click');
  await answer();
  assert.deepEqual(saved.excluded, ['c.example']);
});

test('the excluded sites start with some, and taking one out keeps the rest', async () => {
  const { saved, button, answer } = await open({ hash: '#exceptions' });
  await answer();
  button('remove', 0).fire('click');
  await answer();
  assert.deepEqual(saved.excluded, ['*.vondiego.com']);
});

// A backup into this page: the file is chosen, and the second click confirms it.
async function restore(page, text) {
  page.picker().files = [{ size: text.length, text: async () => text }];
  page.picker().fire('change');
  await page.answer();
  const details = page.details();
  page.named('backupConfirm').fire('click');
  await page.answer();
  return details;
}

test('a backup takes everything to another browser: YouTube, the blocked sites and where magnet links go', async () => {
  const KEY = `qbt_${'a'.repeat(28)}`;
  const from = await open({ stored: {
    settings: { youtube: { hideShorts: false, hideComments: true, gridColumns: 6, hiddenChannels: ['/@example'] } },
    qbit: { address: 'https://qbit.example', key: KEY }, magnetEnabled: true,
    blockRules: [{ id: '32677231-f0a6-4aec-8d6e-b44492fd069e', domains: ['a.example'], days: [1], max: 60, hours: null }],
  } });
  await from.answer();
  from.named('backupExport').fire('click');
  await from.answer();
  const [text] = from.files;
  assert.equal(text.includes(KEY), false, 'the key stays out of the file');
  assert.deepEqual(JSON.parse(text).magnet, { enabled: true, address: 'https://qbit.example' });

  const to = await open({ consent: [] });
  await to.answer();
  assert.deepEqual(await restore(to, text), ['magnetEnable: qbit.example']);
  const { hideShorts, hideComments, gridColumns, hiddenChannels } = to.saved.settings.youtube;
  assert.deepEqual([hideShorts, hideComments, gridColumns, hiddenChannels], [false, true, 6, ['/@example']]);
  assert.equal(to.saved.blockRules.length, 1);
  assert.deepEqual([to.saved.qbit, to.saved.magnetEnabled], [{ address: 'https://qbit.example', key: '' }, true]);
  assert.deepEqual(to.requests, [{ data_collection: ['websiteContent'] }]);
});

test('a backup keeps the key saved here for the same server only, and nothing is sent without consent', async () => {
  const KEY = `qbt_${'b'.repeat(28)}`;
  const backup = (magnet) => JSON.stringify({ sobrio: 1, settings: {}, magnet });
  const into = async (magnet, options) => {
    const page = await open({ stored: { qbit: { address: 'https://qbit.example', key: KEY }, magnetEnabled: true }, consent: [], ...options });
    await page.answer();
    await restore(page, backup(magnet));
    return page;
  };
  const same = await into({ enabled: true, address: 'https://qbit.example/' });
  assert.deepEqual([same.saved.qbit.key, same.saved.magnetEnabled], [KEY, true]);
  assert.deepEqual(same.requests, [{ data_collection: ['websiteContent', 'authenticationInfo'] }]);
  const other = await into({ enabled: true, address: 'https://other.example' });
  assert.deepEqual(other.saved.qbit, { address: 'https://other.example', key: '' });
  const refused = await into({ enabled: true, address: 'https://qbit.example' }, { allow: false });
  assert.deepEqual([refused.saved.magnetEnabled, 'settings' in refused.saved], [false, true]);
  // One from before, or with an address that is not valid: what is here stays.
  for (const magnet of [undefined, { enabled: true, address: 'http://qbit.example' }, 'junk']) {
    const { saved, requests } = await into(magnet);
    assert.deepEqual([saved.qbit.address, saved.magnetEnabled, requests.length], ['https://qbit.example', true, 0]);
  }
});

test('the live theme: the switch is the permission, asked for in the click itself', async () => {
  const page = await open({ theme: true, hash: '#dark' });
  await page.answer();
  assert.equal(page.live().checked, false);
  click(page.live());
  assert.deepEqual(page.requests, [{ permissions: ['nativeMessaging'] }], 'nothing was waited for first');
  await wait(1);
  assert.equal(page.live().checked, true);
  page.change([]); // taken back in the browser's own page
  await wait(1);
  assert.equal(page.live().checked, false);
  page.change(['nativeMessaging']);
  await wait(1);
  click(page.live());
  await wait(1);
  assert.deepEqual([page.live().checked, page.requests.length], [false, 1], 'turned off, it is given back');
  assert.equal('theme' in page.saved, false, 'opening the settings does not write the theme');
});

test('the live theme: refused, the switch goes back; without a theme API there is none', async () => {
  const refused = await open({ theme: true, hash: '#dark', allow: false });
  await refused.answer();
  click(refused.live());
  await wait(1);
  assert.equal(refused.live().checked, false);
  const chrome = await open({ hash: '#dark' });
  await chrome.answer();
  assert.equal(chrome.live(), undefined);
});

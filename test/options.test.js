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
async function open({ stored = {}, hash = '' } = {}) {
  const saved = structuredClone(stored);
  const heard = [];
  const waiting = [];
  const main = element('main');
  const context = vm.createContext({
    console, setTimeout, clearTimeout, location: { hash },
    addEventListener() {}, requestAnimationFrame: (callback) => setTimeout(callback),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      documentElement: element('html'), createElement: element, createElementNS: (_, tag) => element(tag), addEventListener() {},
      querySelector: () => main, querySelectorAll: () => [],
    },
    chrome: {
      i18n: { getMessage: (key) => key, getUILanguage: () => 'en' },
      runtime: { getManifest: () => ({ version: '1' }) },
      permissions: { getAll: async () => ({ origins: [] }) },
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
    saved,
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

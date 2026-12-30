const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const guard = require('../guard.js');
const match = require('../match.js');
const settings = require('../settings.js');
const stats = require('../stats.js');

const source = readFileSync(join(__dirname, '..', 'background.js'), 'utf8');
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));

// background.js over a storage.local that tells its listeners of each change, as the browser does.
// session: what storage.session holds, the same object for each start in one session of the browser.
// reads and writes: the keys asked for and what was set, one entry per call.
function background(stored, session = {}) {
  const listeners = [];
  const installed = [];
  const messages = [];
  const reads = [];
  const writes = [];
  const removed = [];
  const tell = (changes) => listeners.forEach((listener) => listener(changes, 'local'));
  const get = (values, keys) => Object.fromEntries([keys].flat().filter((key) => key in values).map((key) => [key, structuredClone(values[key])]));
  const local = {
    get: async (keys) => {
      reads.push([keys].flat());
      return get(stored, keys);
    },
    set: async (values) => {
      writes.push(values);
      const changes = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { oldValue: stored[key], newValue: value }]));
      Object.assign(stored, values);
      tell(changes);
    },
    remove: async (keys) => removed.push(...[keys].flat()),
  };
  vm.runInNewContext(source, {
    sobrio: { guard, match, settings, stats },
    console,
    chrome: {
      commands: { getAll: async () => [], onCommand: { addListener() {} }, onChanged: { addListener() {} } },
      permissions: { onRemoved: { addListener() {} } },
      scripting: { getRegisteredContentScripts: async () => [] },
      storage: {
        local,
        session: { get: async (keys) => get(session, keys), set: async (values) => Object.assign(session, values) },
        onChanged: { addListener: (listener) => listeners.push(listener) },
      },
      bookmarks: {},
      tabs: { create() {}, update: async () => {} },
      runtime: {
        id: 'sobrio',
        getPlatformInfo: async () => ({ os: 'linux' }),
        getURL: (path) => `moz-extension://sobrio/${path}`,
        onInstalled: { addListener: (listener) => installed.push(listener) },
        onStartup: { addListener() {} },
        onMessage: { addListener: (listener) => messages.push(listener) },
      },
    },
  });
  const send = (message, tab = { id: 1 }) => new Promise((answer) => messages[0](message, { id: 'sobrio', tab }, answer));
  return { local, reads, writes, removed, send, install: (reason) => installed.forEach((listener) => listener({ reason })) };
}

test('top-host: the site in the address bar, or that it is a file', async () => {
  const { send } = background({});
  const answers = [];
  for (const url of ['https://a.com/b.html', 'file:///home/a/notes.html', 'about:blank', undefined]) answers.push(await send({ sobrio: 'top-host' }, { id: 1, url }));
  assert.deepEqual(answers, ['a.com', settings.FILE, '', '']);
});

test('storePage: the settings every page starts from, as one text, written only when it differs', async () => {
  const stored = { settings: { css: { grayscale: true } }, darkOff: ['a.com'], stats: { 'https://a.com/': {} }, qbit: { key: 'secret' } };
  const { writes } = background(stored);
  await settled();
  assert.equal(writes.length, 1);
  assert.deepEqual(JSON.parse(stored.page), { settings: stored.settings, darkOff: ['a.com'] }, 'the keys of PAGE_KEYS that are there, nothing else');
  assert.deepEqual(Object.keys(JSON.parse(stored.page)).filter((key) => !settings.PAGE_KEYS.includes(key)), []);

  const again = background(stored); // it starts again and finds the text as it is
  await settled();
  assert.deepEqual(again.writes, []);
});

test('what only moves while sobrio is not running is checked once in each session', async () => {
  const session = {};
  const stored = { darkOff: ['a.com'], page: '{}' };
  background(stored, session);
  await settled();
  assert.deepEqual(JSON.parse(stored.page), { darkOff: ['a.com'] });

  const woken = background(stored, session); // asleep after a while, and awake again
  await settled();
  assert.deepEqual([woken.reads, woken.writes], [[], []], 'waking reads nothing it does not need');

  stored.page = 'broken';
  background(stored); // the browser starts again
  await settled();
  assert.deepEqual(JSON.parse(stored.page), { darkOff: ['a.com'] });
});

test("the switcher's memory is one text that starts from what 0.8.2 left, which stays as it was", async () => {
  const old = { 'https://a.com/': { count: 2, last: 5, title: 'A' } };
  const stored = { stats: structuredClone(old) };
  const { send, reads } = background(stored);
  assert.equal(await send({ sobrio: 'open', url: 'https://a.com/', record: 'A' }), true);
  assert.equal(typeof stored.memory, 'string');
  assert.equal(JSON.parse(stored.memory)['https://a.com/'].count, 3);
  reads.length = 0;
  await send({ sobrio: 'open', url: 'https://b.com/', record: 'B' });
  const now = JSON.parse(stored.memory);
  assert.deepEqual([now['https://a.com/'].count, now['https://b.com/'].count, now['https://b.com/'].title], [3, 1, 'B']);
  assert.ok(!reads.flat().includes('stats'), 'the old one is not read once there is a text');
  assert.deepEqual(stored.stats, old, 'back in 0.8.2 it is all there');
});

test('storePage follows each change of a key the pages read, and no other', async () => {
  const stored = { darkOff: [] };
  const { local, writes } = background(stored);
  await settled();
  writes.length = 0;
  await local.set({ stats: { 'https://a.com/': {} }, seen3: {} });
  await settled();
  assert.equal(writes.length, 1, 'only the write of the test itself');

  // Two in a row: the text ends with the last one.
  local.set({ darkOff: ['a.com'] });
  local.set({ darkOff: ['a.com', 'b.com'], darkPause: 5 });
  await settled();
  assert.deepEqual(JSON.parse(stored.page), { darkOff: ['a.com', 'b.com'], darkPause: 5 });
});

test('the lists of hosts a sobrio before this one kept go away when it is updated', async () => {
  const { install, removed } = background({});
  install('chrome_update');
  assert.deepEqual(removed, []);
  install('update');
  await settled();
  assert.deepEqual(removed, ['ownDark', 'seenLight']);
});

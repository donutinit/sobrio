const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { buildCss, customCss, youtubeHost } = require('../style.js');
const settings = require('../settings.js');

const source = readFileSync(join(__dirname, '..', 'page.js'), 'utf8');
const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
const moment = () => new Promise((resolve) => setTimeout(resolve, 120)); // longer than page.js's pauses
const LOADING = { sheet: null, media: '', type: '', href: 'https://example.com/a.css' };

// page.js over a page that is still loading. links: its <link rel="stylesheet">, as { sheet, href,
// media, type, disabled }. seen: what the detector had of this host, and dark: what it finds now
// (look: how), in a page with content or without. sliced: Dark Reader needs more than one go, and
// done() is the end of it, busy() a new start. calls: the looks and what page.js asked of Dark
// Reader, in order. tell: an event of the document or the window; frame: the next frame; pass: some
// time, for its clock; grow: something new under <html>; covered: whether the cover is on; first:
// what comes first in the document; slice: Dark Reader goes on to another of its slices; paint: the
// browser paints the page for the first time (painted: it already has); asked: the keys of each read
// of storage. answer: what storage waits for before it says anything; the second page.js gives it
// goes by in 20 ms.
async function open({
  body = true, links = [], readyState = 'loading', stored = {}, seen = 'light', dark = false, hint = null,
  content = true, sliced = false, hidden = false, firefox = false, painted = true, elements = 50, scheduler, hostname = 'example.com', frame = false, light, early, look, answer,
} = {}) {
  const calls = [];
  const asked = [];
  const places = new Set();
  const events = {};
  const frames = [];
  const waiting = [];
  const observers = new Set();
  let now = 0;
  const changed = [];
  const nodes = new Set();
  const once = new Set();
  const listen = (type, listener, options) => {
    (events[type] ??= new Set()).add(listener);
    if (options?.once) once.add(listener);
  };
  const unlisten = (type, listener) => events[type]?.delete(listener);
  const element = () => {
    const node = {
      textContent: '',
      get isConnected() { return nodes.has(node); },
      remove: () => nodes.delete(node),
      after: (other) => nodes.add(other),
      compareDocumentPosition: () => 4,
    };
    return node;
  };
  const document = {
    documentElement: {
      append: (node) => nodes.add(node),
      prepend: (node) => {
        const rest = [...nodes];
        nodes.clear();
        [node, ...rest].forEach((each) => nodes.add(each));
      },
      hasAttribute: () => false,
      get offsetWidth() { return calls.push('lay out'); },
    },
    body: body ? {} : null,
    readyState,
    hidden,
    get styleSheets() {
      return [...[...nodes].filter((node) => node.id?.startsWith('sobrio')), ...links.filter((link) => link.sheet)];
    },
    createElement: element,
    addEventListener: listen,
    removeEventListener: unlisten,
    querySelectorAll: (selector) => (selector.startsWith('link') ? links : []),
    getElementsByTagName: () => ({ length: elements }),
  };
  let rendering = false;
  let rendered;
  let beforeSlice = null;
  const reader = {
    setFetchMethod() {},
    setRenderingListener: (listener) => { rendered = listener; },
    setBeforeSlice: (callback) => { beforeSlice = callback; },
    isRendering: () => rendering,
    enable: () => {
      calls.push('enable');
      if (sliced) rendered(rendering = true);
    },
    disable: () => calls.push('disable'),
    forget: () => calls.push('forget'),
  };
  const context = {
    console, document, scheduler, clearTimeout,
    setTimeout: (callback, ms) => setTimeout(callback, ms === 1000 ? 20 : ms),
    performance: { now: () => now, getEntriesByType: () => (painted ? [{}] : []) },
    location: { hostname },
    addEventListener: listen,
    removeEventListener: unlisten,
    requestAnimationFrame: (callback) => frames.push(callback),
    matchMedia: (query) => ({ matches: query !== 'print', addEventListener() {} }),
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target, options) { if (options.childList) observers.add(this); }
      disconnect() { observers.delete(this); }
    },
    Node: { DOCUMENT_POSITION_FOLLOWING: 4 },
    chrome: {
      storage: {
        local: {
          get: async (keys) => {
            asked.push(String(keys));
            await answer;
            return keys.includes('page') ? { page: JSON.stringify(stored) } : structuredClone(stored);
          },
          set: async () => {},
        },
        onChanged: { addListener: (listener) => changed.push(listener) },
      },
    },
    sobrio: {
      light, settings, buildCss, customCss, youtubeHost,
      send: async () => hostname,
      darkReader: () => {
        if (!calls.includes('run')) calls.push('run');
        return reader;
      },
      detector: {
        seenKey: (place) => {
          places.add(place);
          return 'seen0';
        },
        seenAs: (list, place) => {
          places.add(place);
          return seen;
        },
        withSeen: () => ({}),
        hintFromPage: () => hint,
        canCheck: () => content,
        whenReady: (doc, callback) => (content ? callback() : waiting.push(callback)),
        styleSignature: () => '',
        look: look ?? (() => {
          calls.push('look');
          return { dark, letGo: () => calls.push('let go') };
        }),
      },
    },
  };
  if (firefox) context.mozInnerScreenX = 0;
  context.window = context.top = context;
  if (frame) Object.assign(context, { top: {}, innerWidth: 300, innerHeight: 200 });
  vm.runInNewContext(source, context);
  const given = [];
  context.sobrio.onSettings((next) => given.push(next));
  if (early) events[early[0]].forEach((listener) => listener({ type: early[0], target: early[1] }));
  await settled();
  return {
    calls, asked, given, places, document, links, observers,
    waits: () => observers.size + ['load', 'readystatechange', 'visibilitychange'].flatMap((type) => [...(events[type] ?? [])]).filter((listener) => !once.has(listener)).length,
    pass: (ms) => { now += ms; },
    paint: () => { painted = true; },
    tell: (type, target, more) => [...(events[type] ?? [])].forEach((listener) => {
      if (once.has(listener)) unlisten(type, listener);
      listener({ type, target, ...more });
    }),
    frame: () => frames.splice(0).forEach((callback) => callback()),
    grow: () => [...observers].forEach((observer) => observer.callback([])),
    ready: () => waiting.splice(0).forEach((callback) => callback()),
    done: () => rendered(rendering = false, true),
    busy: () => rendered(rendering = true),
    slice: () => {
      const wait = beforeSlice();
      return wait ? wait.then(() => calls.push('slice')) : calls.push('slice');
    },
    covered: () => [...nodes].some((node) => node.id === 'sobrio-fallback'),
    cover: () => [...nodes].find((node) => node.id === 'sobrio-fallback')?.textContent,
    first: () => [...nodes][0]?.id,
    change: async (next) => {
      Object.assign(stored, next);
      changed.forEach((listener) => listener(Object.fromEntries(Object.keys(next).map((key) => [key, {}])), 'local'));
      await settled();
    },
  };
}

test('Dark Reader starts with the settings when the stylesheets of the page are in', async () => {
  for (const page of [
    await open(),
    await open({ links: [{ sheet: {} }, { media: 'print' }, { disabled: true }, { href: '' }, { type: 'text/less' }].map((link) => ({ ...LOADING, ...link })) }),
    await open({ readyState: 'complete', links: [{ ...LOADING }] }),
  ]) {
    assert.deepEqual(page.calls, ['run', 'enable']);
    assert.equal(page.waits(), 0);
    assert.equal(page.covered(), false);
  }
});

test('with one still loading its code runs, and it starts once they are all in', async () => {
  const page = await open({ links: [{ ...LOADING }, { ...LOADING, media: 'screen' }] });
  assert.deepEqual(page.calls, ['run']);
  assert.equal(page.covered(), true);
  page.links[0].sheet = {};
  page.tell('load');
  assert.deepEqual(page.calls, ['run']);
  page.links[1].sheet = {};
  page.tell('load');
  assert.deepEqual(page.calls, ['run', 'enable']);
  assert.equal(page.covered(), false);
  assert.equal(page.waits(), 0);
});

test('a frame finds them in before their load events, and goes ahead', async () => {
  const page = await open({ links: [{ ...LOADING }] });
  page.frame();
  page.links[0].sheet = {};
  page.frame();
  assert.deepEqual(page.calls, ['run']); // that frame is painted first
  await settled();
  assert.deepEqual(page.calls, ['run', 'enable']);
  page.frame();
  page.tell('load');
  await settled();
  assert.deepEqual([page.calls, page.waits()], [['run', 'enable'], 0]);
});

test('in Firefox each key is read on its own, and the parser gets a turn before Dark Reader', async () => {
  const start = async (page) => {
    const tasks = [];
    const scheduler = { postTask: async (callback, { priority }) => tasks.push([priority, callback]) };
    const { asked, calls } = await open({ scheduler, ...page });
    const before = [...calls];
    tasks.forEach(([, callback]) => callback());
    return { asked, before, priorities: tasks.map(([priority]) => priority), calls };
  };
  const page = await start({ firefox: true });
  assert.deepEqual(page.asked, ['page', 'seen0']);
  assert.deepEqual([page.before, page.priorities, page.calls], [[], ['user-visible'], ['run', 'enable']]);

  const own = await start({ firefox: true, seen: 'dark', dark: true });
  assert.deepEqual([own.before, own.priorities], [['look', 'let go'], []]);
  for (const other of [{}, { firefox: true, scheduler: undefined }]) { // Chrome, and Firefox before 142
    const { asked, before, priorities } = await start(other);
    assert.deepEqual([asked, before, priorities], [['page,seen0'], ['run', 'enable'], []]);
  }
});

test('in Firefox a slice of Dark Reader comes after a frame, until the page has had three', async () => {
  const page = await open({ firefox: true });
  assert.deepEqual(page.calls, ['run', 'enable']); // the first one does not wait
  page.slice();
  await settled();
  assert.equal(page.calls.length, 2);
  page.frame();
  await settled();
  assert.deepEqual(page.calls, ['run', 'enable', 'slice']);
  page.frame();
  page.frame();
  page.slice();
  assert.equal(page.calls.length, 4);

  const slow = await open({ firefox: true });
  slow.slice();
  await new Promise((resolve) => setTimeout(resolve, 220));
  assert.equal(slow.calls.at(-1), 'slice', 'no frame comes to a tab that goes behind');

  for (const other of [{ firefox: true, readyState: 'complete' }, {}]) {
    const { calls, slice } = await open(other);
    slice();
    assert.equal(calls.at(-1), 'slice');
  }
});

test('on a big page in Firefox the frames that are already coming go before the first slice', async () => {
  const start = async (page) => {
    const opened = await open({ firefox: true, links: [{ ...LOADING }], ...page });
    opened.frame();
    opened.links[0].sheet = {};
    opened.tell('load', opened.links[0]);
    return opened;
  };
  const big = await start({ elements: 2000 });
  big.frame();
  await settled();
  assert.deepEqual(big.calls, ['run']);
  big.frame();
  await settled();
  assert.deepEqual([big.calls, big.waits()], [['run', 'enable'], 0]);

  const late = await start({ elements: 2000 });
  await moment();
  assert.deepEqual(late.calls, ['run', 'enable'], 'a moment and no more');

  assert.deepEqual((await start({})).calls, ['run', 'enable']);
  assert.deepEqual((await start({ elements: 2000, firefox: false })).calls, ['run', 'enable']);
});

test('Firefox draws no frame while stylesheets are on their way: a page without a look is laid out', async () => {
  const page = { firefox: true, readyState: 'interactive', links: [{ ...LOADING }] };
  assert.deepEqual((await open(page)).calls, ['run', 'enable', 'lay out']);
  assert.deepEqual((await open({ ...page, links: [] })).calls, ['run', 'enable']);
  assert.deepEqual((await open({ ...page, seen: null })).calls, ['look', 'run', 'enable', 'let go']);
  assert.deepEqual((await open({ ...page, firefox: false })).calls, ['run', 'enable']);
});

test('on YouTube the scripts of the page go first, or half a second', async () => {
  const page = await open({ hostname: 'www.youtube.com', readyState: 'interactive' });
  assert.deepEqual([page.calls, page.covered()], [['run'], true]);
  page.tell('DOMContentLoaded');
  assert.deepEqual([page.calls, page.covered(), page.waits()], [['run', 'enable'], false, 0]);

  const slow = await open({ hostname: 'www.youtube.com', readyState: 'interactive' });
  await moment();
  assert.deepEqual(slow.calls, ['run']);
  await new Promise((resolve) => setTimeout(resolve, 450));
  assert.deepEqual([slow.calls, slow.waits()], [['run', 'enable'], 0]);
});

test('without a <body> more stylesheets may come: it waits for it', async () => {
  const page = await open({ body: false });
  page.grow(); // the <head>
  assert.deepEqual(page.calls, ['run']);
  page.document.body = {};
  page.grow();
  assert.deepEqual(page.calls, ['run', 'enable']);
});

test('a stylesheet that fails, before the settings came or after, is not waited for', async () => {
  const link = { ...LOADING };
  const page = await open({ links: [link] });
  page.tell('error', link);
  assert.deepEqual(page.calls, ['run', 'enable']);
  assert.equal(page.waits(), 0);

  const early = { ...LOADING };
  assert.deepEqual((await open({ links: [early], early: ['error', early] })).calls, ['run', 'enable']);
});

test('once the page is parsed it starts, and the cover waits for its stylesheets if most are on their way', async () => {
  const three = () => Array.from({ length: 3 }, () => ({ ...LOADING }));
  const page = await open({ links: three() });
  page.document.readyState = 'interactive';
  page.tell('readystatechange');
  assert.deepEqual([page.calls, page.covered(), page.waits()], [['run', 'enable'], true, 0]);
  page.links[0].sheet = {};
  await moment();
  assert.equal(page.covered(), true);
  for (const link of page.links) link.sheet = {};
  await moment();
  assert.equal(page.covered(), false);

  const slow = await open({ readyState: 'interactive', links: three() });
  slow.pass(1000);
  await moment();
  assert.equal(slow.covered(), false, 'a second is enough');

  const late = await open({ readyState: 'interactive', links: [{ ...LOADING }] }); // a script asked for it
  assert.deepEqual([late.calls, late.covered()], [['run', 'enable'], false]);
});

test('in a tab behind it starts once the page has loaded, or as any other if it comes to the front before', async () => {
  const behind = await open({ hidden: true });
  behind.document.readyState = 'interactive';
  behind.tell('readystatechange');
  assert.deepEqual([behind.calls, behind.covered()], [['run'], true]);
  behind.document.readyState = 'complete';
  behind.tell('readystatechange');
  assert.deepEqual([behind.calls, behind.covered(), behind.waits()], [['run', 'enable'], false, 0]);

  const seen = await open({ hidden: true, links: [{ ...LOADING }] });
  seen.document.hidden = false;
  seen.tell('visibilitychange');
  assert.deepEqual(seen.calls, ['run']);
  seen.links[0].sheet = {};
  seen.tell('load');
  assert.deepEqual(seen.calls, ['run', 'enable']);
});

test('dark mode turned off here during the wait: it never starts', async () => {
  const page = await open({ links: [{ ...LOADING }] });
  await page.change({ darkOff: ['example.com'] });
  assert.equal(page.covered(), false);
  page.links[0].sheet = {};
  page.tell('load');
  assert.deepEqual(page.calls, ['run']);

  const back = await open({ links: [{ ...LOADING }] });
  await back.change({ darkOff: ['example.com'] });
  await back.change({ darkOff: [] });
  assert.deepEqual([back.calls, back.covered()], [['run'], true]);
});

test('on paper a page is covered during the wait, but not one known for its own dark theme', async () => {
  const theme = { scheme: 'light', background: '#eef4ff' };
  const paper = await open({ links: [{ ...LOADING }], stored: { theme }, light: true });
  assert.match(paper.cover(), /background-color: #eef4ff/);
  // What the browser draws (scrollbars, controls) is dark under a dark cover, and only there.
  assert.doesNotMatch(paper.cover(), /color-scheme/);
  assert.match((await open({ links: [{ ...LOADING }] })).cover(), /background-color: #000000 .*iframe:not\(#sobrio-fallback\) \{ color-scheme: dark !important; \}/);
  assert.equal((await open({ links: [{ ...LOADING }], stored: { theme }, light: true, seen: 'dark' })).covered(), false);
  assert.equal((await open({ links: [{ ...LOADING }], stored: { theme }, seen: 'dark' })).covered(), false);
});

test('a page never seen gets its first look before Dark Reader, and only one', async () => {
  const light = await open({ seen: null });
  assert.deepEqual(light.calls, ['look', 'run', 'enable', 'let go']);
  assert.equal(light.covered(), false);

  const own = await open({ seen: null, dark: true });
  assert.deepEqual(own.calls, ['look', 'let go']);
  assert.equal(own.covered(), false);
});

test('a first look that fails leaves the page to Dark Reader, not covered', async () => {
  let looks = 0;
  const look = () => {
    if (++looks === 1) throw new Error('no look');
    return { dark: false, letGo() {} };
  };
  const page = await open({ seen: null, look });
  assert.deepEqual([page.calls, page.covered(), looks], [['run', 'enable'], false, 2]);
});

test('without content yet, Dark Reader first and the look when there is some', async () => {
  const page = await open({ seen: null, dark: true, content: false });
  assert.deepEqual(page.calls, ['run', 'enable']);
  page.ready();
  assert.deepEqual(page.calls, ['run', 'enable', 'look', 'let go', 'disable']);
});

test('a site with a dark theme of its own: covered until a look confirms it, and no Dark Reader', async () => {
  const page = await open({ seen: 'dark', dark: true, content: false });
  assert.deepEqual([page.calls, page.covered()], [[], true]);
  page.ready();
  assert.deepEqual([page.calls, page.covered()], [['look', 'let go'], false]);

  const changed = await open({ seen: 'dark', dark: false });
  assert.deepEqual([changed.calls, changed.covered()], [['look', 'let go', 'run', 'enable'], false]);
});

test('a page seen light today is not looked at, unless it says it is dark', async () => {
  assert.deepEqual((await open()).calls, ['run', 'enable']);
  assert.deepEqual((await open({ hint: true, dark: true })).calls, ['look', 'let go']);
});

test('what an iframe finds is kept apart from the pages of its host', async () => {
  const [page, frame] = [await open(), await open({ frame: true })];
  assert.deepEqual([[...page.places], frame.places.size], [['example.com'], 1]);
  assert.notEqual([...frame.places][0], 'example.com');
  assert.deepEqual([...(await open({ frame: true, hostname: '' })).places], ['']);
});

test('Chrome paints nothing until the stylesheets are in: a page parsed before them waits too', async () => {
  const late = () => ({ readyState: 'interactive', links: [{ ...LOADING }], painted: false });
  const page = await open(late());
  assert.deepEqual([page.calls, page.covered()], [['run'], true]);
  page.links[0].sheet = {};
  page.frame();
  await settled();
  assert.deepEqual([page.calls, page.covered()], [['run', 'enable'], false]);

  // It paints without one that a script asked for: no more waiting then. And Firefox never waits.
  const added = await open(late());
  added.paint();
  added.frame();
  await settled();
  assert.deepEqual(added.calls, ['run', 'enable']);
  assert.ok((await open({ ...late(), firefox: true })).calls.includes('enable'));
});

test('the cover is a layer of its own ahead of the page and its layers, also when it goes back on', async () => {
  const page = await open({ sliced: true });
  assert.match(page.cover(), /^@layer sobrio-cover \{ .*background-color: #000000 !important.* \}$/);
  page.done();
  assert.equal(page.covered(), false);
  page.busy();
  assert.deepEqual([page.covered(), page.first()], [true, 'sobrio-fallback']);
  // Where Dark Reader is not expected, or nobody looks, Chrome does without the layer: when one goes, it
  // lays out again.
  const waiting = { links: [{ ...LOADING }] };
  for (const options of [{ ...waiting, seen: 'dark' }, { ...waiting, hidden: true }]) {
    assert.match((await open(options)).cover(), /^html:not\(#sobrio-fallback\), /);
    assert.match((await open({ ...options, firefox: true })).cover(), /^@layer sobrio-cover \{ html/);
  }
  const behind = await open({ ...waiting, hidden: true });
  for (const hidden of [false, true]) { // brought to the front, and left again
    behind.document.hidden = hidden;
    behind.tell('visibilitychange');
    assert.match(behind.cover(), /^@layer sobrio-cover \{ html/);
  }
  await behind.change({ darkPause: 0 }); // written again if it differs
  assert.match(behind.cover(), /^@layer sobrio-cover \{ html/);
});

test('after some slices the cover comes off, or waits a moment for a stylesheet on its way', async () => {
  const page = await open({ sliced: true });
  assert.equal(page.covered(), true);
  page.done();
  assert.equal(page.covered(), false);

  const more = await open({ sliced: true });
  more.links.push({ ...LOADING });
  more.done();
  assert.equal(more.covered(), true);
  await moment();
  assert.equal(more.covered(), false);
});

test('storage that takes long: the defaults go first, and what it says after', async () => {
  const slow = async (options) => {
    let arrive;
    const page = await open({ answer: new Promise((resolve) => { arrive = resolve; }), ...options });
    return { ...page, arrive: () => { arrive(); return settled(); } };
  };
  const page = await slow({ stored: { darkOff: ['example.com'] } });
  assert.deepEqual([page.calls, page.covered()], [[], true]);
  await moment();
  assert.deepEqual([page.calls, page.covered()], [['look', 'run', 'enable', 'let go'], false]);
  await page.arrive();
  assert.deepEqual(page.calls.at(-1), 'disable', 'off here, as the person has it');

  const paper = await slow({ light: true });
  await moment();
  assert.deepEqual([paper.calls, paper.covered()], [[], false], 'with nothing covered there is no hurry');
});

test('storage that takes long: the options of YouTube wait for it', async () => {
  const { YOUTUBE_OFF, DEFAULTS } = settings;
  let arrive;
  const hostname = 'www.youtube.com';
  const page = await open({ hostname, stored: { settings: { youtube: { watchShorts: false } } }, answer: new Promise((resolve) => { arrive = resolve; }) });
  await moment();
  assert.deepEqual(page.given.map(({ youtube }) => youtube), [YOUTUBE_OFF], 'the person may have them off');
  arrive();
  await settled();
  assert.deepEqual([page.given.at(-1).youtube.watchShorts, page.given.at(-1).youtube.hideShorts], [false, true]);
  // Nothing saved yet, which storage says at once: the defaults.
  assert.deepEqual((await open({ hostname })).given.at(-1).youtube, DEFAULTS.youtube);
});

test('in Firefox a page that goes away for good lets go of what Dark Reader knew of it', async () => {
  const hides = async (options, event) => {
    const page = await open({ readyState: 'complete', ...options });
    page.tell('pagehide', undefined, event);
    return page.calls.includes('forget');
  };
  assert.equal(await hides({ firefox: true }, { isTrusted: true, persisted: false }), true);
  assert.equal(await hides({ firefox: true }, { isTrusted: true, persisted: true }), false); // kept for going back
  assert.equal(await hides({ firefox: true }, { isTrusted: false, persisted: false }), false); // the page's own event
  assert.equal(await hides({}, { isTrusted: true, persisted: false }), false); // Chrome's collector does not need it
  assert.equal(await hides({ firefox: true, stored: { settings: { dark: { enabled: false } } } }, { isTrusted: true, persisted: false }), false); // Dark Reader never ran
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// What the patch does inside of Dark Reader, with the real darkreader.js and a page that is only what it
// asks for: rules with their text, as a browser writes them, and a style that takes border apart.
const source = fs.readFileSync(path.join(__dirname, '..', 'darkreader.js'), 'utf8');

function parseDeclarations(text) {
  return text.split(/;\s*/).filter((part) => part.trim()).map((part) => {
    const [, name, value, important] = /^\s*([^:]+):\s*(.*?)\s*(!important)?$/s.exec(part);
    return { name, value, important: Boolean(important) };
  });
}

// One style: what the browser gives for it, with border and background taken apart.
class Style {
  constructor(owner, text) {
    this.owner = owner;
    this.cssText = text;
  }
  set cssText(text) {
    this.owner.asked.push(text);
    this.text = text;
    this.waiting = new Map(); // the shorthands with a var(), whose longhands are empty
    this.list = parseDeclarations(text).flatMap(({ name, value, important }) => {
      const longhands = {
        border: ['border-top-width', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color'],
        'border-top': ['border-top-width', 'border-top-color'],
        'border-inline': ['border-inline-start-width', 'border-inline-start-color', 'border-inline-end-color'],
        'border-inline-start': ['border-inline-start-width', 'border-inline-start-color'],
        background: ['background-image', 'background-color'],
        outline: ['outline-width', 'outline-color'],
      }[name];
      if (!longhands) return [{ name, value, important }];
      if (value.includes('var(')) {
        this.waiting.set(name, value);
        return longhands.map((longhand) => ({ name: longhand, value: '', important }));
      }
      const color = /(#\w+|red|blue|green|inherit)$/.exec(value)?.[0] ?? 'initial';
      return longhands.map((longhand) => ({ name: longhand, value: longhand.endsWith('color') ? color : 'initial', important }));
    });
    for (let i = 0; i < 40; i += 1) delete this[i];
    this.list.forEach(({ name }, i) => { this[i] = name; });
    this.length = this.list.length;
  }
  get cssText() { return this.text; }
  [Symbol.iterator]() { return this.list.map(({ name }) => name)[Symbol.iterator](); }
  getPropertyValue(name) { return this.list.find((one) => one.name === name)?.value ?? this.waiting.get(name) ?? ''; }
  getPropertyPriority(name) { return this.list.find((one) => one.name === name)?.important ? 'important' : ''; }
}

function engine(readyState = 'complete', hidden = false, userAgent = 'test') {
  const asked = []; // every text a style of the engine's own was given
  const page = { asked };
  const watched = []; // what is watched of an element
  const frames = [];
  const timers = [];
  let calls = 0;
  const later = (list) => (callback) => { calls += 1; list.push(Object.assign(() => callback(), { id: calls })); return calls; };
  const never = (list) => (id) => { const i = list.findIndex((one) => one.id === id); if (i >= 0) list.splice(i, 1); };
  const heard = new Set();
  const document = {
    hidden,
    readyState,
    addEventListener(type, listener) { if (type === 'readystatechange') heard.add(listener); },
    removeEventListener(type, listener) { heard.delete(listener); },
    dispatchEvent() {},
    createElementNS: () => ({ style: new Style(page, '') }),
    documentElement: { getAttribute: () => null, style: new Style(page, '') },
    querySelectorAll: () => [],
  };
  const context = vm.createContext({
    console,
    crypto,
    document,
    performance,
    queueMicrotask,
    CSSStyleRule: class {},
    CSSStyleSheet: class {
      constructor() { this.cssRules = []; }
      insertRule(text, index = 0) { this.cssRules.splice(index, 0, { cssText: text }); }
      deleteRule(index) { this.cssRules.splice(index, 1); }
      replaceSync(text) { this.cssRules = sheet(text); }
    },
    fetch: async (url) => ({ text: async () => decodeURIComponent(url.split(',')[1]) }),
    HTMLLinkElement: class {},
    HTMLStyleElement: class {},
    SVGStyleElement: class {},
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(node, options) { watched.push({ ...options, node, callback: this.callback }); }
      disconnect() {}
      takeRecords() { return []; }
    },
    CSS: { escape: (name) => name.replace(/:/g, '\\:'), supports: (condition) => !condition.includes('nothing') },
    Element: class {},
    requestAnimationFrame: later(frames),
    cancelAnimationFrame: never(frames),
    setTimeout: later(timers),
    clearTimeout: never(timers),
    location: { host: 'example.com', hostname: 'example.com', href: 'https://example.com/', origin: 'https://example.com' },
    navigator: { platform: 'Linux', userAgent },
    SVGElement: class {},
    SVGSVGElement: class {},
    SVGTextElement: class {},
    URL,
  });
  vm.runInContext('globalThis.window = globalThis;', context);
  const names = 'addFilterSelector, addReadyStateCompleteListener, attempt, attrObservers, checkImageSelectors, clearDarkValues, createAdoptedStyleSheetOverride, createShadowStaticStyleOverrides, createStyleSheetModifier, deepWatchForInlineStyles, documentIsVisible, findOutside, forget, hasMatch, holdStyle, imageSelectorQueue, isAdoptedSheetReady, letGoLater, manageStyle, modifyBackgroundColor, modifyBorderColor, overrideInlineStyle, parseColorWithCache, readSheet, resetObservers, restoreShadowStaticStyles, runSliced, setFetchMethod, setRenderingListener, shadowRootsWithOverrides, takeSheet, treeObservers, undefinedGroups, variablesStore, isClosed, getDarkMedia, mediaFilterSelectors, getImageSelector';
  const code = source.replace('exports.isRendering = isRendering;', `$& exports.inside = { ${names}, getReading: (rules) => readings.get(rules) };`);
  assert.notEqual(code, source);
  let factory = null;
  context.define = Object.assign((deps, made) => { factory = made; }, { amd: {} });
  vm.runInContext(code, context);
  const exported = {};
  factory(exported);
  const becomes = (state) => {
    document.readyState = state;
    for (const listener of [...heard]) listener();
  };
  return { ...exported.inside, asked, becomes, context, document, frames, timers, watched };
}

// An element with a style attribute, and what the engine writes in it: names and values, in order.
function element(text) {
  const attributes = new Map([['style', text]]);
  const style = new Style({ asked: [] }, text);
  const written = [];
  style.setProperty = (name, value) => {
    written.push(`${name}: ${value}`);
    attributes.set('style', `${attributes.get('style')} ${name}: ${value};`);
    style.cssText = attributes.get('style');
  };
  return {
    style, written, parentNode: {},
    getAttribute: (name) => attributes.get(name) ?? null,
    getAttributeNames: () => [...attributes.keys()],
    hasAttribute: (name) => attributes.has(name),
    matches: () => false,
    removeAttribute: (name) => attributes.delete(name),
    setAttribute: (name, value) => attributes.set(name, value),
  };
}

// Rules as the browser has them. touched: the ones whose style or whose rules somebody asked for.
function sheet(...rules) {
  const touched = [];
  const parentStyleSheet = { rules };
  const list = (items) => Object.assign(items, { item: (i) => items[i] });
  const make = (rule) => {
    if (typeof rule === 'string') {
      const [, selectorText, text] = /^(.*?) \{ ?(.*?) ?\}$/s.exec(rule);
      return {
        type: 1, selectorText, cssText: rule, cssRules: [], parentStyleSheet,
        get style() { touched.push(selectorText); return new Style({ asked: [] }, text); },
      };
    }
    if (!Array.isArray(rule)) return { type: 3, parentStyleSheet, ...rule };
    const [prelude, ...inside] = rule;
    if (inside.length === 0) return { type: 0, cssText: prelude, parentStyleSheet };
    const made = inside.map(make);
    return {
      type: 4, parentStyleSheet, cssText: `${prelude} {\n${made.map((one) => `  ${one.cssText}`).join('\n')}\n}`,
      get cssRules() { touched.push(prelude); return list(made); },
    };
  };
  return Object.assign(list(rules.map(make)), { touched });
}

const run = (steps) => {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
};
// What was read, plain: 'selector: name value !, …', the groups as they come and } where they end.
const plain = ({ entries }) => Array.from(entries, (entry) => {
  if (entry === null) return '}';
  if (typeof entry === 'string') return entry;
  const list = [];
  for (let i = 0; i < entry.list.length; i += 3) list.push(`${entry.list[i].name} ${entry.list[i + 1]}${entry.list[i + 2] ? ' !' : ''}`);
  return `${entry.selectorText}: ${list.join(', ')}`;
});
const read = (...rules) => {
  const inside = engine();
  const list = sheet(...rules);
  return { ...inside, entries: plain(run(inside.readSheet(list))), list, touched: list.touched };
};

test('a rule is read from its text, and only what has to do with colors', () => {
  const { entries, touched } = read(
    '.a { color: red; width: 1px; background-color: rgb(1, 2, 3) !important; }',
    '.b { width: 1px; display: none; }',
    '.c { --size: 1px; fill: var(--size); }',
  );
  assert.deepEqual(entries, [
    '.a: color red, background-color rgb(1, 2, 3) !',
    '.c: --size 1px, fill var(--size)',
  ]);
  assert.deepEqual(touched, [], "the browser's own rules stay untouched");
});

test('strings, addresses, brackets and comments do not cut a declaration', () => {
  const { entries } = read(
    '.a::before { content: "}; color: blue"; color: red; }',
    ".b { --x: 'it\\'s; '; --y: a\\;b; color: red; }",
    '.c { --u: url(data:a;b,}\'); color: red; }',
    '.d { --c: /* ; */ red; color: red; }',
    '.e { --f: calc((1px + 2px) * 3); color: red; }',
    '.f { --s: "a\\\\"; color: red; }',
    '.g { --s: "a\\"; b\\\\\\"; c"; --u: url(a\\)b;c); color: red; }',
  );
  assert.deepEqual(entries, [
    '.a::before: color red',
    ".b: --x 'it\\'s; ', --y a\\;b, color red",
    ".c: --u url(data:a;b,}'), color red",
    '.d: --c /* ; */ red, color red',
    '.e: --f calc((1px + 2px) * 3), color red',
    '.f: --s "a\\\\", color red',
    '.g: --s "a\\"; b\\\\\\"; c", --u url(a\\)b;c), color red',
  ]);
});

test('the rules of a group come from the text of the group', () => {
  const { entries, touched } = read(
    ['@media (min-width: 1px)',
      '.a { color: red; }',
      ['@layer x, y;'],
      ['@supports (display: grid)', '.b[data-x="}"] { color: blue; }', '.md\\:c { width: 1px; }'],
      ['@media print', '.d { color: red; }'],
      ['@keyframes k', 'from { color: red; }', 'to { color: blue; }'],
      ['@layer deep.down', '.e { color: green; }']],
    ['@supports (display: nothing)', '.f { color: red; }'],
    ['@media print, screen', '.g { color: red; }'],
    ['@media print', '.h { color: red; }'],
    ['@container box (min-width: 1px)', '.i { color: red; }'],
  );
  assert.deepEqual(entries, [
    '@media (min-width: 1px)', '.a: color red', '.b[data-x="}"]: color blue', '@layer deep.down', '.e: color green', '}', '}',
    '@media print, screen', '.g: color red', '}',
    '@container box (min-width: 1px)', '.i: color red', '}',
  ]);
  assert.deepEqual(touched, []);
  // A brace too many, and the browser's rule tells.
  const odd = read(['@layer x', '.a[data-x="{"] { color: red; }', '.b { color: red; }']);
  assert.deepEqual(odd.entries, ['@layer x', '.a[data-x="{"]: color red', '.b: color red', '}']);
  assert.deepEqual([...new Set(odd.touched)], ['@layer x', '.a[data-x="{"]']);
});

test("the browser's rule is found by its place, for the few that need it", () => {
  const inside = engine();
  const list = sheet(
    ['@media (min-width: 1px)', ['@layer a, b;'], '.a { color: red; }', ['@layer x', '.b { width: 1px; }', '.c { color: blue; mask: none; }']],
  );
  const [, a, , c] = run(inside.readSheet(list)).entries;
  assert.equal(c.selectorText, '.c');
  assert.equal(c.isMasked, true);
  assert.equal(c.style.getPropertyValue('mask'), 'none');
  assert.equal(a.style.getPropertyValue('color'), 'red');
  assert.ok(a.parentStyleSheet.rules);
  // The page changed the sheet since: nothing, instead of the style of another rule.
  list[0].cssRules.splice(1, 1);
  assert.equal(a.style.length, 0);
});

// Rules with others inside, and declarations of their own after them, which are one more with no selector.
function rule(selectorText, own, ...cssRules) {
  const text = [own, ...cssRules.map((one) => one.cssText)].join(' ');
  return { selectorText, cssText: selectorText ? `${selectorText} { ${text} }` : own, style: new Style({ asked: [] }, own), cssRules };
}
const media = (prelude, ...cssRules) => ({ cssText: `${prelude} {\n${cssRules.map((one) => one.cssText).join('\n')}\n}`, cssRules });
const bare = (own) => rule(undefined, own);

test('a rule with others inside: its declarations, theirs, and those of its own that come after or in a media query', () => {
  const inside = engine();
  const list = [
    rule('.a', 'color: red;',
      rule('& b', 'color: blue;'),
      bare('content: "{"; color: green;'),
      media('@media (min-width: 1px)', bare('background-color: blue;'), rule('&:hover', 'width: 1px; color: red;')),
      media('@media print', bare('color: red;')),
      bare('width: 2px;')),
    '.b { color: red; }',
  ];
  const rules = sheet(...list.slice(1));
  rules.unshift(list[0]);
  assert.deepEqual(plain(run(inside.readSheet(rules))), [
    '.a: color red', '.a', '& b: color blue', '&: color green', '@media (min-width: 1px)', '&: background-color blue', '&:hover: color red', '}', '}',
    '.b: color red',
  ]);
});

test('a rule inside of another waits for its images, and asks for their filter, by its whole selector', () => {
  const inside = engine();
  const list = [rule('.a, .b', 'color: red;',
    rule('& .\\[\\&_c\\]', 'color: red;', media('@media (min-width: 1px)', rule('&[title="&"]:hover', 'color: red;'))),
    bare('color: red;'))];
  const whole = run(inside.readSheet(list)).entries.filter((one) => one?.list).map((one) => one.wholeSelector);
  assert.deepEqual([...whole], ['.a, .b', ':is(.a, .b) .\\[\\&_c\\]', ':is(:is(.a, .b) .\\[\\&_c\\])[title="&"]:hover', ':is(.a, .b)']);
  inside.addFilterSelector(`${whole[3]}, :host(.d), .c`, 'invert');
  assert.deepEqual([...inside.mediaFilterSelectors.get('').invert], [':is(.a, .b)', '.c'], 'not what a component says of itself');
});

test('an imported sheet is read where it is, once; one that is not in yet makes the sheet wait', () => {
  const inside = engine();
  const styleSheet = { cssRules: sheet('.in { color: red; }') };
  const imported = { cssText: '@import url("a.css");', styleSheet };
  const whole = run(inside.readSheet(sheet(imported, imported, '.a { color: blue; }')));
  assert.deepEqual(plain(whole), ['.in: color red', '.a: color blue']);
  assert.equal(whole.hasFailedImport, false);
  const partial = run(inside.readSheet(sheet({ cssText: '@import url("b.css");', styleSheet: null }, '.a { color: blue; }')));
  assert.deepEqual(plain(partial), ['.a: color blue']);
  assert.equal(partial.hasFailedImport, true);
});

test('a CSS-wide keyword given to a variable on :root is no value', () => {
  const { entries } = read(
    ':root { --a: initial; --b: red; }',
    'html, :host { --a: inherit; }',
    '.x { --a: initial; }',
  );
  assert.deepEqual(entries, [':root: --b red', '.x: --a initial']);
});

test('a shorthand is taken apart once for each value, and not with a style of the page', () => {
  const { entries, asked, touched } = read(
    '.a { border: 1px solid red; }',
    '.b { width: 1px; border: 1px solid red !important; }',
    '.c { border: 1px solid blue; }',
    '.d { margin: 0px; padding: 1px 2px; font: 12px a; }',
  );
  const sides = (color, mark = '') => ['top', 'right', 'bottom', 'left'].map((side) => `border-${side}-color ${color}${mark}`).join(', ');
  assert.deepEqual(entries, [`.a: ${sides('red')}`, `.b: ${sides('red', ' !')}`, `.c: ${sides('blue')}`]);
  assert.equal(asked.filter((text) => text === 'border: 1px solid red').length, 1);
  assert.deepEqual(touched, []);
});

test('a shorthand whose text does not say it all: the style of the rule does', () => {
  const { touched } = read(
    '.a { background: url("a.svg") 0% 0% / 10px, linear-gradient(red, rgba(0, 0, 0, 0.5)); }', // background-size: 10px, for both
    '.b { background: rgba(0, 0, 0, 0.5) url("a,b.svg"); }',
    '.c { background: url("a.svg") content-box red; }', // it was only background-origin
    '.d { border-inline: 1px solid red; }', // border-inline-end can be blue
    '.e { border-inline-start: 1px solid red; border-block-color: red blue; }',
    '.f { background: url("a.svg") 0% 0% / 10px, linear-gradient(red, rgba(0, 0, 0, 0.5)) !important; }',
  );
  assert.deepEqual(touched, ['.a', '.c', '.d', '.f']);
});

test('a border by its side and by its direction in the same rule: the style says which goes last', () => {
  const { touched } = read(
    '.a { border-left-color: red; border-inline-start-color: blue; }',
    '.b { border-inline-start-color: blue; }',
    '.c { border-left-color: red; }',
  );
  assert.deepEqual(touched, ['.a']);
});

test('a shorthand with a var() goes before the rest, in the order of Dark Reader', () => {
  const { entries } = read('.a { color: red; border-top: 1px solid var(--a); background: var(--b); outline: var(--c); }');
  assert.deepEqual(entries, ['.a: background var(--b), border-top 1px solid var(--a), outline var(--c), color red']);
});

// A sheet of ours, as the browser keeps it: what goes in, where, and what was asked of it.
function target() {
  const calls = [];
  const make = (text) => {
    if (text.includes('refused')) throw new SyntaxError('no');
    const rule = { text, cssRules: [], insertRule, deleteRule };
    return rule;
  };
  function insertRule(text, index = 0) {
    calls.push(['insert', text, index]);
    this.cssRules.splice(index, 0, make(text));
    return index;
  }
  function deleteRule(index) {
    calls.push(['delete', index]);
    this.cssRules.splice(index, 1);
  }
  return { calls, cssRules: [], insertRule, deleteRule };
}
const theme = {
  mode: 1, brightness: 100, contrast: 100, grayscale: 0, sepia: 0,
  darkSchemeBackgroundColor: '#000000', darkSchemeTextColor: '#e8e6e3',
  lightSchemeBackgroundColor: '#ffffff', lightSchemeTextColor: '#000000',
};
function build(inside, modifier, rules, into, more = {}) {
  modifier.modifySheet({
    sourceCSSRules: rules, theme, ignoreImageAnalysis: [], force: false,
    prepareSheet: (again, length) => { if (into.cssRules.length !== length) into.cssRules.length = 0; return into; },
    isAsyncCancelled: () => false,
    ...more,
  });
}
const texts = ({ cssRules }) => cssRules.map((rule) => (rule.cssRules.length > 0 ? [rule.text, ...texts(rule)] : rule.text));

test('each rule goes in dark, all in one call when none can change later', () => {
  const inside = engine();
  const into = target();
  build(inside, inside.createStyleSheetModifier(), sheet(
    '.a { color: black; width: 1px; }',
    ['@media (min-width: 1px)', '.b { color: black !important; }', ['@layer x', '.c { color: black; }'], ['@layer y', '.d { width: 1px; }']],
    ['@media (min-width: 2px)', '.e { width: 1px; }'],
    '.f { background-color: white; }',
  ), into);
  assert.deepEqual(texts(into), [
    '@media all {\n.a { color: #e8e6e3; }\n@media (min-width: 1px) {\n.b { color: #e8e6e3 !important; }\n@layer x {\n.c { color: #e8e6e3; }\n}\n}\n'
      + '.f { background-color: #000000; }\n}',
  ]);
});

test('a rule with variables is written again in its place when the type of one is found, once', async () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  build(inside, modifier, sheet(
    '.a { color: black; }',
    ['@layer x', '.b { color: black; }', '.theme { --one: white; --two: black; }'],
    '.c { color: black; }',
  ), into);
  const [, layer] = into.cssRules;
  assert.deepEqual(texts(into), [
    '.a { color: #e8e6e3; }',
    ['@layer x {}', '.b { color: #e8e6e3; }', '.theme { }'],
    '.c { color: #e8e6e3; }',
  ]);
  into.calls.length = 0;
  // Another sheet says what they are.
  build(inside, inside.createStyleSheetModifier(), sheet('.d { background-color: var(--one); color: var(--two); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  await null;
  assert.deepEqual(into.calls.map(([call]) => call), ['delete', 'insert']);
  assert.equal(layer.cssRules.length, 2);
  assert.match(layer.cssRules[1].text, /^\.theme \{ --darkreader-bg--one: #000000; --darkreader-text--two: #e8e6e3; \}$/);
  // Out of use, it is not written any more.
  modifier.destroy();
  into.calls.length = 0;
  build(inside, inside.createStyleSheetModifier(), sheet('.d { border-color: var(--one); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  await null;
  assert.deepEqual(into.calls, []);
});

test('a background whose variables nobody declares has the dark version of the color it falls back to', () => {
  const inside = engine();
  const into = target();
  build(inside, inside.createStyleSheetModifier(), sheet(
    '.a { background: var(--one, #ffffff); }',
    '.b { background: var(--one, var(--two, #ffffff)); }',
    '.c { background: var(--one, var(--two, var(--three, rgb(255, 255, 255)))); }',
    '.d { background: var(--one, var(--two)); }',
  ), into);
  const all = texts(into).flat().join('\n');
  for (const rule of [
    '.a { background: var(--one, #000000); }',
    '.b { background: var(--one, var(--two, #000000)); }',
    '.c { background: var(--one, var(--two, var(--three, #000000))); }',
    '.d { }', // it waits to know what they are
  ]) assert.ok(all.includes(rule), all);
});

test('a sheet that changes: only what is not the same goes out and in', async () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  const theme = ['@layer x', '.b { color: black; }', '.theme { --one: white; }'];
  const first = ['.a { color: black; }', '.refused { color: black; }', theme, '.live { --two: black; }', '.z { color: black; }'];
  build(inside, modifier, sheet(...first), into);
  build(inside, modifier, sheet(...first), into);
  const kept = [...into.cssRules];
  assert.equal(kept.length, 4);
  into.calls.length = 0;
  build(inside, modifier, sheet(...first.slice(0, 2), '.new { color: black; }', '.plain { width: 1px; }', ...first.slice(2)), into);
  assert.deepEqual(into.calls, [['insert', '.new { color: #e8e6e3; }', 1]]);
  assert.deepEqual(into.cssRules.filter((rule) => !kept.includes(rule)).length, 1);
  // The live ones are still followed, and where they are now.
  into.calls.length = 0;
  build(inside, inside.createStyleSheetModifier(), sheet('.d { background-color: var(--one); color: var(--two); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  await null;
  assert.deepEqual(into.calls.map(([call, ...rest]) => [call, rest.at(-1)]), [['delete', 1], ['insert', 1], ['delete', 3], ['insert', 3]]);
  assert.equal(into.cssRules[3].text, '.live { --darkreader-text--two: #e8e6e3; }');
  assert.equal(into.cssRules[2].cssRules[1].text, '.theme { --darkreader-bg--one: #000000; }');
  // One less, one other.
  into.calls.length = 0;
  build(inside, modifier, sheet('.a { color: red; }', theme, '.live { --two: black; }', '.z { color: black; }'), into);
  assert.deepEqual(into.calls.map(([call, ...rest]) => [call, rest.at(-1)]), [['delete', 0], ['delete', 0], ['insert', 0]]);
  assert.equal(into.cssRules.length, 4);
});

test('a sheet read again: what is before and after the change is taken as it was, in its new place', () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  const imported = { cssRules: sheet('.in { color: black; }') };
  const list = sheet(
    { cssText: '@import url("a.css");', styleSheet: imported },
    '.a { color: black; }', '.b { color: red; }', ['@media (min-width: 1px)', '.c { color: black; mask: none; }'], '.d { color: blue; }',
  );
  const steps = () => {
    const { entries } = run(inside.readSheet(list));
    build(inside, modifier, list, into);
    return Array.from(entries);
  };
  steps();
  const before = steps();
  const [added] = sheet('.new { color: white; }');
  list.splice(2, 0, added);
  list[1].parentStyleSheet.rules = list;
  imported.cssRules = sheet('.in { color: red; }');
  const after = steps();
  assert.deepEqual(plain({ entries: after }), [
    '.in: color red', '.a: color black', '.new: color white', '.b: color red', '@media (min-width: 1px)', '.c: color black', '}', '.d: color blue',
  ]);
  assert.deepEqual(after.map((entry) => before.includes(entry)), [false, false, false, true, true, true, true, true]);
  assert.deepEqual([after[3], after[5], after[7]].map(({ style }) => style.cssText), ['color: red;', 'color: black; mask: none;', 'color: blue;']);
  assert.equal(texts(into).join('\n').replace(/#\w+/g, '#'), [
    '.in { color: #; }', '.a { color: #; }', '.new { color: #; }', '.b { color: #; }', '@media (min-width: 1px) {', '.c { color: #; }', '}', '.d { color: #; }',
  ].join('\n'));
  // Another theme, and nothing of it stays.
  inside.clearDarkValues();
  assert.equal(steps().some((entry) => entry !== null && typeof entry === 'object' && after.includes(entry)), false);
});

test('a sheet read again: a color made of variables gets the last value declared, not the last one read', () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  const list = sheet('.a { color: rgb(var(--red), 0, 0); }', ':root { --red: 255; }');
  // As a sheet that changes on a page: its variables first.
  const again = () => {
    inside.variablesStore.addRulesForMatching(list);
    inside.variablesStore.matchVariablesAndDependents();
    build(inside, modifier, list, into);
    return texts(into)[0];
  };
  again();
  again();
  assert.equal(again(), '.a { color: #ff1a1a; }');
  list.splice(1, 0, ...sheet('.b { --red: 10; }'));
  assert.equal(again(), '.a { color: #ff1a1a; }');
  list.push(...sheet('.c { --red: 10; }'));
  assert.notEqual(again(), '.a { color: #ff1a1a; }');
});

test('a style is gone through again when its sheet may be another one, not for a class the page gives it', () => {
  const inside = engine();
  const link = { nextElementSibling: null, matches: () => false };
  inside.manageStyle(link, { update() {}, loadingStart() {}, loadingEnd() {} }).watch();
  const [{ attributeFilter, childList, characterData }] = inside.watched;
  for (const name of ['href', 'rel', 'media', 'disabled']) assert.ok(attributeFilter.includes(name), name);
  for (const name of ['class', 'id', 'nonce', 'name']) assert.ok(!attributeFilter.includes(name), name);
  assert.ok(childList && characterData);
});

test('the dark style of a sheet is left alone in its place, and put back when it was moved or emptied', () => {
  const inside = engine();
  const children = [];
  const parentNode = {
    insertBefore(node, next) {
      if (children.includes(node)) children.splice(children.indexOf(node), 1);
      children.splice(next ? children.indexOf(next) : children.length, 0, node);
    },
  };
  const place = {
    parentNode,
    nextElementSibling: null,
    get nextSibling() { return children[children.indexOf(this) + 1] ?? null; },
    get previousSibling() { return children[children.indexOf(this) - 1] ?? null; },
  };
  const made = (more) => Object.assign(Object.create(place), more);
  const cssRules = [];
  const dark = made({
    classList: { add() {} },
    sheet: {
      cssRules,
      insertRule: (text, index = 0) => cssRules.splice(index, 0, { cssText: text }),
      deleteRule: (index) => cssRules.splice(index, 1),
    },
  });
  const style = made({ media: '', sheet: { cssRules: sheet('.a { color: red; }') } });
  children.push(style);
  inside.document.createElement = () => dark;
  let updates = 0;
  const manager = inside.manageStyle(style, { update() { updates += 1; }, loadingStart() {}, loadingEnd() {} });
  manager.render(theme, []);
  assert.deepEqual(children, [style, dark]);
  assert.ok(cssRules.length > 0);
  manager.restore();
  assert.equal(updates, 0);
  children.reverse();
  manager.restore();
  assert.deepEqual(children, [style, dark]);
  assert.equal(updates, 1);
  cssRules.length = 0;
  manager.restore();
  assert.equal(updates, 2);
  // In Firefox its sheet is another, and empty, each time its media changes. It is the same one inside.
  for (let i = 0; i < 3; i += 1) {
    manager.render(theme, []);
    assert.ok(cssRules.length > 0, `after ${i} changes`);
    cssRules.length = 0;
  }
});

test('the dark style is for the screen, and only when the one of the page is', () => {
  const { getDarkMedia } = engine();
  const all = {
    '': 'screen', ' All ': 'screen', screen: 'screen', 'not all': 'not all', 'only screen and (max-width: 768px)': 'only screen and (max-width: 768px)',
    'all and (min-width: 1px)': 'screen and (min-width: 1px)', '(min-width: 1px)': 'screen and ((min-width: 1px))', 'not (hover)': 'screen and (not (hover))',
    'print, (min-width: 1px) or (hover)': 'not all, screen and ((min-width: 1px) or (hover))', 'not print': 'not print',
  };
  for (const [media, dark] of Object.entries(all)) assert.equal(getDarkMedia(media), dark, media);
});

test('a link with another address is read when its new sheet is here, also one that only its text can tell', async () => {
  const { context, document, manageStyle, watched } = engine();
  document.createElement = () => ({}); // for a link that says where another one leads to
  const heard = new Map();
  const link = Object.assign(new context.HTMLLinkElement(), {
    localName: 'link',
    media: '',
    href: 'https://example.com/1.css',
    sheet: { href: 'https://example.com/1.css', cssRules: sheet('.a { color: red; }') },
    addEventListener: (type, listener) => heard.set(type, listener),
    removeEventListener: (type) => heard.delete(type),
  });
  let updates = 0;
  const manager = manageStyle(link, { update() { updates += 1; }, loadingStart() {}, loadingEnd() {} });
  const color = () => manager.details({ secondRound: true }).rules[0].cssText;
  manager.watch();
  assert.equal(heard.size, 0);
  link.href = `data:text/css,${encodeURIComponent('.a { color: blue; }')}`;
  watched.at(-1).callback([{ attributeName: 'href' }]);
  assert.equal(color(), '.a { color: red; }');
  updates = 0;
  // From another site: the browser does not let its rules be read.
  link.sheet = { href: link.href, get cssRules() { throw new Error('not allowed'); } };
  heard.get('load')();
  assert.equal(updates, 0);
  await new Promise((done) => { setTimeout(done, 20); });
  assert.equal(updates, 1);
  assert.equal(color(), '.a { color: blue; }');
  // On its way when Dark Reader starts, or starts again: heard as well, and only by the one that is there.
  link.href = 'https://example.com/3.css';
  let read = 0;
  const another = () => manageStyle(link, { update() { read += 1; }, loadingStart() {}, loadingEnd() {} });
  const next = another();
  next.watch();
  assert.equal(heard.size, 1);
  next.destroy();
  assert.equal(heard.size, 0);
  // Without a sheet, as one that has not come and one that was moved: read once when it is here.
  link.sheet = null;
  const last = another();
  last.watch();
  const wait = heard.get('load');
  last.details({ secondRound: false });
  link.sheet = { href: link.href, cssRules: sheet('.a { color: green; }') };
  wait();
  heard.get('load')();
  await new Promise((done) => { setTimeout(done, 20); });
  assert.equal(read, 1);
});

test('a style that fails is left as it is, and does not stop the ones that follow', () => {
  const inside = engine();
  const told = [];
  const { warn } = console;
  console.warn = (...args) => told.push(args);
  try {
    run(inside.attempt((function* fails() { yield; throw new Error('no'); })()));
  } finally {
    console.warn = warn;
  }
  assert.equal(told.length, 1);
});

test('work that takes longer than one go: its sheets stay off, and who covers the page is told, until it is done', () => {
  const inside = engine();
  const told = [];
  inside.setRenderingListener((...args) => told.push(args));
  const styles = [{ sheet: { disabled: false } }, { sheet: { disabled: false } }];
  const off = () => styles.map(({ sheet }) => sheet.disabled);
  const seen = [];
  inside.runSliced(function* work() {
    inside.holdStyle(styles[0]);
    const end = Date.now() + 120;
    while (Date.now() < end);
    yield;
    inside.holdStyle(styles[1]);
    seen.push(off());
  }, true);
  assert.deepEqual(off(), [true, false]);
  assert.deepEqual(told, [[true, false]]);
  inside.timers.pop()();
  assert.deepEqual(seen, [[true, true]]);
  assert.deepEqual(off(), [false, false]);
  assert.deepEqual(told, [[true, false], [false, true]]);
});

test('a tab that loads behind is gone through as the one in view', () => {
  assert.equal(engine('complete', true).documentIsVisible(), true);
});

test('a class that changes high up in a page: only the images that wait for it are looked for, the rest once and later', () => {
  const inside = engine();
  const found = [];
  const waiting = ['.a', '.on .b', '.md\\:c', '.d[open]', '.e:hover', '[class*="f-"] .f'];
  waiting.forEach((selector) => inside.imageSelectorQueue.set(selector, [() => found.push(selector)]));
  const node = (count, classes, matching) => ({
    asked: [],
    classList: classes,
    firstElementChild: {},
    getElementsByTagName: () => Array(count).fill({}),
    querySelector(selector) {
      this.asked.push(selector);
      return matching.includes(selector) ? {} : null;
    },
  });
  // What a page brings is asked for all of them in one go.
  const added = node(3, [], []);
  inside.checkImageSelectors(added);
  assert.deepEqual(added.asked, [waiting.join(', ')]);
  const [{ attributeOldValue, callback }] = inside.watched;
  assert.ok(attributeOldValue);
  const change = (target, oldValue) => {
    callback([{ target, oldValue }]);
    assert.equal(inside.frames.length, 1);
    inside.frames.pop()();
  };
  // Its root: the ones that name the class.
  const root = node(501, ['on', 'x'], ['.on .b', '.e:hover']);
  change(root, 'x');
  assert.deepEqual(root.asked, ['.on .b', '[class*="f-"] .f']);
  assert.deepEqual(found, ['.on .b']);
  change(node(501, ['x'], ['.md\\:c']), 'x md:c');
  assert.deepEqual(found, ['.on .b', '.md\\:c']);
  // The ones that ask for more, once for both changes.
  assert.equal(inside.timers.length, 1);
  const page = Object.assign(inside.document, node(501, [], ['.e:hover']));
  inside.timers.pop()();
  assert.deepEqual(page.asked, ['.d[open]', '.e:hover', '[class*="f-"] .f']);
  assert.deepEqual(found, ['.on .b', '.md\\:c', '.e:hover']);
  // A small part of the page: all, as ever.
  const part = node(500, ['x'], ['.a, .d[open], [class*="f-"] .f', '.a']);
  change(part, null);
  assert.deepEqual(part.asked, ['.a, .d[open], [class*="f-"] .f', '.a', '.d[open]', '[class*="f-"] .f']);
  assert.deepEqual(found.at(-1), '.a');
  assert.equal(inside.timers.length, 0);
  // And a page that changes whole: one selector at a time, which is what a browser finds at once.
  inside.imageSelectorQueue.set('.g, .h:is(.i, .j) .k', [() => found.push('.g')]);
  const whole = node(501, [], ['.h:is(.i, .j) .k']);
  const { querySelector } = whole;
  whole.querySelector = (selector) => querySelector.call(whole, selector.trim());
  inside.checkImageSelectors(whole);
  assert.deepEqual(whole.asked, ['.d[open]', '[class*="f-"] .f', '.g', '.h:is(.i, .j) .k']);
  assert.deepEqual(found.at(-1), '.g');
});

test('an image is asked for by parts: the element that has its ::before or the like, whatever its state is', () => {
  const { hasMatch, getImageSelector } = engine();
  const asked = [];
  const root = { querySelector: (selector) => { asked.push(selector); return selector === '*' ? {} : null; } };
  assert.equal(hasMatch(root, '.a, .b:is(.c, .d)'), false);
  assert.deepEqual(asked, ['.a', '.b:is(.c, .d)']);
  const all = {
    '::before, .a::after:hover, .a > ::marker, .a ::before, b::part(c), :is(::before)': '*, .a, .a > *, .a *, b, :is(*)',
    ':checked, input:checked + .a, .a:focus-within .b:enabled:hover': '*, input + .a, .a .b',
    '[aria-expanded="true"][data-x="a\\"]b"] > .a::after, details[open] > summary': '* > .a, details > summary',
    '.a:not(:hover):not(:is(.b:nth-child(2n + 1), .c)) .d, .a:has(> :checked), :is(:hover, .a:focus)': '.a .d, .a, :is(*, .a)',
    ':not([title=")"]) .a:has(.b\\)), .a\\:not(b)': '* .a, .a\\:not(b)',
    '.hover\\:a:hover, .data-\\[open\\]\\:a[data-open]': '.hover\\:a, .data-\\[open\\]\\:a',
    '.a:first-child, a[href$=".pdf"], .a:nth-child(2n + 1), .a:open-soon': '.a:first-child, a[href$=".pdf"], .a:nth-child(2n + 1), .a:open-soon',
  };
  const icon = 'data:image/svg+xml,';
  for (const [selector, asked] of Object.entries(all)) assert.equal(getImageSelector(selector, icon), asked);
  assert.equal(getImageSelector('.a:hover::before', icon), '.a');
  assert.equal(getImageSelector('.a:hover::before', 'https://example.com/icon.svg'), '.a:hover');
  assert.equal(hasMatch(root, getImageSelector('.a, ::before', icon)), true);
  // The element of a component is not inside of it: what is for it was never found.
  assert.equal(hasMatch(root, '.a, :host(.open)'), true);
});

test('an image waits for a class that changes inside of a component too, also of one that comes later', () => {
  const inside = engine();
  inside.document.createElement = () => ({ classList: { add() {} } });
  const component = () => ({ firstChild: null, insertBefore() {}, querySelector: () => null });
  const [first, second] = [component(), component()];
  inside.createShadowStaticStyleOverrides(first);
  assert.equal(inside.watched.length, 0, 'none waits yet');
  let found = 0;
  inside.imageSelectorQueue.set('.on', [() => { found += 1; }]);
  inside.checkImageSelectors({ querySelector: () => null });
  inside.createShadowStaticStyleOverrides(second);
  assert.deepEqual(inside.watched.map(({ node }) => node), [inside.document.documentElement, first, second]);
  const changed = { nodeType: 1, matches: (selector) => selector === '.on', querySelector: () => null };
  inside.watched[2].callback([{ target: changed, oldValue: '' }]);
  inside.frames.pop()();
  assert.equal(found, 1);
});

test('two rules with the same image, and it can not be read: both have the one of the page', async () => {
  const inside = engine();
  const into = target();
  inside.document.querySelector = () => ({});
  inside.document.createElement = () => ({}); // the <a> that addresses go through
  let asked = 0;
  inside.setFetchMethod(async () => { asked += 1; throw new Error('no'); });
  build(inside, inside.createStyleSheetModifier(), sheet(
    '.a { --icon: url("https://img.example.org/a.svg"); }',
    '.b { --icon: url("https://img.example.org/a.svg"); }',
  ), into);
  assert.deepEqual(texts(into), ['.a { }', '.b { }']);
  await new Promise(setImmediate);
  inside.frames.splice(0).forEach((frame) => frame());
  assert.equal(asked, 1);
  assert.deepEqual(texts(into), ['.a', '.b'].map((name) => `${name} { --darkreader-bgimg--icon: url("https://img.example.org/a.svg"); }`));
});

test('two rules that only differ in a variable nobody uses yet are not the same one', async () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  const first = [':root { --one: red; }', '.a { color: black; }'];
  build(inside, modifier, sheet(...first), into);
  build(inside, modifier, sheet(...first), into);
  build(inside, modifier, sheet(':root { --one: black; }', ...first), into);
  assert.deepEqual(texts(into), [':root { }', ':root { }', '.a { color: #e8e6e3; }']);
  build(inside, inside.createStyleSheetModifier(), sheet('.d { color: var(--one); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  await null;
  assert.deepEqual(texts(into), [
    ':root { --darkreader-text--one: #e8e6e3; }', ':root { --darkreader-text--one: #ff1a1a; }', '.a { color: #e8e6e3; }',
  ]);
});

test('a sheet built again with nothing new in it is left as it is', () => {
  const inside = engine();
  const into = target();
  const modifier = inside.createStyleSheetModifier();
  const rules = () => sheet('.a { color: black; }', ['@media screen', '.b { color: black; }']);
  build(inside, modifier, rules(), into);
  build(inside, modifier, rules(), into); // the first time again, it learns the text
  into.calls.length = 0;
  build(inside, modifier, rules(), into);
  assert.deepEqual(into.calls, []);
  build(inside, modifier, rules(), into, { force: true });
  assert.equal(into.calls.length, 2);
  build(inside, modifier, sheet('.a { color: white; }'), into);
  assert.equal(into.cssRules.length, 1);
});

test('a value is made dark once for each thing that is done with it, and again for another theme', () => {
  const inside = engine();
  const into = target();
  const rules = () => sheet('.a { color: black; background-color: black; border-top-color: black; }');
  build(inside, inside.createStyleSheetModifier(), rules(), into);
  const [first] = texts(into);
  assert.match(first, /color: #e8e6e3; background-color: #\w+; border-top-color: #\w+;/);
  inside.clearDarkValues();
  const other = target();
  build(inside, inside.createStyleSheetModifier(), rules(), other, { theme: { ...theme, darkSchemeTextColor: '#ffffff' } });
  assert.match(texts(other)[0], /^\.a \{ color: #ffffff;/);
});

test('in light mode a gray takes the tint of the paper and no more of it, and white is the paper', () => {
  const inside = engine();
  const paper = { ...theme, mode: 0, lightSchemeBackgroundColor: '#eef4ff', lightSchemeTextColor: '#1a1a2e' };
  const made = (modify, color) => modify(inside.parseColorWithCache(color), paper);
  const [r, g, b] = made(inside.modifyBorderColor, '#a2a9b1').match(/[0-9a-f]{2}/g).map((part) => parseInt(part, 16));
  assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 0xff - 0xee, `${[r, g, b]}`);
  assert.equal(made(inside.modifyBackgroundColor, '#ffffff'), '#eef4ff');
});

test('what waits for the page to load gets its turn, also when Dark Reader starts with the page parsed', () => {
  for (const state of ['loading', 'interactive', 'complete']) {
    const { addReadyStateCompleteListener, becomes } = engine(state);
    let calls = 0;
    addReadyStateCompleteListener(() => { calls += 1; });
    if (state === 'loading') becomes('interactive');
    assert.equal(calls, state === 'complete' ? 1 : 0);
    becomes('complete');
    assert.equal(calls, 1, state);
  }
});

test('a color read from the canvas is not mixed with the one before it', () => {
  const inside = engine();
  const colors = { 'oklch(0.3 0.1 20)': [90, 20, 30, 255], 'oklch(1 0 0 / 50%)': [255, 255, 255, 128] };
  let pixel = [0, 0, 0, 0];
  let style = '#000000';
  const context = {
    get fillStyle() { return style; },
    set fillStyle(text) { if (text in colors || text.startsWith('#')) style = text; }, // it keeps the last one it took
    clearRect() { pixel = [0, 0, 0, 0]; },
    fillRect() { // what lets through leaves what is under it
      const over = colors[this.fillStyle];
      const alpha = over[3] / 255;
      const under = pixel[3] / 255 * (1 - alpha);
      const both = alpha + under;
      pixel = [0, 1, 2].map((i) => Math.round((over[i] * alpha + pixel[i] * under) / both)).concat(Math.round(both * 255));
    },
    getImageData: () => ({ data: pixel }),
  };
  inside.document.createElement = () => ({ getContext: () => context });
  assert.deepEqual({ ...inside.parseColorWithCache('oklch(0.3 0.1 20)') }, { r: 90, g: 20, b: 30, a: 1 });
  assert.deepEqual({ ...inside.parseColorWithCache('oklch(1 0 0 / 50%)') }, { r: 255, g: 255, b: 255, a: 0.5 });
  assert.equal(inside.parseColorWithCache('oklch(what 0 0)'), null);
});

test('what a variable is does not depend on the order in which the page tells it', () => {
  const inside = engine();
  const orders = (list) => (list.length < 2 ? [list] : list.flatMap((one, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [one, ...rest])));
  const known = (rules, list) => {
    const into = target();
    inside.variablesStore.clear();
    inside.clearDarkValues();
    build(inside, inside.createStyleSheetModifier(), sheet(...rules), into);
    inside.variablesStore.matchVariablesAndDependents();
    return list.map((name) => inside.variablesStore.varTypes.get(name) ?? 0).join();
  };
  // One made of another, made of another: each is a color of text, down to the last one.
  const chain = ['.a { --d: red; }', '.a { --c: var(--d); }', '.a { --b: var(--c); }', '.a { --a: var(--b); }', '.b { color: var(--a); }'];
  assert.deepEqual([...new Set(orders(chain).map((rules) => known(rules, ['--a', '--b', '--c', '--d'])))], ['2,2,2,2']);
  // Behind one thing, and the text of another. As a background it was forgotten if its value came last.
  const both = ['.a { background: var(--a); }', '.b { color: var(--a); }', '.c { border: 1px solid var(--a); }', '.a { --a: white; }'];
  assert.deepEqual([...new Set(orders(both).map((rules) => known(rules, ['--a'])))], ['7']);
  // In a circle there is an end too.
  assert.equal(known(['.a { --a: var(--b); }', '.a { --b: var(--a); }', '.b { color: var(--a); }'], ['--a', '--b']), '2,2');
});

test('a variable declared in a style attribute gets its dark value when a later sheet tells what it is for', () => {
  const inside = engine();
  const [toned, other, plainOne] = [element('--tone: white; --size: 1px;'), element('--other: white;'), element('width: 1px;')];
  inside.document.querySelectorAll = () => [toned, other];
  inside.treeObservers.set(inside.document, { disconnect() {} });
  for (const one of [toned, other, plainOne]) inside.overrideInlineStyle(one, theme, [], []);
  inside.variablesStore.matchVariablesAndDependents();
  assert.deepEqual([...toned.written, ...other.written, ...plainOne.written], []);
  build(inside, inside.createStyleSheetModifier(), sheet('.a { background-color: var(--tone); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  assert.deepEqual(toned.written, ['--darkreader-bg--tone: #000000']);
  assert.deepEqual(other.written, []);
  // Another use of it, another value; what it had stays as it was.
  build(inside, inside.createStyleSheetModifier(), sheet('.b { color: var(--tone); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  assert.equal(toned.getAttribute('style').match(/--darkreader-bg--tone/g).length >= 1, true);
  assert.ok(toned.written.some((one) => one.startsWith('--darkreader-text--tone: ')));
});

test('a shadow whose last color can not be read keeps its end, and the rule what comes after it', () => {
  const inside = engine();
  const into = target();
  const list = sheet(
    '.a { box-shadow: 0 1px 2px #ddd, inset 0 0 0 var(--wide, var(--none, 1px)) var(--tone); color: red; }',
    '.b { box-shadow: 0 0 1px red, currentcolor 0px 1px 2px inset; color: red; }',
    '.c { color: red; }',
  );
  build(inside, inside.createStyleSheetModifier(), list, into);
  const all = texts(into).flat(9).join('\n');
  assert.ok(all.includes('.a { box-shadow: 0 1px 2px #1b1b1b, inset 0 0 0 var(--darkreader-bg--wide, var(--darkreader-bg--none, 1px)) var(--darkreader-bg--tone); color: #ff1a1a; }'), all);
  assert.ok(all.includes('.b { box-shadow: 0 0 1px #cc0000, currentcolor 0px 1px 2px inset; color: #ff1a1a; }'), all);
  assert.ok(all.includes('.c { color: #ff1a1a; }'), all);
});

test('the stops of a gradient end at a comma, and its colors at a space, outside of any parentheses', () => {
  const inside = engine();
  const dark = (value) => {
    const into = target();
    build(inside, inside.createStyleSheetModifier(), sheet(`.a { background-image: ${value}; }`), into);
    return texts(into).flat(9).join('\n').replace(/^\.a { background-image: (.*); }$/, '$1');
  };
  assert.equal(dark('linear-gradient(90deg, red, rgba(255, 255, 255, 0.5) 20%)'), 'linear-gradient(90deg, #cc0000, rgba(0, 0, 0, 0.5) 20%)');
  assert.equal(dark('linear-gradient(rgb(255, 255, 255) calc(100% - 10px), red)'), 'linear-gradient(#000000 calc(100% - 10px), #cc0000)');
  assert.equal(dark('linear-gradient(rgb(255, 255, 255) 0% 50%, red)'), 'linear-gradient(#000000 0% 50%, #cc0000)');
  assert.equal(dark('radial-gradient(circle at calc(1px + (2px * (3 + 1))) 0px, red, blue)'), 'radial-gradient(circle at calc(1px + (2px * (3 + 1))) 0px, #cc0000, #0000cc)');
});

test('a value that is not well closed would take the rules after it', () => {
  const { isClosed } = engine();
  for (const good of ['red', '#fff', 'rgb(1, 2, 3)', 'var(--a, var(--b))', 'url("a(b.png")', "url('a)b\\')')", '"("']) assert.equal(isClosed(good), true, good);
  for (const bad of ['rgb(1, 2, 3', 'var(--a, var(--b)', 'a)', ')(', 'url("a.png)', '"']) assert.equal(isClosed(bad), false, bad);
});

test('a variable that a style attribute asks for, and only later it is known to be a color', () => {
  const inside = engine();
  const [behind, shadow] = [element('background: var(--tone, #eee);'), element('box-shadow: 0 0 1px var(--tone);')];
  inside.document.querySelectorAll = () => [behind, shadow];
  inside.treeObservers.set(inside.document, { disconnect() {} });
  build(inside, inside.createStyleSheetModifier(), sheet('.a { --tone: white; }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  for (const one of [behind, shadow]) inside.overrideInlineStyle(one, theme, [], []);
  // Nothing in the sheets asks for it: those styles are what says that it is behind the text.
  inside.variablesStore.matchVariablesAndDependents();
  assert.equal(behind.written.at(-1), '--darkreader-inline-bg: var(--darkreader-bg--tone, #0e0e0e)');
  assert.equal(shadow.written.at(-1), '--darkreader-inline-boxshadow: 0 0 1px var(--darkreader-bg--tone)');
  const times = behind.written.length;
  inside.variablesStore.matchVariablesAndDependents();
  assert.equal(behind.written.length, times);
});

test('the mark of a shorthand goes when the style no longer has it', () => {
  const inside = engine();
  build(inside, inside.createStyleSheetModifier(), sheet('.a { --tone: white; background-color: var(--tone); }'), target());
  inside.variablesStore.matchVariablesAndDependents();
  const one = element('background: var(--tone); border-top: 1px solid var(--tone);');
  const marks = () => one.getAttributeNames().filter((name) => name.startsWith('data-darkreader'));
  inside.overrideInlineStyle(one, theme, [], []);
  assert.deepEqual(marks(), ['data-darkreader-inline-bg', 'data-darkreader-inline-border-top-short']);
  one.setAttribute('style', 'border-top: 1px solid var(--tone);');
  one.style.cssText = one.getAttribute('style');
  inside.overrideInlineStyle(one, theme, [], []);
  assert.deepEqual(marks(), ['data-darkreader-inline-border-top-short'], 'the background is again the one its class gives it');
});

test('an element that a script moves is written again only when its colors change', () => {
  const inside = engine();
  const one = element('color: white; transform: translateX(1px);');
  const change = (from, to) => {
    one.setAttribute('style', one.getAttribute('style').replace(from, to));
    one.style.cssText = one.getAttribute('style');
    const before = one.written.length;
    inside.overrideInlineStyle(one, theme, [], []);
    return one.written.slice(before).map((text) => text.split(':')[0]);
  };
  assert.deepEqual(change('1px', '2px'), ['--darkreader-inline-color']);
  assert.deepEqual(change('2px', '3px'), []);
  assert.deepEqual(change('color: white', 'color: blue'), ['--darkreader-inline-color']);
  // The browser looks for the variables of the page in it: with only ours, there is nothing to look for.
  assert.equal(inside.variablesStore.inlineStyleQueue.length, 0);
  // Of one that says nothing of colors, nothing else is looked at.
  const still = Object.defineProperty(element('width: 1px; transform: none;'), 'style', { get: () => assert.fail('read') });
  inside.overrideInlineStyle(still, theme, [], []);
});

test('a number that a page keeps on its root does not write the dark rule of the root again', () => {
  const inside = engine();
  const { variablesStore, document } = inside;
  const root = document.documentElement;
  build(inside, inside.createStyleSheetModifier(), sheet('p { color: var(--ink); width: var(--seen); }'), target());
  const style = { sheet: target() };
  const put = (text) => {
    root.style.cssText = text;
    root.getAttribute = () => text;
    style.sheet.calls.length = 0;
    variablesStore.addInlineStyleForMatching(root.style);
    variablesStore.matchVariablesAndDependents();
    variablesStore.putRootVars(style, theme);
    return style.sheet.calls.map(([call]) => call).join(' ');
  };
  assert.equal(put('--ink: #aa0000; --seen: 1px;'), 'insert');
  assert.match(style.sheet.cssRules[0].text, /--darkreader-text--ink: /);
  assert.equal(put('--ink: #aa0000; --seen: 2px;'), '');
  assert.equal(put('--ink: #0000aa; --seen: 2px;'), 'delete insert');
  // One that lost its rule gets it again.
  style.sheet.deleteRule(0);
  assert.equal(put('--ink: #0000aa; --seen: 3px;'), 'insert');
});

test('inline styles: every element that changes in a frame is looked at, before the page is painted', () => {
  const inside = engine();
  const seen = [];
  inside.deepWatchForInlineStyles(inside.document, (target) => seen.push(target), () => {});
  const { attributeFilter, callback } = inside.watched.find((one) => one.attributes);
  assert.ok(attributeFilter.includes('style') && !attributeFilter.some((name) => name.includes('darkreader')));
  const change = (...targets) => callback(targets.map((target) => ({ target, attributeName: 'style' })));
  change('a');
  change('b', 'c');
  change('d', 'c');
  assert.deepEqual(seen, ['a']);
  inside.frames.shift()();
  assert.deepEqual(seen, ['a', 'b', 'c', 'd']);
  // However many times something moves, the next one does not wait.
  for (let i = 0; i < 200; i += 1) {
    change('moved');
    inside.frames.shift()();
  }
  change('e');
  assert.equal(seen.at(-1), 'e');
  // A tab that is behind has no frames, and what waits keeps its elements.
  change('f');
  assert.equal(seen.at(-1), 'e');
  assert.equal(inside.timers.length, 1);
  inside.timers.pop()();
  assert.equal(seen.at(-1), 'f');
  assert.deepEqual([inside.frames.length, inside.timers.length], [0, 0]);
});

test('what the page took out is let go a while after, and what is in it stays', () => {
  const inside = engine();
  inside.resetObservers();
  const [gone, here] = [{ isConnected: false, host: {} }, { isConnected: true, host: {} }];
  const stopped = [];
  for (const root of [gone, here]) {
    inside.shadowRootsWithOverrides.add(root);
    inside.treeObservers.set(root, { disconnect: () => stopped.push(root) });
    inside.attrObservers.set(root, { disconnect: () => stopped.push(root) });
  }
  const waits = ({ isConnected }) => Object.assign(() => {}, { isCancelled: () => !isConnected });
  inside.undefinedGroups.set('app-item', new Set([gone, here]));
  const [dropped, kept] = [waits(gone), waits(here)];
  inside.imageSelectorQueue.set('.a', [dropped]).set('.b', [dropped, kept]);
  inside.variablesStore.typeChangeSubscriptions.set('--x', new Set([dropped, kept]));
  inside.letGoLater();
  inside.letGoLater();
  assert.equal(inside.timers.length, 1);
  inside.timers.pop()();
  assert.deepEqual(stopped, [gone, gone]);
  for (const list of [inside.shadowRootsWithOverrides, inside.treeObservers, inside.attrObservers, inside.undefinedGroups.get('app-item')]) {
    assert.deepEqual([...list.keys()], [here]);
  }
  assert.deepEqual([...inside.imageSelectorQueue].map(([selector, all]) => [selector, ...all]), [['.b', kept]]);
  assert.deepEqual([...inside.variablesStore.typeChangeSubscriptions.get('--x')], [kept]);
});

test('a page that goes away for good: nothing is kept of its variables, nor of its sheets', () => {
  const inside = engine();
  const { variablesStore } = inside;
  const modifier = inside.createStyleSheetModifier();
  const rules = sheet('.a { --one: white; }', '.b { color: var(--one); }');
  build(inside, modifier, rules, target());
  build(inside, modifier, rules, target()); // the second time, what was read is kept
  variablesStore.matchVariablesAndDependents();
  const kept = () => Object.values(variablesStore).reduce((sum, all) => sum + (all?.size ?? 0), 0);
  assert.ok(kept() > 0);
  assert.ok(inside.getReading(rules));
  inside.forget();
  assert.equal(kept(), 0);
  assert.equal(inside.getReading(rules), undefined);
});

test('a sheet that components share is built once, again when it changes, and again when nobody was there to hear', async () => {
  const inside = engine();
  let builds = 0;
  let look = theme;
  const shared = { rules: sheet('.a { color: red; }'), get cssRules() { return this.rules; } };
  const component = (...sheets) => {
    const listeners = new Map();
    const node = {
      adoptedStyleSheets: sheets,
      addEventListener: (type, listener) => listeners.set(type, listener),
      removeEventListener: (type) => listeners.delete(type),
      tell: (what) => listeners.get(`__darkreader__${what}`)?.({ type: `__darkreader__${what}` }),
    };
    node.manager = inside.createAdoptedStyleSheetOverride(node);
    node.render = () => {
      if (node.adoptedStyleSheets.includes(shared) && !inside.isAdoptedSheetReady(shared)) builds += 1;
      node.manager.render(look, []);
    };
    node.render();
    node.manager.watch(node.render);
    return node;
  };
  const dark = (node) => node.adoptedStyleSheets[node.adoptedStyleSheets.indexOf(shared) + 1].cssRules.map((rule) => rule.cssText).join();
  const heard = () => new Promise((done) => { setImmediate(done); });
  const one = component(shared), two = component(shared);
  assert.equal(builds, 1);
  assert.equal(one.adoptedStyleSheets[1], two.adoptedStyleSheets[1]);
  const before = dark(one);
  shared.rules = sheet('.a { color: blue; }');
  for (const node of [one, two]) node.tell('adoptedStyleSheetChange');
  await heard();
  assert.equal(builds, 2, 'once for both');
  assert.notEqual(dark(two), before);
  one.adoptedStyleSheets = [{ cssRules: sheet('.b { color: red; }') }, shared];
  one.tell('adoptedStyleSheetsChange');
  await heard();
  assert.equal(builds, 2, 'another one came, and this one is as it was');
  assert.equal(dark(one), dark(two));
  // Nobody has it now, and it changes: the next component cannot take it as it was left.
  for (const node of [one, two]) {
    node.adoptedStyleSheets = [];
    node.tell('adoptedStyleSheetsChange');
  }
  await heard();
  shared.rules = sheet('.a { color: red; }');
  assert.equal(dark(component(shared)), before);
  assert.equal(builds, 3);
  // The same when the ones that had it were let go.
  const three = component(shared);
  assert.equal(builds, 3);
  three.manager.stop();
  shared.rules = sheet('.a { color: blue; }');
  assert.notEqual(dark(component(shared)), before);
  assert.equal(builds, 4);
  // And with another theme, which starts with the last one taken out.
  const four = component(shared);
  assert.equal(builds, 4);
  const last = dark(four);
  for (const node of [one, two, four]) node.manager.destroy();
  inside.clearDarkValues();
  look = { ...theme, brightness: 50 };
  assert.notEqual(dark(component(shared)), last);
});

test('Firefox: the sheets of a component are another list after a change in a dark one', async () => {
  const setUp = (browser) => {
    const inside = engine('complete', false, browser);
    const shared = { cssRules: sheet('.a { --one: white; }') };
    const take = (node, sheets) => {
      // As in the browser, where nothing can be put past the end.
      const adoptedStyleSheets = new Proxy(sheets, {
        set: (list, at, value) => (at === 'length' || Number(at) <= list.length) && Reflect.set(list, at, value),
      });
      Object.assign(node, { adoptedStyleSheets, addEventListener() {}, removeEventListener() {} });
      node.manager = inside.createAdoptedStyleSheetOverride(node);
      node.manager.render(theme, []);
      return node;
    };
    return { inside, shared, take };
  };
  const { inside, shared, take } = setUp('Firefox');
  const [one, two] = [take({}, [shared]), take({}, [shared, shared])];
  const [, dark, marker] = one.adoptedStyleSheets;
  assert.deepEqual([one.adoptedStyleSheets.length, two.adoptedStyleSheets.length], [3, 4]);
  assert.ok([shared, shared, dark, marker].every((it, i) => two.adoptedStyleSheets[i] === it), 'the same for all, once, after the last');
  assert.equal(marker.cssRules[0].selectorText, '#__darkreader__adoptedOverride', 'the part in the page knows it as ours');
  assert.equal(take(inside.document, [shared]).adoptedStyleSheets.length, 2, 'the page itself does not need it');

  let written = 0;
  marker.replaceSync = () => { written += 1; };
  await null;
  assert.equal(written, 0, 'nothing changed');
  // The rules that say what the variable is for come later.
  for (const use of ['color: var(--one)', 'background-color: var(--one)']) {
    build(inside, inside.createStyleSheetModifier(), sheet(`.b { ${use}; }`), target());
  }
  inside.variablesStore.matchVariablesAndDependents();
  assert.equal(written, 0, 'once all is written');
  await null;
  await null;
  assert.match(dark.cssRules[1].cssText, /--darkreader-bg--one.*--darkreader-text--one/);
  assert.equal(written, 1);
  // And when the sheet is built again.
  shared.cssRules.push(...sheet('.c { color: red; }'));
  one.manager.stop();
  two.manager.render(theme, []);
  await null;
  assert.deepEqual([written, dark.cssRules.length], [2, 3]);
  one.manager.destroy();
  assert.ok(one.adoptedStyleSheets.length === 1 && one.adoptedStyleSheets[0] === shared);

  const other = { cssRules: sheet('.d { color: red; }') };
  const { adoptedStyleSheets: both } = take({}, [shared, other]);
  assert.deepEqual([both.length, both.indexOf(shared), both.indexOf(dark), both.indexOf(marker), both.indexOf(other)], [6, 0, 1, 2, 3]);

  const chromium = setUp('Chrome');
  const [first, last, over, ...rest] = chromium.take({}, [chromium.shared, chromium.shared]).adoptedStyleSheets;
  assert.ok(first === last && over.cssRules.length === 2 && rest.length === 0, 'only Firefox does it');
});

test('a component that writes its content again gets the style of its inline colors back, but not for ever', () => {
  const inside = engine();
  inside.document.createElement = () => {
    const classes = [];
    return { classes, classList: { add: (name) => classes.push(name) } };
  };
  const children = [];
  const root = {
    get firstChild() { return children[0] ?? null; },
    insertBefore(node, before) { children.splice(before ? children.indexOf(before) : children.length, 0, node); },
    querySelector: (selector) => children.find((node) => node.classes?.includes(selector.slice(1))) ?? null,
  };
  const ours = () => children.flatMap(({ classes = [] }) => classes.slice(1));
  inside.createShadowStaticStyleOverrides(root);
  assert.deepEqual(ours(), ['darkreader--inline'], 'the one that says something');
  assert.match(children[0].textContent, /data-darkreader-inline-bgcolor/);
  const writeAgain = () => {
    children.splice(0, children.length, {});
    inside.restoreShadowStaticStyles(root);
  };
  writeAgain();
  assert.deepEqual(ours(), ['darkreader--inline']);
  assert.equal(children.length, 2);
  for (let i = 0; i < 200; i += 1) writeAgain();
  assert.deepEqual(ours(), [], 'it writes it because ours goes in');
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const read = (name) => readFileSync(join(__dirname, '..', name), 'utf8');

test('the fonts asked for before it opens are the ones it is drawn with', () => {
  const css = read('switcher-css.js');
  const [, list] = /const FONTS = \[([^\]]+)\]/.exec(read('switcher.js'));
  const asked = [...list.matchAll(/'([^']+)'/g)].map(([, font]) => font);
  const [, base] = /font: (\d+px)/.exec(css);
  const sizes = [...css.matchAll(/font-size: (\d+px)/g)].map(([, size]) => size);
  assert.match(css, /font-weight: 700/);
  assert.deepEqual(new Set(asked), new Set([base, `bold ${base}`, ...sizes]));
});

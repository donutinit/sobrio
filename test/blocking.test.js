const test = require('node:test');
const assert = require('node:assert/strict');
const blocking = require('../blocking.js');

const youtube = blocking.normalize({
  id: '00000000-0000-4000-8000-000000000001',
  domains: ['youtube.com', 'youtu.be'],
  days: [1, 2, 3, 4, 5],
  max: 300,
});
const monday = (hour = 0, minute = 0) => new Date(2026, 10, 30, hour, minute);

test('passes use an exact bookmark title with minutes or seconds', () => {
  assert.deepEqual(blocking.command('yt$5'), { title: 'yt', seconds: 300 });
  assert.deepEqual(blocking.command("yt$5'"), { title: 'yt', seconds: 300 });
  assert.deepEqual(blocking.command('ig$30"'), { title: 'ig', seconds: 30 });
  assert.deepEqual(blocking.command('my bookmark$1"'), { title: 'my bookmark', seconds: 1 });
  assert.equal(blocking.command('yt'), null);
  assert.deepEqual(blocking.command('yt$comments'), { title: 'yt', seconds: 300, comments: true });
  assert.equal(blocking.command('yt$0').seconds, null);
});

test('weekday rules cover the entire local day and match only their own domains', () => {
  assert.equal(blocking.scheduled(youtube, monday()), true);
  assert.equal(blocking.reopens(youtube, +monday()), +new Date(2026, 11, 5));
  assert.equal(blocking.scheduled(youtube, new Date(2026, 11, 4, 23, 59)), true);
  assert.equal(blocking.scheduled(youtube, new Date(2026, 11, 5)), false);
  assert.equal(blocking.forHost([youtube], 'music.youtube.com'), youtube);
  assert.equal(blocking.forHost([youtube], 'youtu.be'), youtube);
  assert.equal(blocking.forHost([youtube], 'notyoutube.com'), undefined);
  assert.equal(blocking.forHost([youtube], 'youtube.com.example.org'), undefined);
});

test('a Friday night schedule ends Saturday morning', () => {
  const rule = { ...youtube, days: [5], hours: ['22:30', '07:15'] };
  const at = (day, hour, minute) => new Date(2026, 11, day, hour, minute);
  assert.equal(blocking.scheduled(rule, at(4, 22, 29)), false);
  assert.equal(blocking.scheduled(rule, at(4, 22, 30)), true);
  assert.equal(blocking.scheduled(rule, at(5, 7, 14)), true);
  assert.equal(blocking.scheduled(rule, at(5, 7, 15)), false);
  assert.equal(blocking.nextCheck(rule, +at(5, 7, 10), 0), +at(5, 7, 15));
});

test('remaining time shares an absolute expiration and observes the rule maximum', () => {
  const rule = { ...youtube, max: 30 };
  const now = +monday(12);
  const until = now + 30000;
  assert.equal(blocking.validExpiry(rule, until, now), until);
  assert.equal(blocking.validExpiry(rule, until, now + 15000), until);
  assert.equal(blocking.nextCheck(rule, now, until), until);
  assert.equal(blocking.validExpiry(rule, until, until), 0);
  assert.equal(blocking.validExpiry(rule, until + 1, now), 0);
});

test('invalid and conflicting rules are discarded when reading saved data', () => {
  const another = { ...youtube, id: '00000000-0000-4000-8000-000000000002', domains: ['www.youtube.com'] };
  assert.deepEqual(blocking.rules([null, { ...youtube, max: 0 }, youtube, another]), [youtube]);
  assert.equal(blocking.normalize({ ...youtube, domains: ['https://youtube.com'] }), null);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { mergeSettings, makeBackup, readBackup } = require('../settings.js');
const { watchUrl, stylesheet } = require('../youtube.js');

test('YouTube options are opt-in, validated independently and travel with backups', () => {
  const settings = mergeSettings({ youtube: { watchShorts: true, hideShorts: 'yes', fullTitles: true } });
  assert.equal(settings.youtube.hideShorts, false);
  assert.equal(settings.youtube.watchShorts, true);
  assert.equal(settings.youtube.fullTitles, true);
  assert.equal(stylesheet(mergeSettings().youtube), '');
  assert.match(stylesheet(settings.youtube), /line-clamp/);
  assert.doesNotMatch(stylesheet(settings.youtube), /ytd-reel-shelf-renderer/);
  assert.deepEqual(readBackup(JSON.stringify(makeBackup({ settings }, '0.6.0'))).settings.youtube, settings.youtube);
});

test('Shorts open on the same YouTube host with their query and fragment preserved', () => {
  for (const host of ['www.youtube.com', 'm.youtube.com']) {
    const watch = new URL(watchUrl(new URL(`https://${host}/shorts/9bZkp7q19f0?list=test&t=12#chapter`)));
    assert.equal(watch.hostname, host);
    assert.equal(watch.pathname, '/watch');
    assert.equal(watch.searchParams.get('v'), '9bZkp7q19f0');
    assert.equal(watch.searchParams.get('list'), 'test');
    assert.equal(watch.searchParams.get('t'), '12');
    assert.equal(watch.hash, '#chapter');
  }
});

test('only Shorts with a video ID on a YouTube URL are redirected', () => {
  for (const address of ['https://youtube.com/shorts', 'https://www.youtube.com/shorts/',
    'https://www.youtube.com/shorts/abc', 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    'https://www.youtube.com.example/shorts/9bZkp7q19f0', 'https://youtu.be/9bZkp7q19f0']) {
    assert.equal(watchUrl(new URL(address)), null);
  }
});

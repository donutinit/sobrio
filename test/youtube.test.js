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

test('YouTube feed controls use video metadata and distinguish Mixes from playlists', () => {
  const { whyHidden, smallViewCount, channelPath } = require('../youtube-tools.js');
  const settings = mergeSettings({ youtube: {
    hideMixes: true, hideCollaborations: true, watchedPercent: 75, hiddenChannels: ['/@Example', '/channel/UC-AbC'],
  } }).youtube;
  assert.equal(whyHidden(settings, { list: 'RD42', metadata: '' }), true);
  assert.equal(whyHidden(settings, { list: 'PL42', metadata: '' }), false);
  assert.equal(whyHidden(settings, { metadata: 'Colaboración', subscriptions: true }), true);
  assert.equal(whyHidden(settings, { metadata: 'Colaboración', subscriptions: false }), false);
  assert.equal(whyHidden(settings, { progress: 74, metadata: '' }), false);
  assert.equal(whyHidden(settings, { progress: 75, metadata: '' }), true);
  assert.equal(whyHidden(settings, { channel: channelPath('https://m.youtube.com/@EXAMPLE/videos'), metadata: '' }), true);
  assert.equal(channelPath('https://www.youtube.com/channel/UC-AbC/videos'), '/channel/UC-AbC');
  assert.equal(channelPath('https://youtube.com.example/@example'), '');
  assert.equal(smallViewCount('999 vistas'), true);
  assert.equal(smallViewCount('1,000 views'), false);
});

test('embed styling is isolated from watch, navigation and feed styling', () => {
  const ui = require('../youtube-ui.js');
  const settings = mergeSettings({ youtube: { embedShare: true, hideNotifications: true, gridColumns: 5 } }).youtube;
  assert.match(ui.stylesheet(settings, true), /ytp-share-button/);
  assert.doesNotMatch(ui.stylesheet(settings, true), /notification|items-per-row/);
  assert.match(ui.stylesheet(settings), /--ytd-rich-grid-items-per-row: 5/);
  assert.doesNotMatch(ui.stylesheet(settings), /ytp-share-button/);
});

test('theater mode leaves only the video over black and the search bar', () => {
  const ui = require('../youtube-ui.js');
  const css = ui.stylesheet(mergeSettings({ youtube: { theater: true } }).youtube);
  assert.match(css, /ytd-watch-flexy\[theater\]:not\(\[fullscreen\], \[hidden\]\) #columns \{ display: none/);
  assert.match(css, /ytd-masthead :is\(#start, #end\) \{ visibility: hidden/);
  assert.doesNotMatch(ui.stylesheet(mergeSettings({}).youtube), /theater/);
  // A video left in YouTube stays in the page, hidden but still [theater]: Home must not inherit its theater.
  assert.equal(css.match(/ytd-watch-flexy\[theater\]/g).length, css.match(/ytd-watch-flexy\[theater\]:not\(\[fullscreen\], \[hidden\]\)/g).length);
  const header = ui.stylesheet(mergeSettings({ youtube: { theaterHeader: true } }).youtube);
  assert.match(header, /ytd-watch-flexy\[theater\]:not\(\[fullscreen\], \[hidden\]\)/);
});

test('hiding the home chips also shortens the header glass that was sized for them', () => {
  const css = stylesheet(mergeSettings({ youtube: { hideCategories: true } }).youtube);
  assert.match(css, /#frosted-glass:is\(\.with-chipbar, \.loading-with-chipbar\) \{ height: var\(--ytd-masthead-height/);
  assert.doesNotMatch(stylesheet(mergeSettings().youtube), /frosted-glass/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { DEFAULTS, YOUTUBE_UNDER, channelPath, mergeSettings, makeBackup, readBackup, youtubeInEffect } = require('../settings.js');
const { watchUrl, stylesheet } = require('../youtube.js');
const { badges, reads } = require('../youtube-ui.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const youtube = (options) => mergeSettings({ youtube: { ...DEFAULTS.youtube, ...options } }).youtube;
// A value for each option that is not a switch, everything on, and the other way some rules are written.
const VALUES = { hiddenChannels: ['/@a'], gridColumns: 102, shortsColumns: 6, watchedPercent: 50, searchSize: 'small',
  videoQuality: '1080', controlsBackground: 'dark', snapshotFormat: 85, nativeTheme: 'dark' };
const all = Object.fromEntries(Object.keys(DEFAULTS.youtube).map((key) => [key, VALUES[key] ?? true]));
const EVERYTHING = [all, { ...all, listHome: false, listSubscriptions: false, relatedBelow: false, theater: false, fullscreenChat: false }];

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

test('every YouTube option has its text, does something and leaves nothing while it is off', () => {
  const strings = JSON.parse(read('_locales/en/messages.json'));
  const code = ['youtube-ui.js', 'youtube-tools.js', 'youtube-player.js', 'youtube.js'].map(read).join('\n');
  const panel = read('options.js');
  for (const [key, off] of Object.entries(DEFAULTS.youtube)) {
    assert.ok(strings[`youtube${key[0].toUpperCase()}${key.slice(1)}`], `${key}: no text`);
    assert.match(code, new RegExp(`\\b${key}\\b`), `${key}: nothing uses it`);
    assert.match(panel, new RegExp(`[ ']${key}[ ']`), `${key}: not in the settings page`);
    assert.equal(stylesheet({ ...DEFAULTS.youtube, [key]: off }), '');
  }
  for (const key of Object.keys(DEFAULTS.youtube)) {
    const css = stylesheet(youtube({ [key]: all[key] }));
    assert.doesNotMatch(css, /undefined|\[object|NaN|null/, key);
    assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length, `${key}: braces`);
    assert.equal((css.match(/\(/g) ?? []).length, (css.match(/\)/g) ?? []).length, `${key}: parentheses`);
  }
});

test('what the options that went or changed meaning did is kept', () => {
  const old = (options) => mergeSettings({ youtube: options }).youtube;
  assert.equal(old({ smallSearch: true }).searchSize, 'small');
  assert.equal(old({ controlsBackdrop: true }).controlsBackground, 'dark');
  assert.deepEqual([old({ hideEndScreen: true }).hideEndCards, old({ hideEndScreen: true }).hideEndVideos], [true, true]);
  // It hid the comments and the chat with the prompts.
  const prompts = old({ hidePrompts: true });
  assert.deepEqual([prompts.hidePrompts, prompts.hideComments, prompts.hideChat, prompts.fullscreenChat], [true, true, true, false]);
  const chat = old({ fullscreenChat: true });
  assert.deepEqual([chat.hideChat, chat.fullscreenChat], [true, true]);
  // Descriptions used to open with no option: they go on for who had settings, and stay off elsewhere.
  assert.equal(old({ hideShorts: true }).expandDescription, true);
  assert.equal(mergeSettings().youtube.expandDescription, false);
  // Once saved, what the person chooses is what stays.
  const saved = { ...prompts, hideComments: false, hideChat: false, expandDescription: false };
  assert.deepEqual(mergeSettings({ youtube: saved }).youtube, saved);
});

test('options that hang from another one do nothing without it', () => {
  for (const [key, parents] of Object.entries(YOUTUBE_UNDER)) {
    assert.ok(key in DEFAULTS.youtube && parents.every((parent) => parent in DEFAULTS.youtube), key);
    const value = key === 'snapshotFormat' ? 85 : true;
    assert.deepEqual(youtubeInEffect(youtube({ [key]: value })), youtube({}), key);
    for (const parent of parents) assert.equal(youtubeInEffect(youtube({ [key]: value, [parent]: true }))[key], value, key);
  }
});

test('a channel is known by the same path however it is written', () => {
  for (const text of ['@Example', '/@example', ' youtube.com/@EXAMPLE/videos ', 'https://m.youtube.com/@Example?si=1']) {
    assert.equal(channelPath(text), '/@example', text);
  }
  assert.equal(channelPath('https://www.youtube.com/channel/UC-AbC/videos'), '/channel/UC-AbC');
  assert.equal(channelPath('/@\u3042'), '/@%e3%81%82');
  for (const text of ['https://youtube.com.example/@example', 'https://youtu.be/@example', 'javascript:alert(1)', 'example', '']) {
    assert.equal(channelPath(text), '', text);
  }
});

test('the cards of a feed are hidden for what they say', () => {
  const { whyHidden, fewViews, STREAMED, AUTOMATIC } = require('../youtube-tools.js');
  const settings = youtube({ watchedPercent: 75, hiddenChannels: ['/@Example'], hideStreamed: true, hideLowViews: true, hideDismissed: true });
  assert.equal(whyHidden(settings, {}), false);
  assert.equal(whyHidden(settings, { progress: 74 }), false);
  assert.equal(whyHidden(settings, { progress: 75 }), true);
  assert.equal(whyHidden(settings, { progress: 75, search: true }), false);
  assert.equal(whyHidden(settings, { channels: ['/@other', '/@example'] }), true);
  // Following a channel is asking for it.
  assert.equal(whyHidden(settings, { channels: ['/@example'], subscriptions: true }), false);
  assert.equal(whyHidden(settings, { date: 'Streamed 2 years ago' }), true);
  assert.equal(whyHidden(settings, { date: '2 years ago' }), false);
  assert.equal(whyHidden(settings, { few: true }), true);
  assert.equal(whyHidden(settings, { dismissed: true }), true);
  assert.equal(whyHidden(settings, { badge: true }), true);
  const off = youtube({});
  assert.equal(whyHidden(off, { progress: 100, channels: ['/@example'], date: 'Streamed 2 years ago', few: true, dismissed: true }), false);

  for (const date of ['Emitido hace 2 a\u00f1os', 'Transmitido hace 3 d\u00edas', 'Diffus\u00e9 il y a 2 ans', 'Vor 2 Jahren gestreamt',
    '2 \u5e74\u524d \u306b\u914d\u4fe1\u6e08\u307f', '\u76f4\u64ad\u65f6\u95f4\uff1a2\u5e74\u524d', '\u0422\u0440\u0430\u043d\u0441\u043b\u044f\u0446\u0438\u044f \u0437\u0430\u043a\u043e\u043d\u0447\u0438\u043b\u0430\u0441\u044c 2 \u0433\u043e\u0434\u0430 \u043d\u0430\u0437\u0430\u0434']) {
    assert.match(date, STREAMED);
  }
  const automatic = ['4 auto-generated chapters in this video', '4 automatisch erstellte Kapitel in diesem Video',
    'Hay 4 cap\u00edtulos generados autom\u00e1ticamente en este video', 'Bu video i\u00e7in otomatik olarak olu\u015fturulmu\u015f 4 b\u00f6l\u00fcm mevcut',
    '\u042d\u043f\u0438\u0437\u043e\u0434\u044b, \u0441\u043e\u0437\u0434\u0430\u043d\u043d\u044b\u0435 \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438 (4)', '\u3053\u306e\u52d5\u753b\u3067\u81ea\u52d5\u751f\u6210\u3055\u308c\u305f 4 \u500b\u306e\u30c1\u30e3\u30d7\u30bf\u30fc'];
  for (const title of automatic) assert.match(title, AUTOMATIC);
  for (const title of ['9 chapters in this video', 'Matching chapter', 'Este video tiene 9 cap\u00edtulos']) assert.doesNotMatch(title, AUTOMATIC);
  // Beside its icon YouTube writes only the number; without it, also its word for views.
  for (const count of ['999', '0', '٣٤', '‏87', 'No']) assert.equal(fewViews(count, true), true, count);
  for (const count of ['1,000', '1.2K', '12 mil', '12 tūkst.', '12 mijë', '۱۲ هزار', '12万', '']) assert.equal(fewViews(count, true), false, count);
  for (const count of ['999 vistas', '1 view', 'No views', '7 vizionări', '999 de vizionări', '999 lượt xem', '999 回視聴', '999次观看', '조회수 999회', '‏۹۹۹ بازدید']) assert.equal(fewViews(count), true, count);
  for (const count of ['1,000 views', '1.2K views', '12 mil vistas', '12 M de vistas', '12 tūkst. skatījumu', '12 mijë shikime', '۱۲ هزار بازدید',
    '12 万回視聴', '12万次观看', '조회수 12만회', '2 years ago', '']) assert.equal(fewViews(count), false, count);
});

test('a Mix is told from a playlist by the link that starts it', () => {
  const mixes = stylesheet(youtube({ hideMixes: true }));
  const playlists = stylesheet(youtube({ hidePlaylists: true }));
  assert.match(mixes, /:has\(yt-collections-stack[^()]*\):has\(a\[href\*="start_radio=1"\]\)/);
  // A station of a channel is one more stack, but it is live: it goes with the live streams.
  assert.match(playlists, /:has\(yt-collections-stack[^()]*\):not\(:has\(a\[href\*="start_radio=1"\], \.ytBadgeShapeThumbnailLive\)\)/);
  assert.match(badges(youtube({ hideLive: true })), /^\.ytBadgeShapeThumbnailLive,/);
});

test('a badge or an icon is read from the video, not waited for in the sheet', () => {
  for (const key of ['hideLive', 'hideUpcoming', 'hideMembers', 'hideDubbed']) {
    const settings = youtube({ [key]: true });
    assert.ok(reads(settings) && badges(settings), key);
    assert.match(stylesheet(settings), /\[data-sobrio-yt-filtered\] \{ display: none/, key);
  }
  assert.deepEqual([badges(youtube({})), reads(youtube({})), reads(youtube({ hideMixes: true }))], ['', false, false]);
  // Firefox styles the whole list again when what a :has() of one of its videos looks for is drawn late.
  // The page of a channel has few of either.
  const late = /(?<!"channels"\]) (?:ytd-(?:rich-item|video|compact-video)-renderer|yt-lockup-view-model|ytm-(?:rich-item|video-with-context|compact-(?:video|autoplay))-renderer):has\([^()]*(?:path\[|Badge)/;
  for (const settings of EVERYTHING) assert.doesNotMatch(stylesheet(settings), late);
});

test('at the end of a video only the wall of suggestions is filtered, not what plays next', () => {
  for (const key of ['hideLive', 'hideMixes', 'hidePlaylists']) {
    assert.match(stylesheet(youtube({ [key]: true })), /(?:^|[ ,])a\.ytp-suggestion-set\[data-is-/);
    assert.doesNotMatch(stylesheet(youtube({ [key]: true })), /[^a]\.ytp-suggestion-set/);
  }
});

test('the grid fills the holes of what is hidden, except in list view', () => {
  assert.match(stylesheet(youtube({ hideLive: true })), /grid-auto-flow: row dense/);
  assert.doesNotMatch(stylesheet(youtube({ fullTitles: true })), /grid-auto-flow/);
  assert.doesNotMatch(stylesheet(youtube({ hideLive: true, listHome: true, listSubscriptions: true })), /grid-auto-flow/);
});

test('the rows of a channel stay in line with other columns or with videos hidden', () => {
  const inLine = (options) => /NoGutterMargins[^{]*\{ margin-inline: 0 var\(--ytd-rich-grid-(shorts-)?item-margin/.exec(stylesheet(youtube(options)));
  assert.equal(inLine({ gridColumns: 5 })[1], undefined);
  assert.equal(inLine({ hideMembers: true, listHome: true, listSubscriptions: true })[1], undefined);
  assert.equal(inLine({ shortsColumns: 4 })[1], 'shorts-');
  assert.equal(inLine({ fullTitles: true }), null);
});

// The selectors without what they have in parentheses.
function flat(selectors) {
  while (selectors.includes('(')) selectors = selectors.replace(/\([^()]*\)/g, '');
  return selectors;
}

test('no :has() goes inside another: the browser would drop the whole rule', () => {
  for (const settings of EVERYTHING) {
    const css = stylesheet(settings);
    for (const { index } of css.matchAll(/:has\(/g)) {
      let end = index + 5;
      for (let depth = 1; depth; end++) depth += css[end] === '(' ? 1 : css[end] === ')' ? -1 : 0;
      assert.ok(!css.slice(index + 5, end).includes(':has('), css.slice(index, end));
    }
  }
});

test('nothing hangs from what is found inside the whole page: a browser would style it all again at each change', () => {
  // A piece added below an element with something hanging from its :has() styles again all that hangs
  // from any :has() of the sheet: the element must hold little, and what hangs must have a name.
  for (const settings of EVERYTHING) {
    const css = stylesheet(settings);
    assert.doesNotMatch(css, /(?:^|[\s,>+~])(?::root|html|body|ytd-app|ytd-page-manager|#content|ytd-(?:mini-)?guide-renderer|ytd-masthead|ytd-(?:browse|search|shorts|watch-\w+)|yt[dm]-app|ytm-(?:browse|search|watch))(?:[.#:[][^\s,>+~{]*)?:has\(/);
    for (const [selectors] of css.matchAll(/[^{}]+(?=\{)/g)) assert.doesNotMatch(flat(selectors), /:has[^,]*[\s>+~]\*\s*(?:,|$)/, selectors);
  }
});

test('every rule ends in an element the browser can look it up by', () => {
  let count = 0;
  for (const settings of EVERYTHING) {
    for (const [selectors] of stylesheet(settings).matchAll(/[^{}]+(?=\{)/g)) {
      if (selectors.includes('@')) continue;
      count++;
      // An :is() after the last space or combinator, at the start or after a comma.
      assert.doesNotMatch(flat(selectors), /(?:^|[\s>+~,]):is[^\s>+~,]*\s*(?:,|$)/, selectors);
    }
  }
  assert.ok(count > 100);
  // Each alternative with what goes before and after it, also one inside another.
  assert.match(stylesheet(youtube({ hideMovies: true })), /ytd-search ytd-video-renderer:has\(a:is\([^{]*ytd-search yt-lockup-view-model:has\(a:is\(/);
  assert.match(stylesheet(youtube({ hideShare: true })), /ytd-popup-container yt-list-item-view-model:has\([^{]*bottom-sheet-container, #menu\) ytm-menu-service-item-renderer:has\(/);
});

test('embed styling is isolated from watch, navigation and feed styling', () => {
  const ui = require('../youtube-ui.js');
  const settings = mergeSettings({ youtube: { embedShare: true, hideNotifications: true, gridColumns: 5 } }).youtube;
  assert.equal(ui.stylesheet(mergeSettings().youtube, 'embed'), '');
  assert.match(ui.stylesheet(settings, true), /ytp-share-button/);
  assert.doesNotMatch(ui.stylesheet(settings, true), /notification|items-per-row/);
  assert.match(ui.stylesheet(settings), /--ytd-rich-grid-items-per-row: 5/);
  assert.doesNotMatch(ui.stylesheet(settings), /ytp-share-button/);
});

test('each option of an embed knows both players another site can get', () => {
  const { stylesheet: sheet } = require('../youtube-ui.js');
  for (const [key, old, now] of [
    ['embedShare', '.ytp-share-button', 'player-fullscreen-action-menu ytm-slim-metadata-button-renderer:has('],
    ['embedPause', '.ytp-pause-overlay', '.fullscreen-watch-next-entrypoint-wrapper'],
    ['hideEndCards', '.ytp-ce-element', 'creator-endscreen'],
    ['hideEndVideos', '.videowall-endscreen', '.ytPfpVideoWallEndscreenHost'],
    ['hideInfo', '.ytp-info-panel-preview', '.ytmEmbedsInfoPanelRendererHost'],
    ['plainProgress', '.ytp-play-progress', '.ytProgressBarLineProgressBarPlayed'],
  ]) {
    const css = sheet(youtube({ [key]: true }), true);
    assert.ok(css.includes(old) && css.includes(now), key);
  }
});

test('theater mode leaves only the video over black and the search bar', () => {
  const ui = require('../youtube-ui.js');
  const css = ui.stylesheet(mergeSettings({ youtube: { theater: true } }).youtube);
  assert.match(css, /ytd-watch-flexy\[theater\]:not\(\[fullscreen\], \[hidden\]\) #columns \{ display: none/);
  assert.match(css, /ytd-masthead #start, [^{]* ytd-masthead #end \{ visibility: hidden/);
  assert.match(css, /html\[data-sobrio-yt-theater\], html\[data-sobrio-yt-theater\] body, html\[data-sobrio-yt-theater\] ytd-app \{ background: #000 !important; overflow: hidden/);
  assert.doesNotMatch(ui.stylesheet(mergeSettings({}).youtube), /theater/);
  // A video left in YouTube stays in the page, hidden but still [theater]: Home must not inherit its theater.
  assert.equal(css.match(/ytd-watch-flexy\[theater\]/g).length, css.match(/ytd-watch-flexy\[theater\]:not\(\[fullscreen\], \[hidden\]\)/g).length);
  const header = ui.stylesheet(mergeSettings({ youtube: { theaterHeader: true } }).youtube);
  assert.match(header, /html\[data-sobrio-yt-theater\] #masthead-container[^{]* #masthead \{ opacity: 0/);
});

test('hiding the chips of a feed also shortens the header glass that was sized for them', () => {
  for (const key of ['hideCategories', 'tidyGuide']) {
    assert.match(stylesheet(youtube({ [key]: true })), /html\[data-sobrio-yt-chipless\] #frosted-glass:is\(\.with-chipbar, \.loading-with-chipbar\) \{\s*height: var\(--ytd-masthead-height/);
  }
  assert.doesNotMatch(stylesheet(youtube({})), /frosted-glass/);
});

// youtube.js in a page with only what it looks for.
function entry(address = 'https://www.youtube.com/watch?v=9bZkp7q19f0') {
  const attributes = {};
  const listeners = {};
  const applied = [];
  const later = [];
  const style = {
    textContent: '', isConnected: false,
    remove() { this.isConnected = false; },
  };
  const window = {
    addEventListener: (name, listener) => (listeners[name] ??= new Set()).add(listener),
    removeEventListener: (name, listener) => listeners[name]?.delete(listener),
  };
  window.top = window;
  const location = Object.assign(new URL(address), { gone: null });
  location.replace = location.assign = (to) => { location.gone = to; };
  let set;
  vm.runInNewContext(read('youtube.js'), {
    window, location, URL, URLSearchParams, clearTimeout: () => {}, setTimeout: (run) => later.push(run),
    document: {
      createElement: () => style,
      documentElement: {
        append: (node) => { node.isConnected = true; }, hasAttribute: (name) => name in attributes,
        setAttribute: (name, value) => { attributes[name] = value; }, removeAttribute: (name) => { delete attributes[name]; },
        toggleAttribute: (name, on) => { if (on) attributes[name] = ''; else delete attributes[name]; },
      },
    },
    sobrio: {
      settings: require('../settings.js'), youtubeUI: require('../youtube-ui.js'), onSettings: (listener) => { set = listener; },
      youtubeTools: { mount: () => ({ apply: (settings) => applied.push(settings), route: () => {} }) },
    },
  });
  return {
    attributes, applied, style, location,
    set: (options, stored) => set({ youtube: youtube(options) }, stored),
    heard: () => Object.keys(listeners).filter((name) => listeners[name].size),
    fire: (type, node, more) => {
      const event = { type, isTrusted: true, stopped: false, composedPath: () => [node], stopImmediatePropagation: () => { event.stopped = true; }, ...more };
      for (const listener of listeners[type] ?? []) listener(event);
      return event;
    },
    settle: () => later.splice(0).forEach((run) => run()),
  };
}

test('with every option off YouTube is left alone, and going back to that leaves nothing', () => {
  const page = entry();
  page.set({});
  assert.deepEqual([page.attributes, page.style.isConnected, page.heard(), page.applied.length], [{}, false, [], 0]);
  page.set({ hideShorts: true, videoQuality: '1080', stopNext: true, hiddenChannels: ['/@example'] });
  assert.equal(page.attributes['data-sobrio-yt-player'], 'videoQuality:1080 channelPaths');
  assert.ok(page.style.isConnected && page.heard().includes('yt-navigate-finish') && page.heard().includes('auxclick'));
  page.set({ snapshotFormat: 85, theaterHeader: true }); // they hang from others that are off
  assert.deepEqual([page.attributes, page.style.isConnected, page.heard(), page.applied.length], [{}, false, [], 2]);
});

test('a link opened in another tab leads where the option says, and is left as it was', () => {
  const page = entry();
  const link = (href, matches = '') => ({
    localName: 'a', href: new URL(href, 'https://www.youtube.com').href,
    matches: (selector) => selector === matches, closest: (selector) => (selector.startsWith(matches || ' ') ? {} : null),
    getAttribute() { return this.href; }, setAttribute(name, value) { this.href = value; },
  });
  const opened = (options, node, type = 'auxclick') => {
    page.set(options);
    const before = node.href;
    const event = page.fire(type, node);
    const target = new URL(node.href);
    page.settle();
    assert.equal(node.href, before);
    return [target.pathname + target.search, event.stopped];
  };
  assert.deepEqual(opened({ watchShorts: true }, link('/shorts/9bZkp7q19f0')), ['/watch?v=9bZkp7q19f0', true]);
  assert.deepEqual(opened({ watchShorts: true }, link('/shorts/9bZkp7q19f0'), 'contextmenu'), ['/watch?v=9bZkp7q19f0', false]);
  assert.deepEqual(opened({ hideMixes: true }, link('/watch?v=9bZkp7q19f0&list=RD9bZkp7q19f0&start_radio=1')), ['/watch?v=9bZkp7q19f0', true]);
  assert.deepEqual(opened({ channelVideos: true }, link('/@example')), ['/@example/videos', true]);
  assert.deepEqual(opened({ channelVideos: true }, link('/@example/shorts')), ['/@example/shorts', false]);
  assert.deepEqual(opened({ subscriptionsLogo: true }, link('/', 'ytd-topbar-logo-renderer a')), ['/feed/subscriptions', true]);
  assert.deepEqual(opened({ hideHome: true }, link('/', 'ytd-guide-entry-renderer')), ['/?sobrio-home=1', true]);
  // A plain click is youtube-player.js's: it needs no other address.
  assert.deepEqual(opened({ watchShorts: true }, link('/shorts/9bZkp7q19f0'), 'click'), ['/shorts/9bZkp7q19f0', false]);
});

test('a page that is not wanted gives way as it loads', () => {
  const gone = (address, options) => {
    const page = entry(address);
    page.set(options);
    return [page.location.gone, page.applied.length];
  };
  assert.deepEqual(gone('https://www.youtube.com/', { hideHome: true }), ['/feed/subscriptions', 0]);
  assert.deepEqual(gone('https://www.youtube.com/shorts/9bZkp7q19f0', { watchShorts: true }), ['https://www.youtube.com/watch?v=9bZkp7q19f0', 0]);
  assert.deepEqual(gone('https://www.youtube.com/shorts/9bZkp7q19f0', { hideShorts: true }), ['https://www.youtube.com/feed/subscriptions', 0]);
  assert.deepEqual(gone('https://www.youtube.com/', { hideShorts: true, watchShorts: true }), [null, 1]);
  // Also on the way back to it, before YouTube draws it.
  const page = entry();
  page.set({ hideHome: true });
  assert.equal(page.location.gone, null);
  page.location.pathname = '/';
  page.fire('popstate');
  assert.equal(page.location.gone, '/feed/subscriptions');
});

test('yt$comments shows the comments for five minutes', () => {
  const page = entry();
  page.set({ hideComments: true });
  assert.deepEqual(page.attributes, {});
  page.set({ hideComments: true }, { youtubeCommentsUntil: Date.now() + 200000 });
  assert.ok('data-sobrio-youtube-comments' in page.attributes);
  page.set({ hideComments: true }, { youtubeCommentsUntil: Date.now() - 1 });
  assert.deepEqual(page.attributes, {});
  page.set({ hideComments: true }, { youtubeCommentsUntil: Date.now() + 900000 }); // not one of ours
  assert.deepEqual(page.attributes, {});
});

// youtube-tools.js in a page with a list, where cards come, and the switch of autoplay of a video. Nothing
// here gives it a frame to wait for.
function tools(path, { autoplay = true, storage = {} } = {}) {
  const button = { on: autoplay, style: {}, matches: () => button.on, click: () => { button.on = !button.on; } };
  const list = { nodeType: 1, closest: () => null, querySelectorAll: () => [] };
  const listeners = {};
  let changed;
  const world = {
    window: {
      addEventListener: (name, listener) => (listeners[name] ??= new Set()).add(listener),
      removeEventListener: (name, listener) => listeners[name]?.delete(listener),
    },
    URLSearchParams, setTimeout: () => 0,
    location: new URL(path, 'https://www.youtube.com'),
    localStorage: {
      getItem: (key) => storage[key] ?? null, setItem: (key, value) => { storage[key] = value; }, removeItem: (key) => { delete storage[key]; },
    },
    document: {
      documentElement: { toggleAttribute() {}, removeAttribute() {} },
      querySelector: (selector) => (selector === '#movie_player .ytp-autonav-toggle' ? button : null),
      querySelectorAll: (selector) => (selector.includes('ytd-section-list-renderer > #contents') ? [list] : []),
    },
    MutationObserver: class {
      constructor(run) { changed = run; }
      observe() {}
      disconnect() {}
    },
    sobrio: { settings: require('../settings.js'), youtubeUI: require('../youtube-ui.js') },
  };
  vm.runInNewContext(read('youtube-tools.js'), world);
  const { apply } = world.sobrio.youtubeTools.mount();
  return {
    button, storage, set: (options) => apply(youtube(options)), add: (card) => changed([{ target: list, addedNodes: [card] }]),
    fire: (type, target) => {
      for (const listener of listeners[type] ?? []) listener({ type, target, isTrusted: true });
    },
  };
}

test('a video that has to go is marked as it comes, not in the next frame', () => {
  const page = tools('/results?search_query=a');
  page.set({ hideLive: true });
  const card = (found) => {
    const attributes = {};
    page.add({
      attributes, nodeType: 1, isConnected: true, parentElement: list, matches: () => true, querySelector: found, querySelectorAll: () => [],
      hasAttribute: (name) => name in attributes, toggleAttribute: (name, on) => { if (on) attributes[name] = ''; else delete attributes[name]; },
    });
    return attributes;
  };
  const list = { closest: () => null };
  assert.deepEqual(card((selector) => (selector === badges(youtube({ hideLive: true })) ? {} : null)), { 'data-sobrio-yt-filtered': '' });
  assert.deepEqual(card(() => null), {});
});

test('the autoplay an option turned off comes back when the option goes, and one turned off by hand does not', () => {
  const page = tools('/watch?v=9bZkp7q19f0');
  page.set({ stopNext: true });
  page.set({ stopNext: true, hideShare: true });
  assert.deepEqual([page.button.on, page.storage], [false, { 'sobrio-autoplay': 'on' }]);
  page.set({});
  assert.deepEqual([page.button.on, page.storage], [true, {}]);
  // The option went away from a video: YouTube kept the switch off, and this is the next one.
  const next = tools('/watch?v=9bZkp7q19f0', { autoplay: false, storage: { 'sobrio-autoplay': 'on' } });
  next.set({ hideShare: true });
  assert.deepEqual([next.button.on, next.storage], [true, {}]);
  const own = tools('/watch?v=9bZkp7q19f0', { autoplay: false });
  own.set({ stopNext: true });
  own.set({});
  assert.deepEqual([own.button.on, own.storage], [false, {}]);
});

test('a Short stops just before its end, however fast it plays', () => {
  const page = tools('/shorts/9bZkp7q19f0');
  page.set({ shortsNoLoop: true });
  const stops = (currentTime, playbackRate, more) => {
    const video = { duration: 20, currentTime, playbackRate, loop: true, paused: false, matches: () => true, pause() { this.paused = true; }, ...more };
    page.fire('timeupdate', video);
    return video.paused;
  };
  assert.deepEqual([stops(19.5, 1), stops(19.7, 1)], [false, true]);
  assert.deepEqual([stops(18.5, 4), stops(19, 4)], [false, true]); // a second goes by between two events
  assert.equal(stops(19.7, 0.5), true);
  assert.equal(stops(19.7, 1, { loop: false }), false); // set to go on alone: the option for that is off
  const again = { duration: 20, currentTime: 19.8, playbackRate: 1, matches: () => true };
  page.fire('play', again);
  assert.equal(again.currentTime, 0);
});

// youtube-player.js runs in the page: here, in one with only what it looks for.
function page({ on = '', player = null, app = null, search = '', hostname = 'www.youtube.com', hidden = false, storage = {}, every = () => 1, ...globals } = {}) {
  const CONFIG = 'data-sobrio-yt-player';
  const attributes = { [CONFIG]: on };
  const listeners = {};
  let changed;
  const window = {
    addEventListener: (name, listener) => (listeners[name] ??= new Set()).add(listener),
    removeEventListener: (name, listener) => listeners[name]?.delete(listener),
    ...globals,
  };
  const documentElement = {
    getAttribute: (name) => attributes[name] ?? null, hasAttribute: (name) => name in attributes,
    setAttribute: (name, value) => { attributes[name] = value; }, removeAttribute: (name) => { delete attributes[name]; },
  };
  vm.runInNewContext(read('youtube-player.js'), {
    window, setTimeout: () => 0, setInterval: every, clearInterval: () => {},
    document: { documentElement, hidden, querySelector: (selector) => ({ '#movie_player': player, 'ytd-app': app })[selector] ?? null, querySelectorAll: () => [] },
    location: { hostname, pathname: '/watch', search },
    localStorage: {
      getItem: (key) => storage[key] ?? null, setItem: (key, value) => { storage[key] = value; }, removeItem: (key) => { delete storage[key]; },
    },
    MutationObserver: class {
      constructor(run) { changed = run; }
      observe() {}
    },
  });
  return {
    window, attributes, storage,
    heard: () => Object.keys(listeners).filter((name) => listeners[name].size),
    fire: (name, detail, from = []) => {
      const event = { detail, isTrusted: true, stopped: false, composedPath: () => from, stopImmediatePropagation: () => { event.stopped = true; } };
      for (const listener of listeners[name] ?? []) listener(event);
      return event;
    },
    set: (value) => {
      attributes[CONFIG] = value;
      changed();
    },
  };
}
const plain = (value) => JSON.parse(JSON.stringify(value));

test('a click on YouTube leads where the options say, without loading the page', () => {
  const lead = (on, endpoint, from = [], search = '') =>
    plain(page({ on, search }).fire('yt-navigate', { endpoint }, from.map((localName) => ({ localName }))).detail.endpoint);
  const url = ({ commandMetadata }) => commandMetadata.webCommandMetadata.url;

  const short = lead('watchShorts', { reelWatchEndpoint: { videoId: '9bZkp7q19f0' } });
  assert.deepEqual([short.watchEndpoint, url(short), short.reelWatchEndpoint], [{ videoId: '9bZkp7q19f0' }, '/watch?v=9bZkp7q19f0', undefined]);

  const song = { watchEndpoint: { videoId: '9bZkp7q19f0', playlistId: 'RD9bZkp7q19f0', startTimeSeconds: 30 } };
  assert.deepEqual(lead('hideMixes', song).watchEndpoint, { videoId: '9bZkp7q19f0', startTimeSeconds: 30 });
  assert.deepEqual(lead('hideMixes', song, [], '?v=a&list=RD9bZkp7q19f0'), song); // going on inside one
  const list = { watchEndpoint: { videoId: '9bZkp7q19f0', playlistId: 'RDCLAK5uy' } }; // a playlist by YouTube Music
  assert.deepEqual(lead('hideMixes', list), list);

  const home = { browseEndpoint: { browseId: 'FEwhat_to_watch' } };
  for (const [on, from] of [['subscriptionsLogo', ['a', 'ytd-topbar-logo-renderer']], ['hideHome', ['a']]]) {
    const next = lead(on, home, from);
    assert.deepEqual([next.browseEndpoint.browseId, url(next)], ['FEsubscriptions', '/feed/subscriptions'], on);
  }
  // The Home button of the sidebar still opens it.
  assert.deepEqual(lead('hideHome', home, ['a', 'ytd-guide-entry-renderer']), home);
  assert.deepEqual(lead('subscriptionsLogo', home, ['a', 'ytd-guide-entry-renderer']), home);

  const channel = { browseEndpoint: { browseId: 'UCabc', canonicalBaseUrl: '/@example' } };
  assert.equal(url(lead('channelVideos', channel)), '/@example/videos');
  const tab = { browseEndpoint: { ...channel.browseEndpoint, params: 'EgZzaG9ydHM' } };
  assert.deepEqual(lead('channelVideos', tab), tab);
});

test('the player gets the quality and the sound asked for, and YouTube keeps its own choices', () => {
  const tracks = ['es.3', 'en.4'].map((id) => ({ ab: { id, isDefault: id === 'es.3' } }));
  const player = {
    quality: 'auto', track: tracks[0], drc: 1,
    getVideoData: () => ({ video_id: '9bZkp7q19f0' }),
    getAvailableQualityData: () => ['720p60:hd720', '1440p:hd1440', '360p:medium', ':auto'].map((level) => {
      const [qualityLabel, quality] = level.split(':');
      return { qualityLabel, quality };
    }),
    getPreferredQuality() { return this.quality; },
    setPlaybackQualityRange(quality) {
      this.quality = quality;
      storage['yt-player-quality'] = quality;
    },
    getAvailableAudioTracks: () => tracks,
    getAudioTrack() { return this.track; },
    setAudioTrack(track) { this.track = track; },
    getDrcUserPreference() { return this.drc; },
    setDrcUserPreference(value) {
      this.drc = value;
      storage['yt-player-drc-pref'] = value;
    },
  };
  const storage = { 'yt-player-quality': 'hers' };
  const world = page({ on: 'videoQuality:1080 originalAudio stableVolumeOff', player, storage });
  assert.deepEqual([player.quality, player.track, player.drc], ['hd720', tracks[1], 0]); // the nearest below
  assert.deepEqual(storage, { 'yt-player-quality': 'hers' });
  world.set('videoQuality:highest');
  assert.deepEqual([player.quality, player.track, player.drc], ['hd1440', tracks[0], 1]);
  world.set('');
  assert.equal(player.quality, 'auto');
  assert.deepEqual(storage, { 'yt-player-quality': 'hers' });
  assert.deepEqual(world.heard(), []);
});

test('only the site for phones misses that its tab was hidden', () => {
  const missed = (globals) => page({ on: 'backgroundPlayback', ...globals }).fire('visibilitychange').stopped;
  assert.equal(missed({ hostname: 'm.youtube.com', hidden: true }), true);
  assert.equal(missed({ hostname: 'm.youtube.com' }), false); // it is told when it is back
  assert.equal(missed({ hidden: true }), false);
});

test('while a video plays, YouTube hears each minute that someone is there', () => {
  let minute;
  const heard = [];
  const video = { paused: false };
  const window = page({
    on: 'continuePlayback', player: { querySelector: () => video }, every: (run, wait) => { minute = run; return wait; },
    ytglobal: { ytUtilActivityCallback_: () => heard.push('there') },
  }).window;
  minute();
  assert.ok(Date.now() - window._lact < 1000);
  video.paused = true;
  minute();
  assert.deepEqual(heard, ['there']);
});

test('an option YouTube no longer answers as it did does not stop the others', () => {
  let minutes = 0;
  const every = () => ++minutes;
  page({ on: 'nativeTheme:dark continuePlayback', app: { getThemeSettingsToLog: () => undefined }, every });
  page({ on: 'hideAiChapters continuePlayback', every, ytInitialData: { playerOverlays: { playerOverlayRenderer: { decoratedPlayerBarRenderer: {
    decoratedPlayerBarRenderer: { playerBar: { multiMarkersPlayerBarRenderer: { markersMap: {} } } } } } } } });
  page({ on: 'classicControls continuePlayback', every, ytcfg: { set() {}, data_: { WEB_PLAYER_CONTEXT_CONFIGS: { watch: null, embed: { serializedExperimentFlags: 1 } } } } });
  assert.equal(minutes, 3);
});

test('the interruptions notice does not open, and other popups do', () => {
  const popup = (url) => [{ openPopupAction: { popupType: 'TOAST', popup: { notificationActionRenderer: {
    actionButton: { buttonRenderer: { navigationEndpoint: { urlEndpoint: { url } } } } } } } }, null];
  const help = 'https://support.google.com/youtube/answer/3037019#check_ad_blockers';
  const stopped = (on, args, actionName = 'yt-open-popup-action') => page({ on }).fire('yt-action', { actionName, args }).stopped;
  assert.equal(stopped('hideInterruptions', popup(help)), true);
  assert.equal(stopped('hideInterruptions', popup('https://www.youtube.com/premium')), false);
  assert.equal(stopped('hideInterruptions', popup(help), 'yt-close-popup-action'), false);
  assert.equal(stopped('', popup(help)), false);
});

test('automatic chapters leave the data of a video, and those of its author stay', () => {
  const response = (...keys) => ({
    playerOverlays: { playerOverlayRenderer: { decoratedPlayerBarRenderer: { decoratedPlayerBarRenderer: { playerBar: {
      multiMarkersPlayerBarRenderer: { visibleOnLoad: { key: keys[0] }, markersMap: keys.map((key) => ({ key })) },
    } } } } },
    engagementPanels: keys.map((key) => ({ engagementPanelSectionListRenderer: {
      panelIdentifier: `engagement-panel-macro-markers-${key.toLowerCase().replace('_', '-')}` } })),
  });
  const world = page({ on: 'hideAiChapters' });
  const drop = (data) => {
    world.fire('yt-page-data-fetched', { pageData: { response: data } });
    return data;
  };
  const automatic = drop(response('AUTO_CHAPTERS', 'HEATSEEKER'));
  const bar = automatic.playerOverlays.playerOverlayRenderer.decoratedPlayerBarRenderer.decoratedPlayerBarRenderer.playerBar.multiMarkersPlayerBarRenderer;
  assert.deepEqual(plain(bar), { markersMap: [{ key: 'HEATSEEKER' }] });
  assert.equal(automatic.engagementPanels.length, 1);
  assert.ok('data-sobrio-yt-auto-chapters' in world.attributes);
  assert.deepEqual(plain(drop(response('DESCRIPTION_CHAPTERS'))), response('DESCRIPTION_CHAPTERS'));
  assert.ok(!('data-sobrio-yt-auto-chapters' in world.attributes));
});

test('the previous player and video page are asked for as YouTube starts', () => {
  const start = (on) => {
    const { window } = page({ on });
    const data = {};
    window.ytcfg = { data_: data, set(values) { Object.assign(data, values); } };
    window.ytcfg.set({
      EXPERIMENT_FLAGS: { web_watch_split_scroll: true, kevlar: true },
      WEB_PLAYER_CONTEXT_CONFIGS: { watch: { serializedExperimentFlags: 'a=1&delhi_modern_web_player=true&delhi_modern_web_player_icons=true&b=true' } },
    });
    return [data.WEB_PLAYER_CONTEXT_CONFIGS.watch.serializedExperimentFlags, data.EXPERIMENT_FLAGS];
  };
  const own = 'a=1&delhi_modern_web_player=true&delhi_modern_web_player_icons=true&b=true';
  const previous = 'a=1&delhi_modern_web_player=false&delhi_modern_web_player_icons=false&b=true';
  assert.deepEqual(start('stableVolumeOff'), [own, { web_watch_split_scroll: true, kevlar: true }]);
  assert.deepEqual(start('classicControls'), [previous, { web_watch_split_scroll: true, kevlar: true }]);
  assert.deepEqual(start('restoreWatch'), [own, { web_watch_split_scroll: false, kevlar: true }]);
});

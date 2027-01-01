// Firefox loads the helpers through background.scripts; Chrome's service worker imports them.
if (typeof importScripts === 'function') importScripts('guard.js', 'match.js', 'settings.js', 'stats.js', 'blocking.js', 'blocking-background.js');

const { guard, match } = sobrio;

// The userContent.css theme hook. Firefox runs this in a background page, where
// userContent.css reaches; Chrome's service worker has no document and no userContent.css.
function readTheme() {
  if (typeof document === 'undefined') return;
  const style = getComputedStyle(document.documentElement);
  followTheme((name) => style.getPropertyValue(name));
}

// A theme hook into storage, for the pages. live: one that came while the browser runs (theme-live.js),
// kept in storage.session too, for sobrio's own pages (theme-page.js). One at a time, so the last one
// stays and two quick ones do not register light.js twice.
let theming = Promise.resolve();
function followTheme(get, live = false) {
  theming = theming.then(async () => {
    const theme = await sobrio.settings.storeThemeHook(get);
    if (live) await chrome.storage.session.set({ liveTheme: theme });
    await lightScript(theme?.scheme === 'light');
  }).catch((error) => console.warn('sobrio: cannot follow the theme', error));
  return theming;
}

// With a light theme, light.js goes into every frame at document_start, before page.js reads
// storage, so no page blinks black. Kept from one session to the next, and checked once in each:
// Firefox reads userContent.css only when it starts.
async function lightScript(light) {
  const ids = ['light'];
  const registered = (await chrome.scripting.getRegisteredContentScripts({ ids })).length > 0;
  if (light && !registered) {
    await chrome.scripting.registerContentScripts([{
      id: 'light', js: ['light.js'], matches: ['<all_urls>'], runAt: 'document_start', allFrames: true, matchOriginAsFallback: true,
    }]);
  } else if (!light && registered) {
    await chrome.scripting.unregisterContentScripts({ ids });
  }
}

// The excluded sites (pe) get excluded.js at document_start, before page.js reads storage, so not
// even the black cover shows there. The browser keeps it from one session to the next; an update of
// sobrio drops it. One change at a time: two quick ones must not register it twice.
let excluding = Promise.resolve();
function excludedScript() {
  excluding = excluding.then(async () => {
    const ids = ['excluded'];
    const matches = sobrio.settings.excludedMatches(sobrio.settings.excludedList(await chrome.storage.local.get('excluded')));
    const [registered] = await chrome.scripting.getRegisteredContentScripts({ ids });
    if (registered && JSON.stringify([...registered.matches].sort()) === JSON.stringify([...matches].sort())) return;
    if (registered) await chrome.scripting.unregisterContentScripts({ ids });
    if (!matches.length) return;
    await chrome.scripting.registerContentScripts([{
      id: 'excluded', js: ['excluded.js'], matches, runAt: 'document_start', allFrames: true, matchOriginAsFallback: true,
    }]);
  }).catch((error) => console.warn('sobrio: cannot register the excluded sites', error));
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.excluded) excludedScript();
});
chrome.runtime.onStartup.addListener(excludedScript);

// The keys of the shortcut that opens the switcher, for the pages (storage.local.switcherKey):
// where the browser hands a key to the page first, shortcuts.js opens the switcher at the keydown,
// without a trip here. Written only when it changed: every page hears a storage change.
async function storeSwitcherKey() {
  const [commands, platform, { switcherKey }] = await Promise.all([
    chrome.commands.getAll(), chrome.runtime.getPlatformInfo(), chrome.storage.local.get('switcherKey'),
  ]);
  const shortcut = commands.find((command) => command.name === 'open-switcher')?.shortcut;
  const keys = sobrio.settings.commandKeys(shortcut, platform.os === 'mac');
  if ((switcherKey ?? null) !== keys) await chrome.storage.local.set({ switcherKey: keys });
}
// Firefox tells when the person changes it; Chrome's worker reads it again each time it starts.
chrome.commands.onChanged?.addListener(() => storeSwitcherKey().catch(() => {}));

// What every frame starts from, as one text (settings.PAGE_KEYS): written again behind each change of
// a key, and checked once in each session. One at a time, so the last one holds the last change.
let paging = Promise.resolve();
function storePage() {
  paging = paging.then(async () => {
    const { page, ...stored } = await chrome.storage.local.get(['page', ...sobrio.settings.PAGE_KEYS]);
    const text = JSON.stringify(stored);
    if (text !== page) await chrome.storage.local.set({ page: text });
  }).catch((error) => console.warn('sobrio: cannot keep the settings for the pages', error));
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && sobrio.settings.PAGE_KEYS.some((key) => changes[key])) storePage();
});

// What can only have moved while sobrio was not running is checked the first time the background
// starts in a session (storage.session empties when the browser closes and when sobrio is updated or
// turned off). It stops after 30 seconds without work, and most of its starts are the first
// Ctrl+Space in a while, waiting for the list: all this took 4 ms of that.
chrome.storage.session.get('checked').then(({ checked }) => {
  if (!checked || !chrome.commands.onChanged) storeSwitcherKey().catch((error) => console.warn('sobrio: cannot read the shortcut', error));
  if (checked) return;
  chrome.storage.session.set({ checked: true });
  readTheme();
  storePage();
});

const handlers = {
  fetch: (message) => fetchForDarkReader(message.url),
  magnet: (message, sender) => sendMagnet(message.url, sender),
  // What the switcher lists, each as JSON text: the bookmarks and its memory. checked: false when
  // the bookmarks are the ones a background before this one left; asked with checked, the answer
  // waits for the tree.
  bookmarks: async (message) => {
    const { quick, sure } = getBookmarks();
    const [list, stored] = await Promise.all([
      message.checked ? sure.then((text) => ({ text, checked: true })) : quick, storedMemory(),
    ]);
    return { bookmarks: list.text, checked: list.checked, stats: stored.memory ?? JSON.stringify(sobrio.stats.fromStorage(stored)) };
  },
  open: async (message, sender) => {
    await openUrl(message.url, message.newTab, sender.tab);
    if (typeof message.record === 'string') await remember(message.url, message.record);
    return true;
  },
  'block-config': (message, sender) => {
    if (sender.url?.split('#')[0] !== chrome.runtime.getURL('options.html')) return Promise.resolve(false);
    return sobrio.blockingBackground.change(message.rule, message.remove === true);
  },
  'block-pass': async (message, sender) => {
    const bookmarks = await getBookmarks().sure.then(JSON.parse);
    const bookmark = bookmarks.find(({ id }) => id === message.id);
    const host = match.siteHost(bookmark?.url);
    if (!host) return { status: 'missing' };
    if (message.comments === true) {
      if (!/(^|\.)youtube\.com$/.test(host)) return { status: 'missing' };
      return grantYouTubeComments(bookmark, message, sender);
    }
    const result = await sobrio.blockingBackground.grant(host, message.seconds);
    if (result.status === 'ok') {
      await openUrl(bookmark.url, message.newTab, sender.tab);
      if (message.record) await remember(bookmark.url, match.displayTitle(bookmark));
    }
    return result;
  },
  'youtube-channels': (message, sender) => changeYouTubeChannels(message, sender),
  settings: () => chrome.runtime.openOptionsPage().then(() => true),
  // A frame that cannot see the site in the address bar (page.js): the tab's.
  'top-host': async (message, sender) => (sender.tab?.url?.startsWith(sobrio.settings.FILE) ? sobrio.settings.FILE : match.siteHost(sender.tab?.url)),
  // sender.url is the page that asked: sobrio's new tab even where Chrome calls the tab
  // chrome://newtab/.
  shortcut: (message, sender) => runShortcut(message, sender.tab, sender.url),
  // A shortcut about the site pressed inside an iframe: the tab's top frame runs it, as the site in
  // the address bar, finding it again by its keys in its own settings and only if the site is still
  // the one the tab showed. False when nothing there can run it.
  'shortcut-frame': async (message, sender) => {
    if (!sender.tab || typeof message.keys !== 'string') return false;
    const host = match.siteHost(sender.tab.url);
    return chrome.tabs.sendMessage(sender.tab.id, { sobrio: 'run-shortcut', keys: message.keys, host }, { frameId: 0 })
      .then((ran) => ran === true, () => false);
  },
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return;
  const handler = handlers[message?.sobrio];
  if (!handler) {
    // A message nobody here knows: answered empty, or its sender would get an error.
    sendResponse();
    return;
  }
  handler(message, sender).then(sendResponse, (error) => sendResponse({ ok: false, error: String(error) }));
  return true;
});

let commentsWork = Promise.resolve();

function grantYouTubeComments(bookmark, message, sender) {
  const task = commentsWork.then(async () => {
    const duration = 5 * 60000;
    // Keep the current video open when the switcher is invoked from a YouTube tab.
    const tab = sender.tab ?? (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
    const site = match.siteHost(tab?.url);
    const current = !message.newTab && /(^|\.)youtube\.com$/.test(site);
    const result = await sobrio.blockingBackground.grant(current ? site : match.siteHost(bookmark.url), duration / 1000, true);
    if (result.status !== 'ok' && result.status !== 'missing') return result;
    const { youtubeCommentsUntil } = await chrome.storage.local.get('youtubeCommentsUntil');
    const now = Date.now();
    if (!(youtubeCommentsUntil > now && youtubeCommentsUntil <= now + duration)) {
      await chrome.storage.local.set({ youtubeCommentsUntil: now + duration });
    }
    if (!current) await openUrl(bookmark.url, message.newTab, sender.tab);
    return { status: 'ok' };
  });
  commentsWork = task.catch(() => {});
  return task;
}

let channelsWork = Promise.resolve();

// One channel more, or one less, from the settings or from a menu in YouTube.
function changeYouTubeChannels({ path, hide }, sender) {
  const known = sender.url?.split('#')[0] === chrome.runtime.getURL('options.html')
    || /(^|\.)youtube\.com$/.test(match.siteHost(sender.url));
  if (!known || typeof hide !== 'boolean' || typeof path !== 'string') return Promise.resolve(false);
  const task = channelsWork.then(async () => {
    const { settings: raw } = await chrome.storage.local.get('settings');
    const settings = sobrio.settings.mergeSettings(raw);
    const others = settings.youtube.hiddenChannels.filter((one) => one !== path);
    settings.youtube.hiddenChannels = hide ? [...others, path] : others;
    await chrome.storage.local.set({ settings: sobrio.settings.mergeSettings(settings) });
    return true;
  });
  channelsWork = task.catch(() => {});
  return task;
}

async function sendMagnet(url, sender) {
  if (!sender.tab || !guard.magnetLink(url)) return { ok: false };
  const { magnetEnabled, qbit } = await chrome.storage.local.get(['magnetEnabled', 'qbit']);
  const config = magnetEnabled === true && guard.qbitConfig(qbit?.address, qbit?.key);
  if (!config) return { ok: false };
  try {
    const { data_collection: consent } = await chrome.permissions.getAll();
    if (consent ? !guard.magnetData(config.key).every((type) => consent.includes(type)) : chrome.runtime.getBrowserInfo) {
      return { ok: false };
    }
    const body = new FormData();
    body.set('urls', url);
    const response = await fetch(`${config.address}/api/v2/torrents/add`, {
      method: 'POST',
      headers: config.key ? { Authorization: `Bearer ${config.key}` } : {},
      body,
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return { ok: false };
    // qBittorrent 5.1 returns text. 5.2 and later return add counts as JSON.
    const text = (await response.text()).trim();
    if (text === 'Ok.') return { ok: true };
    const result = JSON.parse(text);
    return { ok: result.success_count === 1 || result.pending_count === 1 };
  } catch {
    return { ok: false };
  }
}

chrome.permissions.onRemoved.addListener(({ data_collection: consent }) => {
  if (consent?.some((type) => guard.magnetData(true).includes(type))) {
    chrome.storage.local.get('qbit').then(({ qbit }) => {
      if (consent.some((type) => guard.magnetData(qbit?.key).includes(type))) {
        return chrome.storage.local.set({ magnetEnabled: false });
      }
    }).catch(() => {});
  }
});

// Never sends cookies and never hands back anything but CSS or images, capped in size. CSS goes
// back as text (Chrome sends messages as JSON, so bytes would cost a base64 round trip), images as
// base64.
async function fetchForDarkReader(url) {
  if (!guard.fetchAllowed(url)) return { ok: false, error: 'url not allowed' };
  const response = await fetch(url, { credentials: 'omit' });
  if (response.redirected && !guard.redirectAllowed(response.url)) {
    response.body?.cancel();
    return { ok: false, error: 'redirect not allowed' };
  }
  const type = response.headers.get('content-type');
  if (!guard.responseAllowed(type, Number(response.headers.get('content-length') ?? 0))) {
    response.body?.cancel();
    return { ok: false, error: `response not allowed: ${type}` };
  }
  const chunks = [];
  let size = 0;
  const reader = response.body.getReader();
  for (let read = await reader.read(); !read.done; read = await reader.read()) {
    size += read.value.byteLength;
    if (!guard.responseAllowed(type, size)) {
      reader.cancel();
      return { ok: false, error: 'response too large' };
    }
    chunks.push(read.value);
  }
  const body = await new Blob(chunks).arrayBuffer();
  if (guard.isCss(type)) return { ok: true, status: response.status, type, text: new TextDecoder().decode(body) };
  return { ok: true, status: response.status, type, base64: guard.toBase64(body) };
}

// The bookmarks, flattened, as one JSON text: a message of thousands of objects takes Firefox
// 50 ms to hand to a page, one string a tenth of that. Reading the tree is slow there as well (60
// to 90 ms for 1,500 bookmarks), and its background stops after 30 seconds without work, so the
// text also stays in storage.session, in memory. A background that starts again answers with that
// text at once, as not checked: a change may have come while it was stopped. The tree is read
// behind the answer, and the switcher asks again for the checked text.
let bookmarks = null; // { quick, sure }, good until the bookmarks change
let bookmarksRead = 0; // counts the changes, so a tree read before one is not kept

function getBookmarks() {
  if (bookmarks) return bookmarks;
  const read = bookmarksRead;
  const sure = chrome.bookmarks.getTree().then((tree) => {
    const text = JSON.stringify(match.flattenBookmarks(tree));
    if (read === bookmarksRead) {
      bookmarks = { quick: checked, sure };
      chrome.storage.session.set({ bookmarks: text }).catch(() => {});
    }
    return text;
  });
  const checked = sure.then((text) => ({ text, checked: true }));
  const kept = chrome.storage.session.get('bookmarks').then(({ bookmarks: text }) => (typeof text === 'string' ? { text, checked: false } : checked), () => checked);
  // A tree that cannot be read: whoever asked hears of it, and the next one tries again.
  kept.catch(() => {});
  checked.catch(() => {
    if (read === bookmarksRead) bookmarks = null;
  });
  bookmarks = { quick: kept, sure };
  return bookmarks;
}

// A change wakes the background, which forgets the text and reads the tree again once the changes
// settle (an import brings hundreds), so the next switcher finds the text ready.
// onImportEnded: Chrome says nothing of each bookmark an import brings, only that it ended.
let bookmarksSettle = 0;
for (const event of ['onCreated', 'onRemoved', 'onChanged', 'onMoved', 'onImportEnded']) {
  chrome.bookmarks[event]?.addListener(() => {
    bookmarks = null;
    bookmarksRead += 1;
    chrome.storage.session.remove('bookmarks').catch(() => {});
    clearTimeout(bookmarksSettle);
    bookmarksSettle = setTimeout(getBookmarks, 1000);
  });
}

// The shortcut actions a page cannot run itself (shortcuts.js runs the rest).
async function runShortcut({ action, param, text }, tab, from) {
  const { settings } = await chrome.storage.local.get('settings');
  const { switcher } = sobrio.settings.mergeSettings(settings);
  if (action === 'switcher') return showSwitcher(tab, undefined, from);
  if (action === 'search') return showSwitcher(tab, param, from);
  if (action === 'searchSelection') {
    const engine = match.engineById(param, switcher);
    if (!text || !engine) return showSwitcher(tab, param, from);
    return openUrl(match.searchUrl(engine, text), true, tab);
  }
  if (action === 'openUrl' || action === 'openUrlNewTab') return openUrl(param, action === 'openUrlNewTab', tab);
  if (action === 'settings') return chrome.runtime.openOptionsPage().then(() => true);
  return false;
}

// On sobrio's own new tab the switcher is already there: focus it. Elsewhere, inject it.
async function showSwitcher(tab, mode, from = tab?.url) {
  if (guard.isOwnNewtab(from, NEWTAB)) {
    await chrome.runtime.sendMessage({ sobrio: 'focus-switcher', tabId: tab.id, mode }).catch(() => {});
    return true;
  }
  await injectSwitcher(tab.id, mode);
  return true;
}

// What sobrio.stats.fromStorage reads. The old key is asked for only while there is no other.
async function storedMemory() {
  const { memory } = await chrome.storage.local.get('memory');
  return typeof memory === 'string' ? { memory } : chrome.storage.local.get('stats');
}

// The switcher's memory: count the bookmark just opened, if memory is on.
async function remember(url, title) {
  const { settings } = await chrome.storage.local.get('settings');
  if (!sobrio.settings.mergeSettings(settings).switcher.memory) return;
  const next = sobrio.stats.recordOpen(sobrio.stats.fromStorage(await storedMemory()), url, title);
  await chrome.storage.local.set({ memory: JSON.stringify(sobrio.stats.pruneStats(next)) });
}

// From a page the tab is the sender's; from the popup it is the active one.
async function openUrl(url, newTab, tab) {
  tab ??= (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
  if (newTab) {
    await chrome.tabs.create({ url, index: tab ? tab.index + 1 : undefined, openerTabId: tab?.id });
  } else {
    await chrome.tabs.update(tab.id, { url });
  }
  return true;
}

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  excludedScript();
  // The two lists of every host seen: each has its place in one of the short ones now (detector.seenKey).
  if (reason === 'update') chrome.storage.local.remove(['ownDark', 'seenLight']);
  const self = await Promise.resolve(chrome.management?.getSelf?.()).catch(() => null);
  if (guard.shouldWelcome(reason, self?.installType)) chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'open-switcher') openSwitcher(tab);
});

const NEWTAB = chrome.runtime.getURL('newtab.html');

function openSwitcher(tab) {
  // sobrio's own new tab has the switcher already: focus it there instead of the popup.
  if (guard.isOwnNewtab(tab?.url, NEWTAB)) {
    chrome.runtime.sendMessage({ sobrio: 'focus-switcher', tabId: tab.id }).catch(() => {});
    return;
  }
  // Firefox only allows openPopup() synchronously inside the command handler,
  // so pages where injection cannot work go straight to the popup.
  if (!tab?.id || !guard.canInject(tab.url)) {
    openPopup();
    return;
  }
  injectSwitcher(tab.id).catch(openPopup);
}

// mode: an engine id to open the switcher on, for search shortcuts. A page has the switcher from
// its start (a content script of the top frame), so one call opens it. A tab from before sobrio
// was installed has nothing: its files go in once and open it as they arrive (pendingOpen).
// injectImmediately: now, not when the page is done loading, which is what a call waits for
// otherwise, however long that takes.
async function injectSwitcher(tabId, mode) {
  const target = { tabId };
  const [{ result: opened } = {}] = await chrome.scripting.executeScript({
    target,
    injectImmediately: true,
    func: (m) => {
      const sobrio = (globalThis.sobrio = globalThis.sobrio || {});
      if (sobrio.toggleSwitcher) {
        sobrio.toggleSwitcher(m ?? undefined);
        return true;
      }
      sobrio.pendingOpen = { mode: m ?? undefined };
      return false;
    },
    args: [mode ?? null],
  });
  if (opened) return;
  await chrome.scripting.executeScript({
    target,
    injectImmediately: true,
    files: ['blocking.js', 'settings.js', 'stats.js', 'match.js', 'icons.js', 'switcher-css.js', 'switcher.js'],
  });
}

function openPopup() {
  chrome.action.openPopup().catch((error) => console.warn('sobrio: cannot open the switcher', error));
}

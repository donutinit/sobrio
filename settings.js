// The settings model and the pure helpers around it: site patterns, the userContent.css
// theme hook, Dark Reader's theme and media speed. Loaded by content scripts, extension
// pages and the background; node --test gets the same functions through module.exports.
(() => {
  // Every YouTube option off: false, 0, 'auto' or an empty list. YouTube as it comes, which is what an
  // excluded site gets (excludedSettings), and an option whose parent is off (youtubeInEffect).
  const YOUTUBE_OFF = {
    hideSponsored: false, hideMerch: false, hidePremium: false, hideInterruptions: false,
    cleanFeeds: false, cleanSearch: false, hideMixes: false, hidePlaylists: false, hideMovies: false,
    hideUpcoming: false, hideLive: false, hideStreamed: false, hideMembers: false,
    hideCollaborations: false, hideLowViews: false, hideDubbed: false, watchedPercent: 0,
    hideDismissed: false, hideChannels: false, hiddenChannels: [],
    limitFeeds: false, listHome: false, listSubscriptions: false, listChannelHeaders: false,
    gridColumns: 0, searchSize: 'auto', fullTitles: false, separateViews: false, hideViewsIcon: false,
    hideBadges: false, pausePreviews: false, hidePlaceholders: false,
    hideShorts: false, watchShorts: false, shortsColumns: 0, shortsHover: false, shortsActions: false,
    shortsRelated: false, shortsMusic: false, shortsRemix: false, shortsNoLoop: false, shortsNoScroll: false,
    videoQuality: 'auto', stopNext: false, continuePlayback: false, originalAudio: false,
    stableVolumeOff: false, hideAiChapters: false, noNumberSeek: false,
    classicControls: false, controlsBackground: 'auto', compactPlay: false, ambientOff: false,
    hideNext: false, hideJumpAhead: false, restoreMini: false, cornerFullscreen: false,
    seekControls: false, hideSeekIndicator: false, hideWatermark: false, hideEndCards: false,
    hideEndVideos: false, fullscreenControls: false, fullscreenLikes: false, fullscreenActions: false,
    fullscreenTitle: false, fullscreenMore: false,
    alwaysTheater: false, theater: false, wideTheater: false, theaterHeader: false, compactTheater: false,
    restoreWatch: false, hideRelated: false, relatedBelow: false, smallRelated: false,
    collapseSidebar: false, expandDescription: false, trimMetadata: false, hideInfo: false,
    hideAiSummary: false, hideAsk: false, hideShare: false, hideComments: false, hideGifs: false,
    hideChat: false, fullscreenChat: false, hidePrompts: false, snapshot: false, snapshotFormat: 0,
    transcript: false,
    hideHome: false, subscriptionsLogo: false, prioritizeSubscriptions: false, guideYouFirst: false,
    guideYouLinks: false, tidyGuide: false, hideGuideSubscriptions: false, hideCategories: false,
    hideLatest: false, hideVoice: false, hideCreate: false, hideNotifications: false,
    nativeTheme: 'auto', plainTitles: false, quietHover: false, plainProgress: false,
    channelVideos: false, wideChannel: false, hideChannelBanner: false, pauseChannelTrailer: false,
    embedShare: false, embedPause: false, mobileGrid: false, hideOpenApp: false, hideExplore: false,
    backgroundPlayback: false,
  };

  const DEFAULTS = {
    css: {
      corners: true, shadows: true, blur: true, animations: true, youtubePlayer: true,
      smoothScroll: true, thinScrollbars: true, fixedBackgrounds: true,
      hideScrollbars: true, underlineLinks: true, selectableText: true, noUppercase: true,
      grayscaleMedia: false, focusRing: false, custom: '',
    },
    dark: {
      enabled: true, detect: true, brightness: 100, contrast: 100, sepia: 0, grayscale: 0,
      background: '#000000', text: '#e8e6e3', selection: '',
    },
    switcher: {
      bookmarks: true, autoSearch: true, commands: true, hints: true,
      engines: { google: true, duckduckgo: true, youtube: true, wikipedia: true, github: true },
      precision: 'normal', defaultEngine: 'google', customEngines: [], memory: true,
      commandNames: { dark: 'pz', css: 'px', exclude: 'pe', pause: 'pd', settings: 'settings' },
    },
    newtab: {
      style: 'editorial', locales: ['en', 'de', 'es', 'fr'], clock: '24', date: true, time: true, switcher: true,
      layout: 'clasico', greeting: true, name: 'Patrón', focusPage: true,
      customTimeFont: '', customDateFont: '', customTimeWeight: 300,
    },
    speed: { enabled: true, speed: 1, step: 0.05, shortcuts: true, rules: [] },
    media: { pauseAutoplay: false },
    youtube: {
      ...YOUTUBE_OFF,
      hideSponsored: true, hideMerch: true, hidePremium: true, hideInterruptions: true,
      cleanFeeds: true, cleanSearch: true, hideMovies: true, hideMembers: true,
      gridColumns: 4, fullTitles: true, separateViews: true, pausePreviews: true,
      hideShorts: true, watchShorts: true, shortsActions: true, shortsRelated: true, shortsMusic: true,
      shortsRemix: true, shortsNoLoop: true, shortsNoScroll: true,
      videoQuality: '1440', continuePlayback: true, originalAudio: true, stableVolumeOff: true, hideAiChapters: true,
      classicControls: true, compactPlay: true, ambientOff: true, hideNext: true, hideJumpAhead: true,
      hideWatermark: true, hideEndCards: true, hideEndVideos: true, plainProgress: true,
      fullscreenControls: true, fullscreenLikes: true, fullscreenActions: true, fullscreenTitle: true, fullscreenMore: true,
      alwaysTheater: true, theater: true, smallRelated: true, expandDescription: true, trimMetadata: true,
      hideInfo: true, hideAiSummary: true, hideAsk: true, hideShare: true,
      subscriptionsLogo: true, prioritizeSubscriptions: true, hideGuideSubscriptions: true, hideLatest: true,
      hideVoice: true, hideNotifications: true, plainTitles: true, quietHover: true,
    },
    exceptions: { local: true },
    shortcuts: [],
  };

  // What every frame reads as it starts, and follows. The background keeps them together as one JSON
  // text too (storage.local.page): Firefox brings each key on a trip of its own, one after another,
  // so the text gets there 6 ms before the twelve.
  const PAGE_KEYS = ['excluded', 'darkOff', 'cssOff', 'animOff', 'settings', 'theme', 'darkPause', 'switcherKey',
    'magnetEnabled', 'blockRules', 'blockPasses', 'youtubeCommentsUntil'];

  const ACTIONS = {
    switcher: null, toggleDark: null, toggleCss: null, toggleDarkEverywhere: null, copyCleanUrl: null,
    settings: null, search: 'engine', searchSelection: 'engine', openUrl: 'url', openUrlNewTab: 'url', speed: 'speed',
  };
  const FONT_UNSAFE = /[;{}<>\\]/;

  const HEX = /^#[0-9a-f]{6}$/i;
  const bool = (v) => typeof v === 'boolean';
  const switches = (level) => {
    const valid = {};
    for (const key in level) valid[key] = bool;
    return valid;
  };
  const range = (low, high) => (v) => typeof v === 'number' && Number.isFinite(v) && v >= low && v <= high;
  const oneOf = (...options) => (v) => options.includes(v);
  const color = (v) => typeof v === 'string' && HEX.test(v);
  const canonicalLocale = (v) => {
    if (typeof v !== 'string' || !v) return null;
    try {
      return Intl.getCanonicalLocales(v)[0] ?? null;
    } catch {
      return null;
    }
  };

  const fontName = (v) => typeof v === 'string' && v.length <= 100 && !FONT_UNSAFE.test(v);

  // Same shape as DEFAULTS: each leaf says what a stored value must be to be kept.
  // A switcher command: one word of letters or digits, any alphabet, at most 16.
  const isCommandWord = (v) => typeof v === 'string' && /^[\p{L}\p{N}]{1,16}$/u.test(v.trim());

  const VALID = {
    css: { ...switches(DEFAULTS.css), custom: (v) => typeof v === 'string' },
    dark: {
      enabled: bool, detect: bool, brightness: range(50, 150), contrast: range(50, 150),
      sepia: range(0, 100), grayscale: range(0, 100), background: color, text: color,
      selection: (v) => v === '' || color(v),
    },
    switcher: {
      bookmarks: bool, autoSearch: bool, commands: bool, hints: bool,
      engines: switches(DEFAULTS.switcher.engines),
      precision: oneOf('strict', 'normal', 'loose'),
      defaultEngine: (v) => typeof v === 'string',
      customEngines: Array.isArray,
      memory: bool,
      commandNames: { dark: isCommandWord, css: isCommandWord, exclude: isCommandWord, pause: isCommandWord, settings: isCommandWord },
    },
    newtab: {
      style: oneOf('editorial', 'suizo', 'maquina', 'libro', 'tema', 'custom'), locales: Array.isArray,
      clock: oneOf('auto', '24', '12'), date: bool, time: bool, switcher: bool,
      layout: oneOf('clasico', 'hora', 'linea', 'apilado', 'esquina', 'analogico'),
      greeting: bool, name: (v) => typeof v === 'string', focusPage: bool,
      customTimeFont: fontName, customDateFont: fontName,
      customTimeWeight: oneOf(100, 200, 300, 400, 500, 600, 700, 800, 900),
    },
    speed: { enabled: bool, speed: range(0.25, 4), step: oneOf(0.05, 0.1, 0.25), shortcuts: bool, rules: Array.isArray },
    media: { pauseAutoplay: bool },
    youtube: {
      ...switches(DEFAULTS.youtube),
      // From 101 to 103: that many more per row than YouTube puts by itself.
      gridColumns: (value) => Number.isInteger(value) && value !== 1 && ((value >= 0 && value <= 8) || (value > 100 && value <= 103)),
      shortsColumns: (value) => Number.isInteger(value) && value >= 0 && value !== 1 && value <= 12,
      watchedPercent: oneOf(0, 1, 25, 50, 75, 80, 85, 90, 95, 100),
      hiddenChannels: Array.isArray,
      searchSize: oneOf('auto', 'medium', 'small', 'xsmall'),
      videoQuality: oneOf('auto', 'highest', '2160', '1440', '1080', '720', '480', '360', '240', '144'),
      controlsBackground: oneOf('auto', 'dark', 'blur', 'transparent'),
      snapshotFormat: oneOf(0, 75, 85, 95), // PNG, or the quality of a JPEG
      nativeTheme: oneOf('auto', 'device', 'dark', 'light'),
    },
    exceptions: { local: bool },
    shortcuts: Array.isArray,
  };

  const httpUrl = (v) => {
    try {
      return typeof v === 'string' && ['http:', 'https:'].includes(new URL(v).protocol);
    } catch {
      return false;
    }
  };

  function mergeEngines(list) {
    const ids = new Set();
    return list
      .map((engine, i) => {
        if (!isObject(engine) || typeof engine.name !== 'string' || !engine.name.trim()) return null;
        if (!httpUrl(engine.url) || !engine.url.includes('%s')) return null;
        let id = typeof engine.id === 'string' && /^custom-[a-z0-9]+$/.test(engine.id) ? engine.id : `custom-${i + 1}`;
        if (ids.has(id)) id = `custom-${i + 1}`;
        ids.add(id);
        return { id, name: engine.name.trim().slice(0, 40), url: engine.url };
      })
      .filter(Boolean)
      .slice(0, 10);
  }

  const PARAM = {
    engine: (v) => typeof v === 'string' && /^[a-z0-9-]+$/.test(v),
    url: httpUrl,
    speed: range(0.25, 4),
  };

  function mergeShortcuts(list) {
    const seen = new Set();
    const out = [];
    for (const item of list) {
      if (!isObject(item) || !isValidShortcutKeys(item.keys) || seen.has(item.keys)) continue;
      if (!Object.hasOwn(ACTIONS, item.action)) continue;
      const kind = ACTIONS[item.action];
      if (kind && !PARAM[kind](item.param)) continue;
      seen.add(item.keys);
      out.push(kind ? { keys: item.keys, action: item.action, param: item.param } : { keys: item.keys, action: item.action });
    }
    return out.slice(0, 30);
  }

  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

  function mergeLevel(defaults, valid, stored) {
    const from = isObject(stored) ? stored : {};
    const out = {};
    for (const key in defaults) {
      const fallback = defaults[key];
      if (isObject(fallback)) out[key] = mergeLevel(fallback, valid[key], from[key]);
      // Defaults are booleans, numbers, strings or lists of them: a list is copied, the rest is kept.
      else out[key] = valid[key](from[key]) ? from[key] : Array.isArray(fallback) ? [...fallback] : fallback;
    }
    return out;
  }

  // The YouTube options an older version saved with another name or in one piece. What is already
  // in today's form comes out the same.
  function migrateYouTube(stored) {
    if (!isObject(stored)) return stored;
    const next = { ...stored };
    const missing = (key) => !Object.hasOwn(stored, key);
    if (stored.smallSearch === true && missing('searchSize')) next.searchSize = 'small';
    if (stored.controlsBackdrop === true && missing('controlsBackground')) next.controlsBackground = 'dark';
    if (stored.hideEndScreen === true && missing('hideEndCards')) next.hideEndCards = next.hideEndVideos = true;
    // It hid the comments and the chat too.
    if (stored.hidePrompts === true && missing('hideComments')) next.hideComments = true;
    if (missing('hideChat') && (stored.hidePrompts === true || stored.fullscreenChat === true)) {
      next.hideChat = true;
      next.fullscreenChat = stored.hidePrompts !== true;
    }
    // Every description used to open by itself, with no option.
    if (missing('expandDescription')) next.expandDescription = true;
    return next;
  }

  // The YouTube options that only count while another one is on: the settings show them under it,
  // and YouTube's pages get them off without it.
  const YOUTUBE_UNDER = {
    listChannelHeaders: ['listHome', 'listSubscriptions'],
    hideSeekIndicator: ['seekControls'],
    theaterHeader: ['theater', 'alwaysTheater', 'wideTheater', 'compactTheater'],
    relatedBelow: ['hideRelated'],
    fullscreenChat: ['hideChat'],
    snapshotFormat: ['snapshot'],
    guideYouFirst: ['prioritizeSubscriptions'],
    guideYouLinks: ['prioritizeSubscriptions'],
    hideGuideSubscriptions: ['tidyGuide'],
  };
  const youtubeCounts = (youtube, key) => !YOUTUBE_UNDER[key] || YOUTUBE_UNDER[key].some((other) => youtube[other]);
  function youtubeInEffect(youtube) {
    return Object.fromEntries(Object.entries(youtube)
      .map(([key, value]) => [key, youtubeCounts(youtube, key) ? value : YOUTUBE_OFF[key]]));
  }

  // The path of a YouTube channel, from its address, that same path or its @name. '' for the rest.
  function channelPath(text) {
    const address = text.trim().replace(/^@/, '/@').replace(/^(?=(?:www\.|m\.)?youtube\.com\/)/i, 'https://');
    const url = URL.parse(address, 'https://www.youtube.com');
    if (!url || !/(^|\.)youtube\.com$/i.test(url.hostname) || !['http:', 'https:'].includes(url.protocol)) return '';
    const path = /^\/(?:@[^/]+|(?:channel|user|c)\/[^/]+)/.exec(url.pathname)?.[0] ?? '';
    return path.startsWith('/@') ? path.toLowerCase() : path;
  }

  // youtube: false leaves YouTube's own settings at their defaults, unread. They are half of what
  // there is, and every frame of every other site merges the settings as it starts.
  const { youtube: YOUTUBE_DEFAULTS, ...ELSEWHERE } = DEFAULTS;
  function mergeSettings(stored, { youtube = true } = {}) {
    const from = youtube && isObject(stored) ? { ...stored, youtube: migrateYouTube(stored.youtube) } : stored;
    const settings = mergeLevel(youtube ? DEFAULTS : ELSEWHERE, VALID, from);
    if (!youtube) settings.youtube = YOUTUBE_DEFAULTS;
    settings.css.custom = settings.css.custom.slice(0, 50000);
    settings.switcher.customEngines = mergeEngines(settings.switcher.customEngines);
    const engineIds = [...Object.keys(DEFAULTS.switcher.engines), ...settings.switcher.customEngines.map((e) => e.id)];
    if (!engineIds.includes(settings.switcher.defaultEngine)) settings.switcher.defaultEngine = 'google';
    if (youtube) settings.youtube.hiddenChannels = [...new Set(settings.youtube.hiddenChannels.slice(0, 2000)
      .filter((path) => typeof path === 'string' && path.length <= 250 && /^\/(?:@[^/?#\s]+|(?:channel|c|user)\/[^/?#\s]+)$/u.test(path))
      .map((path) => path.startsWith('/@') ? path.toLowerCase() : path))].slice(0, 500);
    settings.newtab.name = settings.newtab.name.slice(0, 40);
    // The switcher's commands: one word each, lower case, and no two alike (else the defaults).
    const names = settings.switcher.commandNames;
    for (const kind of Object.keys(names)) names[kind] = names[kind].trim().toLowerCase();
    // Saved before pe existed, with pe as the word of another command: the words saved stay.
    if (!isCommandWord(stored?.switcher?.commandNames?.exclude)
      && Object.keys(names).some((kind) => kind !== 'exclude' && names[kind] === names.exclude)) names.exclude = 'exclude';
    if (new Set(Object.values(names)).size < Object.keys(names).length) {
      settings.switcher.commandNames = structuredClone(DEFAULTS.switcher.commandNames);
    }
    settings.shortcuts = mergeShortcuts(settings.shortcuts);
    settings.dark.background = settings.dark.background.toLowerCase();
    settings.dark.text = settings.dark.text.toLowerCase();
    settings.dark.selection = settings.dark.selection.toLowerCase();
    // The new tab picks one of these at random for the date; none means the browser's.
    settings.newtab.locales = [...new Set(settings.newtab.locales.slice(0, 100).map(canonicalLocale).filter(Boolean))].slice(0, 30);
    settings.speed.speed = snapSpeed(settings.speed.speed);
    settings.speed.rules = settings.speed.rules
      .slice(0, 1000)
      .map((rule) => isObject(rule) && { pattern: normalizePattern(rule.pattern), speed: rule.speed })
      .filter((rule) => rule && rule.pattern && range(0.25, 4)(rule.speed))
      .map((rule) => ({ ...rule, speed: snapSpeed(rule.speed) }))
      .slice(0, 200);
    settings.shortcuts = settings.shortcuts.map((s) => (s.action === 'speed' ? { ...s, param: snapSpeed(s.param) } : s));
    return settings;
  }

  // A backup of everything the person chose: the settings, the four exception lists and the
  // switcher's memory. Not the theme, which comes from this machine's userContent.css.
  function makeBackup(stored, version, now = new Date()) {
    const list = (value) => (Array.isArray(value) ? value.filter((p) => typeof p === 'string') : []);
    return {
      sobrio: 1,
      version,
      exported: now.toISOString(),
      settings: mergeSettings(stored?.settings),
      cssOff: list(stored?.cssOff),
      darkOff: list(stored?.darkOff),
      ...(Array.isArray(stored?.excluded) && { excluded: list(stored.excluded) }),
      ...(Array.isArray(stored?.animOff) && { animOff: list(stored.animOff) }),
      stats: isObject(stored?.stats) ? stored.stats : {},
    };
  }

  // A backup file back into storage values, every field checked as on any read: what is wrong is
  // dropped and the rest comes in. Not a sobrio backup: null. No excluded or animOff list:
  // undefined (the default stays).
  function readBackup(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return null;
    }
    if (!isObject(data) || data.sobrio !== 1) return null;
    // At most 500 sites per list: enough for anyone, and every page reads the lists as it loads.
    const patterns = (value) => (Array.isArray(value)
      ? [...new Set(value.slice(0, 2000).map(normalizePattern).filter(Boolean))].slice(0, 500)
      : []);
    return {
      settings: mergeSettings(data.settings),
      excluded: Array.isArray(data.excluded) ? patterns(data.excluded) : undefined,
      cssOff: patterns(data.cssOff),
      darkOff: patterns(data.darkOff),
      animOff: Array.isArray(data.animOff) ? patterns(data.animOff) : undefined,
      stats: readStats(data.stats),
    };
  }

  // What an import would bring that reaches beyond sobrio, shown before it is confirmed: the hosts
  // the CSS loads from (@import, url()), the person's own engines and where URL shortcuts go.
  function backupDetails(backup) {
    const { css, switcher, shortcuts } = backup.settings;
    const hostOf = (url) => {
      try {
        const parsed = new URL(url, 'https://relative.invalid/');
        return ['http:', 'https:'].includes(parsed.protocol) && parsed.hostname !== 'relative.invalid' ? parsed.hostname : '';
      } catch {
        return '';
      }
    };
    const references = [
      ...[...css.custom.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)].map((m) => m[2]),
      ...[...css.custom.matchAll(/@import\s+(['"])([^'"]+)\1/gi)].map((m) => m[2]),
    ];
    return {
      cssLength: css.custom.length,
      cssHosts: [...new Set(references.map(hostOf).filter(Boolean))],
      engines: switcher.customEngines.map((engine) => ({
        name: engine.name, host: hostOf(engine.url), isDefault: switcher.defaultEngine === engine.id,
      })),
      addresses: shortcuts.filter((s) => s.action === 'openUrl' || s.action === 'openUrlNewTab')
        .map((s) => ({ keys: s.keys, host: hostOf(s.param) })),
    };
  }

  // The switcher's memory from a backup: any page it opened (an address up to 2,048 characters),
  // a count up to a million and a last open no later than tomorrow; at most 2,000, the newest.
  function readStats(value) {
    if (!isObject(value)) return {};
    const latest = Date.now() + 86400000;
    const entries = Object.entries(value).filter(([url, entry]) => url.length <= 2048 && isObject(entry)
      && Number.isInteger(entry.count) && entry.count > 0 && entry.count <= 1e6
      && Number.isFinite(entry.last) && entry.last >= 0 && entry.last <= latest);
    return Object.fromEntries(entries
      .sort(([, a], [, b]) => b.last - a.last)
      .slice(0, 2000)
      .map(([url, entry]) => [url, { count: entry.count, last: entry.last, title: typeof entry.title === 'string' ? entry.title.slice(0, 200) : '' }]));
  }

  // "example.com" is that host only; "*.example.com" is example.com and every subdomain.
  function hostMatches(pattern, host) {
    if (!host) return false;
    if (pattern.startsWith('*.')) {
      const base = pattern.slice(2);
      return host === base || host.endsWith(`.${base}`);
    }
    return host === pattern;
  }

  function normalizePattern(input) {
    if (typeof input !== 'string') return null;
    let value = input.trim().toLowerCase();
    const wildcard = value.startsWith('*.');
    if (wildcard) value = value.slice(2);
    if (!value || /\s/.test(value)) return null;
    let host;
    try {
      host = new URL(value.includes('://') ? value : `http://${value}`).hostname;
    } catch {
      return null;
    }
    host = host.replace(/\.$/, '');
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(host)) return null;
    return (wildcard ? '*.' : '') + host;
  }

  function matchingPatterns(list, host) {
    return (Array.isArray(list) ? list : []).filter((p) => typeof p === 'string' && hostMatches(p, host));
  }

  // pz, px and pe: turning a site off adds its exact host; turning it on removes every pattern that
  // covers it, wildcards included.
  function toggledPatterns(list, host) {
    const patterns = Array.isArray(list) ? list.filter((p) => typeof p === 'string') : [];
    const covering = matchingPatterns(patterns, host);
    return covering.length ? patterns.filter((p) => !covering.includes(p)) : [...patterns, host];
  }

  // storage.local holds {darkOff: string[], cssOff: string[], excluded: string[]} of patterns; true
  // means on, except excluded: true there means sobrio does nothing to the page (pe).
  // Sites where the stylesheet leaves animations and transitions alone (animOff), until the
  // person saves a list of their own. ChatGPT's view drifts while it writes if they are cut.
  const DEFAULT_ANIM_OFF = ['chatgpt.com'];
  // The excluded sites, also until the person saves a list of their own (pe on any site does).
  const DEFAULT_EXCLUDED = ['*.songsterr.com', '*.vondiego.com'];
  const excludedList = (stored) => (Array.isArray(stored?.excluded) ? stored.excluded : DEFAULT_EXCLUDED);

  // local: an address of this machine or the local network, any port, excluded as a whole
  // (exceptions.local, on by default): what runs there is the person's own work, to be seen as it is.
  // top: the site in the address bar, for a frame inside it. Its exceptions count too, so a site
  // turned off is off in everything it shows (a claude.ai artifact, a video from another site).
  // file: the frame shows a file (isFile), which goes with the local addresses.
  function siteState(stored, host, top = host, file = false) {
    const hosts = top && top !== host ? [host, top] : [host];
    const off = (list) => hosts.some((h) => matchingPatterns(list, h).length > 0);
    const animOff = Array.isArray(stored?.animOff) ? stored.animOff : DEFAULT_ANIM_OFF;
    // settings.exceptions.local as mergeSettings would read it, without merging everything else.
    const keepLocal = stored?.settings?.exceptions?.local;
    const local = (typeof keepLocal === 'boolean' ? keepLocal : DEFAULTS.exceptions.local) && (file || hosts.some(isLocalHost));
    const excluded = local || off(excludedList(stored));
    return {
      dark: !excluded && !off(stored?.darkOff),
      css: !excluded && !off(stored?.cssOff),
      animations: !off(animOff),
      local,
      excluded,
    };
  }

  // The settings as an excluded site gets them: no YouTube controls, no media speed nor its keys, no
  // pause of autoplay, no shortcuts. page.js holds back the rest (magnet links, the switcher's key).
  function excludedSettings(settings) {
    return {
      ...settings,
      youtube: structuredClone(YOUTUBE_OFF),
      speed: { ...settings.speed, enabled: false },
      media: { ...settings.media, pauseAutoplay: false },
      shortcuts: [],
    };
  }

  // The excluded sites as the browser's match patterns, for excluded.js. One it does not take would
  // refuse them all, so what is not a plain host stays out, and a number has no subdomains.
  function excludedMatches(list) {
    const patterns = (Array.isArray(list) ? list : []).map(normalizePattern).filter(Boolean)
      .map((pattern) => (/^\*\.[\d.]+$/.test(pattern) ? pattern.slice(2) : pattern));
    return [...new Set(patterns)].sort().map((pattern) => `*://${pattern}/*`);
  }

  // pd pauses dark mode and the stylesheet everywhere: storage.local.darkPause is when the pause ends (ms since the
  // epoch). The milliseconds left of it, 0 when there is none; one longer than any pd can ask for
  // (a clock set back) counts as none.
  const PAUSE_MINUTES = 3;
  const PAUSE_MAX = 999;
  function pauseLeft(until, now) {
    const left = typeof until === 'number' ? until - now : 0;
    return left > 0 && left <= PAUSE_MAX * 60000 ? left : 0;
  }

  // A file and not a page of a site: whatever is opened from the disk, and what the browser shows by
  // itself, from anywhere: a PDF or an image. Not a video or a sound, which have their speed to set, nor
  // text and JSON, which are read as a page is.
  // FILE stands for the host of a tab with a file from the disk (page.js, background.js).
  const FILE = 'file:';
  const isFile = ({ location, contentType }) => location?.protocol === FILE || /^(?:application\/pdf|image\/)/.test(contentType);

  // localhost (and *.localhost), the loopback, private, link-local and shared (100.64/10, as
  // Tailscale uses) IPv4 ranges, IPv6 loopback, unique local and link-local, and .local names.
  function isLocalHost(host) {
    let name = String(host ?? '').toLowerCase();
    if (name.startsWith('[')) name = name.slice(1, -1);
    if (name.endsWith('.')) name = name.slice(0, -1);
    if (name === FILE || name === 'localhost' || name.endsWith('.localhost') || name.endsWith('.local')) return true;
    // Every frame asks this four times as it starts: a name that ends in a letter is no address.
    if (!/[\d:]/.test(name.slice(-1)) && !name.includes(':')) return false;
    const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(name);
    if (v4) {
      const [a, b, c, d] = v4.slice(1).map(Number);
      if ([a, b, c, d].some((n) => n > 255)) return false;
      return a === 127 || a === 10 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
        || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127);
    }
    return name === '::1' || /^f[cd][0-9a-f]{0,2}:/.test(name) || /^fe[89ab][0-9a-f]?:/.test(name);
  }

  function hookColor(value) {
    const v = value.trim().toLowerCase();
    if (HEX.test(v)) return v;
    const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(v);
    if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
    const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/][^)]*)?\)$/.exec(v);
    if (!rgb || rgb.slice(1).some((n) => Number(n) > 255)) return null;
    return `#${rgb.slice(1).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
  }

  const HOOK_COLORS = {
    background: '--sobrio-background', text: '--sobrio-text', textMuted: '--sobrio-text-muted',
    selection: '--sobrio-selection', border: '--sobrio-border', accent: '--sobrio-accent',
  };

  // get(name) returns a custom property as getComputedStyle gives it ('' when unset).
  function parseThemeHook(get) {
    const theme = {};
    for (const [key, name] of Object.entries(HOOK_COLORS)) {
      const value = hookColor(get(name) ?? '');
      if (value) theme[key] = value;
    }
    const corners = (get('--sobrio-corners') ?? '').trim();
    if (corners === 'square' || corners === 'round') theme.corners = corners;
    // Round corners: a radius for the switcher, one for fields and buttons, and their curve.
    const px = (name) => {
      const match = /^(\d+(?:\.\d+)?)(px)?$/.exec((get(name) ?? '').trim());
      return match && Number(match[1]) <= 40 ? Number(match[1]) : null;
    };
    const radius = px('--sobrio-radius');
    if (radius !== null) theme.radius = radius;
    const radiusSmall = px('--sobrio-radius-small');
    if (radiusSmall !== null) theme.radiusSmall = radiusSmall;
    const power = Number((get('--sobrio-corner-power') ?? '').trim() || NaN);
    if (power >= 1 && power <= 20) theme.cornerPower = power;
    const font = (get('--sobrio-font') ?? '').trim();
    if (font && !/[;{}<>\\]/.test(font)) theme.font = font;
    // Light or dark, as the theme says, else as its background is: a light one is never a dark
    // mode's black (dot's light face before it said so).
    const scheme = (get('--sobrio-scheme') ?? '').trim();
    if (scheme === 'light' || scheme === 'dark') theme.scheme = scheme;
    else if (theme.background) theme.scheme = lightness(theme.background) > 127.5 ? 'light' : 'dark';
    return Object.keys(theme).length ? theme : null;
  }

  // sobrio's own pages and switcher are square, unless the theme hook asks for round corners and
  // gives a radius. Then they follow the theme's curve, a superellipse |x|^n + |y|^n = 1 as
  // Hyprland draws its windows (n is its rounding_power: 2 a circle, 4 a squircle, 6 dot's).
  // Firefox does not draw corner-shape yet, so the corners are drawn as images (squircleBorder).
  function roundCorners(theme) {
    if (theme?.corners !== 'round' || !(theme.radius > 0)) return null;
    return { radius: theme.radius, small: theme.radiusSmall ?? theme.radius, power: theme.cornerPower ?? 2 };
  }

  // One corner of radius r and power n: points from the left edge (0, r) to the top edge (r, 0),
  // measured from the corner.
  function squircleCorner(r, n, steps = 16) {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const angle = (i / steps) * (Math.PI / 2);
      // Exact at the ends: cos(π/2) is not quite 0 in floating point.
      const cos = i === steps ? 0 : Math.cos(angle);
      const sin = i === 0 ? 0 : Math.sin(angle);
      return [r - r * cos ** (2 / n), r - r * sin ** (2 / n)];
    });
  }

  // The four corners clockwise from the top left, each point as [x, y, fromRight, fromBottom].
  function squircleOutline(r, n) {
    const corner = squircleCorner(r, n);
    return [
      ...corner.map(([x, y]) => [x, y, false, false]),
      ...corner.map(([x, y]) => [y, x, true, false]),
      ...corner.map(([x, y]) => [x, y, true, true]),
      ...corner.map(([x, y]) => [y, x, false, true]),
    ];
  }

  const round3 = (v) => Math.round(v * 1000) / 1000;

  // A box with those corners, for border-image: the corners stay as drawn and the edges stretch,
  // so it fits a box of any size and draws its fill and its 1px stroke along the curve. fill and
  // stroke are CSS colors; empty draws none.
  function squircleBorder(r, n, { fill = '', stroke = '' } = {}) {
    const slice = Math.ceil(r) + 1;
    const size = slice * 2 + 1;
    const inset = stroke ? 0.5 : 0;
    const points = squircleOutline(Math.max(0, r - inset), n).map(([x, y, right, bottom]) =>
      `${round3(right ? size - inset - x : inset + x)} ${round3(bottom ? size - inset - y : inset + y)}`);
    const paint = `fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ''}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<path d="M${points.join('L')}Z" ${paint}/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${slice} fill / ${slice}px`;
  }

  // The same outline as a clip-path, for a box whose own background must follow it.
  function squircleClip(r, n) {
    const at = (v, far) => (far ? `calc(100% - ${round3(v)}px)` : `${round3(v)}px`);
    return `polygon(${squircleOutline(r, n).map(([x, y, right, bottom]) => `${at(x, right)} ${at(y, bottom)}`).join(', ')})`;
  }

  // Saves what the hook gives (null when userContent.css has none), only when it changed:
  // every page re-applies on a storage change, and Firefox restarts the background often.
  async function storeThemeHook(get) {
    const theme = parseThemeHook(get);
    const { theme: saved } = await chrome.storage.local.get('theme');
    if (JSON.stringify(saved ?? null) !== JSON.stringify(theme)) await chrome.storage.local.set({ theme });
    return theme;
  }

  // A color as the gray of its same lightness. Dark Reader gives every gray text of a page the hue
  // and saturation of its text color, at a lower lightness, where a theme's near-white tint turns
  // into a plain color: #edf1ff made Wikipedia's text lilac (#b6c6ff).
  function grayOf(hex) {
    const level = Math.round(lightness(hex));
    return `#${level.toString(16).padStart(2, '0').repeat(3)}`;
  }

  // HSL lightness, 0 to 255.
  function lightness(hex) {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return (Math.max(...channels) + Math.min(...channels)) / 2;
  }

  // Dark Reader's theme. With a light theme hook, its light mode: every lightness of the page
  // goes between the theme's text and its background, so a white page turns the theme's paper and
  // a dark one stays dark (nothing is inverted).
  function darkTheme(dark, theme) {
    const filters = { brightness: dark.brightness, contrast: dark.contrast, sepia: dark.sepia, grayscale: dark.grayscale };
    // The theme's text is made for its own pages; on the web, its lightness only.
    const text = theme?.text && grayOf(theme.text);
    if (theme?.scheme === 'light') {
      return {
        mode: 0, ...filters,
        lightSchemeBackgroundColor: theme.background ?? '#ffffff',
        lightSchemeTextColor: text ?? '#000000',
        selectionColor: theme.selection ?? 'auto',
      };
    }
    return {
      mode: 1, ...filters,
      darkSchemeBackgroundColor: theme?.background ?? dark.background,
      darkSchemeTextColor: text ?? dark.text,
      selectionColor: theme?.selection ?? (dark.selection || 'auto'),
    };
  }

  function desiredSpeed(speed, host) {
    return speed.rules.find((rule) => hostMatches(rule.pattern, host))?.speed ?? speed.speed;
  }

  // Diego's rule: anything from 0.91 to 1.09 is just 1.
  const nearOne = (v) => v >= 0.91 && v <= 1.09;
  const snapSpeed = (v) => (nearOne(v) ? 1 : v);

  // One step, rounded to 2 decimals and kept within 0.25 and 4. Leaving 1 jumps past the band
  // around it (1 → 1.1 with a 0.05 step), so ] and [ never stick there.
  function stepSpeed(value, step, dir) {
    const fit = (v) => Math.min(4, Math.max(0.25, Math.round(v * 100) / 100));
    let next = fit(value + dir * step);
    if (nearOne(value)) {
      while (nearOne(next) && next > 0.25 && next < 4) next = fit(next + dir * step);
      return next;
    }
    return snapSpeed(next);
  }

  const LOAD_WINDOW = 1500; // ms after a new source in which a reset to 1 is the site's doing

  // Who changed a media element's speed: sobrio itself ('ours'), the site putting it back to 1
  // for a new source ('reset', so sobrio applies its speed again), or the person through the
  // site's own controls, or the site restoring a speed it saved ('page', left alone).
  function classifyRateChange({ rate, ours, sinceLoad }) {
    const near = (a, b) => Math.abs(a - b) < 0.001;
    // Browsers play from 1/16 to 16 times. Anything else (WhatsApp sets 0 to hold a video) is
    // the page's business, not a speed the person chose: it must not spread to every video.
    if (!(rate >= 0.0625 && rate <= 16)) return 'ignore';
    if (ours !== undefined && near(rate, ours)) return 'ours';
    if (sinceLoad < LOAD_WINDOW && near(rate, 1)) return 'reset';
    return 'page';
  }

  // ] faster (1), [ slower (-1), \ back to 1 (0); null for anything else. AltGr counts as
  // no modifier (Spanish layouts need it for [ and ]); Windows reports it as Ctrl+Alt.
  function speedKey({ key, ctrlKey, metaKey, altKey, altGraph }) {
    if (metaKey || (!altGraph && (ctrlKey || altKey))) return null;
    return { ']': 1, '[': -1, '\\': 0 }[key] ?? null;
  }

  const MODIFIERS = ['Ctrl', 'Alt', 'Shift', 'Meta'];
  const MODIFIER_KEYS = ['Control', 'Alt', 'Shift', 'Meta', 'AltGraph', 'OS', 'Super', 'Hyper'];

  // A keydown as "Ctrl+Alt+Shift+Meta+Key" in that order; null for a modifier alone.
  function normalizeKeys({ key, ctrlKey, altKey, shiftKey, metaKey }) {
    if (!key || MODIFIER_KEYS.includes(key)) return null;
    const name = key === ' ' ? 'Space' : key.length === 1 ? key.toUpperCase() : key;
    return [ctrlKey && 'Ctrl', altKey && 'Alt', shiftKey && 'Shift', metaKey && 'Meta', name].filter(Boolean).join('+');
  }

  // A browser command's shortcut as commands.getAll() gives it ("Ctrl+Space", "Alt+Shift+K",
  // "MacCtrl+Period") in the form normalizeKeys gives its keydown; null when there is none or no
  // keydown can be told to be it (a media key). On a Mac, Ctrl there is the Command key.
  const COMMAND_KEYS = new Map(Object.entries({
    Space: 'Space', Comma: ',', Period: '.', Up: 'ArrowUp', Down: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight',
    Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', Insert: 'Insert', Delete: 'Delete',
  }));

  function commandKeys(shortcut, mac = false) {
    if (typeof shortcut !== 'string' || !shortcut) return null;
    const parts = shortcut.split('+');
    const key = parts.pop();
    const name = COMMAND_KEYS.get(key) ?? (/^([A-Z0-9]|F([1-9]|1[0-2]))$/.test(key) ? key : null);
    const modifiers = new Map([['Ctrl', mac ? 'Meta' : 'Ctrl'], ['Command', 'Meta'], ['MacCtrl', 'Ctrl'], ['Alt', 'Alt'], ['Shift', 'Shift']]);
    const held = parts.map((part) => modifiers.get(part));
    if (!name || held.includes(undefined)) return null;
    return [...MODIFIERS.filter((modifier) => held.includes(modifier)), name].join('+');
  }

  // Canonical order, and Ctrl, Alt or Meta unless it is a function key: plain letters belong
  // to typing.
  function isValidShortcutKeys(keys) {
    if (typeof keys !== 'string') return false;
    const parts = keys.split('+');
    const key = parts.pop();
    if (!key) return false;
    let last = -1;
    for (const part of parts) {
      const index = MODIFIERS.indexOf(part);
      if (index <= last) return false;
      last = index;
    }
    return parts.some((part) => part !== 'Shift') || /^F([1-9]|1[0-9]|2[0-4])$/.test(key);
  }

  const TRACKING = new Set(['fbclid', 'gclid', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'yclid', 'twclid', 'ttclid',
    'igshid', 'mc_cid', 'mc_eid', 'si', 'ref_src', 'ref_url', '_hsenc', '_hsmi', 'mkt_tok', 'spm', 'vero_id']);

  // The URL without tracking parameters; the rest of the query keeps its own encoding.
  function cleanUrl(url) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return url;
    }
    const kept = parsed.search.slice(1).split('&').filter((part) => {
      if (!part) return false;
      let name = part.split('=')[0];
      try {
        name = decodeURIComponent(name);
      } catch {}
      return !(name.startsWith('utm_') || TRACKING.has(name));
    });
    parsed.search = kept.length ? `?${kept.join('&')}` : '';
    return parsed.href;
  }

  const api = {
    DEFAULTS, YOUTUBE_OFF, DEFAULT_ANIM_OFF, DEFAULT_EXCLUDED, excludedList, PAGE_KEYS, ACTIONS, PAUSE_MINUTES, PAUSE_MAX, pauseLeft, isCommandWord, mergeSettings, makeBackup, readBackup, backupDetails, hostMatches, normalizePattern, matchingPatterns, siteState, excludedSettings, excludedMatches, FILE, isFile, isLocalHost,
    parseThemeHook, storeThemeHook, roundCorners, squircleCorner, squircleBorder, squircleClip, darkTheme, desiredSpeed, stepSpeed, classifyRateChange, speedKey,
    normalizeKeys, commandKeys, isValidShortcutKeys, cleanUrl, toggledPatterns, snapSpeed,
    YOUTUBE_UNDER, youtubeCounts, youtubeInEffect, channelPath,
  };
  globalThis.sobrio = globalThis.sobrio || {};
  globalThis.sobrio.settings = api;
  if (typeof module === 'object') module.exports = api;
})();

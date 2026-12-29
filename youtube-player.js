// SPDX-License-Identifier: MIT
// What only YouTube's own objects can do: the sound and the quality of the player, the data a page
// is built from, where a click leads. It runs in the page's world, where there are no settings:
// youtube.js lists what is on in an attribute of <html>, as names with a value after a colon when
// they take one. Nothing here hears anything while the list is empty, and what a name changed goes
// back when it leaves.
(() => {
  const root = document.documentElement;
  const CONFIG = 'data-sobrio-yt-player';
  const AUTO_CHAPTERS = 'data-sobrio-yt-auto-chapters';
  const CHANNEL = 'data-sobrio-yt-channel';
  const VIDEOS_TAB = 'EgZ2aWRlb3PyBgQKAjoA'; // the Videos tab in YouTube's own links
  let on = new Map();

  const $ = (selector) => document.querySelector(selector);
  // The objects behind YouTube's components: in the element, or in its controller.
  const inside = (element) => element?.polymerController ?? element?.inst ?? element;

  // Runs once the page has what it needs: a few looks, no observer. The day YouTube changes what one
  // option uses, the others go on.
  function when(find, found, tries = 60) {
    const thing = find();
    if (thing) try { found(thing); } catch {}
    else if (tries) setTimeout(when, 150, find, found, tries - 1);
  }

  // The player on screen: Shorts have their own, except in the site for phones.
  const player = () => $(location.pathname.startsWith('/shorts') ? '#shorts-player, shorts-page #movie_player' : '#movie_player');

  // YouTube remembers the last quality and volume chosen in its menus. Ours are set again on every
  // video, so what it had saved is left as it was.
  function keeping(key, change) {
    const saved = localStorage.getItem(key);
    change();
    if (saved === null) localStorage.removeItem(key);
    else localStorage.setItem(key, saved);
  }

  const track = (of) => Object.values(of ?? {}).find((value) => typeof value?.id === 'string' && 'isDefault' in value);

  // Each one: what to do with a new video (false while the player is not ready), and how to undo it.
  const PLAYER = {
    videoQuality: {
      start(of, wanted) {
        const levels = of.getAvailableQualityData?.().filter((level) => level.isPlayable !== false && level.quality !== 'auto');
        if (!levels?.length) return false;
        const lines = (level) => Number.parseInt(level.qualityLabel, 10) || 0;
        levels.sort((a, b) => lines(b) - lines(a));
        // The one asked for, or the nearest below it.
        const { quality } = levels.find((level) => wanted === 'highest' || lines(level) <= Number(wanted)) ?? levels.at(-1);
        const before = of.getPreferredQuality?.() ?? 'auto';
        if (before !== quality) keeping('yt-player-quality', () => of.setPlaybackQualityRange(quality, quality));
        return before;
      },
      stop: (of, before) => keeping('yt-player-quality', () => of.setPlaybackQualityRange(before, before)),
    },
    originalAudio: {
      start(of) {
        const tracks = of.getAvailableAudioTracks?.();
        if (!tracks?.length) return false;
        // The end of its id says what a track is: 4 the original, 3 a dub.
        const original = tracks.find((one) => /\.4$/.test(track(one)?.id));
        const before = track(of.getAudioTrack())?.id;
        if (original && before !== track(original).id) of.setAudioTrack(original);
        return before ?? true;
      },
      stop(of, before) {
        const one = of.getAvailableAudioTracks?.().find((candidate) => track(candidate)?.id === before);
        if (one) of.setAudioTrack(one);
      },
    },
    stableVolumeOff: {
      start(of) {
        const before = of.getDrcUserPreference?.();
        if (before === undefined) return false;
        if (before) keeping('yt-player-drc-pref', () => of.setDrcUserPreference(0));
        return before || true;
      },
      stop: (of, before) => before !== true && keeping('yt-player-drc-pref', () => of.setDrcUserPreference(before)),
    },
  };
  const done = new Map(); // the name of each option: the player, its video and what was there before

  function onVideo() {
    const of = player();
    const video = of?.getVideoData?.()?.video_id;
    if (!video) return;
    for (const [name, { start, stop }] of Object.entries(PLAYER)) {
      const last = done.get(name);
      try {
        if (!on.has(name)) {
          if (last?.of === of) stop(of, last.before);
          done.delete(name);
        } else if (last?.of !== of || last.video !== video || last.value !== on.get(name)) {
          const before = start(of, on.get(name));
          if (before !== false) done.set(name, { of, video, value: on.get(name), before: last?.of === of ? last.before : before });
        }
      } catch {}
    }
  }

  // Chapters YouTube makes up are one more list of marks of the video: out of the data, they never
  // reach the progress bar, the description or their panel.
  function dropAutoChapters(response) {
    const bar = response?.playerOverlays?.playerOverlayRenderer?.decoratedPlayerBarRenderer?.decoratedPlayerBarRenderer
      ?.playerBar?.multiMarkersPlayerBarRenderer;
    const automatic = ({ key }) => key === 'AUTO_CHAPTERS';
    if (!bar?.markersMap?.some(automatic)) return false;
    bar.markersMap = bar.markersMap.filter((marks) => !automatic(marks));
    if (bar.visibleOnLoad?.key === 'AUTO_CHAPTERS') delete bar.visibleOnLoad;
    if (Array.isArray(response.engagementPanels)) {
      response.engagementPanels = response.engagementPanels.filter((panel) =>
        panel.engagementPanelSectionListRenderer?.panelIdentifier !== 'engagement-panel-macro-markers-auto-chapters');
    }
    return true;
  }

  function onData(event) {
    root.removeAttribute(AUTO_CHAPTERS);
    if (on.has('hideAiChapters')) markChapters(event.detail?.pageData?.response);
  }

  // The page may have been built before the settings came: its style then hides what it can.
  function markChapters(response) {
    try {
      if (dropAutoChapters(response)) root.setAttribute(AUTO_CHAPTERS, '');
    } catch {}
  }

  // The experiments this visit takes part in: YouTube reads them as it starts, so they are changed
  // in what it has read and in what it reads next, and hold until the page is loaded again.
  const PREVIOUS_PLAYER = /(^|&)(delhi_modern_web_player(?:_icons)?)=true/g;
  const SIDE_PANELS = ['enable_web_side_rail', 'web_enable_sd_ep_open_on_title_click', 'web_enable_top_right_watch_metadata',
    'web_fixed_panel_watch_next_grid_swap', 'web_live_chat_panel_watch_next_grid_swap', 'web_side_rail_dismissible_panels',
    'web_side_rail_hide_below_player_description', 'web_watch_eligible_to_switch_to_grid', 'web_watch_enable_single_column_grid_view',
    'web_watch_fixed_default_panels', 'web_watch_hero_list', 'web_watch_move_summary_to_sd', 'web_watch_split_scroll'];

  function changeExperiments() {
    const config = window.ytcfg?.data_ ?? window.yt?.config_ ?? {};
    if (on.has('classicControls')) {
      for (const context of Object.values(config.WEB_PLAYER_CONTEXT_CONFIGS ?? {})) {
        if (typeof context?.serializedExperimentFlags === 'string') {
          context.serializedExperimentFlags = context.serializedExperimentFlags.replace(PREVIOUS_PLAYER, '$1$2=false');
        }
      }
    }
    if (on.has('restoreWatch') && config.EXPERIMENT_FLAGS) {
      for (const name of SIDE_PANELS) if (config.EXPERIMENT_FLAGS[name]) config.EXPERIMENT_FLAGS[name] = false;
    }
  }

  let experiments = false;
  function watchExperiments() {
    if (experiments) return;
    experiments = true;
    const follow = (config) => {
      const { set } = config;
      config.set = function (...values) {
        const result = set.apply(this, values);
        try { changeExperiments(); } catch {}
        return result;
      };
      changeExperiments();
    };
    if (window.ytcfg) return follow(window.ytcfg);
    // Before YouTube's first script: caught as it is defined, then a plain variable again.
    Object.defineProperty(window, 'ytcfg', {
      configurable: true, enumerable: true, get: () => undefined,
      set(value) {
        Object.defineProperty(window, 'ytcfg', { configurable: true, enumerable: true, writable: true, value });
        if (typeof value?.set === 'function') follow(value);
      },
    });
  }

  // The switch of the previews that play on hover, as if it were off in YouTube's own settings.
  function setPreviews(app) {
    const own = inside(app);
    if (!('isInlinePreviewDisabled' in own)) return;
    if (on.has('pausePreviews')) own.isInlinePreviewDisabled = true;
    else own.updateIsInlinePreviewDisabled?.();
  }

  // YouTube draws each theme from its server, so this is its own switch: it saves the choice and loads
  // the page again, once. What it had before is kept for when the option goes.
  const THEME = 'sobrio-theme';
  const SWITCHES = { dark: 'On', light: 'Off', device: 'Device' };
  function setTheme(app) {
    const own = inside(app);
    // dark, light, os-dark or os-light. Without cookies it would load the page again and again.
    const { prefsTheme: saved, cookiesEnabled } = own.getThemeSettingsToLog();
    if (!saved || !cookiesEnabled) return;
    const theme = saved.startsWith('os-') ? 'device' : saved;
    const before = localStorage.getItem(THEME);
    const wanted = on.get('nativeTheme') ?? before;
    if (!on.has('nativeTheme')) localStorage.removeItem(THEME);
    else if (before === null && wanted !== theme) localStorage.setItem(THEME, theme);
    if (SWITCHES[wanted] && wanted !== theme) own[`handleSignalActionToggleDarkTheme${SWITCHES[wanted]}`]();
  }

  // "Video paused. Continue watching?" comes after a while without a key or a click. While a video
  // plays, each minute counts as one: YouTube notes the time and tells whoever waits for it.
  let presence = 0;
  function stayPresent() {
    const video = player()?.querySelector('video');
    if (!video || video.paused) return;
    window._lact = Date.now();
    window.ytglobal?.ytUtilActivityCallback_?.();
  }

  // A shelf of Shorts only has in the page the ones it shows, so a wider row has to be asked for.
  const SHELVES = 'ytd-rich-shelf-renderer[is-shorts]';
  const ownRows = new WeakMap();
  let shelves = null;
  function widenShelves() {
    const wanted = Number(on.get('shortsColumns')) || 0;
    for (const shelf of document.querySelectorAll(SHELVES)) {
      const own = inside(shelf);
      if (!('elementsPerRow' in own)) continue;
      if (!ownRows.has(shelf)) ownRows.set(shelf, own.elementsPerRow);
      const count = wanted || ownRows.get(shelf);
      if (own.elementsPerRow !== count) own.elementsPerRow = count;
    }
  }
  function watchShelves() {
    shelves?.disconnect();
    shelves = null;
    if (!on.has('shortsColumns') || ['/watch', '/results'].includes(location.pathname)) return;
    when(() => $('ytd-browse:not([hidden]) ytd-rich-grid-renderer > #contents'), (grid) => {
      if (!on.has('shortsColumns')) return;
      shelves?.disconnect();
      shelves = new MutationObserver(() => requestAnimationFrame(widenShelves));
      shelves.observe(grid, { childList: true });
      widenShelves();
    });
  }
  // YouTube works the rows out again with the width of the window, and says so.
  const onAction = (event) => {
    if (event.detail?.actionName === 'ytd-update-elements-per-row-action') setTimeout(widenShelves, 0);
  };

  // "Experiencing interruptions?" never opens. YouTube announces each popup before it draws it, and
  // this one is known by where it leads, in any language.
  const INTERRUPTIONS = '/youtube/answer/3037019';
  function onPopup(event) {
    if (event.detail?.actionName !== 'yt-open-popup-action') return;
    try {
      if (JSON.stringify(event.detail.args[0]).includes(INTERRUPTIONS)) event.stopImmediatePropagation();
    } catch {}
  }

  // The links YouTube folds inside You, in the sidebar, which is not in the page until it opens.
  const YOU = 'ytd-guide-collapsible-section-entry-renderer:has(> #header a[href="/feed/you"])';
  const folded = new WeakMap(); // how many it showed
  let guide = null;
  function openYou() {
    const open = on.has('guideYouLinks');
    for (const section of document.querySelectorAll(YOU)) {
      const own = inside(section);
      const { sectionItems: links, expandedItemCount: shown } = own.data ?? {};
      if (!links || typeof shown !== 'number') continue;
      if (open && shown < links.length) folded.set(section, shown);
      const count = open ? Math.max(shown, links.length) : folded.get(section) ?? shown;
      if (count !== shown) own.data = { ...own.data, expandedItemCount: count };
    }
  }
  function watchGuide() {
    guide?.disconnect();
    guide = null;
    if (!on.has('guideYouLinks')) return openYou();
    when(() => $('tp-yt-app-drawer#guide'), (drawer) => {
      if (!on.has('guideYouLinks')) return;
      const look = () => {
        if (drawer.hasAttribute('opened')) when(() => drawer.querySelector(YOU), openYou);
      };
      guide?.disconnect();
      guide = new MutationObserver(look);
      guide.observe(drawer, { attributes: true, attributeFilter: ['opened'] });
      look();
    });
  }

  // Where a click leads. YouTube announces each step with the command it is about to follow; changed
  // here, the page moves on without loading again.
  const web = (endpoint, url, webPageType, rootVe) => ({
    ...endpoint.commandMetadata, webCommandMetadata: { ...endpoint.commandMetadata?.webCommandMetadata, url, webPageType, rootVe },
  });
  const watch = (endpoint, watchEndpoint) => ({
    clickTrackingParams: endpoint.clickTrackingParams,
    commandMetadata: web(endpoint, `/watch?v=${encodeURIComponent(watchEndpoint.videoId)}`, 'WEB_PAGE_TYPE_WATCH', 3832),
    watchEndpoint,
  });

  function destination(endpoint, from) {
    const { reelWatchEndpoint: short, watchEndpoint: video, browseEndpoint: page } = endpoint;
    if (short?.videoId && on.has('watchShorts')) return watch(endpoint, { videoId: short.videoId });
    // Almost every song opens a Mix around it. Inside one, it goes on.
    if (/^RD(?!CLAK)/.test(video?.playlistId) && on.has('hideMixes') && !location.search.includes(`list=${video.playlistId}`)) {
      return watch(endpoint, { videoId: video.videoId, ...(video.startTimeSeconds ? { startTimeSeconds: video.startTimeSeconds } : {}) });
    }
    if (page?.browseId === 'FEwhat_to_watch') {
      const logo = from.some((node) => node.localName === 'ytd-topbar-logo-renderer');
      const guide = from.some((node) => /^ytd-(?:mini-)?guide-entry-renderer$/.test(node.localName));
      if (logo ? on.has('subscriptionsLogo') || on.has('hideHome') : on.has('hideHome') && !guide) {
        return { ...endpoint, commandMetadata: web(endpoint, '/feed/subscriptions', 'WEB_PAGE_TYPE_BROWSE', 3854), browseEndpoint: { browseId: 'FEsubscriptions' } };
      }
    }
    if (on.has('channelVideos') && page && !page.params && /^UC/.test(page.browseId)) {
      const path = page.canonicalBaseUrl || `/channel/${page.browseId}`;
      return { ...endpoint, commandMetadata: web(endpoint, `${path}/videos`, 'WEB_PAGE_TYPE_CHANNEL', 3611), browseEndpoint: { ...page, params: VIDEOS_TAB } };
    }
    return null;
  }

  function onNavigate(event) {
    try {
      const next = event.detail?.endpoint && destination(event.detail.endpoint, event.composedPath());
      if (next) event.detail.endpoint = next;
    } catch {}
  }

  // A card beside a video names its channel without a link to it. youtube-tools.js asks for its path
  // with an event on the card, and reads it from there.
  function onAsk({ target }) {
    let path = '';
    try {
      const text = JSON.stringify(target.rawProps?.data?.() ?? inside(target).data ?? null) ?? '';
      path = /"canonicalBaseUrl":"(\/[^"]+)"/.exec(text)?.[1] ?? (/"browseId":"(UC[\w-]+)"/.exec(text) ?? []).slice(1).map((id) => `/channel/${id}`)[0] ?? '';
    } catch {}
    target.setAttribute?.(CHANNEL, path);
  }

  // m.youtube.com pauses when it hears that its tab left the screen.
  const onHidden = (event) => {
    if (location.hostname === 'm.youtube.com' && event.isTrusted && document.hidden) event.stopImmediatePropagation();
  };

  const onRoute = () => {
    onVideo();
    watchShelves();
    if (on.has('guideYouLinks')) watchGuide();
  };

  // What each group of options hears, only while one of them is on.
  const LISTENERS = [
    [['videoQuality', 'originalAudio', 'stableVolumeOff'], { loadedmetadata: onVideo, playing: onVideo }],
    [['videoQuality', 'originalAudio', 'stableVolumeOff', 'shortsColumns', 'guideYouLinks'], { 'yt-navigate-finish': onRoute }],
    [['shortsColumns'], { 'yt-action': onAction }],
    [['hideInterruptions'], { 'yt-action': onPopup }],
    [['hideAiChapters'], { 'yt-page-data-fetched': onData }],
    [['watchShorts', 'hideMixes', 'subscriptionsLogo', 'hideHome', 'channelVideos'], { 'yt-navigate': onNavigate }],
    [['channelPaths'], { 'sobrio-yt-channel': onAsk }],
    [['backgroundPlayback'], { visibilitychange: onHidden }],
  ];

  function apply() {
    const before = on;
    on = new Map((root.getAttribute(CONFIG) ?? '').split(' ').filter(Boolean).map((entry) => entry.split(':')));
    const changed = (name) => before.get(name) !== on.get(name) || before.has(name) !== on.has(name);
    for (const [names, listeners] of LISTENERS) {
      const method = names.some((name) => on.has(name)) ? 'addEventListener' : 'removeEventListener';
      for (const [name, listener] of Object.entries(listeners)) window[method](name, listener, true);
    }
    if (on.has('classicControls') || on.has('restoreWatch')) watchExperiments();
    if (changed('hideAiChapters')) {
      root.removeAttribute(AUTO_CHAPTERS);
      if (on.has('hideAiChapters')) markChapters(window.ytInitialData);
    }
    if (changed('pausePreviews')) when(() => $('ytd-app'), setPreviews);
    if (changed('nativeTheme')) when(() => inside($('ytd-app'))?.getThemeSettingsToLog && $('ytd-app'), setTheme);
    if (changed('continuePlayback')) {
      clearInterval(presence);
      presence = on.has('continuePlayback') ? setInterval(stayPresent, 60000) : 0;
    }
    if (changed('shortsColumns')) {
      watchShelves();
      widenShelves();
    }
    if (changed('guideYouLinks')) watchGuide();
    onVideo();
  }

  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: [CONFIG] });
  if (root.hasAttribute(CONFIG)) apply();
})();

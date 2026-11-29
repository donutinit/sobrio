// SPDX-License-Identifier: MIT
// YouTube-specific visual controls. The selectors describe the site's rendered UI.
(() => {
  const watch = ':is(ytd-watch-flexy, ytd-watch-grid, ytm-watch)';
  const player = '.html5-video-player';
  const full = `${player}.ytp-fullscreen`;
  const shorts = ':is(ytd-shorts, ytm-shorts-lockup-view-model, ytm-reel-watch-sequence-renderer)';
  const home = 'html[data-sobrio-yt-view="home"]';
  const subscriptions = 'html[data-sobrio-yt-view="subscriptions"]';
  const search = ':is(ytd-search, ytm-search)';
  const grid = 'ytd-rich-grid-renderer';
  const menu = ':is(ytd-guide-renderer, ytd-mini-guide-renderer, yt-navigation-menu-view-model)';
  const hide = (selectors) => `${selectors} { display: none !important; }\n`;

  const hidden = {
    cleanFeeds: `${home} :is(ytd-rich-section-renderer, ytd-backstage-post-thread-renderer, ytm-post-renderer, ytm-rich-section-renderer),
      ${subscriptions} :is(ytd-rich-section-renderer, ytm-rich-section-renderer, ytm-shelf-renderer),
      ${watch} #related :is(ytd-rich-section-renderer, ytd-horizontal-card-list-renderer, yt-shelf-view-model)`,
    hideAsk: `:is(ytd-search, ytm-search, ${watch}) :is(yt-ask-button-view-model, ytd-ask-button-renderer, ytd-search-ai-overview-renderer,
      ytd-engagement-panel-section-list-renderer[target-id*="ask"], [data-target-id*="ask-you"], button[aria-label="Ask YouTube" i])`,
    hidePlaceholders: `${grid} ytd-rich-item-renderer:empty, ${grid} ytd-rich-grid-skeleton-renderer, ${grid} .rich-grid-placeholder`,
    hideBadges: 'ytd-thumbnail :is(ytd-badge-supported-renderer, ytd-thumbnail-overlay-inline-unplayable-renderer), yt-thumbnail-view-model :is(yt-thumbnail-badge-view-model, yt-thumbnail-overlay-badge-view-model):not(:has([aria-label*="live" i]))',
    hideCategories: `${home} :is(ytd-feed-filter-chip-bar-renderer, yt-feed-filter-chip-bar-view-model, ytm-feed-filter-chip-bar-renderer, #chips-wrapper)`,
    hideViewsIcon: ':is(yt-content-metadata-view-model, #metadata-line) :is(yt-icon[icon*="view" i], [class*="view-count-icon"])',
    hideVoice: '#voice-search-button, ytd-voice-search-dialog-renderer, ytm-voice-search-button-renderer',
    hideNotifications: 'ytd-notification-topbar-button-renderer, ytm-notification-topbar-button-renderer, #notification-button',
    hideAiSummary: 'ytd-ai-summary-renderer, ytd-engagement-panel-section-list-renderer[target-id*="ai-summary"], [data-target-id*="ai-summary"]',
    hideAiChapters: ':is(ytd-engagement-panel-section-list-renderer, ytd-macro-markers-list-renderer)[target-id*="auto-chapter"], [data-chapter-type="auto"], [data-auto-generated-chapter], html[data-sobrio-yt-auto-chapters] :is(.ytp-chapter-container, .ytp-chapter-title, ytd-macro-markers-list-renderer)',
    hideGifs: ':is(ytd-comment-view-model, ytd-comment-thread-renderer, ytm-comment-renderer) :is(img[src$=".gif" i], img[src*=".gif?" i], yt-animated-image-view-model, yt-gif-view-model)',
    hideInfo: 'ytd-info-panel-container-renderer, ytd-clarification-renderer, ytd-information-panel-renderer, ytm-clarification-renderer',
    hideOpenApp: 'ytm-app-promo-renderer, ytm-open-app-button-renderer, ytm-mobile-topbar-renderer a[href^="intent:"], ytm-reel-player-header-renderer a[href^="intent:"]',
    ambientOff: '#cinematics, #cinematics-container, ytd-watch-flexy #cinematics-wrapper',
    hideNext: `${player} .ytp-next-button`,
    hideWatermark: `${player} :is(.branding-img-container, .ytp-watermark)`,
    trimMetadata: `${watch} :is(#how-this-was-made, #music-section, ytd-video-description-infocards-section-renderer, ytd-horizontal-card-list-renderer, ytd-structured-description-playlist-lockup-renderer)`,
    collapseSidebar: `${watch} #secondary:not(:has(ytd-playlist-panel-renderer, ytd-engagement-panel-section-list-renderer:not([hidden]), ytd-live-chat-frame)):not(:has(#related:not(:empty))),
      ${watch}[data-sobrio-yt-empty-sidebar] #secondary`,
    fullscreenControls: `${full} :is(.ytp-fullscreen-grid, .ytp-fullscreen-top-controls, .ytp-fullscreen-bottom-buttons)`,
    fullscreenMore: `${full} :is(.ytp-fullscreen-grid, .ytp-more-videos-button, .ytp-fullscreen-grid-header)`,
    fullscreenTitle: `${full} :is(.ytp-title, .ytp-fullscreen-title)`,
    fullscreenLikes: `${full} :is(.ytp-like-button, .ytp-dislike-button, .ytp-fullscreen-like-button, .ytp-fullscreen-dislike-button)`,
    fullscreenActions: `${full} :is(.ytp-overflow-button, .ytp-fullscreen-overflow-button, .ytp-more-actions-button)`,
    hideJumpAhead: `${player} :is(.ytp-jump-ahead-button, .ytp-jump-ahead-toast)`,
    hideInterruptions: `${player} :is(.ytp-experiencing-interruptions, .ytp-player-interruption-overlay), ytd-player [data-interruption-dialog]`,
    fullscreenChat: 'html:has(video:fullscreen, #movie_player:fullscreen, .html5-video-player.ytp-fullscreen) :is(#chat, #chat-container, ytd-live-chat-frame, ytm-live-chat-renderer)',
    hideChannelBanner: 'ytd-browse[page-subtype="channels"] :is(#channel-header-banner, ytd-channel-banner-renderer, yt-page-header-view-model yt-image-banner-view-model), ytm-channel-header-renderer .channel-header-banner',
    shortsActions: `${shorts} :is(ytd-reel-suggested-action-renderer, ytm-reel-suggested-action-renderer, #suggested-action)`,
    shortsRelated: `${shorts} :is(ytd-reel-linked-video-renderer, ytm-reel-linked-video-renderer, #reel-linked-video)`,
    shortsMusic: `${shorts} :is(ytd-reel-sound-metadata-renderer, ytm-reel-sound-metadata-renderer, #sound-metadata, #music-pivot)`,
    shortsRemix: `${shorts} :is(ytd-reel-remix-button-renderer, ytm-reel-remix-button-renderer, #remix-button)`,
    embedShare: '.ytp-share-button, .ytp-share-button-visible',
    embedPause: '.ytp-pause-overlay, .ytp-pause-overlay-container, .ytp-pause-overlay-buttons',
  };

  // Theater: the video centered over black under the search bar, nothing else on the page.
  // Leaving a video in YouTube keeps its page, hidden and still [theater]: only the shown one counts.
  const theater = 'ytd-watch-flexy[theater]:not([fullscreen], [hidden])';
  const inTheater = `html:has(${theater})`;

  const rules = {
    theater: `${inTheater}, ${inTheater} body, ${inTheater} ytd-app { background: #000 !important; overflow: hidden !important; }
      ${inTheater} :is(#masthead-container, ytd-masthead, ytd-masthead #background, ytd-masthead #container) { background: #000 !important; }
      ${inTheater} ytd-masthead :is(#start, #end) { visibility: hidden !important; }
      ${inTheater} :is(#frosted-glass, #ticker, ytd-banner-promo-renderer, ytd-statement-banner-renderer, tp-yt-app-drawer#guide, ytd-mini-guide-renderer) { display: none !important; }
      ${inTheater} ytd-page-manager { margin-inline-start: 0 !important; }
      ${theater} #columns { display: none !important; }
      ${theater} :is(#full-bleed-container, #player-full-bleed-container, #player-theater-container) {
        height: calc(100dvh - var(--ytd-masthead-height, var(--ytd-toolbar-height, 56px))) !important;
        max-height: none !important; min-height: 0 !important; background: #000 !important;
      }`,
    prioritizeSubscriptions: `${menu} :is(#items, ytd-mini-guide-renderer):has(> [data-sobrio-yt-subscription-link]) { display: flex; flex-direction: column; }
      ${menu} :is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer)[data-sobrio-yt-subscription-link] { order: -1; }
      ${menu} :is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer):has(a[href="/"]) { order: -3; }
      ${menu} :is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer):has(a[href="/shorts"]) { order: -2; }
      [data-sobrio-yt-added-link] { display: block; padding: 8px 16px; color: inherit; }`,
    listHome: `${home} ${grid} { --ytd-rich-grid-items-per-row: 1 !important; --ytd-rich-grid-posts-per-row: 1 !important; }`,
    listSubscriptions: `${subscriptions} ${grid} { --ytd-rich-grid-items-per-row: 1 !important; --ytd-rich-grid-posts-per-row: 1 !important; }`,
    smallSearch: `${search} ytd-video-renderer ytd-thumbnail { max-inline-size: 240px !important; }`,
    mobileGrid: `@media (orientation: portrait) {
      ${subscriptions} ytm-browse ytm-section-list-renderer > div, ytm-search ytm-item-section-renderer > div {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
      }
      ytm-continuation-item-renderer, ytm-feed-filter-chip-bar-renderer { grid-column: 1 / -1; }
    }`,
    separateViews: ':is(yt-content-metadata-view-model, ytd-video-meta-block) [data-sobrio-yt-views] { display: block !important; flex-basis: 100%; }',
    quietHover: ':is(ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model):hover :is(ytd-thumbnail, yt-thumbnail-view-model) { box-shadow: none !important; filter: none !important; }',
    restoreWatch: `@media (min-width: 1100px) {
      ytd-watch-grid #columns { display: flex; align-items: start; }
      ytd-watch-grid #primary { flex: 1; min-inline-size: 0; }
      ytd-watch-grid #secondary { flex: 0 0 min(28vw, 420px); }
    }`,
    wideTheater: 'ytd-watch-flexy[theater]:not([fullscreen]) #player-theater-container { height: calc(100dvh - var(--ytd-toolbar-height, 56px)); max-height: none; }',
    theaterHeader: `${inTheater} #masthead-container:not(:hover, :focus-within) #masthead { opacity: 0; }`,
    compactTheater: 'ytd-watch-flexy[theater] .ytp-large-width-mode .ytp-chrome-bottom { font-size: 12px; } ytd-watch-flexy[theater] .ytp-large-width-mode .ytp-button { width: 42px; }',
    plainProgress: '.ytp-play-progress, .ytp-swatch-background-color, .ytp-progress-bar .ytp-scrubber-button { background: #f00 !important; }',
    classicControls: `${player} :is(.ytp-left-controls, .ytp-right-controls) { border-radius: 0 !important; gap: 0 !important; }
      ${player} .ytp-progress-bar-container { bottom: 0; }
      ${player} .ytp-progress-bar { border-radius: 0 !important; }`,
    restoreMini: `${player}:not(.ytp-fullscreen, .ytp-embed) .ytp-miniplayer-button { display: inline-block !important; }`,
    compactPlay: `${player} .ytp-play-button { width: 44px !important; min-width: 44px !important; }`,
    controlsBackdrop: `${player} .ytp-gradient-bottom { background: linear-gradient(transparent, rgb(0 0 0 / .9)) !important; }`,
    wideChannel: 'ytd-browse[page-subtype="channels"] :is(#primary, #content, #page-header) { max-width: none !important; }',
    shortsHover: `${shorts} #metapanel:not(:hover, :focus-within), ${shorts} .reel-player-header:not(:hover, :focus-within) { opacity: 0; }`,
  };

  function stylesheet(settings, embedded = false) {
    if (embedded) return ['embedShare', 'embedPause'].filter((key) => settings[key]).map((key) => hide(hidden[key])).join('');
    const css = Object.entries(hidden).filter(([key]) => !key.startsWith('embed') && settings[key])
      .map(([, selectors]) => hide(selectors));
    for (const [key, rule] of Object.entries(rules)) if (settings[key]) css.push(rule);
    if (settings.snapshot || settings.transcript || settings.hideChannels) {
      css.push('[data-sobrio-yt-tools] { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-block: .5rem; }');
      css.push(':is([data-sobrio-yt-tools] button, [data-sobrio-yt-channel-button]) { font: inherit; color: inherit; background: transparent; border: 1px solid currentColor; padding: .25em .5em; cursor: pointer; }');
    }
    // YouTube's header glass on the home page is tall enough for the chips: without them it veils the feed.
    if (settings.hideCategories) {
      css.push(`${home} #frosted-glass:is(.with-chipbar, .loading-with-chipbar) { height: var(--ytd-masthead-height, var(--ytd-toolbar-height, 56px)) !important; }`);
    }
    if (settings.ambientOff || settings.stableVolumeOff) css.push('html[data-sobrio-yt-reading-menu] .ytp-settings-menu { visibility: hidden !important; }');
    const columns = settings.gridColumns;
    if (Number.isInteger(columns) && columns >= 2 && columns <= 8) {
      if (!settings.listHome) css.push(`${home} ${grid} { --ytd-rich-grid-items-per-row: ${columns} !important; }`);
      if (!settings.listSubscriptions) css.push(`${subscriptions} ${grid} { --ytd-rich-grid-items-per-row: ${columns} !important; }`);
    }
    const shortsColumns = settings.shortsColumns;
    if (Number.isInteger(shortsColumns) && shortsColumns >= 2 && shortsColumns <= 12) {
      css.push(`ytd-reel-shelf-renderer, grid-shelf-view-model:has(yt-shorts-lockup-view-model) {
        --ytd-rich-grid-items-per-row: ${shortsColumns} !important;
        --ytd-rich-grid-slim-items-per-row: ${shortsColumns} !important;
        --ytd-reel-items-per-row: ${shortsColumns} !important;
      }`);
    }
    if (settings.hideChannels || settings.hiddenChannels?.length || settings.watchedPercent ||
        Object.keys(settings).some((key) => /^hide(Live|Streamed|Mixes|Playlists|Movies|Upcoming|Members|Collaborations|LowViews|Dubbed|Dismissed)$/.test(key) && settings[key])) {
      css.push(hide('[data-sobrio-yt-filtered]'));
    }
    if (settings.nativeTheme === 'light' || settings.nativeTheme === 'dark') {
      css.push(`html { color-scheme: ${settings.nativeTheme}; }`);
    }
    return css.join('\n');
  }

  const api = { stylesheet };
  if (typeof module === 'object') module.exports = api;
  else (globalThis.sobrio ??= {}).youtubeUI = api;
})();

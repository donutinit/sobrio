// SPDX-License-Identifier: MIT
// The stylesheet of the YouTube options. What a selector can find on its own is solved here; what
// has to read a number or a text, or act on the page, is in youtube-tools.js and youtube-player.js.
// YouTube mixes its old components (ytd-*) with the new ones (yt-*-view-model) and serves either
// one: each rule names both. An icon is known by the start of its drawing, the same in every language.
(() => {
  // YouTube has been seen leaving the subtype of Trending, a page that no longer exists, on Home.
  const HOME = 'ytd-browse:is([page-subtype="home"], [page-subtype="trending"])';
  const SUBSCRIPTIONS = 'ytd-browse[page-subtype="subscriptions"]';
  const SUBSCRIPTIONS_PATH = '/feed/subscriptions';
  const FEEDS = `:is(${HOME}, ${SUBSCRIPTIONS})`;
  const CHANNEL = 'ytd-browse[page-subtype="channels"]';
  const WATCH = ':is(ytd-watch-flexy, ytd-watch-grid)';
  const RESULTS = 'ytd-search ytd-item-section-renderer > #contents';
  const PLAYER = '.html5-video-player';
  const FULL = `${PLAYER}.ytp-fullscreen`;
  const MENU_ITEM = 'ytd-popup-container :is(ytd-menu-service-item-renderer, ytd-menu-navigation-item-renderer, yt-list-item-view-model)';
  const PHONE_MENU_ITEM = ':is(bottom-sheet-container, #menu) :is(ytm-menu-service-item-renderer, ytm-menu-navigation-item-renderer, yt-list-item-view-model)';
  const REEL_PANEL = '.ytReelMetapanelViewModelMetapanelItem';
  // Below the video, in the player of the site for phones.
  const MORE_VIDEOS = '.fullscreen-watch-next-entrypoint-wrapper';
  // The site for phones (ytm-*) draws all its lists in the same element: its tab says which one it is.
  const PHONE_HOME = '.tab-content[tab-identifier="FEwhat_to_watch"]';
  const PHONE_SUBSCRIPTIONS = '.tab-content[tab-identifier="FEsubscriptions"]';
  const PHONE_LISTS = [`${PHONE_SUBSCRIPTIONS} ytm-section-list-renderer > lazy-list`, 'ytm-search ytm-item-section-renderer > lazy-list'];

  const icon = (...starts) => starts.map((start) => `path[d^="${start}"]`).join(', ');
  const ICONS = {
    dub: icon('M19.4.2a1 1 0 00-.2 1.4'),
    views: icon('M5 4.623v14.755a1.5 1.5 0 002.'),
    share: icon('M10 3.158V7.51c-5.428.223'),
    clip: icon('M6 2.002a4 4 0 102.03 7.445'),
    thanks: icon('M16.25 2A6.7 6.7 0 0012 3.509'),
    remix: icon('M10.564 1.095a11 11 0 00-9.189'),
    comment: icon('M1 6a4 4 0 014-4h14a4 4 0 014 4v10'),
    chat: icon('M16 2H4a3 3 0 00-3 3v8'),
    spark: icon('M480-80q0-83-31.5-156T363-363', 'M1 12c6.075 0 11 4.925 11 11'),
    out: icon('M21 21H3V3h9v1H4v16h16v-8h1v9z', 'M19 5H8a1 1 0 000 2h7.586L5.293'),
    more: icon('M6 10a2 2 0 100 4 2 2 0 000-4Zm6'),
    plus: icon('M12 3a1 1 0 00-1 1v7H4a1 1 0 000 2'),
    bag: icon('M16 6h4a2 2 0 012 2v10a4 4 0 0'),
    shorts: icon('m13.467 1.19-8 4.7a5 5 0 00', 'm13.974 2.052-8 4.7a4 4 0 00'),
    music: icon('M11 2.766v10.99a4.5 4.5 0'),
  };
  const SHARE_VIDEO = `player-fullscreen-action-menu ytm-slim-metadata-button-renderer:has(${ICONS.share})`;

  // YouTube leaves the name of Shorts as it is in all its languages but these.
  const SHORTS = ['Shorts', 'YouTube Shorts', 'ショート', 'Kortvideo\'s', 'Video Fupi', 'Kratki videoposnetki',
    'Шортси', 'Šortsi', 'Кыска видеолор', 'کوته‌ویدیوها'];
  const named = (attribute) => `:is(${SHORTS.map((name) => `[${attribute}="${name}"]`).join(', ')})`;
  const shortsEntry = (entry) => `${entry}:has(${ICONS.shorts}, a${named('title')}, a${named('aria-label')})`;

  // Where videos are filtered: Home, Subscriptions, search and beside a video. A channel, a playlist
  // and the history stay whole.
  const VIDEOS = [
    `${FEEDS} ytd-rich-item-renderer`,
    'ytd-search :is(ytd-video-renderer, yt-lockup-view-model)',
    '#related :is(yt-lockup-view-model, ytd-compact-video-renderer)',
    'ytd-watch-grid ytd-rich-item-renderer',
    `:is(${PHONE_HOME}, ${PHONE_SUBSCRIPTIONS}, ytm-search, ytm-watch) :is(ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-compact-video-renderer, ytm-compact-autoplay-renderer)`,
  ];
  // What each filter looks for inside a video. A Mix is drawn as a stack, like playlists and albums,
  // and is the one its link starts. So is a station, a stream a channel makes of its videos: it is live.
  const STACK = ':has(yt-collections-stack, ytd-thumbnail-overlay-bottom-panel-renderer, ytd-thumbnail-overlay-side-panel-renderer)';
  const MIX = 'a[href*="start_radio=1"]';
  const SIGNS = {
    hideMovies: ':has(a:is([href^="/show/SC"], [href*="pp=sAQB"]), [data-type="BADGE_STYLE_TYPE_YPC"])',
    hideMixes: `${STACK}:has(${MIX})`,
    hidePlaylists: `${STACK}:not(:has(${MIX}, .ytBadgeShapeThumbnailLive))`,
  };
  // YouTube draws these after the video. A rule that waited for them would make Firefox style the whole
  // list again with each one, so youtube-tools.js looks for them and marks the video.
  const BADGES = {
    hideLive: '.ytBadgeShapeThumbnailLive, .ytBadgeShapeLive, ytd-thumbnail[is-live-video], [data-style="LIVE"]',
    // Upcoming is the only label over a video that YouTube does not spell out for screen readers.
    hideUpcoming: `.ytLockupViewModelContentImage .ytThumbnailBottomOverlayViewModelBadge .ytBadgeShapeThumbnailDefault:not([aria-label]),
      ytd-thumbnail-overlay-time-status-renderer[overlay-style="UPCOMING"], [data-style="UPCOMING"]`,
    hideMembers: '.ytBadgeShapeCommerce > .ytBadgeShapeIcon, .ytBadgeShapeMembership, .badge-style-type-members-only, [data-type="BADGE_STYLE_TYPE_MEMBERS_ONLY"]',
    hideDubbed: ICONS.dub,
  };
  const videos = (key) => VIDEOS.map((video) => video + SIGNS[key]).join(', ');

  const SURVEYS = `ytd-inline-survey-renderer, ytd-single-option-survey-renderer, ytd-multi-stage-survey-renderer, ytd-rating-survey-renderer,
      ytd-checkbox-survey-renderer, ytd-slimline-survey-renderer, yt-slimline-survey-view-model, yt-dislike-survey-view-model,
      ytm-single-option-survey-renderer, ytm-checkbox-survey-renderer`;
  const comments = 'html:not([data-sobrio-youtube-comments])';

  const hidden = {
    hideSponsored: `#masthead-ad, #player-ads, ytd-ad-slot-renderer, ytd-in-feed-ad-layout-renderer, ytd-search-pyv-renderer,
      ytd-statement-banner-renderer, ytd-brand-video-shelf-renderer, ytd-brand-video-singleton-renderer,
      ytd-rich-item-renderer:has(> ytd-ad-slot-renderer, > #content > ytd-ad-slot-renderer),
      ytd-rich-section-renderer:has(> #content > :is(ytd-statement-banner-renderer, ytd-brand-video-shelf-renderer,
      ytd-brand-video-singleton-renderer, ytd-rich-shelf-renderer[has-paygated-featured-badge])),
      ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"],
      ${PLAYER} :is(.ytp-suggested-action, .ytp-ad-action-interstitial, .ytp-paid-content-overlay),
      ytm-paid-content-overlay-renderer, ytm-statement-banner-renderer, ytm-companion-slot, ad-slot-renderer, ytm-brand-video-shelf-renderer,
      ytm-promoted-sparkles-web-renderer, ytm-promoted-video-renderer, ytm-compact-promoted-video-renderer,
      ytm-rich-item-renderer:has(> ad-slot-renderer), ytm-item-section-renderer:has(> lazy-list > ad-slot-renderer:only-child)`,
    hideMerch: `ytd-merch-shelf-renderer, ytd-product-list-renderer, #offer-module, #ticket-shelf, #donation-shelf,
      #shopping-timely-shelf, yt-shopping-description-shelf-view-model,
      ytd-engagement-panel-section-list-renderer[target-id^="shopping_panel"],
      ${REEL_PANEL}:has(yt-overlay-product-sticker, yt-shorts-disclosures-view-model),
      .ytContentMetadataViewModelBadge:has(${ICONS.bag}), ytd-badge-supported-renderer .badge-shape:has(${ICONS.bag}),
      yt-product-list-renderer, ytm-donation-shelf-renderer, ytm-shopping-timely-shelf-view-model, ytm-player-shopping-timely-shelf, ytm-compact-offer-module-renderer`,
    hidePremium: `ytd-guide-entry-renderer:has(> a[href="/premium"]), ytd-download-button-renderer,
      ytd-menu-service-item-download-renderer, yt-download-list-item-view-model,
      .ytp-quality-menu .ytp-menuitem:has(.ytp-premium-label), .ytp-settings-menu .ytp-menuitem:has(.ytp-menuitem-premium-badge),
      ytm-compact-link-renderer:has(> a[href="/premium"])`,

    cleanFeeds: `${HOME} ytd-rich-section-renderer:not(:has(> #content > ytd-rich-shelf-renderer[is-shorts])),
      ${SUBSCRIPTIONS} ytd-rich-section-renderer:not(:first-child):not(:has(> #content > ytd-rich-shelf-renderer[is-shorts])),
      ${FEEDS} ytd-rich-item-renderer:has(ytd-feed-nudge-renderer, ytd-post-renderer, ytd-backstage-post-thread-renderer, ytd-mini-game-card-view-model),
      #related :is(ytd-horizontal-card-list-renderer, ytd-rich-shelf-renderer),
      ${PHONE_HOME} ytm-rich-section-renderer:not(:has(ytm-shorts-lockup-view-model, ytm-reel-shelf-renderer, ytm-search-bar-entry-point-view-model, ytm-feed-nudge-renderer)),
      ${PHONE_HOME} ytm-rich-item-renderer:has(> .feed-nudge-wrapper), ${PHONE_SUBSCRIPTIONS} ytm-rich-section-renderer:has(ytm-rich-shelf-renderer)`,
    cleanSearch: `${RESULTS} > :is(ytd-shelf-renderer, ytd-horizontal-card-list-renderer, ytd-reel-shelf-renderer, grid-shelf-view-model),
      ytm-search :is(ytm-shelf-renderer, ytm-reel-shelf-renderer, ytm-horizontal-card-list-renderer, grid-shelf-view-model)`,
    // The wall of suggestions at the end is made of links: the card of what plays next, which is not one, stays.
    hideLive: 'a.ytp-suggestion-set[data-is-live="true"]',
    // On its own page a channel shows them among the rest: they stay in the tab for its members.
    hideMembers: `html:not([data-sobrio-yt-membership]) ${CHANNEL} :is(ytd-rich-item-renderer, ytd-grid-video-renderer, yt-lockup-view-model):has(${BADGES.hideMembers})`,
    hideMovies: `ytd-movie-renderer, ytd-compact-movie-renderer, ${videos('hideMovies')}`,
    hideCollaborations: `${SUBSCRIPTIONS} ytd-rich-item-renderer:has(.ytLockupMetadataViewModelAvatar yt-avatar-stack-view-model)`,
    hideMixes: `ytd-radio-renderer, ytd-compact-radio-renderer, ytm-rich-item-renderer:has(> ytm-radio-renderer), ytm-compact-radio-renderer,
      ${videos('hideMixes')}, a.ytp-suggestion-set[data-is-mix="true"]`,
    hidePlaylists: `ytd-search ytd-playlist-renderer, #related ytd-compact-playlist-renderer,
      :is(ytm-search, ytm-watch) ytm-compact-playlist-renderer, ${videos('hidePlaylists')},
      a.ytp-suggestion-set[data-is-list="true"]:not([data-is-mix="true"])`,

    hideViewsIcon: `.ytContentMetadataViewModelLeadingIcon:has(${ICONS.views})`,
    // Not the length of the video, which YouTube draws as one more badge.
    hideBadges: `.ytThumbnailOverlayBadgeViewModelTopStart, .shortsLockupViewModelHostBadge,
      ytd-search ytd-video-renderer ytd-badge-supported-renderer#badges, #related ytd-badge-supported-renderer,
      .ytmBadgeAndBylineRendererItemBadge`,
    pausePreviews: 'ytd-video-preview, .ytAnimatedThumbnailOverlayViewModelHost, ytd-moving-thumbnail-renderer, ytm-video-preview',

    hideShorts: `${['ytd-guide-entry-renderer', 'ytd-mini-guide-entry-renderer', 'ytm-pivot-bar-item-renderer'].map(shortsEntry).join(', ')},
      ytm-pivot-bar-item-renderer:has(.pivot-shorts), yt-tab-shape${named('tab-title')}, [data-sobrio-yt-shorts],
      ytd-rich-section-renderer:has(> #content > ytd-rich-shelf-renderer[is-shorts]),
      :is(ytd-browse:not([page-subtype="history"]), ytd-search, ${WATCH}) ytd-reel-shelf-renderer,
      ytd-search grid-shelf-view-model:has(ytm-shorts-lockup-view-model),
      ytm-reel-shelf-renderer, ytm-search grid-shelf-view-model:has(ytm-shorts-lockup-view-model), ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model),
      ${VIDEOS.map((video) => `${video}:has(a[href^="/shorts/"])`).join(', ')}`,
    shortsActions: `${REEL_PANEL}:has(yt-shorts-suggested-action-view-model)`,
    shortsRelated: `${REEL_PANEL}:has(yt-reel-multi-format-link-view-model, yt-reel-carousel-view-model)`,
    shortsMusic: `${REEL_PANEL}:has(${ICONS.music}), pivot-button-view-model`,
    shortsRemix: `reel-action-bar-view-model > button-view-model:has(${ICONS.remix})`,

    hideAiChapters: `ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-macro-markers-auto-chapters"], [data-sobrio-yt-auto],
      html[data-sobrio-yt-auto-chapters] ${PLAYER} .ytp-chapter-container,
      html[data-sobrio-yt-auto-chapters] ytd-structured-description-content-renderer ytd-horizontal-card-list-renderer:has(ytd-macro-markers-list-item-renderer)`,

    ambientOff: '#cinematics, #cinematics-container, #cinematics-full-bleed-container, #cinematic-container, #cinematic-shorts-scrim, .below-the-player-cinematic-container',
    // Off on every video, its switch says nothing.
    stopNext: `${PLAYER} .ytp-autonav-toggle, .ytm-autonav-toggle-button-container, .ytwAutonavToggleButtonHost`,
    // It stays inside a playlist, also on its first video, where Previous has nowhere to go. On phones
    // it is the last of the buttons in the middle, and a Previous that does nothing goes with it.
    hideNext: `${PLAYER} .ytp-next-button:not(ytd-watch-flexy[playlist] *, .ytp-prev-button[aria-disabled="false"] ~ *),
      html:not([data-sobrio-yt-list]) .player-controls-middle-core-buttons > div:is(:last-child:has(> .player-middle-controls-prev-next-button),
      :has(> .player-middle-controls-prev-next-button[aria-disabled="true"]))`,
    hideJumpAhead: `${PLAYER} .ytp-timely-actions-content`,
    hideWatermark: `${PLAYER} .iv-branding, ${PLAYER} .ytp-watermark`,
    hideEndCards: `${PLAYER} :is(.ytp-ce-element, .ytp-ce-hide-button-container, .ytp-cards-teaser, .ytp-cards-button), creator-endscreen`,
    hideEndVideos: `${PLAYER} :is(.ytp-endscreen-content, .ytp-endscreen-previous, .ytp-endscreen-next),
      ${PLAYER}.ended-mode .ytp-fullscreen-grid-stills-container`,
    fullscreenControls: `${FULL} :is(.ytp-overlay-top-right, .ytp-fullscreen-quick-actions), player-fullscreen-action-menu .action-menu-engagement-buttons-wrapper`,
    fullscreenLikes: `${FULL} yt-player-quick-action-buttons > :is(like-button-view-model, dislike-button-view-model),
      player-fullscreen-action-menu ytm-slim-metadata-toggle-button-renderer`,
    fullscreenActions: `${FULL} yt-player-quick-action-buttons > button-view-model:has(${ICONS.more}), ${FULL} .ytp-overflow-button`,
    fullscreenTitle: `${FULL} :is(.ytp-fullscreen-metadata, .ytp-title)`,
    fullscreenMore: `${FULL} .ytp-fullscreen-grid, ${MORE_VIDEOS}`,

    trimMetadata: `${PLAYER} :is(.ytp-cards-teaser, .ytp-cards-button),
      ${WATCH} ytd-watch-metadata #description #items > :not(ytd-video-description-transcript-section-renderer),
      ytd-structured-description-content-renderer ytd-expandable-video-description-body-renderer ~ :not(ytd-video-description-transcript-section-renderer),
      :is(how-this-was-made-section-view-model, yt-video-attributes-section-view-model),
      ytm-structured-description-content-renderer :is(ytm-video-description-infocards-section-renderer, ytm-horizontal-card-list-renderer), ytm-video-description-gaming-section-renderer`,
    hideInfo: `ytd-clarification-renderer, ytd-info-panel-container-renderer, ytd-info-panel-content-renderer, #clarify-box,
      ytm-clarification-renderer, ytm-info-panel-container-renderer, ytm-info-panel-content-renderer, ytm-fact-check-renderer, .ytp-info-panel-preview`,
    hideAiSummary: `ytd-expandable-metadata-renderer:is([has-video-summary], :has(${ICONS.spark})), #video-summary, ytm-expandable-metadata-renderer:has(${ICONS.spark})`,
    hideAsk: `yt-button-view-model:has(> .you-chat-entrypoint-button), .you-chat-entrypoint-button, yt-video-description-youchat-section-view-model,
      :is(ytd-watch-metadata, ytm-watch) :is(yt-button-view-model, button-view-model):has(${ICONS.spark}), .engagement-panel-section-list-footer-wrapper:has(${ICONS.spark}),
      yt-searchbox [client-ve-type="307188"], yt-searchbox .ytSearchboxComponentAiSuggestionsContainer,
      yt-searchbox div:has(> .ytSearchboxComponentSuggestionsHeader), yt-chip-cloud-chip-renderer[chip-style="STYLE_AI_MODE_CHIP"]`,
    hideShare: `ytd-menu-renderer yt-button-view-model:has(${ICONS.share}, ${ICONS.clip}, ${ICONS.thanks}),
      :is(yt-player-quick-action-buttons, reel-action-bar-view-model, yt-compactify-video-action-bar-view-model, ytm-slim-video-action-bar-renderer) button-view-model:has(${ICONS.share}, ${ICONS.clip}, ${ICONS.thanks}),
      :is(${MENU_ITEM}, ${PHONE_MENU_ITEM}):has(${ICONS.share}, ${ICONS.clip}, ${ICONS.thanks}), ${SHARE_VIDEO},
      ${PLAYER}:not(.ytp-embed) .ytp-share-button`,
    hideComments: `${comments} :is(ytd-comments, ytd-comments-entry-point-header-renderer, #comment-teaser,
      ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-comments-section"],
      ytm-comments-entry-point-header-renderer, yt-video-metadata-carousel-view-model:has(yt-comment-teaser-carousel-item-view-model)),
      ${comments} :is(yt-player-quick-action-buttons, reel-action-bar-view-model) > :is(button-view-model, toggle-button-view-model):has(${ICONS.comment})`,
    hideGifs: 'ytd-comment-view-model ytw-comment-image-attachment-view-model, .YtmCommentRendererImageAttachment, .YtmCommentRendererUnsupportedText',
    // Not ytd-background-promo-renderer: with no session it is all there is in Subscriptions.
    hidePrompts: `${SURVEYS}, ytd-feed-nudge-renderer,
      ytd-rich-section-renderer:has(> #content > ytd-inline-survey-renderer), ytd-rich-item-renderer:has(ytd-feed-nudge-renderer),
      ytd-popup-container tp-yt-paper-dialog:has(yt-mealbar-promo-renderer, ${SURVEYS}),
      ytd-statement-banner-renderer, ytm-mealbar-promo-renderer, ytm-rich-item-renderer:has(ytm-feed-nudge-renderer)`,

    tidyGuide: `ytd-guide-renderer #footer, ytd-guide-entry-renderer:has(> a[href="/reporthistory"]),
      ytd-guide-renderer:not([fox-layout]) #sections > ytd-guide-section-renderer:has(a[href^="https://music.youtube.com"], a[href="/gaming"]),
      ytd-guide-collapsible-section-entry-renderer:has(#section-items a[href^="https://music.youtube.com"]),
      ${SUBSCRIPTIONS} :is(ytd-rich-section-renderer, ytd-feed-filter-chip-bar-renderer, chip-bar-view-model),
      ${PHONE_SUBSCRIPTIONS} ytm-channel-list-sub-menu-renderer`,
    hideGuideSubscriptions: `ytd-guide-renderer:not([fox-layout]) #sections > ytd-guide-section-renderer:has(a[href="/feed/channels"]),
      ytd-guide-collapsible-section-entry-renderer:has(> #header a[href="${SUBSCRIPTIONS_PATH}"]) :is(#section-items-wrapper, #expander-collapser-button)`,
    hideCategories: `${HOME} ytd-rich-grid-renderer > #header, ${PHONE_HOME} .rich-grid-sticky-header`,
    hideLatest: `${SUBSCRIPTIONS} ytd-rich-grid-renderer > #contents > ytd-rich-section-renderer:first-child:not(:has(ytd-rich-shelf-renderer))`,
    hideVoice: '#voice-search-button, .ytSearchboxComponentVoiceSearchWrapper, .mobile-topbar-header-voice-search-button, .search-bar-entry-point-voice-search-button',
    // By its icon, or for being the one before the notifications.
    hideCreate: `ytd-masthead #buttons > :is(ytd-button-renderer, ytd-topbar-menu-button-renderer, yt-button-view-model):is(:has(${ICONS.plus}), :has(+ ytd-notification-topbar-button-renderer))`,
    hideNotifications: 'ytd-notification-topbar-button-renderer',

    hideChannelBanner: `${CHANNEL} :is(#page-header-banner, #page-header-banner-sizer, yt-image-banner-view-model, .ytPageHeaderViewModelBackground, .ytPageHeaderViewModelVideoBannerSpacer),
      ytm-browse .ytPageHeaderViewModelBannerContainer`,

    // On a video it takes the place of the button to sign in.
    hideOpenApp: `html.watch-scroll .mobile-topbar-header-sign-in-button, #menu .multi-page-menu-system-link-list:has(+ ytm-privacy-tos-footer-renderer),
      ytm-watch-metadata-app-promo-renderer, ${PHONE_MENU_ITEM}:has(${ICONS.out})`,
    hideExplore: 'ytm-chip-cloud-chip-renderer[chip-style="STYLE_EXPLORE_LAUNCHER_CHIP"], ytm-chip-cloud-chip-renderer[chip-style="STYLE_EXPLORE_LAUNCHER_CHIP"] + ytm-chip-divider-renderer',
  };

  // Theater: the video centered over black under the search bar, nothing else on the page.
  // Leaving a video in YouTube keeps its page, hidden and still [theater]: only the shown one counts.
  const theater = 'ytd-watch-flexy[theater]:not([fullscreen], [hidden])';
  // The page around it is marked by youtube-tools.js, as is a feed left without its chips. What hangs
  // from a :has() high in the page is styled again with each piece YouTube adds below it.
  const inTheater = 'html[data-sobrio-yt-theater]';

  // The rounded boxes YouTube's current player draws behind its controls.
  const PILLS = `${PLAYER}.ytp-delhi-modern :is(.ytp-play-button, .ytp-volume-area, .ytp-standalone-mute-button, .ytp-time-wrapper,
    .ytp-chapter-title, .ytp-right-controls, .ytp-next-button, .ytp-prev-button), .ytPlayerQuickActionButtonsHost`;
  const controls = {
    dark: `${PILLS} { background: transparent !important; backdrop-filter: none !important; }
      ${PLAYER}:not(.ytp-autohide, .ended-mode) .ytp-chrome-bottom::before { content: ''; position: absolute; z-index: -1; inset: -48px -50vw -12px;
      background: linear-gradient(transparent, rgb(0 0 0 / .85)); pointer-events: none; }`,
    blur: `${PILLS} { backdrop-filter: blur(16px) !important; }`,
    transparent: `${PILLS} { background: transparent !important; backdrop-filter: none !important; }`,
  };

  // The buttons under the video, drawn as YouTube's.
  const TOOLS = `[data-sobrio-yt-tools] { display: flex; align-items: center; gap: 8px; margin-block-start: 12px; font: 500 14px/36px Roboto, Arial, sans-serif; }
    [data-sobrio-yt-tools] button { block-size: 36px; padding: 0 16px; border: 0; border-radius: 18px; background: rgb(128 128 128 / .2); color: inherit; font: inherit; cursor: pointer; }
    [data-sobrio-yt-tools] button:hover { background: rgb(128 128 128 / .32); }
    [data-sobrio-yt-tools] button:disabled { opacity: .5; cursor: default; }`;

  const GRID = 'ytd-rich-grid-renderer > #contents';
  const OLD = 'ytd-rich-grid-media > #dismissible';
  // One video per row, laid out as YouTube lays out its search results; with channels, each under
  // the picture and the name of its own, on the side the page starts and not the one the name would
  // ask for. One of several channels takes its whole line up there. The older card also has a place
  // for a survey, as wide as the card: it goes below.
  const list = (feed, channels) => {
    const grid = `${feed} ${GRID}`;
    const item = `${grid} > ytd-rich-item-renderer`;
    const row = (avatar) => `${item} .ytLockupMetadataViewModelAvatar${avatar} + .ytLockupMetadataViewModelTextContainer .ytContentMetadataViewModelMetadataRow:first-child`;
    const several = row(':has(yt-avatar-stack-view-model)');
    const name = `${row(':not(:has(yt-avatar-stack-view-model))')} > .ytContentMetadataViewModelMetadataText:first-child`;
    return `${grid} { max-inline-size: 1096px !important; margin-inline: auto !important; }
      ${item} { inline-size: calc(100% - var(--ytd-rich-grid-item-margin, 16px)) !important; margin-block-end: 16px !important; }
      ${item}:has(ytd-ad-slot-renderer) { max-inline-size: 420px !important; margin-inline-end: 50% !important; }
      ${item} :is(.ytLockupViewModelHost, ${OLD}) { flex-direction: row !important; gap: 0 16px; }
      ${item} ytd-rich-grid-media { max-inline-size: none !important; }
      ${item} ${OLD} { flex-wrap: wrap; }
      ${item} :is(.ytLockupViewModelContentImage, ${OLD} > :is(#thumbnail, ytd-thumbnail)) { flex: 0 0 min(40%, 246px) !important; inline-size: min(40%, 246px) !important; padding: 0 !important; }
      ${item} :is(.ytLockupViewModelMetadata, #details) { flex: 1; min-inline-size: 0; margin: 0 !important; padding: 0 !important; }
      ${item} .ytLockupMetadataViewModelTextContainer { padding-inline-end: 40px; }
      ${item} .ytLockupMetadataViewModelMenuButton { inset-inline-end: 0; }${channels ? `
      ${item} :is(.ytLockupViewModelHost:not(ytd-ad-slot-renderer *), ${OLD}) { padding-block-start: 60px !important; border-block-start: 1px solid rgb(128 128 128 / .3); }
      ${item} :is(.ytLockupViewModelMetadata, .ytLockupMetadataViewModelHost, #details) { position: static !important; }
      ${item} :is(.ytLockupMetadataViewModelAvatar, #avatar-container) { position: absolute; inset-block-start: 12px; inset-inline-start: 0; margin: 0; }
      ${name}, ${several}, ${item} ${OLD} #channel-name { position: absolute; inset-block-start: 20px; inset-inline-start: 48px; margin: 0; }
      ${name}, ${item} ${OLD} #channel-name { direction: inherit; unicode-bidi: plaintext; font-size: 16px; font-weight: 500; }
      ${name} ~ .ytContentMetadataViewModelIcon, ${name} + .ytContentMetadataViewModelDelimiter, ${name} + .ytContentMetadataViewModelIcon + .ytContentMetadataViewModelDelimiter { display: none; }
      ${item} .ytLockupMetadataViewModelMenuButton { inset-block-start: 12px; }` : ''}`;
  };

  // Videos that go would leave holes before what takes the whole row, such as the Shorts: the next
  // ones fill them.
  const FILLS = ['gridColumns', 'limitFeeds', 'hideSponsored', 'cleanFeeds', 'hideMixes', 'hidePlaylists', 'hideMovies', 'hideUpcoming',
    'hideLive', 'hideStreamed', 'hideMembers', 'hideCollaborations', 'hideDubbed', 'watchedPercent', 'hideDismissed'];
  const inGrid = ({ listHome, listSubscriptions }) => [!listHome && HOME, !listSubscriptions && SUBSCRIPTIONS].filter(Boolean);
  // In a channel, where all are videos, YouTube takes a margin off the ones it puts first in a row: they
  // would no longer be in line.
  const EVEN = 'ytd-browse ytd-rich-item-renderer:is(.ytdRichItemRendererNoGutterMargins, [no-gutter-margins])';
  const SHORTS_ITEM = '.ytdRichItemRendererIsShortsGrid, [is-shorts-grid]';
  function filled(settings) {
    if (!(FILLS.some((key) => settings[key]) || settings.hiddenChannels.length)) return '';
    const feeds = inGrid(settings);
    const grid = `:is(${feeds.join(', ')}) ${GRID}`;
    return `${EVEN}:not(${SHORTS_ITEM}) { margin-inline: 0 var(--ytd-rich-grid-item-margin, 16px) !important; }${!feeds.length ? '' : `
      ${grid} { display: grid !important; grid-template-columns: repeat(var(--ytd-rich-grid-items-per-row, 4), minmax(0, 1fr)); grid-auto-flow: row dense; }
      ${grid} > * { grid-column: 1 / -1; }
      ${grid} > ytd-rich-item-renderer { grid-column: auto; inline-size: auto !important; }`}`;
  }

  // The size of thumbnails in search, by their width.
  const sizes = { medium: 360, small: 246, xsmall: 168 };
  const searchSize = (width) => `ytd-search :is(ytd-video-renderer ytd-thumbnail, ytd-playlist-renderer ytd-playlist-thumbnail,
      ytd-channel-renderer #avatar-section, ytd-movie-renderer .thumbnail-container) {
      min-inline-size: ${width}px !important; max-inline-size: ${width}px !important; }
    ytd-search .ytLockupViewModelHorizontal .ytLockupViewModelContentImage { flex: 0 0 ${width}px !important; max-inline-size: ${width}px !important; align-self: flex-start; }`;

  // The sections of the new sidebar, which fold; You and Subscriptions are known by their link.
  const SECTION = 'ytd-guide-renderer[fox-layout] ytd-guide-collapsible-section-entry-renderer';
  const sectionOf = (...paths) => `${SECTION}:has(> #header a:is(${paths.map((path) => `[href="${path}"]`).join(', ')}))`;
  const OPEN = sectionOf('/feed/you', SUBSCRIPTIONS_PATH);

  // Tall enough for the chips, the glass of the header would veil the videos without them.
  const SHORT_GLASS = `html[data-sobrio-yt-chipless] #frosted-glass:is(.with-chipbar, .loading-with-chipbar) {
    height: var(--ytd-masthead-height, var(--ytd-toolbar-height, 56px)) !important; }`;

  const TINTED = 'yt-lockup-view-model:is(:hover, :focus-within)';

  const rules = {
    listHome: (settings) => list(HOME, settings.listChannelHeaders),
    listSubscriptions: (settings) => list(SUBSCRIPTIONS, settings.listChannelHeaders),
    gridColumns: (settings) => {
      const { gridColumns: count } = settings;
      const pages = [...inGrid(settings), CHANNEL];
      const grid = `:is(${pages.join(', ')}) ytd-rich-grid-renderer`;
      const shelf = pages.includes(SUBSCRIPTIONS) ? `, ${SUBSCRIPTIONS} ytd-rich-shelf-renderer:not([is-shorts])` : '';
      if (count <= 100) return `${grid}${shelf} { --ytd-rich-grid-items-per-row: ${count} !important; }`;
      // From 101, that many more than YouTube puts by itself, which it writes in elements-per-row.
      return [1, 2, 3, 4, 5, 6].map((own) =>
        `${grid}[elements-per-row="${own}"] { --ytd-rich-grid-items-per-row: ${own + count - 100} !important; }`).join('\n');
    },
    searchSize: ({ searchSize: size }) => searchSize(sizes[size]),
    fullTitles: `:is(.ytLockupMetadataViewModelTitle, .ytLockupMetadataViewModelHeadingReset, .shortsLockupViewModelHostMetadataTitle, #video-title, #video-title-link,
      .ytPlayerOverlayVideoDetailsRendererTitle, .ytp-modern-videowall-still-info-title, .ytp-videowall-still-info-title,
      ytd-watch-metadata #title h1, ytd-watch-metadata #title h1 yt-formatted-string, ytd-playlist-panel-video-renderer #video-title,
      .media-item-headline, .video-card-title, .YtmCompactMediaItemHeadline) {
        display: block !important;
        -webkit-line-clamp: none !important;
        line-clamp: none !important;
        max-block-size: none !important;
        white-space: normal !important;
        overflow: visible !important;
        text-overflow: clip !important;
      }`,
    // In one row with the channel, the views start a new line; the empty separator breaks it.
    separateViews: `yt-lockup-view-model .ytContentMetadataViewModelMetadataRow { flex-wrap: wrap; }
      yt-lockup-view-model .ytContentMetadataViewModelDelimiter:has(+ .ytContentMetadataViewModelLeadingIcon) { flex: 0 0 100%; block-size: 0; margin: 0; overflow: hidden; }`,
    // Nothing after the last of the first videos (youtube-tools.js marks it): not what asks for more either.
    limitFeeds: (settings) => {
      const feeds = inGrid(settings);
      return `[data-sobrio-yt-last] ~ :is(ytd-rich-item-renderer, ytd-rich-section-renderer, ytd-continuation-item-renderer, ytm-rich-item-renderer,
        ytm-rich-section-renderer, ytm-item-section-renderer, ytm-continuation-item-renderer) { display: none !important; }${settings.gridColumns || !feeds.length ? '' : `
      @media (min-width: 1100px) { :is(${feeds.join(', ')}) ytd-rich-grid-renderer { --ytd-rich-grid-items-per-row: 4 !important; } }`}`;
    },
    // The space stays: YouTube loads more videos as it comes into view.
    hidePlaceholders: ':is(ytd-ghost-grid-renderer, #ghost-cards, #ghost-comment-section, .ytdGhostGridRendererGhostCard) { visibility: hidden !important; }',

    shortsColumns: ({ shortsColumns }) => `:is(${FEEDS}, ytd-watch-grid) ytd-rich-shelf-renderer[is-shorts] {
        --ytd-rich-grid-items-per-row: ${shortsColumns} !important;
        --ytd-rich-grid-slim-items-per-row: ${shortsColumns} !important;
      }
      ${CHANNEL} ytd-rich-grid-renderer:has(ytm-shorts-lockup-view-model) { --ytd-rich-grid-slim-items-per-row: ${shortsColumns} !important; }
      ${EVEN}:is(${SHORTS_ITEM}) { margin-inline: 0 var(--ytd-rich-grid-shorts-item-margin, 4px) !important; }
      ytd-search grid-shelf-view-model:has(ytm-shorts-lockup-view-model) .ytGridShelfViewModelGridShelfRow { flex-wrap: wrap; }
      ytd-search grid-shelf-view-model:has(ytm-shorts-lockup-view-model) .ytGridShelfViewModelGridShelfItem {
        inline-size: calc(100% / ${shortsColumns} - 16px) !important; margin-inline: 8px !important; }`,
    // Not in a wide window, where YouTube draws them beside the video. The video itself has the focus.
    shortsHover: `:is(ytd-reel-video-renderer, .reel-video-in-sequence-new):not(:hover, [extract-overlay]) .ytReelPlayerOverlayViewModelMetadataContainer:not(:focus-within) { opacity: 0; }`,
    shortsNoScroll: '#shorts-container { overflow: hidden !important; } ytd-shorts .navigation-container, .ytShortsCarouselShortsA11yNav { display: none !important; }',

    // The sheet of the site for phones is as tall as it was before this one: the rest needs scrolling.
    hideChannels: `[data-sobrio-yt-option] { display: flex; align-items: center; gap: 12px; block-size: 40px; padding-inline: 16px; box-sizing: border-box;
        color: inherit; font: 400 14px/20px Roboto, Arial, sans-serif; white-space: nowrap; cursor: pointer; }
      [data-sobrio-yt-option]:is(:hover, :focus-visible) { background: rgb(128 128 128 / .2); outline: none; }
      bottom-sheet-container [data-sobrio-yt-option] { block-size: 48px; gap: 18px; padding-inline: 22px; font-size: 16px; }
      .ytSpecBottomSheetLayoutContentWrapper:has([data-sobrio-yt-option]) { max-block-size: 60dvh !important; }
      [data-sobrio-yt-option] svg { inline-size: 24px; block-size: 24px; flex: none; fill: none; stroke: currentColor; stroke-width: 2; }`,

    controlsBackground: ({ controlsBackground }) => controls[controlsBackground],
    restoreMini: `[data-sobrio-yt-mini] svg { fill: none; stroke: #fff; stroke-width: 2; stroke-linejoin: round; }
      ${FULL} [data-sobrio-yt-mini] { display: none !important; }`,
    // As tall as the rest of the controls, whatever height YouTube gives them.
    compactPlay: [['', 'pill', 48, 12], ['.ytp-big-mode', 'big-mode-pill', 56, 20]].map(([mode, name, height, top]) => {
      const play = `${PLAYER}.ytp-delhi-modern${mode} .ytp-chrome-controls .ytp-play-button`;
      const size = `var(--yt-delhi-${name}-height, ${height}px)`;
      return `${play} { inline-size: ${size} !important; block-size: ${size} !important; margin-block-start: var(--yt-delhi-${name}-top-height, ${top}px) !important; }
      ${play} svg { inline-size: 24px; block-size: 24px; padding: calc((${size} - 24px) / 2) !important; }`;
    }).concat(`${PLAYER}:not(.ytp-delhi-modern) .ytp-chrome-controls .ytp-play-button { inline-size: 40px; }`).join('\n'),
    cornerFullscreen: `${PLAYER}:not(.ytp-embed) :is(.ytp-right-controls, .ytp-right-controls-right, .ytp-fullscreen-button) { overflow: visible !important; }
      ${PLAYER}:not(.ytp-embed) .ytp-fullscreen-button::after { content: ''; position: absolute; inset: 0 -32px -32px 0; inline-size: auto; block-size: auto; }`,
    // Seeking with the keyboard, YouTube shows the progress bar alone, with a pill on its handle.
    seekControls: `${PLAYER}.ytp-unified-seek-active .ytp-chrome-controls { opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; }`,
    hideSeekIndicator: `${PLAYER} .ytp-unified-seek-wrapper { display: none !important; }
      ${PLAYER}.ytp-unified-seek-active .ytp-scrubber-container .ytp-scrubber-button { opacity: 1 !important; background-color: #f03 !important; }`,

    theater: `${inTheater}, ${inTheater} :is(body, ytd-app) { background: #000 !important; overflow: hidden !important; }
      ${inTheater} :is(#masthead-container, ytd-masthead, ytd-masthead #background, ytd-masthead #container) { background: #000 !important; }
      ${inTheater} ytd-masthead :is(#start, #end) { visibility: hidden !important; }
      ${inTheater} :is(#frosted-glass, #ticker, ytd-statement-banner-renderer, tp-yt-app-drawer#guide, ytd-mini-guide-renderer) { display: none !important; }
      ${inTheater} ytd-page-manager { margin-inline-start: 0 !important; }
      ${theater} #columns { display: none !important; }
      ${theater} :is(#full-bleed-container, #player-full-bleed-container) {
        height: calc(100dvh - var(--ytd-masthead-height, var(--ytd-toolbar-height, 56px))) !important;
        max-height: none !important; min-height: 0 !important; background: #000 !important;
      }`,
    wideTheater: ({ theaterHeader }) => `${theater} #full-bleed-container {
        block-size: ${theaterHeader ? '100dvh' : 'calc(100dvh - var(--ytd-masthead-height, var(--ytd-toolbar-height, 56px)))'} !important;
        max-block-size: none !important; min-block-size: 0 !important;
      }`,
    // Filling the window, the video goes under the header too, which shows over it.
    theaterHeader: ({ theater: centered, wideTheater }) => `${inTheater} #masthead-container:not(:hover, :focus-within) #masthead { opacity: 0; }${wideTheater && !centered ? `
      ${inTheater} ytd-page-manager { margin-block-start: 0 !important; }` : ''}`,
    compactTheater: `${theater} ${PLAYER} :is(.ytp-left-controls, .ytp-right-controls) { transform: scale(.8); transform-origin: 0 50%; }
      ${theater} ${PLAYER} .ytp-right-controls { transform-origin: 100% 50%; }`,

    hideRelated: ({ relatedBelow }) => `${relatedBelow ? '#below #related' : `${WATCH} #related, ytd-watch-grid ytd-rich-grid-renderer`},
      ytm-watch ytm-item-section-renderer[section-identifier="related-items"] { display: none !important; }`,
    smallRelated: `ytd-watch-flexy { --ytd-watch-flexy-sidebar-width: 402px !important; --ytd-watch-flexy-sidebar-min-width: 300px !important; }
      ytd-watch-flexy #secondary #related :is(#items, #contents) { grid-template-columns: 1fr !important; }
      ytd-watch-flexy #secondary #related .ytLockupViewModelHost { flex-direction: row !important; }
      ytd-watch-flexy #secondary #related .ytLockupViewModelContentImage { flex: 0 0 176px !important; max-inline-size: 176px !important; padding: 0 !important; padding-inline-end: 8px !important; }
      ytd-watch-flexy #secondary #related .ytLockupViewModelMetadata { flex: 1; min-inline-size: 0; }
      ytd-watch-flexy #secondary #related .ytLockupMetadataViewModelAvatar { display: none; }`,
    // Out of the way but still measured, so it comes back with whatever opens in it.
    collapseSidebar: `${WATCH}[data-sobrio-yt-empty-sidebar] #secondary { position: absolute !important; visibility: hidden !important; pointer-events: none !important; }`,
    restoreWatch: '#fixed-side-menu { display: none !important; } ytd-watch-flexy { --ytd-watch-flexy-fixed-side-menu-width: 0 !important; }',
    snapshot: TOOLS,
    transcript: TOOLS,
    // Beside the video, under it (a replay's teaser) and in its own full screen panel.
    hideChat: ({ fullscreenChat }) => `yt-player-quick-action-buttons > toggle-button-view-model:has(${ICONS.chat}),
      ${fullscreenChat ? 'ytd-watch-flexy[fullscreen][live-chat-present-and-expanded] #panels-full-bleed-container'
      : `${WATCH} :is(#chat-container, #chat, ytd-live-chat-frame), ytd-watch-metadata #teaser-carousel,
      ytd-watch-flexy[live-chat-present-and-expanded] #panels-full-bleed-container,
      ytd-engagement-panel-section-list-renderer[target-id*="live-chat"]`} { display: none !important; }`,

    // As before they could fold: You and Subscriptions always open, each under a line.
    prioritizeSubscriptions: ({ guideYouFirst }) => `${OPEN} { border-block-start: 1px solid rgb(128 128 128 / .3); margin-block-start: 12px; padding-block-start: 12px; }
      ${OPEN} > #section-items-wrapper { grid-template-rows: 1fr !important; visibility: visible !important; }
      ${OPEN} #section-items { margin: 0 !important; padding: 0 !important; }
      ${OPEN} #section-items::before { content: none !important; }
      ${OPEN} #section-items > :is(ytd-guide-entry-renderer, ytd-guide-collapsible-entry-renderer) { opacity: 1 !important; }
      ${OPEN} #expander-collapser-button { display: none !important; }${guideYouFirst ? `
      ytd-guide-renderer #items:has(> ${SECTION.split(' ')[1]}), ytd-guide-renderer:not([fox-layout]) #sections { display: flex; flex-direction: column; }
      ${SECTION} { order: 3; } ${sectionOf('/feed/you')} { order: 1; } ${sectionOf(SUBSCRIPTIONS_PATH)} { order: 2; }
      ytd-guide-renderer:not([fox-layout]) #sections > ytd-guide-section-renderer { order: 2; }
      ytd-guide-renderer:not([fox-layout]) #sections > ytd-guide-section-renderer:has(a[href="/feed/history"]) { order: 1; }
      ytd-guide-renderer:not([fox-layout]) #sections > ytd-guide-section-renderer:has(a[href="/"]) { order: 0; }` : ''}`,
    hideCategories: SHORT_GLASS,
    tidyGuide: SHORT_GLASS,

    plainTitles: `ytd-app :is(h1, h2, h3, #title, #header-text, .ytPageHeaderViewModelTitle),
      ytd-app :is(h1, h2, h3, #title, #header-text) :is(span, a, yt-formatted-string, .ytAttributedStringHost) {
        font-family: Roboto, Arial, sans-serif !important; font-variation-settings: normal !important; font-stretch: normal !important; }`,
    // YouTube paints what is under the pointer with the colors of its picture: a card, its words and
    // the description of a video. What answers a press or the keyboard stays, in gray.
    quietHover: `.ytSpecTouchFeedbackShapeHoverEffect { opacity: 0 !important; }
      .ytLockupViewModelHost { --yt-lockup-metadata-themed-menu-button-additive-background: transparent !important; }
      .ytSpecTouchFeedbackShapeFill[style*="background"] { background-color: rgb(128 128 128) !important; }
      .ytSpecTouchFeedbackShapeStroke[style*="border-color"] { border-color: rgb(128 128 128 / .3) !important; }
      ytd-watch-metadata { ${['raised-background', 'additive-background', 'text-primary', 'text-secondary'].map((name) => `--yt-saturated-${name}: initial !important;`).join(' ')} }
      ${[['', '#0f0f0f', '#606060', '#131313'], ['html[dark] ', '#f1f1f1', '#aaa', '#fff']].map(([theme, title, small, words]) => `
      ${theme}${TINTED} .ytLockupMetadataViewModelTitle[style*="color"] { color: ${title} !important; }
      ${theme}${TINTED} .ytLockupMetadataViewModelMetadata[style*="color"] { color: ${small} !important; }
      ${theme}ytd-watch-metadata #description:hover #snippet-text span[style*="color"]:not(:has(a)) { color: ${words} !important; }`).join('')}
      ytd-rich-item-renderer:is([rich-grid-hover-highlight], .ytdRichItemRendererRichGridHoverHighlight):hover { background: none !important; box-shadow: none !important; }`,
    plainProgress: `:is(.ytp-play-progress, .ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment, .ytProgressBarLineProgressBarPlayed,
      .ytChapteredProgressBarChapteredPlayerBarChapterSeen, .ytChapteredProgressBarChapteredPlayerBarFill,
      .thumbnail-overlay-resume-playback-progress, .ytwThumbnailOverlayResumePlaybackRendererThumbnailOverlayResumePlaybackProgress,
      .YtmThumbnailOverlayResumePlaybackRendererThumbnailOverlayResumePlaybackProgress,
      #progress.ytd-thumbnail-overlay-resume-playback-renderer, #progress.yt-page-navigation-progress) { background: #f03 !important; }`,

    wideChannel: `${CHANNEL} ytd-two-column-browse-results-renderer { inline-size: 100% !important; max-inline-size: none !important; }
      ${CHANNEL} ytd-two-column-browse-results-renderer > #primary { padding-inline: var(--ytd-rich-grid-gutter-margin, 16px) !important; }
      ${CHANNEL} ytd-rich-grid-renderer > #contents { inline-size: 100% !important; max-inline-size: none !important; margin-inline: 0 !important; }
      ${CHANNEL} ytd-tabbed-page-header :is(#page-header, #tabs-inner-container, tp-yt-paper-tabs, #tabs) { padding-inline: var(--ytd-rich-grid-gutter-margin, 16px) !important; margin-inline: 0 !important; max-inline-size: none !important; }`,
    hideChannelBanner: `${CHANNEL} ytd-tabbed-page-header[has-seamless-cinematic-container] #tabs-divider { display: block !important; }`,

    // From the width of a tablet, as many columns as fit; what is not a video takes the whole row.
    mobileGrid: `@media (min-width: 550px) and (orientation: portrait) {
        ${PHONE_LISTS.join(', ')} { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; padding: 16px; }
        ${PHONE_LISTS[0]} > :not(ytm-item-section-renderer), ${PHONE_LISTS[0]} > ytm-item-section-renderer:has(ytm-reel-shelf-renderer),
        ${PHONE_LISTS[1]} > :not(.adaptive-feed-item) { grid-column: 1 / -1; }
        ${PHONE_LISTS[0]} > ytm-item-section-renderer, ${PHONE_LISTS[1]} > .adaptive-feed-item { min-inline-size: 0; border: 0 !important; }
        ${PHONE_LISTS[0]} ytm-media-item, ${PHONE_LISTS[1]} ytm-media-item { margin-block-start: 0 !important; padding: 0 !important; }
      }`,
  };

  // Another site gets the player of the desktop or, lately, the one of the site for phones. That one
  // does not wait for a pause: it offers more videos while its buttons show.
  const embedded = {
    embedShare: `${PLAYER} .ytp-share-button, ${SHARE_VIDEO}`,
    embedPause: `${PLAYER} :is(.ytp-pause-overlay, .ytp-pause-overlay-container), ${MORE_VIDEOS}, .fullscreen-controls, .ytPfpMoreVideosHost`,
    hideEndCards: hidden.hideEndCards,
    hideEndVideos: `${hidden.hideEndVideos}, ${PLAYER} .videowall-endscreen, .ytPfpVideoWallEndscreenHost,
      #player:has(> .ended-mode) ~ #player-controls :is(${MORE_VIDEOS}, .fullscreen-controls)`,
    hideInfo: '.ytp-info-panel-preview, .ytmEmbedsInfoPanelRendererHost',
  };

  // The options youtube-tools.js reads the cards for.
  const READ = [...Object.keys(BADGES), 'hideStreamed', 'hideLowViews', 'watchedPercent', 'hideDismissed'];
  const reads = (settings) => READ.some((key) => settings[key]) || settings.hiddenChannels.length > 0;

  // The badges to hide, and what a card that the sheet itself hides matches, for the suggestions that
  // repeat it and say nothing.
  const badges = (settings) => Object.keys(BADGES).filter((key) => settings[key]).map((key) => BADGES[key]).join(', ');
  const filters = (settings) => Object.keys(SIGNS).filter((key) => settings[key]).map((key) => SIGNS[key]).join(', ');

  const hide = (selectors) => `${selectors} { display: none !important; }`;
  function rulesOf(from, settings, wrap) {
    // Off: false, 0 and "auto".
    return Object.entries(from).filter(([key]) => settings[key] && settings[key] !== 'auto')
      .map(([, rule]) => wrap(typeof rule === 'function' ? rule(settings) : rule));
  }

  // A browser looks a rule up by the last element of its selector. Several of them in :is() leave
  // Chromium with none, and it tries the rule on every element of the page: here each one gets a
  // selector of its own.
  function cut(list) {
    const parts = [];
    let from = 0;
    let depth = 0;
    for (const { 0: char, index } of list.matchAll(/[()[\],]/g)) {
      if (char === '(' || char === '[') depth++;
      else if (char !== ',') depth--;
      else if (!depth) {
        parts.push(list.slice(from, index));
        from = index + 1;
      }
    }
    return [...parts, list.slice(from)].map((part) => part.trim());
  }

  function spelled(selector) {
    let start = selector.length;
    for (let depth = 0; start; start--) {
      const char = selector[start - 1];
      if (char === ')' || char === ']') depth++;
      else if (char === '(' || char === '[') depth--;
      else if (!depth && (char <= ' ' || char === '>' || char === '+' || char === '~')) break;
    }
    if (!selector.startsWith(':is(', start)) return [selector];
    let end = start + 4;
    for (let depth = 1; depth; end++) depth += selector[end] === '(' ? 1 : selector[end] === ')' ? -1 : 0;
    return cut(selector.slice(start + 4, end - 1)).flatMap((one) => spelled(selector.slice(0, start) + one + selector.slice(end)));
  }

  const spell = (css) => css.replace(/[^{}]+(?=\{)/g, (selectors) =>
    selectors.includes(':is(') && !selectors.includes('@') ? `${cut(selectors).flatMap(spelled).join(', ')} ` : selectors);

  // place: true or "embed" for a player inside another page.
  function stylesheet(settings, place) {
    const css = place
      ? [...rulesOf(embedded, settings, hide), ...rulesOf({ plainProgress: rules.plainProgress }, settings, String)]
      : [...rulesOf(hidden, settings, hide), ...rulesOf(rules, settings, String), filled(settings), reads(settings) ? hide('[data-sobrio-yt-filtered]') : ''];
    return spell([...new Set(css)].filter(Boolean).join('\n'));
  }

  const api = { stylesheet, reads, badges, filters, SHORTS };
  if (typeof module === 'object') module.exports = api;
  else (globalThis.sobrio ??= {}).youtubeUI = api;
})();

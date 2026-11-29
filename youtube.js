// SPDX-License-Identifier: MIT
// YouTube controls inspired by Control Panel for YouTube. Implementation for sobrio.
(() => {
  const extras = typeof module === 'object' ? require('./youtube-ui.js') : sobrio.youtubeUI;
  const SUBSCRIPTIONS = '/feed/subscriptions';
  const HOME_INTENT = 'sobrio-home';
  const guideItems = 'ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer, ytm-pivot-bar-item-renderer, yt-navigation-item-view-model';
  const shortsPaths = ['/shorts', 'https://youtube.com/shorts', 'https://www.youtube.com/shorts', 'https://m.youtube.com/shorts'];
  const shortsEndpoint = shortsPaths.flatMap((path) => [
    `[href="${path}"]`, ...['/', '?', '#'].map((separator) => `[href^="${path}${separator}"]`),
  ]).join(', ');
  const shortsIcon = 'yt-icon[icon*="shorts" i], yt-icon[icon-name*="shorts" i], yt-icon-shape[icon-name*="shorts" i], svg[aria-label="Shorts" i]';
  const shortsBadge = 'ytd-thumbnail-overlay-time-status-renderer[overlay-style="shorts" i], yt-thumbnail-overlay-badge-view-model[aria-label="Shorts" i]';

  function watchUrl(url) {
    if (!['http:', 'https:'].includes(url.protocol) || !/(^|\.)youtube\.com$/.test(url.hostname)) return null;
    const short = /^\/shorts\/([\w-]{11})\/?$/.exec(url.pathname);
    if (!short) return null;
    const watch = new URL(url);
    watch.pathname = '/watch';
    watch.searchParams.set('v', short[1]);
    return watch.href;
  }

  // Scope the card selectors to surfaces where YouTube mixes Shorts into regular videos.
  const shortsLink = `a:is(${shortsEndpoint})`;
  const shortsCards = [
    'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-grid-video-renderer',
    'ytd-compact-video-renderer', 'ytd-playlist-video-renderer', 'yt-lockup-view-model',
    'ytm-video-with-context-renderer', 'ytm-compact-video-renderer', 'ytm-shorts-lockup-view-model',
  ].map((card) => `${card}:has(${shortsLink}, ${shortsBadge})`);
  const guidePromos = 'a:is([href^="/feed/explore"], [href^="/feed/trending"], [href^="/gaming"], [href^="/premium"], [href*="//music.youtube.com"], [href*="//tv.youtube.com"], [href*="//www.youtubekids.com"], [href^="/podcasts"])';
  const feedCards = 'ytd-rich-item-renderer, ytd-grid-video-renderer, ytd-video-renderer, yt-lockup-view-model, ytm-video-with-context-renderer, ytm-compact-video-renderer';
  const browse = 'ytd-browse, ytm-browse';
  const overflow = 'data-sobrio-feed-overflow';
  const capped = 'data-sobrio-feed-capped';
  const subscriptions = 'data-sobrio-youtube-subscriptions';
  const feedLimit = 16;
  const commentsPass = 'data-sobrio-youtube-comments';
  const descriptionExpand = 'ytd-watch-metadata #description-inline-expander #expand, ytd-watch-metadata ytd-text-inline-expander #expand, ytd-expander#description #more, ytm-expandable-video-description-renderer button[aria-expanded="false"]';
  const CSS = {
    hideShorts: `
      ytd-reel-shelf-renderer, ytd-reel-item-renderer, ytd-shorts-lockup-view-model,
      yt-shorts-lockup-view-model, ytm-shorts-lockup-view-model, ytm-reel-shelf-renderer, ytm-reel-item-renderer,
      grid-shelf-view-model:has(yt-shorts-lockup-view-model),
      ytd-rich-section-renderer:has(:is(ytd-reel-shelf-renderer, yt-shorts-lockup-view-model)),
      :is(${guideItems}):is([aria-label="Shorts" i], [title="Shorts" i]),
      :is(${guideItems}):has(${shortsLink}, ${shortsIcon}, [aria-label="Shorts" i], [title="Shorts" i]),
      ${shortsBadge},
      ${shortsCards.join(',\n')} { display: none !important; }`,
    fullTitles: `
      :is(ytd-rich-grid-media, ytd-video-renderer, ytd-grid-video-renderer,
          ytd-compact-video-renderer, ytd-playlist-video-renderer, ytd-reel-item-renderer) :is(#video-title, #video-title-link),
      .yt-lockup-metadata-view-model__title,
      :is(#video-title-link, .yt-lockup-metadata-view-model__title) :is(yt-formatted-string, .yt-core-attributed-string),
      :is(ytm-video-with-context-renderer, ytm-compact-video-renderer) .media-item-headline {
        display: block !important;
        -webkit-line-clamp: unset !important;
        line-clamp: none !important;
        white-space: normal !important;
        max-block-size: none !important;
        overflow: visible !important;
        text-overflow: clip !important;
      }`,
    hideMerch: `
      ytd-merch-shelf-renderer, ytd-product-list-renderer, ytd-shopping-product-carousel-renderer,
      ytd-product-details-renderer, ytd-offer-module-renderer, merch-shelf-view-model,
      product-carousel-view-model, #merch-shelf, #shopping-shelf,
      ytd-engagement-panel-section-list-renderer[target-id*="shopping"],
      ytm-engagement-panel-section-list-renderer[target-id*="shopping"] { display: none !important; }`,
    hideRelated: `
      :is(ytd-watch-flexy, ytd-watch-grid) :is(#related, ytd-watch-next-secondary-results-renderer),
      ytm-watch ytm-item-section-renderer[section-identifier="related-items"],
      ytm-watch .related-items { display: none !important; }`,
    hideEndScreen: `
      .html5-video-player :is(.ytp-endscreen-content, .ytp-ce-element, .ytp-cards-teaser,
      .ytp-cards-button, .ytp-cards-container, .ytp-videowall-still) { display: none !important; }`,
    cleanSearch: `
      :is(ytd-search, ytm-search) :is(ytd-shelf-renderer, ytd-horizontal-card-list-renderer,
      ytd-reel-shelf-renderer, ytd-guide-signin-promo-renderer, ytd-search-refinement-card-renderer,
      ytm-shelf-renderer, ytm-reel-shelf-renderer) { display: none !important; }`,
    hidePrompts: `
      html:not([${commentsPass}]) :is(ytd-comments, ytd-engagement-panel-section-list-renderer[target-id*="comments"],
      ytm-comment-section-renderer, ytm-comments-entry-point-header-renderer,
      ytm-engagement-panel-section-list-renderer[target-id*="comments"]),
      :is(#chat, #chat-container, #chat-replay, ytd-live-chat-frame, ytm-live-chat-renderer,
      iframe[src*="/live_chat"], ytd-engagement-panel-section-list-renderer[target-id*="chat"],
      ytm-engagement-panel-section-list-renderer[target-id*="chat"]),
      ytd-survey, ytd-inline-survey-renderer, ytd-feed-nudge-renderer,
      ytd-statement-banner-renderer, ytd-single-option-survey-renderer,
      ytd-mealbar-promo-renderer, ytd-background-promo-renderer { display: none !important; }`,
    tidyGuide: `
      :is(ytd-guide-renderer, yt-navigation-menu-view-model) :is(#footer, #guide-links-primary, #guide-links-secondary),
      :is(${guideItems}):has(a:is([href^="/reporthistory"], [href^="/feed/history/report"]), ${guidePromos}),
      :is(ytd-guide-section-renderer, yt-navigation-section-view-model):has(${guidePromos}):not(:has(a:is([href="/"], [href="/feed/subscriptions"], [href="/feed/you"]))),
      html[${subscriptions}] :is(${browse}) :is(ytd-feed-filter-chip-bar-renderer, yt-feed-filter-chip-bar-view-model, ytm-feed-filter-chip-bar-renderer, ytm-channel-list-sub-menu-renderer),
      html[${subscriptions}] ytd-browse[page-subtype="subscriptions"] :is(#chips-wrapper, ytd-rich-section-renderer)
      { display: none !important; }`,
    limitFeeds: `
      [${overflow}], [${capped}] :is(ytd-continuation-item-renderer, ytm-continuation-item-renderer)
      { display: none !important; }
      @media (min-width: 1100px) {
        html:not([data-sobrio-yt-grid-choice]) ytd-browse[data-sobrio-feed-grid] ytd-rich-grid-renderer {
          --ytd-rich-grid-items-per-row: 4 !important;
          --ytd-rich-grid-posts-per-row: 4 !important;
          --ytd-rich-grid-slim-items-per-row: 4 !important;
        }
      }`,
    pausePreviews: `
      ytd-video-preview, ytd-moving-thumbnail-renderer, ytd-thumbnail-overlay-inline-unplayable-renderer,
      .ytThumbnailViewModelImageHover, ytm-video-preview { display: none !important; }`,
  };

  function stylesheet(settings) {
    const basic = Object.entries(CSS).filter(([key]) => settings[key]).map(([, css]) => css).join('\n');
    return [basic, extras.stylesheet(settings)].filter(Boolean).join('\n');
  }

  if (typeof module === 'object') module.exports = { watchUrl, stylesheet };
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const embedded = location.pathname.startsWith('/embed/');
  if (embedded) {
    const embedStyle = document.createElement('style');
    sobrio.onSettings(({ youtube }) => {
      const css = extras.stylesheet(youtube, true);
      if (embedStyle.textContent !== css) embedStyle.textContent = css;
      if (css && !embedStyle.isConnected) root.append(embedStyle);
    });
    return;
  }
  if (window !== window.top || !['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(location.hostname)) return;
  const tools = sobrio.youtubeTools.mount();
  let current;
  let commentsUntil = 0;
  let commentsTimer;
  let expandedVideo;
  let descriptionObserver;
  let descriptionTimer;
  let style;
  let logo;
  let originalHref;
  let homeAllowed = false;
  let feedObserver;
  let observedFeed;
  let feedFrame = 0;
  let feedRoot;
  let hiddenCards = [];

  function resetFeed() {
    for (const card of hiddenCards) card.removeAttribute(overflow);
    hiddenCards = [];
    feedRoot?.removeAttribute(capped);
    feedRoot?.removeAttribute('data-sobrio-feed-grid');
    feedRoot = null;
  }

  function limitFeed() {
    feedFrame = 0;
    resetFeed();
    if (!current.limitFeeds || !['/', SUBSCRIPTIONS].includes(location.pathname)) return;
    const pageType = location.pathname === '/' ? 'home' : 'subscriptions';
    feedRoot = [...document.querySelectorAll(`ytd-browse[page-subtype="${pageType}"], ytd-browse:not([page-subtype]), ytm-browse`)]
      .find((view) => !view.closest('[hidden], [aria-hidden="true"]') && getComputedStyle(view).display !== 'none');
    if (!feedRoot) return;

    const cards = [...feedRoot.querySelectorAll(feedCards)].filter((card) => {
      if (card.parentElement.closest(feedCards) || card.closest('[hidden], [aria-hidden="true"]')) return false;
      const video = card.querySelector('a:is([href^="/watch?"], [href*="youtube.com/watch?"])');
      return video && video.checkVisibility({ visibilityProperty: true });
    });
    hiddenCards = cards.slice(feedLimit);
    for (const card of hiddenCards) card.setAttribute(overflow, '');
    feedRoot.toggleAttribute(capped, cards.length >= feedLimit);
    feedRoot.setAttribute('data-sobrio-feed-grid', '');
  }

  function scheduleFeed() {
    if (!feedFrame) feedFrame = requestAnimationFrame(limitFeed);
  }

  function watchFeed() {
    const enabled = current.limitFeeds && ['/', SUBSCRIPTIONS].includes(location.pathname);
    const target = enabled ? document.querySelector('#page-manager, ytm-app') ?? root : null;
    if (target !== observedFeed) {
      feedObserver?.disconnect();
      observedFeed = target;
      if (target) {
        feedObserver ??= new MutationObserver(scheduleFeed);
        feedObserver.observe(target, {
          childList: true, subtree: true, attributes: true,
          attributeFilter: ['href', 'hidden', 'aria-hidden', 'page-subtype', 'overlay-style', 'data-sobrio-yt-filtered'],
        });
      } else {
        cancelAnimationFrame(feedFrame);
        feedFrame = 0;
        resetFeed();
      }
    }
    if (target) scheduleFeed();
  }

  function restoreLogo() {
    if (logo?.getAttribute('href') === SUBSCRIPTIONS && originalHref !== SUBSCRIPTIONS) {
      if (originalHref === null) logo.removeAttribute('href');
      else logo.setAttribute('href', originalHref);
    }
    logo = null;
  }

  function route() {
    const url = new URL(location.href);
    if (url.pathname !== '/') homeAllowed = false;
    if (current.hideHome && url.pathname === '/') {
      if (url.searchParams.has(HOME_INTENT)) {
        homeAllowed = true;
        url.searchParams.delete(HOME_INTENT);
        history.replaceState(history.state, '', url);
      }
      if (!homeAllowed) {
        location.replace(SUBSCRIPTIONS);
        return;
      }
    }
    const target = shortsDestination(url);
    if (target) location.replace(target);
  }

  function shortsDestination(url) {
    const target = current.watchShorts && watchUrl(url);
    if (target) return target;
    if (current.hideShorts && url.origin === location.origin && /^\/shorts(?:\/|$)/.test(url.pathname)) {
      return new URL(SUBSCRIPTIONS, url).href;
    }
    return null;
  }

  function navigation(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    const link = event.composedPath().find((element) => element.localName === 'a' && element.href);
    if (!link) return;
    if (current.subscriptionsLogo && link.matches(logoSelector)) {
      updateLogo(link);
      if (event.type !== 'contextmenu') event.stopImmediatePropagation();
      return;
    }
    const url = URL.parse(link.href);
    if (!url) return;
    if (current.hideHome && !link.matches(logoSelector) && link.closest(guideItems) &&
        url.origin === location.origin && url.pathname === '/') {
      url.searchParams.set(HOME_INTENT, '1');
      followLink(event, link, url.href);
      return;
    }
    const target = shortsDestination(url);
    if (target) followLink(event, link, target);
    else if (current.channelVideos && sobrio.youtubeTools.channelPath(link.href) === url.pathname.replace(/\/$/, '') &&
             url.origin === location.origin) {
      url.pathname = url.pathname.replace(/\/$/, '') + '/videos';
      followLink(event, link, url.href);
    }
  }

  function followLink(event, link, target) {
    // Let the browser handle the rewritten anchor, including middle click and new-tab modifiers.
    const original = link.getAttribute('href');
    link.href = target;
    if (event.type !== 'contextmenu') event.stopImmediatePropagation();
    setTimeout(() => {
      if (link.getAttribute('href') === target) link.setAttribute('href', original);
    }, 0);
  }

  const previewVideos = 'ytd-video-preview video, ytd-moving-thumbnail-renderer video, ytm-video-preview video';

  function pausePreview(event) {
    if (event.target.matches?.(previewVideos)) {
      event.target.pause();
    }
  }

  const navigationEvents = ['click', 'auxclick', 'contextmenu'];
  const routeEvents = ['yt-navigate-finish', 'DOMContentLoaded', 'popstate', 'pageshow'];
  const logoSelector = 'a#logo, ytd-topbar-logo-renderer a, ytm-mobile-topbar-renderer a.logo';

  function updateLogo(link = document.querySelector(logoSelector)) {
    if (!link || (link === logo && link.getAttribute('href') === SUBSCRIPTIONS)) return;
    restoreLogo();
    logo = link;
    originalHref = link.getAttribute('href');
    link.setAttribute('href', SUBSCRIPTIONS);
  }

  function refreshComments() {
    clearTimeout(commentsTimer);
    const left = commentsUntil - Date.now();
    root.toggleAttribute(commentsPass, left > 0 && left <= 300000);
    if (left > 0 && left <= 300000) commentsTimer = setTimeout(refreshComments, left);
  }

  function expandDescription() {
    const video = location.pathname === '/watch' && new URL(location.href).searchParams.get('v');
    if (!video || video === expandedVideo) return true;
    const watch = document.querySelector('ytd-watch-flexy[video-id], ytd-watch-grid[video-id]');
    if (watch && watch.getAttribute('video-id') !== video) return false;
    const button = document.querySelector(descriptionExpand);
    const expanded = document.querySelector('ytd-watch-metadata ytd-text-inline-expander:is([is-expanded], [expanded])');
    if (!expanded && !button?.checkVisibility()) return false;
    expandedVideo = video;
    if (!expanded) button.click();
    return true;
  }

  function watchDescription() {
    descriptionObserver?.disconnect();
    clearTimeout(descriptionTimer);
    if (location.pathname !== '/watch') {
      expandedVideo = null;
      return;
    }
    if (expandDescription()) return;
    descriptionObserver ??= new MutationObserver(() => {
      if (expandDescription()) descriptionObserver.disconnect();
    });
    descriptionObserver.observe(document.querySelector('ytd-watch-flexy, ytd-watch-grid, #page-manager') ?? root,
      { childList: true, subtree: true, attributes: true, attributeFilter: ['video-id', 'hidden'] });
    descriptionTimer = setTimeout(() => descriptionObserver.disconnect(), 10000);
  }

  window.addEventListener('visibilitychange', refreshComments, true);

  sobrio.onSettings((settings, stored) => {
    commentsUntil = stored?.youtubeCommentsUntil ?? 0;
    refreshComments();
    const next = settings.youtube;
    const enablingPreviews = next.pausePreviews && !current?.pausePreviews;
    if (current && JSON.stringify(next) === JSON.stringify(current)) return;
    current = next;
    const native = ['originalAudio', 'stableVolumeOff', 'ambientOff', 'backgroundPlayback', 'hideAiChapters']
      .filter((key) => current[key]).join(' ');
    if (native) root.setAttribute('data-sobrio-yt-player', native);
    else root.removeAttribute('data-sobrio-yt-player');
    tools.apply(current);
    if (!current.subscriptionsLogo) restoreLogo();
    const css = stylesheet(current);
    if (css && !style) {
      style = document.createElement('style');
      style.id = 'sobrio-youtube-style';
      root.append(style);
    }
    if (style) style.textContent = css;
    const changesLinks = current.watchShorts || current.hideShorts || current.subscriptionsLogo || current.hideHome || current.channelVideos;
    for (const name of navigationEvents) {
      window[changesLinks ? 'addEventListener' : 'removeEventListener'](name, navigation, true);
    }
    for (const name of routeEvents) {
      window.addEventListener(name, onRoute, true);
    }
    window[current.limitFeeds ? 'addEventListener' : 'removeEventListener']('resize', watchFeed);
    document[current.pausePreviews ? 'addEventListener' : 'removeEventListener']('play', pausePreview, true);
    if (enablingPreviews) document.querySelectorAll(previewVideos).forEach((video) => video.pause());
    onRoute();
  });

  function onRoute() {
    route();
    root.toggleAttribute(subscriptions, current.tidyGuide && location.pathname === SUBSCRIPTIONS);
    root.toggleAttribute('data-sobrio-yt-grid-choice',
      Boolean(current.gridColumns || (location.pathname === '/' ? current.listHome : current.listSubscriptions)));
    watchFeed();
    watchDescription();
    tools.route();
    if (current.subscriptionsLogo) updateLogo();
  }
})();

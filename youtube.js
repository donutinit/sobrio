// SPDX-License-Identifier: MIT
// YouTube controls inspired by Control Panel for YouTube. Implementation for sobrio.
(() => {
  const SUBSCRIPTIONS = '/feed/subscriptions';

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
  const shortsLink = 'a:is([href^="/shorts/"], [href^="https://www.youtube.com/shorts/"], [href^="https://m.youtube.com/shorts/"])';
  const shortsCards = [
    'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-grid-video-renderer',
    'ytd-compact-video-renderer', 'ytd-playlist-video-renderer', 'yt-lockup-view-model',
    'ytm-video-with-context-renderer', 'ytm-compact-video-renderer',
  ].map((card) => `${card}:has(${shortsLink})`);
  const CSS = {
    hideShorts: `
      ytd-reel-shelf-renderer, ytd-reel-item-renderer, ytd-shorts-lockup-view-model,
      yt-shorts-lockup-view-model, ytm-reel-shelf-renderer, ytm-reel-item-renderer,
      grid-shelf-view-model:has(yt-shorts-lockup-view-model),
      ytd-rich-section-renderer:has(:is(ytd-reel-shelf-renderer, yt-shorts-lockup-view-model)),
      :is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer):has(a:is([href="/shorts"], [href^="/shorts/"])),
      ytm-pivot-bar-item-renderer:has(a:is([href="/shorts"], [href^="/shorts/"])),
      ${shortsCards.join(',\n')} { display: none !important; }`,
    fullTitles: `
      :is(ytd-rich-grid-media, ytd-video-renderer, ytd-grid-video-renderer,
          ytd-compact-video-renderer, ytd-playlist-video-renderer, ytd-reel-item-renderer) #video-title,
      .yt-lockup-metadata-view-model__title,
      :is(ytm-video-with-context-renderer, ytm-compact-video-renderer) .media-item-headline {
        display: block !important;
        -webkit-line-clamp: unset !important;
        line-clamp: none !important;
        white-space: normal !important;
        max-height: none !important;
      }`,
    hideMerch: `
      ytd-merch-shelf-renderer, ytd-product-list-renderer, ytd-shopping-product-carousel-renderer,
      ytd-product-details-renderer, ytd-offer-module-renderer, merch-shelf-view-model,
      product-carousel-view-model, #merch-shelf, #shopping-shelf,
      ytd-engagement-panel-section-list-renderer[target-id*="shopping"],
      ytm-engagement-panel-section-list-renderer[target-id*="shopping"] { display: none !important; }`,
    hideHome: `
      ytd-browse[page-subtype="home"] :is(ytd-rich-grid-renderer, #chips-wrapper),
      ytm-browse[tab-identifier="FEwhat_to_watch"] > :is(ytm-rich-grid-renderer, ytm-section-list-renderer),
      html[data-sobrio-youtube-home] ytd-browse ytd-rich-grid-renderer,
      html[data-sobrio-youtube-home] ytm-browse :is(ytm-rich-grid-renderer, ytm-section-list-renderer)
      { display: none !important; }`,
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
      :is(ytd-watch-flexy, ytd-watch-grid) :is(ytd-comments, #chat-container, ytd-live-chat-frame,
      ytd-engagement-panel-section-list-renderer[target-id*="comments"]),
      ytm-watch :is(ytm-comment-section-renderer, ytm-comments-entry-point-header-renderer, ytm-live-chat-renderer),
      ytd-survey, ytd-inline-survey-renderer, ytd-feed-nudge-renderer,
      ytd-statement-banner-renderer, ytd-single-option-survey-renderer,
      ytd-mealbar-promo-renderer, ytd-background-promo-renderer { display: none !important; }`,
    pausePreviews: `
      ytd-video-preview, ytd-moving-thumbnail-renderer, ytd-thumbnail-overlay-inline-unplayable-renderer,
      .ytThumbnailViewModelImageHover, ytm-video-preview { display: none !important; }`,
  };

  function stylesheet(settings) {
    return Object.entries(CSS).filter(([key]) => settings[key]).map(([, css]) => css).join('\n');
  }

  if (typeof module === 'object') module.exports = { watchUrl, stylesheet };
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  let current;
  let style;
  let logo;
  let originalHref;

  function restoreLogo() {
    if (logo?.getAttribute('href') === SUBSCRIPTIONS && originalHref !== SUBSCRIPTIONS) {
      if (originalHref === null) logo.removeAttribute('href');
      else logo.setAttribute('href', originalHref);
    }
    logo = null;
  }

  function route() {
    root.toggleAttribute('data-sobrio-youtube-home', Boolean(current.hideHome && location.pathname === '/'));
    if (!current.hideShorts && !current.watchShorts) return;
    const target = shortsDestination(new URL(location.href));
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
    const target = shortsDestination(new URL(link.href));
    if (!target) return;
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

  sobrio.onSettings((settings) => {
    const next = settings.youtube;
    const enablingPreviews = next.pausePreviews && !current?.pausePreviews;
    if (current && Object.keys(next).every((key) => next[key] === current[key])) return;
    current = next;
    if (!current.subscriptionsLogo) restoreLogo();
    const css = stylesheet(current);
    if (css && !style) {
      style = document.createElement('style');
      style.id = 'sobrio-youtube-style';
      root.append(style);
    }
    if (style) style.textContent = css;
    const changesLinks = current.watchShorts || current.hideShorts || current.subscriptionsLogo;
    for (const name of navigationEvents) {
      window[changesLinks ? 'addEventListener' : 'removeEventListener'](name, navigation, true);
    }
    for (const name of routeEvents) {
      window[changesLinks || current.hideHome ? 'addEventListener' : 'removeEventListener'](name, onRoute, true);
    }
    document[current.pausePreviews ? 'addEventListener' : 'removeEventListener']('play', pausePreview, true);
    if (enablingPreviews) document.querySelectorAll(previewVideos).forEach((video) => video.pause());
    onRoute();
  });

  function onRoute() {
    route();
    if (current.subscriptionsLogo) updateLogo();
  }
})();

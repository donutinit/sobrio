// SPDX-License-Identifier: MIT
// YouTube controls inspired by Control Panel for YouTube. Implementation for sobrio.
// The entry point: takes the settings, puts the stylesheet in, tells youtube-player.js what is on
// and follows the page as YouTube changes it without loading. With every option off it leaves
// nothing behind.
(() => {
  const ui = typeof module === 'object' ? require('./youtube-ui.js') : sobrio.youtubeUI;
  const SUBSCRIPTIONS = '/feed/subscriptions';
  const HOME_INTENT = 'sobrio-home';
  const COMMENTS = 'data-sobrio-youtube-comments';
  const LOGO = 'ytd-topbar-logo-renderer a';
  const GUIDE = 'ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer';
  const CHANNEL = /^\/(?:@[^/]+|(?:channel|user|c)\/[^/]+)\/?$/;

  function watchUrl(url) {
    if (!['http:', 'https:'].includes(url.protocol) || !/(^|\.)youtube\.com$/.test(url.hostname)) return null;
    const short = /^\/shorts\/([\w-]{11})\/?$/.exec(url.pathname);
    if (!short) return null;
    const watch = new URL(url);
    watch.pathname = '/watch';
    watch.searchParams.set('v', short[1]);
    return watch.href;
  }

  if (typeof module === 'object') module.exports = { watchUrl, stylesheet: ui.stylesheet };
  if (typeof document === 'undefined') return;

  const { youtubeInEffect } = sobrio.settings;
  const root = document.documentElement;
  const style = document.createElement('style');
  style.id = 'sobrio-youtube-style';
  function setStyle(css) {
    if (style.textContent !== css) style.textContent = css;
    if (!css) style.remove();
    else if (!style.isConnected) root.append(style);
  }

  if (location.pathname.startsWith('/embed/')) {
    sobrio.onSettings(({ youtube }) => setStyle(ui.stylesheet(youtubeInEffect(youtube), true)));
    return;
  }
  if (window !== window.top || !['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(location.hostname)) return;

  const tools = sobrio.youtubeTools.mount();
  // What youtube-player.js does, and the options it takes with their value.
  const PLAYER = ['videoQuality', 'originalAudio', 'stableVolumeOff', 'hideAiChapters', 'classicControls', 'restoreWatch',
    'nativeTheme', 'pausePreviews', 'continuePlayback', 'hideInterruptions', 'shortsColumns', 'guideYouLinks', 'backgroundPlayback',
    'watchShorts', 'hideMixes', 'subscriptionsLogo', 'hideHome', 'channelVideos'];
  const isOn = (value) => Boolean(value) && value !== 'auto' && !(Array.isArray(value) && !value.length);
  let current = null;
  let on = false;
  let commentsUntil = 0;
  let commentsTimer = 0;
  let homeAllowed = false;

  // Only a video or a page that is loading is sent elsewhere from here: youtube-player.js changes
  // where a click leads before YouTube follows it.
  function redirected() {
    const url = new URL(location.href);
    if (url.pathname !== '/') homeAllowed = false;
    else if (current.hideHome) {
      if (url.searchParams.has(HOME_INTENT)) {
        homeAllowed = true;
        url.searchParams.delete(HOME_INTENT);
        history.replaceState(history.state, '', url);
      }
      if (!homeAllowed) return go(SUBSCRIPTIONS);
    }
    const target = shortsDestination(url);
    return Boolean(target) && go(target);
  }

  function go(target) {
    location.replace(target);
    return true;
  }

  function shortsDestination(url) {
    const target = current.watchShorts && watchUrl(url);
    if (target) return target;
    if (current.hideShorts && url.origin === location.origin && /^\/shorts(?:\/|$)/.test(url.pathname)) {
      return new URL(SUBSCRIPTIONS, url).href;
    }
    return null;
  }

  // Where a link should lead when the browser opens it by itself: in another tab, or from its menu.
  function destination(link, url) {
    const home = url.origin === location.origin && url.pathname === '/';
    if (link.matches(LOGO)) return current.subscriptionsLogo || (current.hideHome && home) ? new URL(SUBSCRIPTIONS, url).href : null;
    if (current.hideHome && home) {
      if (!link.closest(GUIDE)) return null;
      url.searchParams.set(HOME_INTENT, '1');
      return url.href;
    }
    const short = shortsDestination(url);
    if (short) return short;
    if (current.hideMixes && url.pathname === '/watch' && /^RD(?!CLAK)/.test(url.searchParams.get('list') ?? '') &&
        url.searchParams.get('list') !== new URLSearchParams(location.search).get('list')) {
      for (const name of ['list', 'start_radio', 'index', 'pp']) url.searchParams.delete(name);
      return url.href;
    }
    if (current.channelVideos && url.origin === location.origin && CHANNEL.test(url.pathname)) {
      url.pathname = `${url.pathname.replace(/\/$/, '')}/videos`;
      return url.href;
    }
    return null;
  }

  function onLink(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    const path = event.composedPath();
    const link = path.find((element) => element.localName === 'a' && element.href);
    const url = link && URL.parse(link.href);
    if (!url) {
      // In the site for phones the logo and the tabs below are buttons.
      if (event.type !== 'click') return;
      if (path.some((node) => node.matches?.('ytm-pivot-bar-item-renderer .pivot-w2w'))) homeAllowed = true;
      else if ((current.subscriptionsLogo || current.hideHome) && path.some((node) => node.localName === 'ytm-home-logo')) {
        event.stopImmediatePropagation();
        location.assign(SUBSCRIPTIONS);
      }
      return;
    }
    const own = event.type === 'click' && !(event.ctrlKey || event.metaKey || event.shiftKey) && !location.hostname.startsWith('m.');
    // The Home button of the sidebar opens the feed that is otherwise hidden.
    if (own) {
      if (link.closest(GUIDE) && url.pathname === '/') homeAllowed = true;
      return;
    }
    const target = destination(link, url);
    if (!target) return;
    // The browser reads the address after this: it finds ours, and YouTube keeps its own.
    const original = link.getAttribute('href');
    link.href = target;
    if (event.type !== 'contextmenu') event.stopImmediatePropagation();
    setTimeout(() => {
      if (link.getAttribute('href') === target) link.setAttribute('href', original);
    }, 0);
  }

  // yt$comments in the switcher shows the comments for five minutes (background.js).
  function refreshComments() {
    clearTimeout(commentsTimer);
    const left = commentsUntil - Date.now();
    const open = left > 0 && left <= 300000;
    if (root.hasAttribute(COMMENTS) !== open) root.toggleAttribute(COMMENTS, open);
    if (open) commentsTimer = setTimeout(refreshComments, left);
  }

  function onRoute() {
    if (!redirected()) tools.route();
  }

  const LINKS = ['click', 'auxclick', 'contextmenu'];
  const ROUTES = ['yt-navigate-finish', 'state-navigateend', 'pageshow'];

  sobrio.onSettings((settings, stored) => {
    commentsUntil = stored?.youtubeCommentsUntil ?? 0;
    if (settings.youtube.hideComments || root.hasAttribute(COMMENTS)) refreshComments();
    const youtube = youtubeInEffect(settings.youtube);
    if (current && JSON.stringify(youtube) === JSON.stringify(current)) return;
    current = youtube;
    const wasOn = on;
    on = Object.values(current).some(isOn);
    if (!on && !wasOn) return;
    setStyle(ui.stylesheet(current));
    const player = PLAYER.filter((key) => isOn(current[key]))
      .map((key) => (typeof current[key] === 'boolean' ? key : `${key}:${current[key]}`));
    if (current.hideChannels || current.hiddenChannels.length) player.push('channelPaths');
    if (player.length) root.setAttribute('data-sobrio-yt-player', player.join(' '));
    else root.removeAttribute('data-sobrio-yt-player');
    const links = current.watchShorts || current.hideShorts || current.subscriptionsLogo || current.hideHome || current.channelVideos || current.hideMixes;
    for (const name of LINKS) window[links ? 'addEventListener' : 'removeEventListener'](name, onLink, true);
    for (const name of ROUTES) window[on ? 'addEventListener' : 'removeEventListener'](name, onRoute, true);
    // Back to a page that is not wanted: it gives way before YouTube draws it.
    window[on ? 'addEventListener' : 'removeEventListener']('popstate', redirected, true);
    window[current.hideComments ? 'addEventListener' : 'removeEventListener']('visibilitychange', refreshComments, true);
    if (!redirected()) tools.apply(current);
  });
})();

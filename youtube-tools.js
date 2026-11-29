// SPDX-License-Identifier: MIT
// Controls that use YouTube page structure and react to single page navigation.
(() => {
  const cards = 'ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, yt-lockup-view-model, ytm-video-with-context-renderer, ytm-compact-video-renderer';
  const player = '#movie_player, .html5-video-player';
  const channel = 'a:is([href^="/@"], [href^="/channel/"], [href^="/c/"], [href^="/user/"])';
  const filtered = 'data-sobrio-yt-filtered';
  const channelButton = 'data-sobrio-yt-channel-button';
  const filters = {
    hideLive: /\b(live now|live stream in progress|en directo|en vivo|ao vivo|en direct|live jetzt)\b|ライブ配信中|正在直播/iu,
    hideStreamed: /streamed|transmitid[oa]|difus[ée] en direct|gestreamt|配信済|已直播/iu,
    hideUpcoming: /upcoming|premieres? in|estreno|pr[oó]xim[oa]|à venir|première dans|bevorstehend|予定|即将/iu,
    hideMembers: /members only|members-only|solo para miembros|só para membros|réservé aux membres|nur für mitglieder|メンバー限定|会员专享/iu,
    hideCollaborations: /collaboration|colaboraci[oó]n|kollaboration|コラボ|合作/iu,
    hideDubbed: /auto[- ]dubbed|dobl(?:ado|aje) autom[aá]tic|doublage automatique|automatisch synchronisiert|自動吹き替え|自动配音/iu,
  };
  const filterKeys = [...Object.keys(filters), 'hideMixes', 'hidePlaylists', 'hideMovies',
    'hideLowViews', 'hideDismissed', 'hideChannels', 'watchedPercent'];

  function channelPath(href) {
    const url = URL.parse(href, 'https://www.youtube.com');
    if (!url || !/(^|\.)youtube\.com$/i.test(url.hostname) || !['http:', 'https:'].includes(url.protocol)) return '';
    const path = /^\/(?:@[^/]+|(?:channel|user|c)\/[^/]+)/.exec(url.pathname)?.[0] ?? '';
    return path.startsWith('/@') ? path.toLowerCase() : path;
  }

  function smallViewCount(text) {
    if (/^\s*(no views|sin vistas|sin visualizaciones|aucune vue|keine aufrufe)\s*$/iu.test(text)) return true;
    const match = /^\s*([\p{Nd}][\p{Nd}.,\s\u00a0]*)\s+(?:views?|vistas?|visualizaciones?|vues?|aufrufe?|visualizaç(?:ão|ões))\b/iu.exec(text);
    if (!match) return false;
    const digits = match[1].replace(/[^0-9]/g, '');
    return Boolean(digits) && Number(digits) < 1000;
  }

  function whyHidden(settings, info) {
    if (info.channel && settings.hiddenChannels?.includes(info.channel)) return true;
    if (settings.hideMixes && /^RD/.test(info.list ?? '')) return true;
    if (settings.hidePlaylists && info.playlist) return true;
    if (settings.hideMovies && info.movie) return true;
    if (settings.hideDismissed && info.dismissed) return true;
    if (settings.hideLowViews && info.related && info.lowViews) return true;
    if (settings.watchedPercent && info.progress >= settings.watchedPercent) return true;
    return Object.entries(filters).some(([key, pattern]) => settings[key] &&
      (key !== 'hideCollaborations' || info.subscriptions) && pattern.test(info.metadata));
  }

  if (typeof module === 'object') {
    module.exports = { channelPath, whyHidden, smallViewCount };
    return;
  }

  function mount() {
    const root = document.documentElement;
    const t = (key) => chrome.i18n.getMessage(key);
    let settings;
    let frame = 0;
    let observed;
    let timer;
    let observer;
    let filteredCards = new Set();
    let actionBar;
    let nativeDark;
    let themeApplied = false;
    let savedView;
    let toolsActive = false;
    let inspectedMenu;
    const volumeNames = /stable volume|volumen estable|volume stable|stabile lautstärke|安定した音量/iu;
    const ambientNames = /ambient mode|modo ambiente|mode ambiant|kinomodus|アンビエント/iu;
    const attempted = new WeakMap();
    const dismissedAt = new WeakMap();

    function enabled() {
      return settings.hiddenChannels.length || filterKeys.some((key) => settings[key]) ||
        ['prioritizeSubscriptions', 'separateViews', 'stopNext', 'ambientOff', 'stableVolumeOff', 'theater',
          'collapseSidebar', 'pauseChannelTrailer', 'continuePlayback', 'snapshot', 'transcript'].some((key) => settings[key]);
    }

    function dismissed(card) {
      if (!settings.hideDismissed) return false;
      const hidden = card.matches('[is-dismissed], [dismissed]') ||
        card.querySelector('ytd-rich-item-disappeared-renderer, ytd-notification-multi-action-renderer');
      if (!hidden) {
        dismissedAt.delete(card);
        return false;
      }
      if (!dismissedAt.has(card)) {
        dismissedAt.set(card, Date.now());
        setTimeout(schedule, 5000);
      }
      return Date.now() - dismissedAt.get(card) >= 5000;
    }

    function readCard(card) {
      const title = card.querySelector('a:is([href^="/watch?"], [href^="/playlist?"], [href*="youtube.com/watch?"])');
      const list = title ? URL.parse(title.href)?.searchParams.get('list') : null;
      const badges = [...card.querySelectorAll('ytd-badge-supported-renderer, yt-badge-view-model, yt-thumbnail-overlay-badge-view-model, ytd-thumbnail-overlay-time-status-renderer, [data-video-badge]')];
      const meta = [...card.querySelectorAll('#metadata-line span, yt-content-metadata-view-model span, .media-item-metadata')];
      const metadata = [...badges, ...meta].map((node) => `${node.textContent} ${node.getAttribute('aria-label') ?? ''} ${node.getAttribute('overlay-style') ?? ''}`).join(' ');
      const progress = card.querySelector('ytd-thumbnail-overlay-resume-playback-renderer #progress, yt-thumbnail-overlay-progress-bar-view-model [role="progressbar"], [data-watched-percent]');
      return {
        channel: channelPath(card.querySelector(channel)?.href ?? ''),
        metadata: metadata + (badges.some((node) => node.getAttribute('overlay-style')?.toUpperCase() === 'LIVE') ? ' live now' : ''),
        list,
        playlist: title?.pathname === '/playlist' || Boolean(card.querySelector('ytd-playlist-thumbnail, yt-collection-thumbnail-view-model')) && !/^RD/.test(list ?? ''),
        movie: Boolean(card.querySelector('ytd-movie-renderer, ytd-offer-module-renderer, a[href^="/feed/storefront"]')) ||
          /\b(?:movie|film|película)\b/i.test(badges.map((node) => node.textContent).join(' ')),
        dismissed: dismissed(card),
        progress: Number.parseFloat(progress?.dataset.watchedPercent ?? progress?.getAttribute('aria-valuenow') ?? progress?.style.width),
        related: Boolean(card.closest('#related, ytd-watch-next-secondary-results-renderer')),
        lowViews: meta.some((node) => smallViewCount(node.textContent)),
        subscriptions: savedView === 'subscriptions',
        viewLabels: meta.filter((node) => /\b(?:views?|vistas?|vues?|aufrufe?)\b/i.test(node.textContent)),
      };
    }

    function addChannelControl(card, path) {
      const old = card.querySelector(`[${channelButton}]`);
      if (!settings.hideChannels || !path) {
        old?.remove();
        return;
      }
      if (old?.dataset.path === path) return;
      old?.remove();
      const button = document.createElement('button');
      button.dataset.path = path;
      button.setAttribute(channelButton, '');
      button.type = 'button';
      button.textContent = t('youtubeHideChannel');
      button.addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        event.stopImmediatePropagation();
        void sobrio.send({ sobrio: 'youtube-channels', path, hide: true }).catch(() => {});
      });
      card.append(button);
    }

    function updateCards() {
      if (!filterKeys.some((key) => settings[key]) && !settings.hiddenChannels.length && !settings.separateViews) {
        for (const card of filteredCards) card.removeAttribute(filtered);
        filteredCards.clear();
        return;
      }
      const next = new Set();
      for (const card of document.querySelectorAll(cards)) {
        if (card.parentElement.closest(cards)) continue;
        const info = readCard(card);
        const hide = whyHidden(settings, info);
        card.toggleAttribute(filtered, hide);
        if (hide) next.add(card);
        for (const label of info.viewLabels) label.toggleAttribute('data-sobrio-yt-views', settings.separateViews);
        addChannelControl(card, info.channel);
      }
      filteredCards = next;
    }

    function clickOnce(selector, key) {
      const button = document.querySelector(selector);
      if (!button || attempted.get(button) === key) return;
      attempted.set(button, key);
      button.click();
    }

    // The size button exists before the player listens to it: retry a few times per video, and
    // stop once theater mode is on, so leaving it by hand is respected.
    let theaterVideo;
    let theaterTries = 0;
    let theaterNext = 0;
    function enterTheater() {
      const watch = document.querySelector('ytd-watch-flexy');
      if (!watch || watch.hasAttribute('fullscreen')) return;
      if (theaterVideo !== location.search) {
        theaterVideo = location.search;
        theaterTries = 0;
      }
      if (watch.hasAttribute('theater')) theaterTries = Infinity;
      if (theaterTries >= 6 || Date.now() < theaterNext) return;
      const button = watch.querySelector('.ytp-size-button');
      if (!button) return;
      theaterTries++;
      theaterNext = Date.now() + 500;
      button.click();
      setTimeout(schedule, 600);
    }

    function toggleCheckbox(item, key) {
      if (item.getAttribute('aria-checked') !== 'true' || attempted.get(item) === key) return;
      attempted.set(item, key);
      item.click();
    }

    function playerCheckboxes() {
      const menu = document.querySelector('#movie_player .ytp-settings-menu, .html5-video-player .ytp-settings-menu');
      if (!menu) return;
      for (const item of menu.querySelectorAll('[role="menuitemcheckbox"], [aria-checked]')) {
        const label = item.querySelector('.ytp-menuitem-label')?.textContent ?? item.textContent;
        const name = item.getAttribute('data-name');
        if (settings.ambientOff && (name === 'ambient-mode' || ambientNames.test(label))) toggleCheckbox(item, 'ambient');
        if (settings.stableVolumeOff && (name === 'stable-volume' || volumeNames.test(label))) toggleCheckbox(item, 'volume');
      }
    }

    function inspectPlayerMenu() {
      if (!settings.ambientOff && !settings.stableVolumeOff) return;
      playerCheckboxes();
      const button = document.querySelector('#movie_player .ytp-settings-button');
      const key = location.search;
      if (!button?.checkVisibility() || button.getAttribute('aria-expanded') === 'true' || key === inspectedMenu) return;
      inspectedMenu = key;
      root.setAttribute('data-sobrio-yt-reading-menu', '');
      button.click();
      requestAnimationFrame(() => {
        try {
          if (location.search === key && button.isConnected) {
            playerCheckboxes();
            if (button.getAttribute('aria-expanded') === 'true') button.click();
          }
        } finally {
          root.removeAttribute('data-sobrio-yt-reading-menu');
        }
      });
    }

    function updatePlayer() {
      if (location.pathname === '/watch') {
        if (settings.stopNext) clickOnce('.ytp-autonav-toggle-button[aria-checked="true"]', 'autoplay');
        if (settings.theater) enterTheater();
        inspectPlayerMenu();
      }
      if (settings.continuePlayback) clickOnce('ytd-confirm-dialog-renderer[data-confirm-type="playback-inactivity"] #confirm-button button, .ytp-player-inactivity-overlay button', 'continue');
      if (settings.pauseChannelTrailer && savedView === 'channel') {
        const video = document.querySelector('ytd-channel-video-player-renderer video, ytd-channel-featured-content-renderer video');
        if (video && !video.paused && attempted.get(video) !== video.currentSrc) {
          attempted.set(video, video.currentSrc);
          video.pause();
        }
      }
      if (settings.collapseSidebar) {
        const watch = document.querySelector('ytd-watch-flexy, ytd-watch-grid');
        const related = watch?.querySelector('#related');
        const other = watch?.querySelectorAll('#secondary :is(ytd-playlist-panel-renderer, ytd-engagement-panel-section-list-renderer, ytd-live-chat-frame)');
        if (watch && !watch.hasAttribute('data-sobrio-yt-empty-sidebar')) {
          const visible = [...(other ?? []), ...(related?.children ?? [])].some((node) => node.checkVisibility());
          watch.toggleAttribute('data-sobrio-yt-empty-sidebar', !visible);
        }
      }
    }

    function restoreSubscriptions() {
      if (!settings.prioritizeSubscriptions) return;
      const guide = document.querySelector('ytd-guide-renderer #sections, yt-navigation-menu-view-model');
      if (!guide) return;
      const link = guide.querySelector('a[href="/feed/subscriptions"]');
      if (link) {
        link.closest('ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer')?.setAttribute('data-sobrio-yt-subscription-link', '');
      } else {
        const anchor = document.createElement('a');
        anchor.href = '/feed/subscriptions';
        anchor.textContent = t('youtubePrioritizeSubscriptions');
        anchor.setAttribute('data-sobrio-yt-added-link', '');
        guide.prepend(anchor);
      }
    }

    function download(blob, filename) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }

    async function snapshot() {
      const video = document.querySelector(`${player.split(', ').join(' video, ')} video`);
      if (!video?.videoWidth) return false;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!image) return false;
      download(image, 'youtube-frame.png');
      return true;
    }

    const transcriptRows = 'ytd-transcript-segment-renderer, yt-transcript-segment-view-model, ytm-transcript-segment-renderer';
    async function transcript() {
      if (!document.querySelector(transcriptRows)) {
        const button = document.querySelector('ytd-video-description-transcript-section-renderer button, ytd-watch-metadata button[aria-label="Show transcript" i]');
        if (!button) return false;
        button.click();
        for (let tries = 0; tries < 20 && !document.querySelector(transcriptRows); tries++) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
      const lines = [...document.querySelectorAll(transcriptRows)].map((row) => row.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean);
      if (!lines.length) return false;
      download(new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }), 'youtube-transcript.txt');
      return true;
    }

    function toolsButton(key, run, status) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t(key);
      button.addEventListener('click', async (event) => {
        if (!event.isTrusted || button.disabled) return;
        button.disabled = true;
        status.textContent = '';
        if (!await run().catch(() => false)) status.textContent = t('youtubeSaveUnavailable');
        button.disabled = false;
      });
      return button;
    }

    function showTools() {
      if (savedView !== 'watch' || !(settings.snapshot || settings.transcript)) {
        actionBar?.remove();
        return;
      }
      const metadata = document.querySelector('ytd-watch-metadata, ytm-watch #above-the-fold');
      if (!metadata || actionBar?.parentElement === metadata) return;
      actionBar?.remove();
      actionBar = document.createElement('div');
      actionBar.setAttribute('data-sobrio-yt-tools', '');
      const status = document.createElement('span');
      status.setAttribute('role', 'status');
      if (settings.snapshot) actionBar.append(toolsButton('youtubeSaveFrame', snapshot, status));
      if (settings.transcript) actionBar.append(toolsButton('youtubeSaveTranscript', transcript, status));
      actionBar.append(status);
      metadata.append(actionBar);
    }

    function update() {
      frame = 0;
      if (!toolsActive) return;
      updateCards();
      updatePlayer();
      restoreSubscriptions();
      showTools();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function observe() {
      const next = enabled() ? document.querySelector('ytd-app, ytm-app') ?? root : null;
      if (next !== observed) {
        observer?.disconnect();
        observed = next;
        if (next) {
          observer ??= new MutationObserver(schedule);
          observer.observe(next, { subtree: true, childList: true,
            attributes: true, attributeFilter: ['href', 'aria-checked', 'aria-valuenow', 'hidden', 'video-id', 'is-dismissed', 'dismissed'] });
        }
      }
      toolsActive = Boolean(next);
      if (next) schedule();
    }

    function updateTheme() {
      const chosen = settings.nativeTheme;
      if (chosen === 'auto') {
        if (themeApplied) root.toggleAttribute('dark', nativeDark);
        themeApplied = false;
        return;
      }
      if (!themeApplied) nativeDark = root.hasAttribute('dark');
      themeApplied = true;
      root.toggleAttribute('dark', chosen === 'dark');
    }

    function onKey(event) {
      if (!settings.noNumberSeek || !event.isTrusted || !/^[0-9]$/.test(event.key) || event.ctrlKey || event.altKey || event.metaKey ||
          event.composedPath().some((node) => node.matches?.('input, textarea, select, [contenteditable="true"], sobrio-switcher')) ||
          !document.querySelector(player)) return;
      event.stopImmediatePropagation();
    }

    function onCorner(event) {
      if (!settings.cornerFullscreen || !event.isTrusted || event.button !== 0 || event.defaultPrevented) return;
      const video = event.target.closest?.('#movie_player video');
      if (!video) return;
      const rect = video.getBoundingClientRect();
      if (event.clientX < rect.right - 35 || event.clientY < rect.bottom - 35) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      document.querySelector('#movie_player .ytp-fullscreen-button')?.click();
    }

    function onEnded(event) {
      if (!settings.shortsNoLoop || !location.pathname.startsWith('/shorts/') || !event.target.matches?.('video')) return;
      event.stopImmediatePropagation();
    }

    function onPlay(event) {
      if (settings.shortsNoLoop && location.pathname.startsWith('/shorts/') && event.target.matches?.('video')) {
        event.target.loop = false;
      }
      if (settings.pauseChannelTrailer) schedule();
    }

    function route() {
      const path = location.pathname;
      document.querySelector('ytd-watch-flexy, ytd-watch-grid')?.removeAttribute('data-sobrio-yt-empty-sidebar');
      savedView = path === '/' ? 'home' : path === '/feed/subscriptions' ? 'subscriptions' :
        path === '/watch' ? 'watch' : channelPath(location.href) ? 'channel' : '';
      if (savedView) root.setAttribute('data-sobrio-yt-view', savedView);
      else root.removeAttribute('data-sobrio-yt-view');
      updateTheme();
      observe();
      if (settings.shortsNoLoop) for (const video of document.querySelectorAll('ytd-shorts video, ytm-reel-watch-sequence-renderer video')) video.loop = false;
    }

    function apply(next) {
      if (settings?.snapshot !== next.snapshot || settings?.transcript !== next.transcript) actionBar?.remove();
      if (settings?.stableVolumeOff !== next.stableVolumeOff || settings?.ambientOff !== next.ambientOff) inspectedMenu = null;
      settings = next;
      window[next.noNumberSeek ? 'addEventListener' : 'removeEventListener']('keydown', onKey, true);
      window[next.cornerFullscreen ? 'addEventListener' : 'removeEventListener']('click', onCorner, true);
      window[next.shortsNoLoop ? 'addEventListener' : 'removeEventListener']('ended', onEnded, true);
      window[next.shortsNoLoop || next.pauseChannelTrailer ? 'addEventListener' : 'removeEventListener']('play', onPlay, true);
      if (!next.hideChannels) document.querySelectorAll(`[${channelButton}]`).forEach((button) => button.remove());
      if (!next.prioritizeSubscriptions) document.querySelectorAll('[data-sobrio-yt-added-link], [data-sobrio-yt-subscription-link]').forEach((node) => {
        if (node.hasAttribute('data-sobrio-yt-added-link')) node.remove();
        else node.removeAttribute('data-sobrio-yt-subscription-link');
      });
      route();
      if (!toolsActive) {
        cancelAnimationFrame(frame);
        frame = 0;
        updateCards();
        showTools();
      }
    }

    return { apply, route };
  }

  globalThis.sobrio.youtubeTools = { mount, channelPath };
})();

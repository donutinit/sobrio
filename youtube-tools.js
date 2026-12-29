// SPDX-License-Identifier: MIT
// What the YouTube options need beyond CSS: reading the numbers and texts of a card, pressing the
// buttons YouTube already has and adding a few. It only looks at the lists on screen, and only at
// the cards that change in them.
(() => {
  // How the date of a past live stream starts, or ends, in each language YouTube speaks.
  const STREAMED = new RegExp(['stream', 'gestroom', 'streymt', 'strømmet', 'striimattu', 'strimovano', 'straumēts', 'perduota',
    'emiti(?:do|use)', 'transmi', 'transmetuar', 'trasmesso', 'diffusé', 'emès', 'vysíláno', 'yayım vaxtı', 'yayınlandı',
    'distrim', 'preneseno', 'otseülekan', 'zuzenean', 'kusakazwe', 'ilitiririshwa', 'translatsiya', 'phát trực tiếp',
    'predvajano', 'трансляц', 'предавано', 'көрсөтүлдү', 'көрсетілген', 'стрим', 'дамжууллаа', 'μεταδόθηκε', 'հեռարձակ',
    'שודר', 'سلسلہ بندی', 'تم البث', 'پخش جریانی', 'स्ट्रिम', 'स्ट्रीम', 'प्रवाहित', 'ষ্ট্ৰীম', 'স্ট্রীম', 'ਸਟ੍ਰੀਮ', 'સ્ટ્રીમ',
    'ଷ୍ଟ୍ରିମ୍', 'ஸ்ட்ரீம்', 'స్ట్రీమ్', 'ಸ್ಟ್ರೀಮ್', 'സ്‌ട്രീം', 'ප්‍රවාහය', 'สตรีม', 'ຖ່າຍທອດ', 'ထုတ်လွှင့်', 'სტრიმინგი',
    'የተለቀቀው', 'ផ្សាយផ្ទាល់', '直播时间', '直播時間', '曾經串流', '配信済み', '스트리밍 시간'].join('|'), 'iu');

  // And how the chapters of a search result say that YouTube made them up.
  const AUTOMATIC = new RegExp(['auto-', 'outo', 'tom[aàáā]', 'sjálfkrafa', 'samodejno', 'tự động', 'ngokuzenzekelayo', 'а[вуў]т[ао]мат',
    'αυτ[οό]ματ', 'ավտոմատ', 'אוטומטי', 'خودکار', 'تلقائي', 'स्वतः', 'ऑटो', 'अपने-आप', 'স্ব', 'অটো', 'ਸਵੈ', 'ઑટો', 'ସ୍ୱତଃ', 'தானாக', 'ఆటో',
    'ಸ್ವಯಂ', 'സ്വയമേവ', 'ස්වයං', 'อัตโนมัติ', 'ອັດຕະໂນມັດ', 'အလိုအလျောက်', 'ავტომატ', 'በራስ', 'ស្វ័យ', '自动', '自動', '자동'].join('|'), 'iu');

  const { channelPath } = typeof module === 'object' ? require('./settings.js') : sobrio.settings;

  // Fewer than a thousand views: three digits at most, alone beside YouTube's icon, or with only its
  // word for them. "1.2K" and "12 mil" are more, and so is "12 mijë shikime".
  const FEW = /^(?:\p{Nd}{1,3}(?: (?!\p{sc=Han})\p{L}{4,}| de vizionări| lượt xem| x ditonton| ?回視聴| ?次观看)|조회수 \p{Nd}{1,3}회|觀看次數：\p{Nd}{1,3}次)$/u;
  function fewViews(text, icon) {
    const count = text.replace(/\p{Cf}/gu, '').replace(/\s+/g, ' ').trim();
    return Boolean(count) && (!/\p{Nd}/u.test(count) || (icon ? /^\p{Nd}{1,3}$/u : FEW).test(count));
  }

  // Subscriptions keeps the channels hidden elsewhere: following one is asking for it. A search finds
  // what was already watched.
  function whyHidden(settings, { badge, channels = [], subscriptions, search, date = '', few, progress, dismissed }) {
    return Boolean(badge || (!subscriptions && channels.some((path) => settings.hiddenChannels.includes(path))) ||
      (settings.hideStreamed && STREAMED.test(date)) ||
      (settings.hideLowViews && few) ||
      (settings.watchedPercent && !search && progress >= settings.watchedPercent) ||
      (settings.hideDismissed && dismissed));
  }

  if (typeof module === 'object') {
    module.exports = { whyHidden, fewViews, STREAMED, AUTOMATIC };
    return;
  }

  const FILTERED = 'data-sobrio-yt-filtered';
  const LAST = 'data-sobrio-yt-last';
  const CHANNEL = 'data-sobrio-yt-channel';
  const AUTO = 'data-sobrio-yt-auto';
  const FEED_LIMIT = 16;
  const CARDS = `ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model, ytd-compact-video-renderer,
    ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-compact-video-renderer, ytm-compact-autoplay-renderer`;
  // The lists of the page on screen: a page left behind stays in the document, hidden.
  const FEED = `ytd-browse:is([page-subtype="home"], [page-subtype="trending"], [page-subtype="subscriptions"]):not([hidden]) ytd-rich-grid-renderer > #contents,
    .tab-content[tab-identifier="FEwhat_to_watch"] .rich-grid-renderer-contents, .tab-content[tab-identifier="FEsubscriptions"] ytm-section-list-renderer > lazy-list`;
  const FEED_ITEMS = 'ytd-rich-item-renderer, ytm-rich-item-renderer, ytm-item-section-renderer';
  const LISTS = `${FEED}, ytd-search:not([hidden]) ytd-section-list-renderer > #contents, ytd-watch-flexy:not([hidden]) #related,
    ytd-watch-grid:not([hidden]) ytd-rich-grid-renderer > #contents, ytm-search ytm-section-list-renderer, ytm-watch .related-items-container`;
  const LISTED = ['/', '/feed/subscriptions', '/results', '/watch'];
  const WATCH = 'ytd-watch-flexy:not([hidden]), ytd-watch-grid:not([hidden])';
  const DESCRIPTION = `:is(${WATCH}) ytd-watch-metadata ytd-text-inline-expander`;
  const EYE = '.ytContentMetadataViewModelLeadingIcon';
  const VIEWS = `${EYE} + .ytContentMetadataViewModelMetadataText, .ytContentMetadataViewModelMetadataRow:nth-child(2) > .ytContentMetadataViewModelMetadataText[aria-label]:first-child,
    #metadata-line .inline-metadata-item, ytm-badge-and-byline-renderer [role="text"][aria-label]`;
  const DATE = '.ytContentMetadataViewModelMetadataTextLastPart, #metadata-line .inline-metadata-item, .ytmBadgeAndBylineRendererItemByline';
  const PROGRESS = `.ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment, ytd-thumbnail-overlay-resume-playback-renderer #progress, .thumbnail-overlay-resume-playback-progress,
    .ytwThumbnailOverlayResumePlaybackRendererThumbnailOverlayResumePlaybackProgress, .YtmThumbnailOverlayResumePlaybackRendererThumbnailOverlayResumePlaybackProgress`;
  const OWNER = `:is(.ytLockupMetadataViewModelMetadata, #channel-info, #channel-name, ytd-video-owner-renderer, ytm-channel-thumbnail-with-link-renderer,
    ytw-channel-thumbnail-with-link-renderer) a:is([href^="/@"], [href^="/channel/"], [href^="/c/"], [href^="/user/"])`;
  const STILLS = '#movie_player :is(.ytp-endscreen-content, .ytp-fullscreen-grid-stills-container)';
  const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), sobrio-switcher';

  function mount() {
    const root = document.documentElement;
    const t = (key) => chrome.i18n.getMessage(key);
    const $ = (selector) => document.querySelector(selector);
    const phone = location.hostname.startsWith('m.');
    let settings;
    let badges = ''; // the ones to hide
    let visit = 0; // counts the pages shown: what waits for a piece of one stops with it

    // Waits for a piece of the page with a few looks, without an observer.
    function when(find, found, tries = 80, of = visit) {
      if (of !== visit) return;
      const thing = find();
      if (thing) found(thing);
      else if (tries) setTimeout(when, 125, find, found, tries - 1, of);
    }

    // What the cards have to be read for.
    const reads = () => sobrio.youtubeUI.reads(settings);
    const readsChapters = () => settings.hideAiChapters && location.pathname === '/results';
    const watches = () => reads() || readsChapters() || settings.limitFeeds;
    let lists = [];
    let observer = null;
    let frame = 0;
    const dismissals = new WeakMap(); // when each card was dismissed

    function read(card) {
      const all = (selector) => [...card.querySelectorAll(selector)];
      const bar = settings.watchedPercent && card.querySelector(PROGRESS);
      return {
        badge: Boolean(badges && card.querySelector(badges)),
        subscriptions: location.pathname === '/feed/subscriptions',
        search: location.pathname === '/results',
        channels: settings.hiddenChannels.length ? channelsOf(card) : [],
        few: settings.hideLowViews && few(card),
        date: settings.hideStreamed ? all(DATE).at(-1)?.textContent : '',
        progress: bar ? Number.parseFloat(bar.style.width) : 0,
        dismissed: settings.hideDismissed && dismissed(card),
      };
    }

    // Only beside a video. A stream tells who is watching it, not its views.
    const STREAMS = sobrio.youtubeUI.badges({ hideLive: true, hideUpcoming: true });
    function few(card) {
      const views = card.closest('#related, ytd-watch-grid, ytm-watch') && card.querySelector(VIEWS);
      return Boolean(views) && fewViews(views.textContent, views.previousElementSibling?.matches(EYE)) && !card.querySelector(STREAMS);
    }

    const asked = new WeakMap(); // the video of each card and the path of its channel
    function channelsOf(card) {
      const links = [...card.querySelectorAll(OWNER)].map((link) => channelPath(link.getAttribute('href')));
      if (links.length) return links;
      // Beside a video the name of the channel is no link: youtube-player.js knows its path, and
      // writes it in the card before the event is over.
      const video = card.querySelector('a[href^="/watch?"]')?.getAttribute('href');
      let known = asked.get(card);
      if (!known?.path || known.video !== video) {
        card.dispatchEvent(new CustomEvent('sobrio-yt-channel', { bubbles: true }));
        known = { video, path: channelPath(card.getAttribute(CHANNEL) ?? '') };
        card.removeAttribute(CHANNEL);
        asked.set(card, known);
      }
      return known.path ? [known.path] : [];
    }

    // YouTube leaves "Undo" in place of a video marked as not interesting: it goes in five seconds.
    function dismissed(card) {
      if (!card.matches('[is-dismissed]') && !card.querySelector('.ytDismissibleItemReplacedContent, [is-dismissed], ytm-notification-multi-action-renderer')) {
        dismissals.delete(card);
        return false;
      }
      if (!dismissals.has(card)) {
        dismissals.set(card, Date.now());
        setTimeout(() => changed([{ target: card }]), 5050);
      }
      return Date.now() - dismissals.get(card) >= 5000;
    }

    function mark(card) {
      // One in another, as in Home: the outer one is the card.
      if (!card.isConnected || card.parentElement?.closest(CARDS)) return;
      if (reads()) {
        const hide = whyHidden(settings, read(card));
        if (card.hasAttribute(FILTERED) !== hide) card.toggleAttribute(FILTERED, hide);
      }
      if (readsChapters()) {
        const chapters = card.querySelector('ytd-expandable-metadata-renderer');
        chapters?.toggleAttribute(AUTO, AUTOMATIC.test(chapters.querySelector('#expanded-title')?.textContent ?? ''));
      }
    }

    // The browser tells all that YouTube did in one go before it paints it, so a video that has to go
    // is never seen. What needs the page laid out waits for the frame.
    function changed(records) {
      const cards = new Set();
      for (const { target, addedNodes } of records) {
        const card = (target.nodeType === 1 ? target : target.parentElement)?.closest(CARDS);
        if (card) cards.add(card.parentElement?.closest(CARDS) ?? card);
        else {
          for (const node of addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches(CARDS)) cards.add(node);
            else for (const inner of node.querySelectorAll(CARDS)) cards.add(inner);
          }
        }
      }
      cards.forEach(mark);
      settle();
    }

    function settle() {
      if (!frame && (settings.limitFeeds || stillsObserver)) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          limitFeed();
          if (stillsObserver) markStills();
        });
      }
    }

    // The first videos of Home and Subscriptions: after the last one nothing shows, not even what
    // asks YouTube for more.
    function limitFeed() {
      const feed = settings.limitFeeds && lists.find((list) => list.matches(FEED));
      if (!feed) return;
      const last = feed.querySelector(`:scope > [${LAST}]`);
      const count = () => {
        let left = FEED_LIMIT;
        for (const card of feed.children) {
          if (!card.matches(FEED_ITEMS) || !card.querySelector('a[href^="/watch?"]') || !card.checkVisibility()) continue;
          if (!--left) return card;
        }
        return null;
      };
      if (last && count() === last) return;
      last?.removeAttribute(LAST);
      count()?.setAttribute(LAST, '');
    }

    function watchLists() {
      const next = watches() ? [...document.querySelectorAll(LISTS)] : [];
      if (next.length !== lists.length || next.some((list, i) => list !== lists[i])) {
        observer?.disconnect();
        lists = next;
        if (lists.length) {
          observer ??= new MutationObserver(changed);
          // YouTube also puts another video in a card it already has: its link, its texts and the label
          // of its badge say so.
          for (const list of lists) observer.observe(list, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href', 'aria-label'] });
        }
      }
      for (const list of lists) list.querySelectorAll(CARDS).forEach(mark);
      settle();
      return lists.length > 0;
    }

    // The suggestions over the video say little of what they are, but they are the ones beside it.
    let stillsObserver = null;
    function watchStills() {
      stillsObserver?.disconnect();
      stillsObserver = null;
      if (location.pathname !== '/watch' || !(reads() || sobrio.youtubeUI.filters(settings))) return;
      when(() => $(STILLS), () => {
        stillsObserver = new MutationObserver(markStills);
        for (const wall of document.querySelectorAll(STILLS)) {
          stillsObserver.observe(wall, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
        }
        markStills();
      });
    }

    function markStills() {
      const filters = [`[${FILTERED}]`, sobrio.youtubeUI.filters(settings)].filter(Boolean).join(', ');
      for (const still of document.querySelectorAll('.ytp-suggestion-set[href]')) {
        const video = /[?&]v=([\w-]{11})/.exec(still.getAttribute('href'))?.[1];
        const card = video && $(`#related .content-id-${CSS.escape(video)}`)?.closest(CARDS);
        const hide = Boolean(card?.matches(filters));
        if (still.hasAttribute(FILTERED) !== hide) still.toggleAttribute(FILTERED, hide);
      }
    }

    // The chip of Shorts, which only its text tells from the rest.
    function markChips() {
      if (!settings.hideShorts || location.pathname !== '/results') return;
      when(() => $('ytd-search:not([hidden]) yt-chip-cloud-chip-renderer'), () => {
        for (const chip of document.querySelectorAll('ytd-search yt-chip-cloud-chip-renderer')) {
          chip.toggleAttribute('data-sobrio-yt-shorts', sobrio.youtubeUI.SHORTS.includes(chip.textContent.trim()));
        }
      });
    }

    // "Hide channel", or the way back, among the options YouTube opens for a video.
    const MENU_CARDS = `${CARDS}, ytd-watch-metadata`;
    const DOTS = '.ytLockupMetadataViewModelMenuButton, ytd-menu-renderer > :is(#button, #button-shape), ytm-bottom-sheet-renderer, .media-item-menu';
    const MENUS = `ytd-popup-container tp-yt-iron-dropdown :is(tp-yt-paper-listbox#items, yt-list-view-model),
      bottom-sheet-container :is(.bottom-sheet-media-menu-item, yt-list-view-model)`;
    let option = null;

    function onMenu(event) {
      if (!event.isTrusted) return;
      const path = event.composedPath();
      if (option && path.includes(option.node)) {
        if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        void sobrio.send({ sobrio: 'youtube-channels', path: option.path, hide: option.hide }).catch(() => {});
        closeMenu();
        return;
      }
      if (event.type !== 'click') return;
      option?.node.remove();
      option = null;
      const dots = path.find((node) => node.matches?.(DOTS));
      const card = dots?.closest(MENU_CARDS);
      const channel = card && channelsOf(card.parentElement?.closest(CARDS) ?? card)[0];
      if (!channel) return;
      when(() => [...document.querySelectorAll(MENUS)].find((menu) => menu.childElementCount && menu.checkVisibility()), (menu) => {
        const hide = !settings.hiddenChannels.includes(channel);
        const node = document.createElement('div');
        node.setAttribute('data-sobrio-yt-option', '');
        node.setAttribute('role', 'menuitem');
        node.tabIndex = 0;
        node.append(drawing(hide ? 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M6.5 6.5l11 11' : 'M5 12.5l4.5 4.5L19 7.5'), t(hide ? 'youtubeHideChannel' : 'youtubeShowChannel'));
        option = { node, path: channel, hide };
        // The color of the words beside it: YouTube changes the names of its own.
        const words = menu.querySelector('yt-formatted-string, .ytListItemViewModelTitle, .menu-item-button');
        if (words) node.style.color = getComputedStyle(words).color;
        menu.append(node);
        // It was measured without this one.
        menu.closest('tp-yt-iron-dropdown')?.dispatchEvent(new CustomEvent('iron-resize', { bubbles: true }));
      }, 12);
    }

    function closeMenu() {
      const menu = option?.node.closest('tp-yt-iron-dropdown');
      option?.node.remove();
      option = null;
      menu?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
      $('bottom-sheet-container:not([hidden]) .close-button')?.click();
    }

    function drawing(path) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', path);
      svg.append(line);
      return svg;
    }

    // YouTube remembers the switches of autoplay and theater for the videos to come. That an option
    // pressed one is kept too, to press it back once the option is off: at once, or in the next video.
    function pressed(name, value) {
      try {
        if (value === undefined) return localStorage.getItem(name) !== null;
        if (value) localStorage.setItem(name, 'on');
        else localStorage.removeItem(name);
      } catch {} // the browser keeps nothing for the site
      return false;
    }

    // The size button is there before the player listens to it: a few presses for each video, until
    // it obeys. Leaving theater by hand is respected.
    const SIZE = 'ytd-watch-flexy:not([hidden]) #movie_player .ytp-size-button';
    const IN_THEATER = 'sobrio-theater';
    const wantsTheater = () => settings.alwaysTheater || settings.theater;
    function setTheater(on, tries = 6, of = visit) {
      const watch = $('ytd-watch-flexy:not([hidden])');
      if (of !== visit || !watch || watch.matches('[fullscreen]') || !tries) return;
      if (watch.matches('[theater]') === on) {
        if (!on) pressed(IN_THEATER, false);
        return;
      }
      if (on) pressed(IN_THEATER, true);
      $(SIZE)?.click();
      setTimeout(setTheater, 500, on, tries - 1, of);
    }

    // The stylesheet cannot ask the page whether the video in it is in theater without looking for it
    // again at each change, and styling the page again with it.
    const THEATER = 'data-sobrio-yt-theater';
    let stage = null;
    function watchTheater() {
      if (!settings.theater && !settings.theaterHeader) {
        stage?.disconnect();
        stage = null;
        root.removeAttribute(THEATER);
      } else if (!stage && location.pathname === '/watch') {
        when(() => $('ytd-watch-flexy'), (watch) => {
          const mark = () => root.toggleAttribute(THEATER, watch.matches('[theater]:not([fullscreen], [hidden])'));
          stage = new MutationObserver(mark);
          stage.observe(watch, { attributes: true, attributeFilter: ['theater', 'fullscreen', 'hidden'] });
          mark();
        });
      }
    }

    // YouTube shows its switch once it knows how it was left: before that it says on. The site for
    // phones draws it the first time the controls of the player show.
    const NO_AUTOPLAY = 'sobrio-autoplay';
    let controls = null;
    function setAutoplay(on) {
      const press = (button) => {
        const is = button.matches('[aria-pressed="true"], :has([aria-checked="true"])');
        if (is !== on) button.click();
        if (is || on) pressed(NO_AUTOPLAY, !on);
      };
      if (phone) {
        when(() => $('ytm-custom-control'), (player) => {
          const look = () => {
            const button = player.querySelector('.ytwAutonavToggleButtonHost, .ytm-autonav-toggle-button-container');
            if (!button) return;
            controls.disconnect();
            press(button);
          };
          controls = new MutationObserver(look);
          controls.observe(player, { childList: true, subtree: true });
          look();
        });
        return;
      }
      when(() => {
        const button = $('#movie_player .ytp-autonav-toggle');
        return button && button.style.display !== 'none' && button;
      }, press);
    }

    let opened = null; // the video whose description is open
    let unfolded = false; // by us
    function openDescription() {
      const video = new URLSearchParams(location.search).get('v');
      if (video === opened) return;
      when(() => {
        if ($(WATCH)?.getAttribute('video-id') !== video) return null;
        const text = $(DESCRIPTION);
        return text?.hasAttribute('is-expanded') ? text : [...text?.querySelectorAll('#expand') ?? []].find((button) => button.checkVisibility());
      }, (button) => {
        opened = video;
        unfolded = button.id === 'expand';
        if (unfolded) button.click();
      });
    }
    function foldDescription() {
      if (unfolded) $(`${DESCRIPTION}[is-expanded] > #collapse`)?.click();
      opened = null;
      unfolded = false;
    }

    // Hidden without leaving its place, it keeps saying when there is something in it again.
    let sidebar = null;
    function watchSidebar() {
      sidebar?.disconnect();
      sidebar = null;
      for (const watch of document.querySelectorAll('[data-sobrio-yt-empty-sidebar]')) watch.removeAttribute('data-sobrio-yt-empty-sidebar');
      if (!settings.collapseSidebar || location.pathname !== '/watch') return;
      when(() => $(`:is(${WATCH}) #secondary-inner`), (inner) => {
        sidebar = new ResizeObserver(([{ contentRect }]) => {
          inner.closest('ytd-watch-flexy, ytd-watch-grid').toggleAttribute('data-sobrio-yt-empty-sidebar', contentRect.height < 1);
        });
        sidebar.observe(inner);
      });
    }

    let mini = null;
    function addMini() {
      if (!settings.restoreMini) {
        mini?.remove();
        mini = null;
        return;
      }
      if (location.pathname !== '/watch' || mini?.isConnected) return;
      when(() => $('#movie_player .ytp-right-controls .ytp-size-button'), (size) => {
        mini = document.createElement('button');
        mini.className = 'ytp-button';
        mini.setAttribute('data-sobrio-yt-mini', '');
        mini.setAttribute('aria-label', t('youtubeMiniplayer'));
        mini.title = t('youtubeMiniplayer');
        mini.append(drawing('M3 5h18v14H3zM12 12h6v4h-6z'));
        // YouTube's own shortcut for it.
        mini.addEventListener('click', (event) => {
          if (event.isTrusted) $('#movie_player').dispatchEvent(new KeyboardEvent('keydown', { key: 'i', code: 'KeyI', keyCode: 73, bubbles: true, cancelable: true }));
        });
        size.before(mini);
      });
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
      const video = $('#movie_player video');
      if (!video?.videoWidth) return false;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const jpeg = settings.snapshotFormat;
      const image = await new Promise((resolve) => canvas.toBlob(resolve, jpeg ? 'image/jpeg' : 'image/png', jpeg / 100));
      if (!image) return false;
      download(image, jpeg ? 'youtube-frame.jpg' : 'youtube-frame.png');
      return true;
    }

    // From YouTube's own panel, which this opens, and closes again if it was closed.
    const LINES = 'transcript-segment-view-model, ytd-transcript-segment-renderer';
    async function transcript() {
      const shown = () => [...document.querySelectorAll(LINES)].filter((line) => line.checkVisibility());
      let lines = shown();
      const opens = !lines.length;
      if (opens) {
        const button = $('ytd-watch-metadata ytd-video-description-transcript-section-renderer button');
        if (!button) return false;
        button.click();
        for (let tries = 0; tries < 40 && !lines.length; tries++) {
          await new Promise((resolve) => setTimeout(resolve, 150));
          lines = shown();
        }
      }
      if (!lines.length) return false;
      const text = lines.map((line) => {
        const time = line.querySelector('.ytwTranscriptSegmentViewModelTimestamp, .segment-timestamp')?.textContent.trim() ?? '';
        const words = line.querySelector('.ytAttributedStringHost, .segment-text')?.textContent ?? '';
        return `${time} ${words}`.replace(/\s+/g, ' ').trim();
      });
      if (opens) lines[0].closest('ytd-engagement-panel-section-list-renderer')?.querySelector('#visibility-button button')?.click();
      download(new Blob([text.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }), 'youtube-transcript.txt');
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

    let bar = null;
    function showTools() {
      bar?.remove();
      bar = null;
      if (location.pathname !== '/watch' || !(settings.snapshot || settings.transcript)) return;
      when(() => $(`:is(${WATCH}) ytd-watch-metadata > #above-the-fold`), (details) => {
        const status = document.createElement('span');
        status.setAttribute('role', 'status');
        bar = document.createElement('div');
        bar.setAttribute('data-sobrio-yt-tools', '');
        if (settings.snapshot) bar.append(toolsButton('youtubeSaveFrame', snapshot, status));
        if (settings.transcript) bar.append(toolsButton('youtubeSaveTranscript', transcript, status));
        bar.append(status);
        details.after(bar);
      });
    }

    const typing = (event) => event.composedPath().some((node) => node.matches?.(EDITABLE));

    function onKey(event) {
      if (!event.isTrusted || event.ctrlKey || event.altKey || event.metaKey || typing(event)) return;
      const number = settings.noNumberSeek && /^\d$/.test(event.key) && location.pathname !== '/';
      const next = settings.shortsNoScroll && location.pathname.startsWith('/shorts/') &&
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key) && !event.target.closest?.('[role="slider"], [role="menu"], [role="listbox"]');
      if (number || next) event.stopImmediatePropagation();
      // They still scroll its comments.
      if (next && !event.target.closest?.('ytd-engagement-panel-section-list-renderer')) event.preventDefault();
    }

    // A Short plays again by itself just after its end, or gives way to the next one if YouTube is
    // set to go on alone: it stops just before, and Play starts it over. The browser tells the time
    // four times a second, so the faster it plays, the more of its end one of them can skip.
    const ofShorts = (event) => location.pathname.startsWith('/shorts/') && event.target.matches?.('#shorts-player video, shorts-page video');
    const ending = (video) => video.duration - video.currentTime < 0.35 * Math.max(1, video.playbackRate);
    function onShort(event) {
      if (!ofShorts(event)) return;
      const video = event.target;
      const stops = video.loop ? settings.shortsNoLoop : settings.shortsNoScroll;
      if (event.type === 'timeupdate' && stops && !video.paused && video.duration > 1 && ending(video)) video.pause();
      if (event.type === 'play' && ending(video)) video.currentTime = 0;
    }

    // On phones the next one comes with a swipe that YouTube follows by itself. The bar that seeks is
    // also dragged.
    function onSwipe(event) {
      const inside = (selector) => event.target.closest?.(selector);
      if (inside('shorts-carousel #carousel-scrollable-wrapper') && !inside('yt-mweb-shorts-player-controls')) event.stopImmediatePropagation();
    }

    // The trailer a channel opens with, until the person presses something in it.
    let trailerFreed = null;
    const TRAILER = 'ytd-channel-video-player-renderer';
    function onTrailer(event) {
      const trailer = event.target.closest?.(TRAILER);
      if (!trailer) return;
      if (event.type !== 'play') trailerFreed = event.isTrusted ? location.pathname : trailerFreed;
      else if (trailerFreed !== location.pathname) event.target.pause();
    }

    // YouTube has the preview of the last video it played ready to go on.
    const PREVIEWS = 'ytd-video-preview video, ytm-video-preview video';
    function onPreview({ target }) {
      if (target.matches?.(PREVIEWS)) target.pause();
    }

    // What each option hears, only while it is on.
    const LISTENERS = [
      [() => settings.hideChannels, { click: onMenu, keydown: onMenu }],
      [() => settings.noNumberSeek || settings.shortsNoScroll, { keydown: onKey }],
      [() => settings.shortsNoLoop || settings.shortsNoScroll, { timeupdate: onShort, play: onShort }],
      [() => phone && settings.shortsNoScroll, { touchmove: onSwipe }],
      [() => settings.pauseChannelTrailer, { play: onTrailer, pointerdown: onTrailer, keydown: onTrailer }],
      [() => settings.pausePreviews, { play: onPreview }],
    ];

    // What the stylesheet has no other way to know, or no cheap one: the tab of a channel for its
    // members, where hideMembers leaves everything, a playlist in the site for phones, where Next
    // stays, and a feed whose chips are hidden.
    function markPage() {
      const path = location.pathname;
      root.toggleAttribute('data-sobrio-yt-membership', settings.hideMembers && /\/membership\/?$/.test(path));
      root.toggleAttribute('data-sobrio-yt-list', settings.hideNext && new URLSearchParams(location.search).has('list'));
      root.toggleAttribute('data-sobrio-yt-chipless', (settings.hideCategories && path === '/') || (settings.tidyGuide && path === '/feed/subscriptions'));
    }

    // Every page YouTube shows.
    function route() {
      visit++;
      markPage();
      lists = [];
      observer?.disconnect();
      controls?.disconnect();
      if (watches() && LISTED.includes(location.pathname)) when(watchLists, () => {});
      watchStills();
      watchSidebar();
      watchTheater();
      markChips();
      addMini();
      showTools();
      if (location.pathname !== '/watch') return;
      if (settings.stopNext || pressed(NO_AUTOPLAY)) setAutoplay(!settings.stopNext);
      if (settings.expandDescription) openDescription();
      if (wantsTheater() || pressed(IN_THEATER)) when(() => $(SIZE), () => setTheater(wantsTheater()));
    }

    function apply(next) {
      const before = settings;
      settings = next;
      badges = sobrio.youtubeUI.badges(settings);
      for (const [wanted, listeners] of LISTENERS) {
        const method = wanted() ? 'addEventListener' : 'removeEventListener';
        for (const [name, listener] of Object.entries(listeners)) window[method](name, listener, true);
      }
      if (settings.pausePreviews && !before?.pausePreviews) for (const video of document.querySelectorAll(PREVIEWS)) video.pause();
      if (before) {
        // What an option left in the page goes with it; what is still on comes back at once.
        if (!reads()) for (const card of document.querySelectorAll(`[${FILTERED}]`)) card.removeAttribute(FILTERED);
        if (!settings.limitFeeds) $(`[${LAST}]`)?.removeAttribute(LAST);
        if (!settings.hideAiChapters) for (const chapters of document.querySelectorAll(`[${AUTO}]`)) chapters.removeAttribute(AUTO);
        if (!settings.hideShorts) for (const chip of document.querySelectorAll('[data-sobrio-yt-shorts]')) chip.removeAttribute('data-sobrio-yt-shorts');
        if (!settings.hideChannels) {
          option?.node.remove();
          option = null;
        }
        if (!settings.expandDescription) foldDescription();
      }
      // YouTube fits the page to the window when this one changes, and the video to its box: twice, as
      // it fits the video before the page has settled.
      if ($('#movie_player')) for (const wait of [0, 400]) setTimeout(() => window.dispatchEvent(new Event('resize')), wait);
      route();
    }

    return { apply, route };
  }

  globalThis.sobrio.youtubeTools = { mount };
})();

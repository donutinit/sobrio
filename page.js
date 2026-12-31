// Runs in every frame at document_start: the stylesheet, dark mode and per-site state,
// all following settings and the userContent.css theme hook live.
(() => {
  const root = document.documentElement;
  const hostname = location.hostname;
  const { detector, buildCss, customCss, youtubeHost } = sobrio;
  const { DEFAULTS, YOUTUBE_OFF, PAGE_KEYS, mergeSettings, siteState, excludedSettings, darkTheme, FILE, isFile, isLocalHost, pauseLeft } = sobrio.settings;
  // The site in the address bar: a frame follows its exceptions too (settings.siteState).
  // Undefined while unknown: a browser without ancestorOrigins, or a referrer policy that hides
  // the top as "null". Then the background tells, from the tab.
  let topHost = window === window.top ? hostname : ancestorHost();
  // What this frame follows in storage. It starts from the text the background keeps of it all.
  const KEYS = PAGE_KEYS.filter((key) => key !== 'youtubeCommentsUntil' || youtubeHost(hostname));
  // What the detector's last look at this host found (detector.seenAs), read once, at the start. One
  // seen with a dark theme of its own starts without Dark Reader; one seen light today, under the same
  // system scheme, skips the looks while it loads (on Wikipedia those took half a second of main
  // thread); a theme switch on the page still gets one. An iframe's goes apart: a light one took the
  // dark theme of the page around it, of the same host, out of the list.
  const place = window === window.top || !hostname ? hostname : `${hostname} in a page`;
  const SEEN = detector.seenKey(place);

  // Both go in before storage answers, with the defaults: the usual case waits for nothing. A local
  // address or a file is left alone by default, so there neither goes in (no black blink on a dev
  // server), nor on an excluded site, which excluded.js announces at the start.
  const file = isFile(document);
  const leftAlone = sobrio.excluded === true || (DEFAULTS.exceptions.local && (file || isLocalHost(hostname) || isLocalHost(topHost)));
  const css = leftAlone ? Object.assign(document.createElement('style'), { id: 'sobrio-css' }) : addStyle('sobrio-css', buildCss(DEFAULTS.css, null, hostname));
  // The person's CSS (settings.css.custom), right after sobrio's; in once storage answers.
  const custom = document.createElement('style');
  custom.id = 'sobrio-css-custom';
  // The cover: everything in Dark Reader's background and text, not only the html, which would let a
  // white body flash. It has a layer of its own, the first of the document: there !important wins over
  // the page's, in a layer or not (YouTube's html { background-color: #fff !important } flashed). The
  // images and gradients of the backgrounds have no size meanwhile, and load all the same. It is on
  // until storage answers, and then for as long as Dark Reader takes to go through the page's
  // stylesheets, which it does in slices so the page keeps answering (tools/darkreader.patch): a page
  // shown half done would flash light. Until storage answers it is black, the default; with a light
  // theme hook it waits (light.js says so at the start): a black blink on paper would be worse than the
  // page as it is. The borders are 28 % text, mixed here: a color-mix() is worked out again for every
  // element. The scrollbars and controls the browser draws go dark with the color scheme, as Dark
  // Reader has them.
  const mixed = (text, background) => [1, 3, 5].map((i) => .28 * parseInt(text.slice(i, i + 2), 16) + .72 * parseInt(background.slice(i, i + 2), 16));
  const over = ':not(#sobrio-fallback)'; // for its weight: without the layer it is all the cover has (coverText)
  const coverCss = (background, text, dark = true) => `html${over}, body${over}, body :not(iframe, #sobrio-fallback)` +
    ` { background-color: ${background} !important; background-size: 0 0 !important;` +
    ` border-color: rgb(${mixed(text, background).join(' ')}) !important; color: ${text} !important; }` +
    (dark ? ` html${over}, iframe${over} { color-scheme: dark !important; }` : '');
  const firefox = 'mozInnerScreenX' in window;
  let known = null; // what storage has of this host: 'dark', 'light' or null
  let coverRules = coverCss('#000000', '#e8e6e3');
  // Chrome lays all the text out again when a stylesheet with a layer goes, as Dark Reader's own make it
  // do. A site known for its own dark theme does without them, and there the cover has no layer: what
  // little may win over it is dark already. Nor has it in a tab opened behind, laid out by the time Dark
  // Reader starts, until somebody looks.
  let unseen = document.hidden;
  const coverText = () => (firefox || !(known === 'dark' || unseen) ? `@layer sobrio-cover { ${coverRules} }` : coverRules);
  // class darkreader: Dark Reader takes it for one of its own sheets, not for one of the page's to
  // darken, and takes it out with them when it is turned off.
  let cover = leftAlone || sobrio.light === true ? null : Object.assign(addStyle('sobrio-fallback', coverText()), { className: 'darkreader' });
  if (unseen) {
    document.addEventListener('visibilitychange', () => {
      unseen = false;
      if (cover?.isConnected) writeCover();
    }, { once: true });
  }
  // light.js may come after this script, still before anything paints.
  sobrio.onLight = () => uncover();
  // excluded.js too: what went in with the defaults comes out.
  sobrio.onExcluded = () => {
    uncover();
    css.remove();
    cutTransitions = false;
  };
  let rendering = false; // Dark Reader is on and still going through the stylesheets
  let settling = 0; // the timer that takes the cover off once the stylesheets stop coming
  let patience = 0; // until when the cover waits for all of them
  const afterRendering = []; // what waits to look at the page as it will be
  let current = null; // the Dark Reader theme in use, as JSON; null while it is off
  let wanted = null; // the theme dark mode asks for on this page; null when it is off here
  let detect = false; // settings.dark.detect
  let nativeDark = false; // the detector's last verdict: the page has a dark theme of its own
  let watching = false;
  let lastLook = null; // the page's styles at the last look with Dark Reader on
  let looked = false; // the detector has seen this page
  let cutTransitions = !leftAlone && DEFAULTS.css.animations;
  let keepPlayer = DEFAULTS.css.youtubePlayer && youtubeHost(hostname);
  let waitingForArea = false;
  let stopWaiting = null; // dark mode waits for its moment (canStart)
  // YouTube draws everything with its scripts, and they would wait for Dark Reader's work: there they go
  // first.
  let scripts = window === window.top && youtubeHost(hostname); // still to run
  if (scripts) document.addEventListener('DOMContentLoaded', () => { scripts = false; }, { capture: true, once: true });
  // Firefox keeps every key from a page until it has had three frames, and while the page loads they come
  // after everything else. Dark Reader, which goes from one slice of its work to the next ahead of the
  // rest, held them up for a second: until then it waits for a frame before each slice but the first.
  let frames = window === window.top && firefox ? 3 : 0; // still to come
  const { scheduler } = globalThis;
  if (frames) {
    const frame = () => {
      frames -= 1;
      if (frames) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  const forFrame = () => (frames && document.readyState !== 'complete' ? new Promise((resolve) => {
    requestAnimationFrame(resolve);
    setTimeout(resolve, 200); // there is none in a tab that goes behind
  }) : null);
  // The stylesheets that will not come: nothing else tells them from one still on its way.
  const failed = new WeakSet();
  document.addEventListener('error', ({ target }) => failed.add(target), true);
  let pauseTimer = 0; // the end of a pause of dark mode and the stylesheet everywhere (pd)
  // speed.js and shortcuts.js take the settings from here: one read of storage per frame, not three.
  // So does the switcher, from sobrio.stored: it opens drawn, without asking first.
  const settingsListeners = [];
  sobrio.onSettings = (listener) => settingsListeners.push(listener);

  // Dark Reader's code runs the first time dark mode goes on here (boot.js keeps it until then).
  let reader = null;
  function darkReader() {
    if (!reader) {
      reader = sobrio.darkReader ? sobrio.darkReader() : DarkReader;
      reader.setFetchMethod(fetchThroughBackground);
      // It says when it starts on the stylesheets, and when it is done with them: in one go
      // (most pages, inside enable) or after some slices.
      reader.setRenderingListener?.((busy, sliced) => (busy ? covered() : settle(sliced)));
      reader.setBeforeSlice?.(forFrame);
    }
    return reader;
  }
  // Dark Reader reads the page's own images (same site) with fetch in this world.
  const ownFetch = globalThis.fetch;
  globalThis.fetch = async (...args) => photoStandIn(await ownFetch(...args));
  const topAnswer = topHost ?? sobrio.send({ sobrio: 'top-host' }).catch(() => '');
  let heard = false; // a change has reached this frame, which reads the keys themselves from then on
  const readKeys = () => chrome.storage.local.get(KEYS);
  const noAnswer = () => apply(undefined); // the defaults, but for YouTube's
  // Storage waits for the disk, and with it busy, as when the browser starts, that can take seconds.
  // The page does not stay covered for all of them: the defaults go first, and what storage says after.
  const late = setTimeout(() => cover?.isConnected && noAnswer(), 1000);
  // Firefox reads the keys of a call one after the other, and in a page that is arriving each answer waits
  // behind the parser. There each key has a call of its own, and a site known for its own dark theme is
  // on screen that much sooner. On any other the parser gets that turn all the same: the page's first keys
  // come around then, and they would wait for Dark Reader.
  const apart = firefox && Boolean(scheduler?.postTask);
  const first = (apart ? ['page', SEEN] : [['page', SEEN]]).map((keys) => chrome.storage.local.get(keys));
  Promise.all([topAnswer, ...first]).then(([host, ...answers]) => {
    const { page, [SEEN]: seen } = Object.assign({}, ...answers);
    topHost = typeof host === 'string' ? host : '';
    known = seenBefore(seen);
    const start = () => {
      const stored = heard ? null : parseStored(page);
      if (stored) apply(stored);
      else readKeys().then(apply, noAnswer);
    };
    if (apart && frames && known !== 'dark') scheduler.postTask(start, { priority: 'user-visible' });
    else start();
  }, noAnswer);
  // The text changes a moment after a key does. Only a frame that started in between, too late to
  // hear of the key, learns of it from the text.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(KEYS.some((key) => changes[key]) || (changes.page && !heard))) return;
    heard = true;
    readKeys().then(apply);
  });

  function parseStored(text) {
    try {
      const stored = JSON.parse(text);
      return stored && typeof stored === 'object' ? stored : null;
    } catch {
      return null; // none yet: sobrio was just installed or updated
    }
  }

  function ancestorHost() {
    const origins = location.ancestorOrigins;
    const origin = origins?.[origins.length - 1];
    if (!origin || origin === 'null') return undefined;
    try {
      const { protocol, hostname: host } = new URL(origin);
      return protocol === FILE ? FILE : host;
    } catch {
      return undefined;
    }
  }

  function addStyle(id, text) {
    const style = document.createElement('style');
    style.id = id;
    style.textContent = text;
    root.append(style);
    return style;
  }

  function apply(stored) {
    clearTimeout(late);
    const settings = mergeSettings(stored?.settings, { youtube: youtubeHost(hostname) });
    // Not known yet: YouTube's options wait. Some send a Short elsewhere or change the player for good,
    // and the person may have them off.
    if (!stored) settings.youtube = YOUTUBE_OFF;
    if (stored && window === window.top) sobrio.stored = stored; // for the switcher, which lives in the top frame
    const state = siteState(stored, hostname, topHost, file);
    // pe: an excluded site loads as if sobrio were not there. Its keys and clicks are its own too: the
    // switcher opens there only from the browser's shortcut or button. A blocked site stays blocked.
    const given = state.excluded ? excludedSettings(settings) : settings;
    const told = state.excluded ? { ...stored, magnetEnabled: false, switcherKey: null } : stored;
    for (const listener of settingsListeners) listener(given, told);
    const theme = stored?.theme ?? null;
    sobrio.theme = theme; // for toast.js
    // pd: dark mode and the stylesheet off everywhere until storage.local.darkPause, then back on by
    // themselves. Browsers only hold timers back in tabs that are not on screen.
    const paused = pauseLeft(stored?.darkPause, Date.now());
    clearTimeout(pauseTimer);
    if (paused) pauseTimer = setTimeout(() => readKeys().then(apply), paused + 50);
    if (paused) state.dark = state.css = false;
    // On a site that keeps its animations, the rest of the stylesheet still applies.
    const switches = state.animations ? settings.css : { ...settings.css, animations: false };
    const text = state.css ? buildCss(switches, theme, hostname) : '';
    cutTransitions = state.css && switches.animations;
    keepPlayer = switches.youtubePlayer && youtubeHost(hostname);
    if (text) {
      if (css.textContent !== text) css.textContent = text; // rewriting restyles the whole page
      if (!css.isConnected) root.append(css);
    } else {
      css.remove();
    }
    const own = state.css ? customCss(settings.css) : '';
    if (own) {
      if (custom.textContent !== own) custom.textContent = own;
      // After sobrio's sheet, not necessarily right after it (Dark Reader puts its own there).
      // Moving it re-parses it and restyles the page, so it moves only when it is out of place.
      const after = (node) => node.compareDocumentPosition(custom) & Node.DOCUMENT_POSITION_FOLLOWING;
      if (!custom.isConnected || (css.isConnected && !after(css))) {
        if (css.isConnected) css.after(custom);
        else root.append(custom);
      }
    } else {
      custom.remove();
    }
    const dark = settings.dark.enabled && state.dark ? darkTheme(settings.dark, theme) : null;
    if (dark) paintCover(dark);
    // A site seen with its own dark theme last time starts without Dark Reader, whose work at load
    // is the heaviest part of sobrio. The black stays until the detector's first look confirms it,
    // and if the site turned light, Dark Reader comes in that same task.
    if (dark && settings.dark.detect && !looked && known === 'dark') nativeDark = true;
    setDark(dark, settings.dark.detect);
  }

  function coverUp() {
    cover ??= Object.assign(document.createElement('style'), { id: 'sobrio-fallback', className: 'darkreader' });
    writeCover();
    if (!cover.isConnected) root.prepend(cover); // ahead of the page's layers
  }

  function writeCover() {
    const text = coverText();
    if (cover.textContent !== text) cover.textContent = text; // every element restyles
  }

  // In the colors Dark Reader is about to use.
  function paintCover(theme) {
    coverRules = theme.mode === 0
      ? coverCss(theme.lightSchemeBackgroundColor, theme.lightSchemeTextColor, false)
      : coverCss(theme.darkSchemeBackgroundColor, theme.darkSchemeTextColor);
    if (cover) writeCover();
  }

  function uncover() {
    cover?.remove();
  }

  // A frame without area (a tracker, a hidden ad) shows nothing: Dark Reader and the detector wait
  // until it has one. The resize comes before the frame first paints at its new size.
  // A frame that is going away cannot even be asked (the size throws): it has none.
  const noArea = () => {
    try {
      return window !== window.top && (innerWidth < 2 || innerHeight < 2);
    } catch {
      return true;
    }
  };

  function setDark(theme, detectOn) {
    wanted = theme;
    detect = detectOn;
    if (wanted && noArea()) {
      if (!waitingForArea) addEventListener('resize', gotArea);
      waitingForArea = true;
      return;
    }
    let letGo;
    if (wanted && !current) {
      if (!canStart()) {
        // In its colors meanwhile, but for a site known for its own dark theme on paper (see below).
        if (!(detect && nativeDark)) coverUp();
        else if (wanted.mode === 0) uncover();
        waitToStart();
        return;
      }
      // The first look comes before Dark Reader's work, which a page with a dark theme of its own does
      // not need, and which every other look has to take off and put back.
      try {
        if (detect && !looked && !nativeDark && !seenLight() && detector.canCheck(document)) {
          ({ dark: nativeDark, letGo } = detector.look(document));
          judged(nativeDark);
        }
      } catch {} // Dark Reader starts all the same: the page is covered until something does
    }
    if (!wanted || (detect && nativeDark)) {
      turnOff();
      // A site known for its own dark theme stays covered until the first look confirms it. Not
      // on paper: that cover would flash light over it.
      if (!wanted || looked || wanted.mode === 0) uncover();
    } else {
      turnOn(wanted);
    }
    letGo?.();
    if (wanted && detect && !watching) {
      watching = true;
      // Once there is content, again on load, when late stylesheets have arrived, and whenever
      // the page switches its theme.
      const ready = () => {
        if (!looked) look();
        if (known !== 'light' && document.readyState !== 'complete') addEventListener('load', () => look(), { once: true });
        watchTheme();
      };
      if (looked) ready();
      else if (seenLight()) watchTheme();
      else detector.whenReady(document, ready);
    }
  }

  // Seen light here today: no look unless the page itself says it is dark, by a class, a meta or
  // YouTube's attribute (read without measuring anything). Under a dark system YouTube comes light the
  // first time and loads itself again, dark, right after that look.
  const seenLight = () => known === 'light' && detector.hintFromPage(document) !== true && !root.hasAttribute('dark');

  function gotArea() {
    if (noArea()) return;
    removeEventListener('resize', gotArea);
    waitingForArea = false;
    setDark(wanted, detect);
  }

  // Dark mode starts when the page has its <body> and every stylesheet it asked for so far, or is
  // parsed. Before the ones of the <head> are in nothing is painted, and after them the cover shows the
  // page in the same two flat colors Dark Reader gives it while a stylesheet loads. But until the page
  // is parsed Dark Reader keeps those, whatever comes in, and it is styled and painted once more then.
  // A page parsed before its stylesheets is painted by Chrome once they are in: without them Dark Reader
  // was done, the cover off, and the page light until it had seen to them. There it waits for them, or
  // for the first frame. In a tab behind there is no hurry: it starts once the page has loaded, which
  // takes the least work, or as any other if the tab comes to the front before.
  function canStart() {
    if (document.readyState === 'complete') return true;
    if (document.hidden || (othersFirst() && !(detect && nativeDark))) return false;
    const parsed = document.readyState !== 'loading';
    if (!onTheirWay().length) return parsed || Boolean(document.body);
    return parsed && (firefox || performance.getEntriesByType('paint').length > 0);
  }
  // What goes before Dark Reader's first slice, the long one: YouTube's scripts, and Firefox's first frames
  // once they are coming, if the page is big enough for that slice to be long.
  let waited = false; // they have had their time
  const othersFirst = () => !waited && (scripts || (frames && frames < 3 && document.getElementsByTagName('*').length > 1000));
  const onTheirWay = () => [...document.querySelectorAll('link[rel~="stylesheet" i]:not([rel~="alternate" i])')].filter((link) =>
    !link.sheet && !failed.has(link) && link.href && !link.disabled && /^(text\/css)?$/i.test(link.type) && (!link.media || matchMedia(link.media).matches));

  const afterFrame = (callback) => scheduler?.postTask?.(callback, { priority: 'user-blocking' }) ?? setTimeout(callback);

  function waitToStart() {
    if (stopWaiting) return;
    const check = () => {
      if (!stopWaiting || !canStart()) return;
      stopWaiting();
      stopWaiting = null;
      setDark(wanted, detect);
    };
    const observer = new MutationObserver(check); // the <body>
    observer.observe(root, { childList: true });
    const events = ['load', 'error', 'readystatechange', 'visibilitychange', 'DOMContentLoaded']; // of a stylesheet, the first two
    for (const type of events) document.addEventListener(type, check, true);
    // A stylesheet is in some time before its load event, which waits behind the parser. Chrome's
    // first frame comes in between: it goes ahead, with the text under the cover, and Dark Reader
    // starts right after it.
    const eachFrame = () => {
      if (!stopWaiting) return;
      if (canStart()) afterFrame(check);
      else requestAnimationFrame(eachFrame);
    };
    requestAnimationFrame(eachFrame);
    const enough = setTimeout(() => {
      waited = true;
      check();
    }, scripts ? 500 : 64);
    stopWaiting = () => {
      clearTimeout(enough);
      observer.disconnect();
      for (const type of events) document.removeEventListener(type, check, true);
    };
    try {
      if (!(detect && nativeDark)) darkReader(); // its code runs meanwhile
    } catch {} // turnOn will say it
  }

  function turnOn(theme) {
    const key = JSON.stringify(theme);
    if (key === current) return;
    try {
      // Covered from now until Dark Reader is done with every stylesheet: a small page in this
      // same task (it says so before enable returns), a big one some slices later. Firefox parses a
      // page without waiting for them: with more on their way than in, what the cover hides is not
      // the page yet, and it waits for them, a second at most.
      covered();
      patience = onTheirWay().length >= document.styleSheets.length ? performance.now() + 1000 : 0; // the cover is one too
      // A second enable while on is taken for another Dark Reader instance and ignored,
      // so a new theme goes through disable first (same task: nothing paints in between).
      if (current) darkReader().disable();
      darkReader().enable(theme);
      // Firefox leaves the first frame for when no stylesheet is on its way, unless something asks for a
      // layout before, as a look does.
      if (frames === 3 && !looked && onTheirWay().length) void root.offsetWidth;
      current = key;
      lastLook = null;
      if (!darkReader().isRendering?.()) settle();
      watchImages();
    } catch (error) {
      console.error('sobrio: dark mode failed, leaving the page as it was', error);
      reader?.disable();
      current = null;
      rendered();
    }
  }

  // Dark Reader is going through stylesheets in slices: at the start, or for one that came while
  // the page was still loading.
  function covered() {
    clearTimeout(settling);
    rendering = true;
    coverUp();
  }

  function rendered() {
    clearTimeout(settling);
    rendering = false;
    uncover();
    for (const run of afterRendering.splice(0)) run();
  }

  // Done with the stylesheets it had. With another one on its way the cover going off and on for each
  // flickers: after some slices it comes off when none came for a moment.
  function settle(sliced) {
    clearTimeout(settling);
    const patient = performance.now() < patience;
    if ((patient || sliced) && document.readyState !== 'complete' && cover?.isConnected && onTheirWay().length) {
      settling = setTimeout(() => reader?.isRendering?.() || (patient ? settle(sliced) : rendered()), patient ? 16 : 80);
    } else {
      rendered();
    }
  }

  // The cover is the caller's to take off: a site known for its own dark theme keeps it until the
  // first look.
  function turnOff() {
    if (current) darkReader().disable();
    current = null;
    clearTimeout(settling);
    rendering = false;
    afterRendering.length = 0;
  }

  // A page that goes away for good (not one the browser keeps for going back) leaves what Dark Reader
  // knew of its stylesheets to Firefox's cycle collector, which walks all of it while the next page
  // loads: tenths of a second, at times in one go. Let go here, the ordinary collection has it.
  if (firefox) {
    addEventListener('pagehide', (event) => {
      if (event.isTrusted && !event.persisted) reader?.forget();
    });
  }

  // With Dark Reader on, a look turns its sheets off and on again (the whole page restyles twice),
  // so it is skipped while the page's styles stay as they were at the last one. With it off, a look
  // only reads a few colors. Either way the verdict can go back: a page that turns light again gets
  // dark mode again.
  function look(force = false) {
    if (!wanted || !detect) return;
    if (current) {
      const signature = detector.styleSignature(document);
      if (!force && signature === lastLook) return;
      lastLook = signature;
    }
    // It must not take the cover's black for the page's own. While Dark Reader is still at work, the
    // cover goes off and on with its sheets as the detector measures: taken out and put back here, the
    // whole page restyled twice more.
    if (!rendering) uncover();
    const { dark, letGo } = detector.look(document);
    letGo();
    judged(dark);
    if (dark === nativeDark) return;
    nativeDark = dark;
    if (dark) {
      turnOff();
      uncover();
    } else {
      turnOn(wanted);
    }
  }

  function judged(dark) {
    looked = true;
    if (known !== (dark ? 'dark' : 'light')) remember(dark);
  }

  const seenBefore = (seen) => detector.seenAs(seen, place, scheme(), Date.now());

  // Never from a private window: the lists would keep where the person went. Every frame of every tab
  // hears of a write, and a page with twenty ads has twenty frames of the same host finding the same
  // at once: each waits a moment of its own, so the first one writes and the rest see it is there.
  async function remember(dark) {
    known = dark ? 'dark' : 'light';
    if (!hostname || chrome.extension?.inIncognitoContext) return;
    try {
      if (window !== window.top) await new Promise((done) => setTimeout(done, 500 + Math.random() * 1500));
      const { [SEEN]: seen } = await chrome.storage.local.get(SEEN);
      if (seenBefore(seen) === known) return;
      await chrome.storage.local.set({ [SEEN]: detector.withSeen(seen, place, dark, scheme(), Date.now()) });
    } catch {}
  }

  const scheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  // A theme switch is a class or attribute on <html> or <body> (dark, data-theme, a new
  // background), or the system's light or dark changing for the pages that follow it.
  function watchTheme() {
    let timer;
    const lookSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => look(true), 200);
    };
    const observer = new MutationObserver((records) => {
      const changes = records.map(({ target, attributeName, oldValue }) =>
        ({ name: attributeName, oldValue, value: target.getAttribute(attributeName) }));
      if (detector.themeChanged(changes)) lookSoon();
    });
    for (const el of [root, document.body]) if (el) observer.observe(el, { attributes: true, attributeOldValue: true });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', lookSoon);
  }

  // Dark Reader leaves <img> and <video> as they are. Each one is looked at once when it comes into
  // view (again if its source changes), and while Dark Reader is on in the dark (on paper both
  // stay as they are):
  // - a large one with text drawn over it, not on a box of its own, is dimmed. Dark Reader makes
  //   the text light, so a heading made for a light photo vanished on it (Meta's sign in). Pages
  //   often draw the text after the image: without text, it is looked at once more a moment later.
  //   A video only when it is a backdrop (muted and looping): over a player, the text is its own
  //   light interface (an ad's card, captions), and YouTube's video stayed dark after an ad.
  // - a small dark one on a clear background (a logo, an icon) is inverted, as Dark Reader does
  //   with the same image as a CSS background. Wikipedia's wordmark was black on black.
  const DIM = 'data-sobrio-dim';
  const INVERT = 'data-sobrio-invert';
  let imageObserver = null;

  function watchImages() {
    if (imageObserver || typeof IntersectionObserver !== 'function') return;
    addStyle('sobrio-dim', `html[data-darkreader-scheme="dark"] :is(img, video)[${DIM}] { filter: brightness(.35) !important; }\n` +
      `html[data-darkreader-scheme="dark"] img[${INVERT}] { filter: invert(1) hue-rotate(180deg) !important; }`);
    imageObserver = new IntersectionObserver((entries) => {
      const seen = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      seen.forEach((media) => imageObserver.unobserve(media));
      // Under the cover every box is black: what is over an image is judged once it is off.
      const lookAt = () => requestAnimationFrame(() => seen.forEach((media) => {
        dimUnderText(media, true);
        invertDarkIcon(media);
      }));
      if (seen.length && rendering) afterRendering.push(lookAt);
      else if (seen.length) lookAt();
    }, { threshold: 0.3 });
    const watch = (media) => media instanceof HTMLImageElement || media instanceof HTMLVideoElement ? imageObserver.observe(media) : null;
    for (const media of document.querySelectorAll('img, video')) watch(media);
    // A load event stops at the document, never reaching window.
    for (const type of ['load', 'loadeddata']) document.addEventListener(type, (e) => watch(e.target), true);
  }

  function dimUnderText(media, again) {
    if (media instanceof HTMLVideoElement && !(media.muted && media.loop)) {
      media.removeAttribute(DIM);
      return;
    }
    const rect = media.getBoundingClientRect();
    if (rect.width < 160 || rect.height < 100 || !current || wanted?.mode !== 1 || !media.isConnected) return;
    for (const fx of [1 / 6, 1 / 2, 5 / 6]) {
      for (const fy of [1 / 6, 1 / 2, 5 / 6]) {
        const x = rect.left + rect.width * fx;
        const y = rect.top + rect.height * fy;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const stack = document.elementsFromPoint(x, y);
        const at = stack.indexOf(media);
        if (at <= 0) continue;
        const above = stack.slice(0, at);
        if (above.some(ownText) && !above.some(opaqueBox)) {
          media.setAttribute(DIM, '');
          return;
        }
      }
    }
    media.removeAttribute(DIM);
    if (again) setTimeout(() => requestAnimationFrame(() => dimUnderText(media, false)), 1500);
  }

  // Up to 64 pixels high and 400 wide on the page, in a format that can be clear (not a JPEG, nor an
  // address that does not say): a logo or an icon, not a thumbnail or an avatar. Read the way Dark
  // Reader reads images, from the page's own copy when it is same-site (or a data: URL), else
  // through the background, once per address.
  const ICON_FORMAT = /^data:image\/(svg|png|gif|webp)|\.(svg|png|gif|webp)([?#]|$)/i;
  const iconLooks = new Map();

  async function invertDarkIcon(img) {
    if (!(img instanceof HTMLImageElement) || !current || wanted?.mode !== 1) return;
    const rect = img.getBoundingClientRect();
    const src = img.currentSrc || img.src;
    if (!src || rect.height > 64 || rect.width > 400 || rect.height < 4 || !img.naturalWidth || !img.naturalHeight) return;
    if (!/^(https?|data):/.test(src) || !ICON_FORMAT.test(src)) return;
    if (!iconLooks.has(src)) iconLooks.set(src, looksLikeDarkIcon(img, src).catch(() => false));
    if (await iconLooks.get(src)) img.setAttribute(INVERT, '');
    else img.removeAttribute(INVERT);
  }

  async function looksLikeDarkIcon(img, src) {
    let image = img;
    if (!src.startsWith('data:') && new URL(src).origin !== location.origin) {
      const blob = await (await fetchThroughBackground(src)).blob();
      const url = URL.createObjectURL(blob);
      try {
        image = new Image();
        image.src = url;
        await image.decode();
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    const width = image.naturalWidth || img.naturalWidth;
    const height = image.naturalHeight || img.naturalHeight;
    const k = Math.min(1, Math.sqrt((32 * 32) / (width * height)));
    const canvas = new OffscreenCanvas(Math.max(1, Math.ceil(width * k)), Math.max(1, Math.ceil(height * k)));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return detector.isDarkIcon(context.getImageData(0, 0, canvas.width, canvas.height).data);
  }

  const ownText = (el) => [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && /\S/.test(node.data));
  const opaqueBox = (el) => (detector.parseColor(getComputedStyle(el).backgroundColor)?.a ?? 0) >= 0.8;

  // The stylesheet only shortens animations. A transition-duration on every element made every
  // change of every property a transition (transition-property starts as all), and every restyle
  // twice as slow, so the page's own transitions are finished here as they start instead.
  // transitionend still comes: pages wait for it. One pass per frame, for all of them: Chrome's
  // getAnimations gathers and sorts every animation of the document even when asked for one element.
  let finishing = false;
  addEventListener('transitionrun', (e) => {
    if (!cutTransitions || !e.isTrusted || finishing) return;
    if (keepPlayer && e.target.closest?.('#movie_player')) return;
    finishing = true;
    queueMicrotask(finishTransitions);
    requestAnimationFrame(() => {
      finishing = false;
    });
  }, true);

  // The stylesheet's reach: the document, not shadow roots, and never YouTube's player.
  function finishTransitions() {
    for (const animation of document.getAnimations()) {
      const target = animation.effect?.target;
      if (typeof animation.transitionProperty !== 'string' || !target || target.getRootNode() !== document) continue;
      if (keepPlayer && target.closest('#movie_player')) continue;
      try {
        animation.finish();
      } catch {} // a transition the page paused at rate 0 cannot be finished
    }
  }

  // Dark Reader reads cross-origin stylesheets and images; the background may, a content script may not.
  // Stylesheets come back as text, images as base64.
  async function fetchThroughBackground(url) {
    const reply = await sobrio.send({ sobrio: 'fetch', url });
    if (!reply?.ok) throw new Error(`sobrio: ${url}: ${reply?.error ?? 'no answer'}`);
    const init = { status: reply.status, headers: { 'Content-Type': reply.type } };
    if (typeof reply.text === 'string') return new Response(reply.text, init);
    return photoStandIn(new Response(fromBase64(reply.base64), init));
  }

  // Photos stay photos. Every image Dark Reader reads is looked at first the way it looks (at most
  // 32 × 32 pixels), and a photo reaches it as a flat gray square, which it leaves as it is. Large
  // images stay its to judge (it hides a large light one, which keeps text over it readable), and
  // so do SVGs.
  const STAND_IN = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNoaGgAAAMEAYFL09IQAAAAAElFTkSuQmCC';
  async function photoStandIn(response) {
    const type = response.headers.get('Content-Type') ?? '';
    if (!response.ok || !/^image\//i.test(type) || /svg/i.test(type)) return response;
    try {
      const bitmap = await createImageBitmap(await response.clone().blob());
      const { width, height } = bitmap;
      let photo = false;
      if (width * height <= 512 * 512) {
        const k = Math.min(1, Math.sqrt((32 * 32) / (width * height)));
        const canvas = new OffscreenCanvas(Math.ceil(width * k), Math.ceil(height * k));
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        photo = detector.isPhoto(context.getImageData(0, 0, canvas.width, canvas.height).data);
      }
      bitmap.close();
      if (photo) return new Response(fromBase64(STAND_IN), { headers: { 'Content-Type': 'image/png' } });
    } catch {} // not an image this browser decodes: Dark Reader's to judge, as before
    return response;
  }

  function fromBase64(text) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    const binary = atob(text);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
})();

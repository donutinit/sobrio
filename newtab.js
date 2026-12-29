// The new tab: an optional greeting, the date in a language picked at random from the list in
// settings, the time in one of several layouts, and the switcher inline.
(() => {
  const { mergeSettings } = sobrio.settings;
  const { pickLocale, formatDate, timeParts, greetingKey, handAngles } = sobrio.clock;
  const t = (key, ...substitutions) => chrome.i18n.getMessage(key, substitutions);
  const main = document.querySelector('main');
  const greetingNode = main.querySelector('.greeting');
  const dateNode = main.querySelector('.date');
  const timeNode = main.querySelector('.time');
  const analog = main.querySelector('.analog');
  const slot = main.querySelector('.switcher');
  let settings; // once storage has answered
  let theme = null;
  let locale;
  let switcher = null;
  let timer;

  const span = (className, text) => Object.assign(document.createElement('span'), { className, textContent: text });

  function setVars(vars) {
    for (const [name, value] of Object.entries(vars)) {
      if (value) document.documentElement.style.setProperty(name, value);
      else document.documentElement.style.removeProperty(name);
    }
  }

  function paint() {
    const { newtab } = settings;
    const noFonts = newtab.style === 'custom' && !newtab.customTimeFont && !newtab.customDateFont;
    main.dataset.style = (newtab.style === 'tema' && !theme?.font) || noFonts ? 'editorial' : newtab.style;
    main.dataset.layout = newtab.layout;
    setVars({
      '--bg': theme?.background,
      '--text': theme?.text,
      '--muted': theme?.textMuted,
      '--theme-font': theme?.font && `${theme.font}, system-ui, sans-serif`,
      '--custom-time-font': newtab.customTimeFont,
      '--custom-date-font': newtab.customDateFont,
      '--custom-time-weight': String(newtab.customTimeWeight),
    });
    document.documentElement.style.colorScheme = theme?.scheme ?? '';
    greetingNode.hidden = !newtab.greeting;
    dateNode.hidden = !newtab.date || newtab.layout === 'hora';
    timeNode.hidden = !newtab.time || newtab.layout === 'analogico';
    // An <svg> has no hidden property: the attribute is set by hand.
    analog.toggleAttribute('hidden', !newtab.time || newtab.layout !== 'analogico');
    slot.hidden = !newtab.switcher;
    if (newtab.switcher && !switcher) {
      const shadow = slot.attachShadow({ mode: 'open' });
      switcher = sobrio.mountSwitcher(shadow, { layout: 'inline', hostname: '', close: () => {} });
      shadow.addEventListener('keydown', switcher.onKey);
    } else switcher?.use(sobrio.stored);
    tick();
  }

  // Redraws at the start of every minute.
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    const { newtab } = settings;
    const name = newtab.name.trim();
    greetingNode.textContent = t(greetingKey(now.getHours())) + (name ? `, ${name}` : '');
    dateNode.textContent = formatDate(now, locale);
    dateNode.lang = locale ?? '';
    const { time, period } = timeParts(now, undefined, newtab.clock);
    const parts = newtab.layout === 'apilado' ? time.split(/[:.]/).map((part) => span('', part)) : [time];
    timeNode.replaceChildren(...parts, ...(period ? [span('period', period)] : []));
    const angles = handAngles(now);
    analog.querySelector('.hour').setAttribute('transform', `rotate(${angles.hour} 100 100)`);
    analog.querySelector('.minute').setAttribute('transform', `rotate(${angles.minute} 100 100)`);
    timer = setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
  }

  function apply(stored) {
    settings = mergeSettings(stored.settings, { youtube: false });
    theme = stored.theme ?? null;
    sobrio.theme = theme; // for toast.js
    // For the switcher, as it is put in and on each change. A change reads only these three keys.
    sobrio.stored = { ...sobrio.stored, settings: undefined, theme: undefined, darkPause: undefined, ...stored };
    for (const listener of sobrio.newtab.listeners) listener(settings, stored);
    if (locale === undefined ? settings.newtab.locales.length : !settings.newtab.locales.includes(locale)) {
      locale = pickLocale(settings.newtab.locales);
    }
    paint();
  }

  // Timers sleep in background tabs and while the computer sleeps: redraw on coming back.
  document.addEventListener('visibilitychange', () => settings && document.visibilityState === 'visible' && tick());

  // A click anywhere, a typed character, or Ctrl+Space (through the background) brings the focus
  // to the switcher.
  document.addEventListener('mousedown', (e) => {
    if (switcher && !slot.hidden && e.target !== slot) {
      e.preventDefault();
      switcher.focus();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!switcher || slot.hidden || e.target === slot) return;
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) switcher.focus();
  });
  chrome.runtime.onMessage.addListener((message) => {
    if (message?.sobrio !== 'focus-switcher') return;
    chrome.tabs.getCurrent().then((tab) => tab?.id === message.tabId && switcher?.focus(message.mode));
  });

  sobrio.newtab.stored.then(apply);
  // The text newtab-start.js reads (page) changes a moment after a setting does: a page that began in
  // between hears of the change from it. darkPause is heard of on its own too: the switcher's row turns
  // into the one that ends the pause without waiting for the background to wake and write that text.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.settings || changes.theme || changes.darkPause || changes.page)) {
      chrome.storage.local.get(['settings', 'theme', 'darkPause']).then(apply);
    }
  });
})();

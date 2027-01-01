// The settings page. Saved changes apply live in open tabs.
(() => {
  const { mergeSettings, normalizePattern, DEFAULT_ANIM_OFF, DEFAULT_EXCLUDED, excludedList, isCommandWord, makeBackup, readBackup, backupDetails, ACTIONS, normalizeKeys, isValidShortcutKeys, roundCorners, squircleBorder, squircleClip, YOUTUBE_UNDER, youtubeCounts, channelPath } = sobrio.settings;
  const { ENGINES, allEngines, shortUrl } = sobrio.match;
  const { weightOf, fromStorage: readStats } = sobrio.stats;
  const t = (key, ...substitutions) => chrome.i18n.getMessage(key, substitutions) || key;
  const KEYS = ['settings', 'theme', 'excluded', 'darkOff', 'cssOff', 'animOff', 'memory', 'stats', 'blockRules'];

  let settings = mergeSettings(undefined);
  let theme = null;
  let lists = { excluded: DEFAULT_EXCLUDED, cssOff: [], darkOff: [], animOff: DEFAULT_ANIM_OFF };
  let stats = {};
  let blockRules = [];
  let applied = false; // what is saved is on the page
  let made = 0; // the changes made here so far
  const syncs = []; // each one repaints a control from settings, theme and lists

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  const get = (path) => path.split('.').reduce((object, key) => object[key], settings);

  // One control that cannot paint must not leave the rest of the page stale. from: only the syncs
  // from there on (a panel just built).
  function repaint(from = 0) {
    for (const sync of syncs.slice(from)) {
      try {
        sync();
      } catch (error) {
        console.error('sobrio: a setting could not be shown', error);
      }
    }
  }

  function set(path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    keys.reduce((object, key) => object[key], settings)[last] = value;
    made++;
    chrome.storage.local.set({ settings });
    repaint();
  }

  // What reads a list, changes it and saves it goes one at a time: two clicks in a row on a slow disk
  // would both start from the same list, and the second would undo the first.
  let turn = Promise.resolve();
  const inTurn = (work) => (turn = turn.then(work, work));

  // fn after ms of quiet; flush() runs a call still waiting, right away.
  function debounced(fn, ms = 200) {
    let timer;
    let waiting = null;
    const call = (...args) => {
      clearTimeout(timer);
      waiting = args;
      timer = setTimeout(call.flush, ms);
    };
    call.flush = () => {
      clearTimeout(timer);
      if (!waiting) return;
      const args = waiting;
      waiting = null;
      fn(...args);
    };
    return call;
  }

  function flash(status, text) {
    status.textContent = text;
    setTimeout(() => {
      if (status.textContent === text) status.textContent = '';
    }, 3000);
  }

  // showIf(): the row is only there while it returns true.
  function row(id, label, control, { indent = false, showIf } = {}) {
    const node = el('div', { className: indent ? 'row indent' : 'row' },
      el('label', { htmlFor: id, textContent: t(label) }),
      el('div', { className: 'control' }, ...control));
    if (showIf) syncs.push(() => (node.hidden = !showIf()));
    return node;
  }

  // A switch. themeKey: the hook value that overrides it; dependsOn: dimmed while that is off;
  // allow(checked): may veto a change.
  function switchRow(path, label, { indent, themeKey, dependsOn, allow, showIf, hint } = {}) {
    const id = `field-${path}`;
    const input = el('input', { type: 'checkbox', className: 'switch', id });
    const note = el('span', { className: 'note' });
    const node = row(id, label, [note, input], { indent, showIf });
    if (hint) node.querySelector('label').append(el('span', { className: 'hint', textContent: t(hint) }));
    input.addEventListener('change', () => {
      if (allow && !allow(input.checked)) {
        input.checked = !input.checked;
        return;
      }
      set(path, input.checked);
    });
    syncs.push(() => {
      const fromTheme = themeKey && theme?.[themeKey];
      input.checked = fromTheme ? theme.corners === 'square' : get(path);
      input.disabled = Boolean(fromTheme);
      note.textContent = fromTheme ? t('fromTheme') : '';
      node.classList.toggle('off', Boolean(dependsOn) && !get(dependsOn));
    });
    return node;
  }

  function rangeRow(path, label, min, max, { dependsOn, step = 1, format = String, extra = [] } = {}) {
    const id = `field-${path}`;
    const input = el('input', { type: 'range', className: 'range', id, min, max, step });
    const value = el('span', { className: 'value' });
    const node = row(id, label, [...extra, input, value]);
    // The label follows the drag; the value is saved once the slider is let go, since every
    // save makes each open tab redo its dark mode.
    input.addEventListener('input', () => {
      value.textContent = format(Number(input.value));
    });
    input.addEventListener('change', () => set(path, Number(input.value)));
    syncs.push(() => {
      if (document.activeElement !== input) input.value = get(path);
      value.textContent = format(get(path));
      node.classList.toggle('off', Boolean(dependsOn) && !get(dependsOn));
    });
    return node;
  }

  // A color. With auto, an empty value means "let Dark Reader choose".
  function colorRow(path, label, themeKey, { auto = false, dependsOn } = {}) {
    const id = `field-${path}`;
    const input = el('input', { type: 'color', className: 'color', id });
    const value = el('span', { className: 'value' });
    const swatch = el('span', { className: 'swatch' });
    const autoSwitch = el('input', { type: 'checkbox', className: 'switch', title: t('auto') });
    const note = el('span', { className: 'note' });
    const parts = [note, swatch, input, value];
    if (auto) parts.push(autoSwitch);
    const node = row(id, label, parts);
    const save = debounced((color) => set(path, color));
    input.addEventListener('input', () => {
      value.textContent = input.value;
      save(input.value);
    });
    autoSwitch.addEventListener('change', () => set(path, autoSwitch.checked ? '' : input.value));
    syncs.push(() => {
      const fromTheme = theme?.[themeKey];
      const current = get(path);
      swatch.hidden = !fromTheme;
      swatch.style.background = fromTheme ?? '';
      note.textContent = fromTheme ? t('fromTheme') : '';
      input.hidden = autoSwitch.hidden = Boolean(fromTheme);
      autoSwitch.hidden = !auto || Boolean(fromTheme);
      autoSwitch.checked = current === '';
      if (auto && current === '') input.hidden = true;
      // Seeded with a visible gray, so leaving Auto never picks black on black.
      if (document.activeElement !== input) input.value = current || '#3a3a3a';
      value.hidden = Boolean(fromTheme);
      value.textContent = current || t('auto');
      node.classList.toggle('off', Boolean(dependsOn) && !get(dependsOn));
    });
    return node;
  }

  // The live theme (theme-live.js). The switch is the permission itself, which the browser's own page of
  // the extension gives and takes too.
  function liveThemeRow() {
    const native = { permissions: ['nativeMessaging'] };
    const input = el('input', { id: 'live-theme', type: 'checkbox', className: 'switch' });
    const node = row(input.id, 'liveTheme', [input]);
    node.querySelector('label').append(el('span', { className: 'hint', textContent: t('liveThemeHint') }));
    const show = async () => {
      input.checked = await chrome.permissions.contains(native);
    };
    input.addEventListener('change', async () => {
      try {
        // Firefox only asks inside the click: nothing may be awaited before this.
        await (input.checked ? chrome.permissions.request(native) : chrome.permissions.remove(native));
      } catch (error) {
        console.warn('sobrio: cannot change the permission of the live theme', error);
      }
      show();
    });
    chrome.permissions.onAdded.addListener(show);
    chrome.permissions.onRemoved.addListener(show);
    show();
    return node;
  }

  // A select. choices() returns [{value, label}], so it can depend on the theme.
  function selectRow(path, label, choices, { showIf } = {}) {
    const id = `field-${path}`;
    const select = el('select', { id });
    const node = row(id, label, [select], { showIf });
    select.addEventListener('change', () => set(path, typeof get(path) === 'number' ? Number(select.value) : select.value));
    syncs.push(() => {
      const list = choices();
      const current = get(path);
      if (select.dataset.choices !== JSON.stringify(list)) {
        select.replaceChildren(...list.map(({ value, label: text }) => el('option', { value, textContent: text })));
        select.dataset.choices = JSON.stringify(list);
      }
      select.value = list.some((choice) => choice.value === String(current)) ? String(current) : list[0]?.value ?? '';
    });
    return node;
  }

  // Each language written in itself: "français", "Deutsch", "日本語".
  const LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'sv', 'nb', 'da', 'fi', 'pl', 'cs', 'sk', 'hu',
    'ro', 'tr', 'el', 'ru', 'uk', 'bg', 'sr', 'hr', 'sl', 'lt', 'lv', 'et', 'ca', 'eu', 'gl', 'ga', 'cy', 'is',
    'ja', 'ko', 'zh-Hans', 'zh-Hant', 'ar', 'he', 'hi', 'th', 'vi', 'id', 'ms', 'sw', 'fil'];
  function languageName(code) {
    let name = code;
    try {
      name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
    } catch {}
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  }

  function localesList() {
    const select = el('select', {}, ...LANGUAGES.map((code) => el('option', { value: code, textContent: languageName(code) })));
    const add = el('button', { type: 'button', textContent: t('add') });
    const items = el('ul', { className: 'patterns' });
    add.addEventListener('click', () => {
      if (!settings.newtab.locales.includes(select.value)) set('newtab.locales', [...settings.newtab.locales, select.value]);
    });
    syncs.push(() => {
      const rows = settings.newtab.locales.map((code) => el('li', {},
        el('span', { textContent: `${languageName(code)} · ${code}` }),
        el('button', { type: 'button', textContent: '×', title: t('remove'),
          onclick: () => set('newtab.locales', settings.newtab.locales.filter((c) => c !== code)) })));
      items.replaceChildren(...(rows.length ? rows : [el('li', { className: 'empty', textContent: t('localesEmpty') })]));
    });
    return el('div', { className: 'list' },
      el('h3', { textContent: t('newtabLocales') }),
      el('p', { className: 'help', textContent: t('newtabLocalesHelp') }),
      el('div', { className: 'adder' }, select, add), items);
  }

  const times = (value) => `${Number(value.toFixed(2))}×`;

  function speedRules() {
    const pattern = el('input', { className: 'text', placeholder: t('patternPlaceholder'), spellcheck: false });
    const value = el('input', { className: 'text number', type: 'number', min: 0.25, max: 4, step: 0.05, value: 1.5 });
    const add = el('button', { type: 'button', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const items = el('ul', { className: 'patterns' });
    const submit = () => {
      const normalized = normalizePattern(pattern.value);
      const number = Number(value.value);
      if (!normalized) return flash(status, t('invalidPattern'));
      if (!(number >= 0.25 && number <= 4)) return flash(status, t('invalidSpeed'));
      pattern.value = '';
      set('speed.rules', [...settings.speed.rules.filter((r) => r.pattern !== normalized), { pattern: normalized, speed: number }]);
    };
    add.addEventListener('click', submit);
    pattern.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
    syncs.push(() => {
      const rows = settings.speed.rules.map((rule) => el('li', {},
        el('span', { textContent: `${rule.pattern} · ${times(rule.speed)}` }),
        el('button', { type: 'button', textContent: '×', title: t('remove'),
          onclick: () => set('speed.rules', settings.speed.rules.filter((r) => r !== rule)) })));
      items.replaceChildren(...(rows.length ? rows : [el('li', { className: 'empty', textContent: t('emptyList') })]));
    });
    return el('div', { className: 'list' }, el('h3', { textContent: t('speedRules') }),
      el('div', { className: 'adder' }, pattern, value, add), status, items);
  }

  // fallback: the list while nothing is saved (excluded and animOff start with some sites).
  function exceptionList(key, title, { help, fallback = [] } = {}) {
    const input = el('input', { className: 'text', placeholder: t('patternPlaceholder'), spellcheck: false });
    const add = el('button', { type: 'button', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const patterns = el('ul', { className: 'patterns' });
    const change = (edit) => inTurn(async () => {
      const current = (await chrome.storage.local.get(key))[key];
      const list = Array.isArray(current) ? current : fallback;
      const next = edit(list);
      if (next !== list) await chrome.storage.local.set({ [key]: next });
    });
    const submit = () => {
      const pattern = normalizePattern(input.value);
      if (!pattern) {
        flash(status, t('invalidPattern'));
        return;
      }
      input.value = '';
      status.textContent = '';
      change((list) => (list.includes(pattern) ? list : [...list, pattern]));
    };
    add.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
    const remove = (pattern) => change((list) => list.filter((p) => p !== pattern));
    syncs.push(() => {
      const items = lists[key].map((pattern) => el('li', {},
        el('span', { textContent: pattern }),
        el('button', { type: 'button', textContent: '×', title: t('remove'), onclick: () => remove(pattern) })));
      patterns.replaceChildren(...(items.length ? items : [el('li', { className: 'empty', textContent: t('emptyList') })]));
    });
    return el('div', { className: 'list' }, el('h3', { textContent: t(title) }),
      ...(help ? [el('p', { className: 'help', textContent: t(help) })] : []),
      el('div', { className: 'adder' }, input, add), status, patterns);
  }

  // A short text, saved 600 ms after typing stops. valid(value) may reject it.
  function blockingEditor() {
    const blocking = sobrio.blocking;
    const form = el('form', { className: 'list block-editor' });
    const domains = el('input', { className: 'text block-domains', required: true, placeholder: 'youtube.com, youtu.be', spellcheck: false });
    const max = el('input', { className: 'text', required: true, placeholder: '5′ / 30″', maxLength: 7 });
    const allDay = el('input', { type: 'checkbox', defaultChecked: true });
    const start = el('input', { type: 'time', defaultValue: '09:00' });
    const end = el('input', { type: 'time', defaultValue: '18:00' });
    const add = el('button', { type: 'submit', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const entries = el('ul', { className: 'patterns' });
    const dayName = new Intl.DateTimeFormat(chrome.i18n.getUILanguage(), { weekday: 'short', timeZone: 'UTC' });
    const dayInputs = [1, 2, 3, 4, 5, 6, 0].map((day) => {
      const input = el('input', { type: 'checkbox', defaultChecked: day >= 1 && day <= 5 });
      const name = dayName.format(Date.UTC(2024, 0, 7 + day));
      return { day, input, name };
    });
    const labeled = (key, input) => el('label', {}, el('span', {}, t(key)), input);
    const hours = el('div', { className: 'adder wrap' }, labeled('blockStart', start), labeled('blockEnd', end));
    const syncHours = () => { hours.hidden = allDay.checked; start.disabled = end.disabled = allDay.checked; };
    const cancel = el('button', { type: 'button', textContent: t('statsReset'), hidden: true });
    let editing = null;
    let busy = false;
    function clear() {
      editing = null;
      form.reset();
      syncHours();
      cancel.hidden = true;
      add.textContent = t('add');
    }
    async function save(rule, remove = false) {
      busy = true;
      try {
        return await chrome.runtime.sendMessage({ sobrio: 'block-config', rule, remove }) === true;
      } catch {
        return false;
      } finally {
        busy = false;
      }
    }
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (busy) return;
      const rule = blocking.normalize({
        id: editing ?? crypto.randomUUID(),
        domains: domains.value.trim().split(/[\s,]+/),
        days: dayInputs.filter(({ input }) => input.checked).map(({ day }) => day),
        max: blocking.duration(max.value.replace(/′/g, "'").replace(/″/g, '"')),
        hours: allDay.checked ? null : [start.value, end.value],
      });
      if (!rule || !await save(rule)) return flash(status, t('blockInvalid'));
      status.textContent = '';
      clear();
    });
    allDay.addEventListener('change', syncHours);
    cancel.addEventListener('click', clear);
    syncHours();
    syncs.push(() => {
      entries.replaceChildren(...blockRules.map((rule) => {
        const days = dayInputs.filter(({ day }) => rule.days.includes(day)).map(({ name }) => name).join(', ');
        const schedule = rule.hours ? rule.hours.join(' → ') : t('blockAllDay');
        const edit = el('button', { type: 'button', textContent: rule.domains.join(', '), onclick: () => {
          if (busy) return;
          editing = rule.id;
          domains.value = rule.domains.join(', ');
          max.value = blocking.format(rule.max);
          allDay.checked = !rule.hours;
          if (rule.hours) [start.value, end.value] = rule.hours;
          dayInputs.forEach(({ day, input }) => { input.checked = rule.days.includes(day); });
          add.textContent = t('magnetSave');
          cancel.hidden = false;
          syncHours();
          domains.focus();
        } });
        const remove = el('button', { type: 'button', title: t('remove'), textContent: '×', onclick: async () => {
          if (busy) return;
          if (!await save(rule.id, true)) return flash(status, t('blockInvalid'));
          if (editing === rule.id) clear();
        } });
        return el('li', {}, el('div', {}, edit, el('div', { className: 'help' },
          `${days} · ${schedule} · ${blocking.format(rule.max)}`)), remove);
      }));
    });
    form.append(el('p', { className: 'help' }, t('blockHelp')), labeled('blockDomains', domains),
      el('fieldset', {}, el('legend', {}, t('blockDays')),
        el('div', { className: 'adder wrap' }, ...dayInputs.map(({ input, name }) => el('label', {}, input, name)))),
      el('label', {}, allDay, t('blockAllDay')), hours, labeled('blockMax', max),
      el('div', { className: 'adder' }, add, cancel), status);
    return el('div', {}, form, entries);
  }

  function textRow(path, label, { placeholder = '', showIf, valid = () => true, hint } = {}) {
    const id = `field-${path}`;
    const input = el('input', { className: 'text', id, placeholder, spellcheck: false });
    const node = row(id, label, [input], { showIf });
    if (hint) node.querySelector('label').append(el('span', { className: 'hint', textContent: t(hint) }));
    const save = debounced((value) => valid(value) && set(path, value), 600);
    // A value that cannot be saved shows it at once (a dashed border) and keeps what was saved.
    input.addEventListener('input', () => {
      const value = input.value.trim();
      input.classList.toggle('invalid', !valid(value));
      input.setAttribute('aria-invalid', String(!valid(value)));
      save(value);
    });
    syncs.push(() => {
      if (document.activeElement !== input) input.value = get(path);
    });
    return node;
  }

  // The person's own CSS: a monospaced area up to the 50,000 characters settings keep, saved 600 ms
  // after typing stops, or at once when the area or the page is left.
  const CUSTOM_MAX = 50000;
  function snippetEditor() {
    const area = el('textarea', { className: 'snippet', id: 'field-css.custom', rows: 12, spellcheck: false,
      maxLength: CUSTOM_MAX, placeholder: 'a:visited {\n  color: #9b8aff !important;\n}' });
    // Described by the counter, not a live region: read when asked, not on every key.
    const count = el('span', { className: 'count', id: 'custom-count' });
    area.setAttribute('aria-describedby', 'custom-count');
    const number = new Intl.NumberFormat();
    const counted = () => {
      count.textContent = `${number.format(area.value.length)} / ${number.format(CUSTOM_MAX)}`;
      count.classList.toggle('full', area.value.length >= CUSTOM_MAX);
    };
    const save = debounced((value) => set('css.custom', value), 600);
    area.addEventListener('input', () => {
      counted();
      save(area.value);
    });
    area.addEventListener('blur', save.flush);
    addEventListener('pagehide', save.flush);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save.flush());
    syncs.push(() => {
      if (document.activeElement !== area) area.value = settings.css.custom;
      counted();
    });
    return el('div', { className: 'list' },
      el('h3', {}, el('label', { htmlFor: 'field-css.custom', textContent: t('styleCustom') })),
      el('p', { className: 'help', textContent: t('styleCustomHelp') }), area, el('div', { className: 'snippet-foot' }, count));
  }

  function customEngines() {
    const name = el('input', { className: 'text', placeholder: t('engineName'), spellcheck: false });
    const url = el('input', { className: 'text', placeholder: 'https://search.example.com/search?q=%s', spellcheck: false });
    const add = el('button', { type: 'button', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const items = el('ul', { className: 'patterns' });
    add.addEventListener('click', () => {
      let ok = false;
      try {
        ok = Boolean(name.value.trim()) && ['http:', 'https:'].includes(new URL(url.value).protocol) && url.value.includes('%s');
      } catch {}
      if (!ok) return flash(status, t('invalidEngine'));
      const engine = { id: `custom-${Date.now().toString(36)}`, name: name.value.trim(), url: url.value.trim() };
      name.value = url.value = '';
      set('switcher.customEngines', [...settings.switcher.customEngines, engine]);
    });
    const remove = (engine) => {
      if (settings.switcher.defaultEngine === engine.id) settings.switcher.defaultEngine = 'google';
      set('switcher.customEngines', settings.switcher.customEngines.filter((e) => e.id !== engine.id));
    };
    syncs.push(() => {
      const rows = settings.switcher.customEngines.map((engine) => el('li', {},
        el('span', { textContent: `${engine.name} · ${engine.url}` }),
        el('button', { type: 'button', textContent: '×', title: t('remove'), onclick: () => remove(engine) })));
      items.replaceChildren(...(rows.length ? rows : [el('li', { className: 'empty', textContent: t('emptyList') })]));
    });
    return el('div', { className: 'list' }, el('h3', { textContent: t('customEngines') }),
      el('p', { className: 'help', textContent: t('customEnginesHelp') }),
      el('div', { className: 'adder' }, name, url, add), status, items);
  }

  // Shortcuts: press the keys on the recorder, pick an action and its parameter, add.
  function shortcutsEditor() {
    const recorder = el('button', { type: 'button', className: 'recorder', textContent: t('shortcutRecord') });
    const action = el('select', {}, ...Object.keys(ACTIONS).map((name) => el('option', { value: name, textContent: t(`action_${name}`) })));
    const engine = el('select');
    const url = el('input', { className: 'text', placeholder: 'https://example.com/', spellcheck: false });
    const speed = el('input', { className: 'text number', type: 'number', min: 0.25, max: 4, step: 0.05, value: 1.5 });
    const add = el('button', { type: 'button', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const items = el('ul', { className: 'patterns' });
    let keys = null;
    let recording = false;
    const stopRecording = () => {
      recording = false;
      recorder.textContent = keys ?? t('shortcutRecord');
      recorder.classList.remove('recording');
    };
    const showParam = () => {
      const kind = ACTIONS[action.value];
      engine.hidden = kind !== 'engine';
      url.hidden = kind !== 'url';
      speed.hidden = kind !== 'speed';
    };
    action.addEventListener('change', showParam);
    recorder.addEventListener('click', () => {
      recording = true;
      recorder.textContent = t('shortcutPress');
      recorder.classList.add('recording');
    });
    // Leaving the button stops listening: the next key typed elsewhere is not a shortcut.
    recorder.addEventListener('blur', () => recording && stopRecording());
    addEventListener('keydown', (e) => {
      if (!recording) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        stopRecording();
        return;
      }
      const combo = normalizeKeys(e);
      if (!combo) return; // a modifier alone: keep waiting for the key
      keys = combo;
      stopRecording();
    }, true);
    add.addEventListener('click', () => {
      if (!isValidShortcutKeys(keys)) return flash(status, t('invalidShortcut'));
      if (settings.shortcuts.some((s) => s.keys === keys)) return flash(status, t('duplicateShortcut'));
      const kind = ACTIONS[action.value];
      const param = kind === 'engine' ? engine.value : kind === 'url' ? url.value.trim() : kind === 'speed' ? Number(speed.value) : undefined;
      const next = mergeSettings({ ...settings, shortcuts: [...settings.shortcuts, { keys, action: action.value, param }] }).shortcuts;
      if (next.length === settings.shortcuts.length) return flash(status, t('invalidShortcutParam'));
      keys = null;
      recorder.textContent = t('shortcutRecord');
      set('shortcuts', next);
    });
    const describe = (s) => {
      const kind = ACTIONS[s.action];
      const param = kind === 'engine' ? (allEngines({ ...settings.switcher, engines: Object.fromEntries(ENGINES.map((e) => [e.id, true])) })
        .find((e) => e.id === s.param)?.name ?? s.param) : kind === 'speed' ? times(s.param) : s.param;
      return `${t(`action_${s.action}`)}${param ? ` · ${param}` : ''}`;
    };
    syncs.push(() => {
      const engines = [...ENGINES, ...settings.switcher.customEngines];
      if (engine.dataset.ids !== engines.map((e) => e.id).join()) {
        engine.replaceChildren(...engines.map((e) => el('option', { value: e.id, textContent: e.name })));
        engine.dataset.ids = engines.map((e) => e.id).join();
      }
      const rows = settings.shortcuts.map((s) => el('li', {},
        el('span', {}, el('kbd', { textContent: s.keys }), ` ${describe(s)}`),
        el('button', { type: 'button', textContent: '×', title: t('remove'),
          onclick: () => set('shortcuts', settings.shortcuts.filter((x) => x !== s)) })));
      items.replaceChildren(...(rows.length ? rows : [el('li', { className: 'empty', textContent: t('emptyList') })]));
    });
    showParam();
    return el('div', { className: 'list' },
      el('p', { className: 'help', textContent: t('shortcutsHelp') }),
      el('div', { className: 'adder wrap' }, recorder, action, engine, url, speed, add), status, items);
  }

  // What the switcher's memory knows: opens, weight and last open per page; reset one or all. Up to
  // 2,000 rows, so they are drawn while the panel is open, not behind each setting that changes.
  let drawStats = () => {};
  function statsTable() {
    const table = el('ul', { className: 'patterns stats' });
    const resetAll = el('button', { type: 'button', textContent: t('statsResetAll') });
    // What is forgotten here is not kept in the copy of the versions before, either.
    const keep = async (next) => {
      await chrome.storage.local.set({ memory: JSON.stringify(next) });
      await chrome.storage.local.remove('stats');
    };
    let armed = false;
    resetAll.addEventListener('click', async () => {
      if (!armed) {
        armed = true;
        resetAll.textContent = t('statsResetConfirm');
        setTimeout(() => {
          armed = false;
          resetAll.textContent = t('statsResetAll');
        }, 3000);
        return;
      }
      await keep({});
    });
    const remove = (url) => inTurn(async () => {
      const next = readStats(await chrome.storage.local.get(['memory', 'stats']));
      delete next[url];
      await keep(next);
    });
    const day = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
    const readable = (url) => {
      try {
        return decodeURI(shortUrl(url));
      } catch {
        return shortUrl(url);
      }
    };
    let drawn;
    drawStats = () => {
      if (drawn === stats || table.closest('.panel').hidden) return;
      drawn = stats;
      const now = Date.now();
      const entries = Object.entries(stats)
        .filter(([, entry]) => entry && typeof entry === 'object')
        .sort(([, a], [, b]) => weightOf(b, now) - weightOf(a, now) || (b.last ?? 0) - (a.last ?? 0));
      const rows = entries.map(([url, entry]) => el('li', {},
        el('span', { className: 'page' }, el('span', { textContent: entry.title || readable(url) }), el('small', { textContent: readable(url) })),
        el('span', { className: 'numbers' },
          el('span', { title: t('statsOpens'), textContent: `${entry.count}×` }),
          el('span', { title: t('statsWeight'), textContent: weightOf(entry, now).toFixed(1) }),
          el('span', { title: t('statsLast'), textContent: entry.last ? day.format(entry.last) : '' })),
        el('button', { type: 'button', textContent: '×', title: t('statsReset'), onclick: () => remove(url) })));
      table.replaceChildren(...(rows.length ? rows : [el('li', { className: 'empty', textContent: t('statsEmpty') })]));
      resetAll.hidden = !rows.length;
    };
    syncs.push(drawStats);
    return el('div', { className: 'list' },
      el('p', { className: 'help', textContent: t('statsHelp') }),
      el('div', { className: 'stats-head' }, el('span', { textContent: t('statsPage') }),
        el('span', { className: 'numbers' }, el('span', { textContent: t('statsOpens') }), el('span', { textContent: t('statsWeight') }),
          el('span', { textContent: t('statsLast') })), el('span', { className: 'spacer' })),
      table, el('div', { className: 'stats-foot' }, resetAll));
  }

  // A switcher command's word: one word, and not another command's.
  function commandNameRow(kind) {
    return textRow(`switcher.commandNames.${kind}`, `commandName_${kind}`, {
      placeholder: { dark: 'pz', css: 'px', exclude: 'pe', pause: 'pd', settings: 'settings' }[kind],
      hint: kind === 'pause' ? 'commandName_pauseHint' : undefined,
      showIf: () => settings.switcher.commands,
      valid: (value) => isCommandWord(value) && !Object.entries(settings.switcher.commandNames)
        .some(([other, name]) => other !== kind && name === value.toLowerCase()),
    });
  }

  // Under every tab: the welcome guide, and a backup of everything to a file or back from one.
  // Restoring replaces what is here, so it waits for a second click, as resetting the stats does.
  function backupBar() {
    const guide = el('button', { type: 'button', textContent: t('welcomeOpen') });
    const save = el('button', { type: 'button', textContent: t('backupExport') });
    const restore = el('button', { type: 'button', textContent: t('backupImport') });
    const file = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const details = el('ul', { className: 'backup-details' });
    let pending = null;
    let timer;
    const disarm = () => {
      clearTimeout(timer);
      pending = null;
      restore.textContent = t('backupImport');
      details.replaceChildren();
    };
    // Before confirming, what in the file reaches beyond sobrio: the CSS and where it loads from,
    // the engines that would get what is typed, the addresses shortcuts would open.
    const describe = (backup) => {
      const { cssLength, cssHosts, engines, addresses } = backupDetails(backup);
      const { magnet } = backup;
      const lines = [];
      if (cssLength) {
        lines.push(t('backupCss', new Intl.NumberFormat().format(cssLength))
          + (cssHosts.length ? `, ${t('backupLoadsFrom', cssHosts.join(', '))}` : ''));
      }
      for (const engine of engines) lines.push(t('backupEngine', engine.name, engine.host) + (engine.isDefault ? ` ${t('backupDefault')}` : ''));
      for (const address of addresses) lines.push(t('backupAddress', address.keys, address.host));
      if (magnet) lines.push(`${t(magnet.enabled ? 'magnetEnable' : 'magnetServer')}: ${new URL(magnet.qbit.address).host}`);
      details.replaceChildren(...lines.map((line) => el('li', { textContent: line })));
    };
    guide.addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') }));
    save.addEventListener('click', async () => {
      const stored = await chrome.storage.local.get(['settings', 'excluded', 'cssOff', 'darkOff', 'animOff', 'memory', 'stats', 'blockRules', 'qbit', 'magnetEnabled']);
      const backup = makeBackup({ ...stored, stats: readStats(stored) }, chrome.runtime.getManifest().version);
      backup.blockRules = sobrio.blocking.rules(stored.blockRules);
      // Where magnet links go, without the server's API key: the file is plain text.
      if (stored.qbit?.address) backup.magnet = { enabled: stored.magnetEnabled === true, address: stored.qbit.address };
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
      // Named by the local date (sv writes it as YYYY-MM-DD).
      const link = el('a', { href: url, download: `sobrio-${new Date().toLocaleDateString('sv')}.json` });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      flash(status, t('backupExported'));
    });
    restore.addEventListener('click', async () => {
      if (!pending) {
        file.click();
        return;
      }
      const { excluded, animOff, stats: remembered, magnet, ...values } = pending;
      values.memory = JSON.stringify(remembered);
      if (values.blockRules) values.blockPasses = {};
      disarm();
      try {
        if (magnet) {
          // Firefox asks before links leave for the server, and only right after the click: this goes
          // first. Without a yes the rest comes in all the same.
          const allowed = magnet.enabled && (!magnet.asks || await chrome.permissions
            .request({ data_collection: sobrio.guard.magnetData(magnet.qbit.key) }).catch(() => false));
          Object.assign(values, { qbit: magnet.qbit, magnetEnabled: allowed });
        }
        // Everything in one write, so every tab sees the restored state at once (a file with no
        // excluded or animOff list clears it first: the default comes back).
        for (const [key, list] of Object.entries({ excluded, animOff })) {
          if (list) values[key] = list;
          else await chrome.storage.local.remove(key);
        }
        await chrome.storage.local.set(values);
        flash(status, t('backupImported'));
      } catch (error) {
        console.error('sobrio: restore failed', error);
        flash(status, t('backupFailed'));
      }
    });
    file.addEventListener('change', async () => {
      const chosen = file.files[0];
      file.value = '';
      if (!chosen) return;
      const text = chosen.size <= 5_000_000 ? await chosen.text().catch(() => '') : '';
      const backup = text ? readBackup(text) : null;
      if (!backup) {
        disarm();
        flash(status, t('backupInvalid'));
        return;
      }
      const raw = JSON.parse(text);
      if (Array.isArray(raw.blockRules)) backup.blockRules = sobrio.blocking.rules(raw.blockRules);
      const magnet = sobrio.guard.qbitConfig(raw.magnet?.address, '');
      if (magnet) {
        const [{ qbit }, permissions] = await Promise.all([chrome.storage.local.get('qbit'), chrome.permissions.getAll()]);
        // The file has no key: the one saved here stays, if it is for the same server.
        if (qbit?.address === magnet.address) magnet.key = qbit.key;
        const asks = Array.isArray(permissions.data_collection);
        // Older Firefox cannot ask, and sends none (background.js).
        backup.magnet = { qbit: magnet, asks, enabled: raw.magnet.enabled === true && (asks || !chrome.runtime.getBrowserInfo) };
      }
      pending = backup;
      restore.textContent = t('backupConfirm');
      const exceptions = (backup.excluded?.length ?? 0) + backup.cssOff.length + backup.darkOff.length + (backup.animOff?.length ?? 0);
      status.textContent = t('backupSummary', String(backup.settings.shortcuts.length), String(exceptions),
        String(Object.keys(backup.stats).length));
      describe(backup);
      timer = setTimeout(() => {
        disarm();
        status.textContent = '';
      }, 15000);
    });
    return el('div', { className: 'backup' },
      el('div', { className: 'backup-row' }, el('span', { className: 'backup-label', textContent: t('backupLabel') }),
        save, restore, file, el('span', { className: 'spacer' }), guide),
      status, details);
  }

  const TABS = ['style', 'dark', 'exceptions', 'switcher', 'shortcuts', 'newtab', 'media', 'youtube', 'blocking', 'stats'];

  function magnetSettings() {
    const { qbitConfig, magnetData } = sobrio.guard;
    const enabled = el('input', { id: 'magnet-enabled', type: 'checkbox', className: 'switch' });
    const address = el('input', { id: 'magnet-server', type: 'url', className: 'text', required: true,
      pattern: String.raw`[hH][tT][tT][pP][sS]:\/\/[^\/@?#]+(?:\/[^?#]*)?`,
      placeholder: 'https://qbit.example.com', spellcheck: false });
    const key = el('input', { id: 'magnet-key', type: 'password', className: 'text', autocomplete: 'off',
      pattern: 'qbt_[A-Za-z0-9]{28}', placeholder: t('newtabNamePlaceholder') });
    const save = el('button', { type: 'submit', textContent: t('magnetSave'), disabled: true });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const form = el('form', { noValidate: true, hidden: true },
      row(enabled.id, 'magnetEnable', [enabled]),
      row(address.id, 'magnetServer', [address]),
      row(key.id, 'magnetKey', [key]),
      el('div', { className: 'adder' }, save), status);

    let consentSupported = false;
    let savedEnabled = false;
    const load = () => Promise.all([chrome.storage.local.get(['qbit', 'magnetEnabled']), chrome.permissions.getAll()])
      .then(([stored, permissions]) => {
        consentSupported = Array.isArray(permissions.data_collection);
        // Older Firefox has no built-in data consent for this optional feature.
        if (!consentSupported && chrome.runtime.getBrowserInfo) return;
        form.hidden = false;
        savedEnabled = stored.magnetEnabled === true
          && (!consentSupported || magnetData(stored.qbit?.key).every((type) => permissions.data_collection.includes(type)));
        enabled.checked = savedEnabled;
        address.value = stored.qbit?.address ?? '';
        key.value = stored.qbit?.key ?? '';
        save.disabled = false;
      }, () => {
        form.hidden = false;
        flash(status, t('magnetFailed'));
      });
    load();
    // A backup brings another server, or the consent is taken back.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && (changes.qbit || changes.magnetEnabled)) load();
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (save.disabled) return;
      const magnetEnabled = enabled.checked;
      key.value = key.value.trim();
      if (magnetEnabled && !form.reportValidity()) return;
      const qbit = qbitConfig(address.value, key.value);
      if (magnetEnabled && !qbit) return flash(status, t('magnetFailed'));
      save.disabled = true;
      try {
        if (magnetEnabled && consentSupported
          && !await chrome.permissions.request({ data_collection: magnetData(qbit.key) })) {
          enabled.checked = savedEnabled;
          return flash(status, t('magnetFailed'));
        }
        await chrome.storage.local.set({ magnetEnabled, qbit });
        savedEnabled = magnetEnabled;
        flash(status, t('magnetSaved'));
      } catch {
        enabled.checked = savedEnabled;
        flash(status, t('magnetFailed'));
      } finally {
        save.disabled = false;
      }
    });
    return form;
  }

  // rows() builds what the panel holds: when it opens or, for the ones nobody sees yet, right after
  // the first frame (apply), since all of them were half of what the page took to show.
  const unbuilt = new Map(); // panel -> rows
  function panel(id, rows) {
    const node = el('section', { className: 'panel', id: `panel-${id}` }, el('h2', { textContent: t(`tab_${id}`) }));
    unbuilt.set(node, rows);
    return node;
  }

  function buildPanel(node) {
    const rows = unbuilt.get(node);
    if (!rows) return;
    unbuilt.delete(node);
    const built = syncs.length;
    node.append(...rows());
    if (applied) repaint(built);
  }

  // Nothing in the panels can be changed until what is saved is on them (apply): until then they show
  // the defaults, and a change would save those over everything.
  const inside = el('div', { className: 'panels', inert: true });

  // Tabs: a list of buttons beside the panels (above them on narrow screens), the open one in
  // the url's hash, arrows to move.
  function tabs(panels) {
    inside.append(...panels);
    const buttons = TABS.map((id) => {
      const button = el('button', { type: 'button', className: 'tab', id: `tab-${id}` },
        sobrio.icons.icon(id === 'blocking' ? 'exceptions' : id, 16), el('span', { textContent: t(`tab_${id}`) }));
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', `panel-${id}`);
      button.addEventListener('click', () => open(id, true));
      return button;
    });
    const nav = el('nav', { className: 'tabs' }, ...buttons);
    nav.setAttribute('role', 'tablist');
    nav.setAttribute('aria-orientation', 'vertical');
    nav.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const index = (TABS.indexOf(current) + step + TABS.length) % TABS.length;
      open(TABS[index], true);
      buttons[index].focus();
    });
    let current = null;
    function open(id, remember) {
      current = id;
      buildPanel(panels[TABS.indexOf(id)]);
      TABS.forEach((tab, i) => {
        buttons[i].setAttribute('aria-selected', String(tab === id));
        buttons[i].tabIndex = tab === id ? 0 : -1;
        panels[i].hidden = tab !== id;
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', `tab-${tab}`);
      });
      if (remember) history.replaceState(null, '', `#${id}`);
      if (applied && id === 'stats') drawStats();
    }
    open(TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'style', false);
    addEventListener('hashchange', () => TABS.includes(location.hash.slice(1)) && open(location.hash.slice(1), false));
    return el('div', { className: 'layout' }, nav, inside);
  }

  // The switcher must keep bookmarks or at least one engine.
  function keepOnePiece(status, path) {
    return (checked) => {
      if (checked) return true;
      const next = structuredClone(settings.switcher);
      const [, key, engine] = path.split('.');
      if (engine) next.engines[engine] = false;
      else next[key] = false;
      if (next.bookmarks || Object.values(next.engines).some(Boolean)) return true;
      flash(status, t('lastPiece'));
      return false;
    };
  }

  // YouTube, in the order of its pages. An option that counts only with another one comes after it,
  // indented, and shows while that one is on.
  function youtubeSettings() {
    const groups = {
      Promos: 'hideSponsored hideMerch hidePremium hideInterruptions',
      Filters: 'cleanFeeds cleanSearch hideMixes hidePlaylists hideMovies hideUpcoming hideLive hideStreamed hideMembers hideCollaborations hideLowViews hideDubbed watchedPercent hideDismissed hideChannels hiddenChannels',
      Feeds: 'limitFeeds listHome listSubscriptions listChannelHeaders gridColumns searchSize fullTitles separateViews hideViewsIcon hideBadges pausePreviews hidePlaceholders',
      Shorts: 'hideShorts watchShorts shortsColumns shortsHover shortsActions shortsRelated shortsMusic shortsRemix shortsNoLoop shortsNoScroll',
      Playback: 'videoQuality stopNext continuePlayback originalAudio stableVolumeOff hideAiChapters noNumberSeek',
      Player: 'classicControls controlsBackground compactPlay ambientOff hideNext hideJumpAhead restoreMini cornerFullscreen seekControls hideSeekIndicator hideWatermark hideEndCards hideEndVideos plainProgress fullscreenControls fullscreenLikes fullscreenActions fullscreenTitle fullscreenMore',
      Watch: 'theater alwaysTheater wideTheater compactTheater theaterHeader restoreWatch hideRelated relatedBelow smallRelated collapseSidebar expandDescription trimMetadata hideInfo hideAiSummary hideAsk hideShare hideComments hideGifs hideChat fullscreenChat hidePrompts snapshot snapshotFormat transcript',
      Navigation: 'hideHome subscriptionsLogo prioritizeSubscriptions guideYouFirst guideYouLinks tidyGuide hideGuideSubscriptions hideCategories hideLatest hideVoice hideCreate hideNotifications nativeTheme plainTitles quietHover',
      Channels: 'channelVideos wideChannel hideChannelBanner pauseChannelTrailer',
      Mobile: 'embedShare embedPause mobileGrid hideOpenApp hideExplore backgroundPlayback',
    };
    const name = (key) => key[0].toUpperCase() + key.slice(1);
    const auto = (value) => [value, t('auto')];
    const plain = (...values) => values.map((value) => [value, String(value)]);
    const said = (what, ...values) => values.map((value) => [value, t(`youtube${what}${name(value)}`)]);
    const choices = {
      watchedPercent: [[0, t('youtubeNever')], ...[1, 25, 50, 75, 80, 85, 90, 95, 100].map((value) => [value, `${value}%`])],
      gridColumns: [auto(0), ...plain(2, 3, 4, 5, 6, 7, 8), ...[1, 2, 3].map((more) => [100 + more, `${t('auto')} + ${more}`])],
      searchSize: [auto('auto'), ...said('Size', 'medium', 'small', 'xsmall')],
      shortsColumns: [auto(0), ...plain(2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)],
      videoQuality: [auto('auto'), ...said('Quality', 'highest'), ...['2160', '1440', '1080', '720', '480', '360', '240', '144'].map((lines) => [lines, `${lines}p`])],
      controlsBackground: [auto('auto'), ...said('Background', 'dark', 'blur', 'transparent')],
      snapshotFormat: [[0, 'PNG'], ...[95, 85, 75].map((quality) => [quality, `JPEG ${quality}%`])],
      nativeTheme: [auto('auto'), ...said('Theme', 'device', 'light', 'dark')],
    };
    const hints = {
      hideSponsored: 'youtubeHideSponsoredHint', hideMixes: 'youtubeHideMixesHint', nativeTheme: 'youtubeNativeThemeHint',
      classicControls: 'youtubeReloadHint', restoreWatch: 'youtubeReloadHint',
    };
    const option = (key) => {
      if (key === 'hiddenChannels') return hiddenChannels();
      const path = `youtube.${key}`;
      const indent = Boolean(YOUTUBE_UNDER[key]);
      const showIf = indent ? () => youtubeCounts(settings.youtube, key) : undefined;
      if (!choices[key]) return switchRow(path, `youtube${name(key)}`, { indent, showIf, hint: hints[key] });
      const node = selectRow(path, `youtube${name(key)}`, () => choices[key].map(([value, label]) => ({ value: String(value), label })), { showIf });
      node.classList.toggle('indent', indent);
      if (hints[key]) node.querySelector('label').append(el('span', { className: 'hint', textContent: t(hints[key]) }));
      return node;
    };
    return Object.entries(groups).map(([group, keys], i) => el('details', { className: 'group', open: i === 0 },
      el('summary', { textContent: t(`youtubeGroup${group}`) }), ...keys.split(' ').map(option)));
  }

  // The channels hidden on YouTube. Its pages change the list too, so background.js makes each change.
  function hiddenChannels() {
    const input = el('input', { className: 'text', placeholder: '@YouTube', spellcheck: false });
    const add = el('button', { type: 'button', textContent: t('add') });
    const status = el('p', { className: 'status' });
    status.setAttribute('role', 'status');
    const channels = el('ul', { className: 'patterns' });
    const change = (path, hide) => chrome.runtime.sendMessage({ sobrio: 'youtube-channels', path, hide });
    const readable = (path) => {
      try {
        return decodeURIComponent(path).replace(/^\/(?=@)/, '');
      } catch {
        return path;
      }
    };
    const submit = () => {
      const path = channelPath(input.value);
      if (!path) return flash(status, t('youtubeInvalidChannel'));
      input.value = '';
      status.textContent = '';
      return change(path, true);
    };
    add.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
    syncs.push(() => {
      const items = settings.youtube.hiddenChannels.map((path) => el('li', {},
        el('span', { textContent: readable(path) }),
        el('button', { type: 'button', textContent: '×', title: t('remove'), onclick: () => change(path, false) })));
      channels.replaceChildren(...(items.length ? items : [el('li', { className: 'empty', textContent: t('emptyList') })]));
    });
    return el('div', { className: 'list' }, el('h3', { textContent: t('youtubeHiddenChannels') }),
      el('p', { className: 'help', textContent: t('youtubeHiddenChannelsHelp') }),
      el('div', { className: 'adder' }, input, add), status, channels);
  }

  function build() {
    const switcherStatus = el('p', { className: 'status' });
    switcherStatus.setAttribute('role', 'status');
    const version = el('span', { className: 'version', textContent: chrome.runtime.getManifest().version });
    const NEWTAB_STYLES = ['editorial', 'suizo', 'maquina', 'libro'];
    const LAYOUTS = ['clasico', 'hora', 'linea', 'apilado', 'esquina', 'analogico'];
    const fontName = (value) => !/[;{}<>\\]/.test(value);
    const panels = [
      panel('style', () => [
        switchRow('css.corners', 'styleCorners', { themeKey: 'corners' }),
        switchRow('css.shadows', 'styleShadows'),
        switchRow('css.blur', 'styleBlur'),
        switchRow('css.animations', 'styleAnimations'),
        switchRow('css.youtubePlayer', 'styleYoutube', { indent: true, dependsOn: 'css.animations' }),
        switchRow('css.smoothScroll', 'styleSmoothScroll'),
        switchRow('css.thinScrollbars', 'styleThinScrollbars'),
        switchRow('css.hideScrollbars', 'styleHideScrollbars'),
        switchRow('css.fixedBackgrounds', 'styleFixedBackgrounds'),
        switchRow('css.underlineLinks', 'styleUnderlineLinks'),
        switchRow('css.selectableText', 'styleSelectableText'),
        switchRow('css.noUppercase', 'styleNoUppercase'),
        switchRow('css.grayscaleMedia', 'styleGrayscaleMedia'),
        switchRow('css.focusRing', 'styleFocusRing'),
        snippetEditor(),
      ]),
      panel('dark', () => [
        switchRow('dark.enabled', 'darkEnabled'),
        switchRow('dark.detect', 'darkDetect', { dependsOn: 'dark.enabled' }),
        rangeRow('dark.brightness', 'darkBrightness', 50, 150, { dependsOn: 'dark.enabled' }),
        rangeRow('dark.contrast', 'darkContrast', 50, 150, { dependsOn: 'dark.enabled' }),
        rangeRow('dark.sepia', 'darkSepia', 0, 100, { dependsOn: 'dark.enabled' }),
        rangeRow('dark.grayscale', 'darkGrayscale', 0, 100, { dependsOn: 'dark.enabled' }),
        colorRow('dark.background', 'darkBackground', 'background', { dependsOn: 'dark.enabled' }),
        colorRow('dark.text', 'darkText', 'text', { dependsOn: 'dark.enabled' }),
        colorRow('dark.selection', 'darkSelection', 'selection', { auto: true, dependsOn: 'dark.enabled' }),
        ...(chrome.theme ? [liveThemeRow()] : []), // Chrome has no theme API
      ]),
      panel('exceptions', () => [
        switchRow('exceptions.local', 'exceptionsLocal', { hint: 'exceptionsLocalHint' }),
        el('p', { className: 'help', textContent: t('exceptionsHelp') }),
        exceptionList('excluded', 'exceptionsExcluded', { help: 'exceptionsExcludedHelp', fallback: DEFAULT_EXCLUDED }),
        exceptionList('cssOff', 'exceptionsCss'),
        exceptionList('darkOff', 'exceptionsDark'),
        exceptionList('animOff', 'exceptionsAnimations', { help: 'exceptionsAnimationsHelp', fallback: DEFAULT_ANIM_OFF }),
      ]),
      panel('switcher', () => [
        selectRow('switcher.precision', 'switcherPrecision', () =>
          ['strict', 'normal', 'loose'].map((value) => ({ value, label: t(`precision_${value}`) }))),
        switchRow('switcher.memory', 'switcherMemory'),
        switchRow('switcher.bookmarks', 'switcherBookmarks', { allow: keepOnePiece(switcherStatus, 'switcher.bookmarks') }),
        selectRow('switcher.defaultEngine', 'switcherDefaultEngine', () =>
          allEngines(settings.switcher).map((engine) => ({ value: engine.id, label: engine.name })),
        { showIf: () => allEngines(settings.switcher).length > 0 }),
        ...ENGINES.map((engine) => {
          const node = switchRow(`switcher.engines.${engine.id}`, 'switcherEngine', {
            indent: true, allow: keepOnePiece(switcherStatus, `switcher.engines.${engine.id}`),
          });
          node.querySelector('label').textContent = engine.name;
          return node;
        }),
        switchRow('switcher.autoSearch', 'switcherAutoSearch'),
        switchRow('switcher.commands', 'switcherCommands', { hint: 'switcherCommandsHint' }),
        ...['dark', 'css', 'exclude', 'pause', 'settings'].map(commandNameRow),
        switchRow('switcher.hints', 'switcherHints'),
        switcherStatus,
        customEngines(),
      ]),
      panel('shortcuts', () => [shortcutsEditor()]),
      panel('newtab', () => [
        selectRow('newtab.layout', 'newtabLayout', () => LAYOUTS.map((value) => ({ value, label: t(`layout_${value}`) }))),
        selectRow('newtab.style', 'newtabStyle', () => [
          ...NEWTAB_STYLES.map((value) => ({ value, label: t(`newtabStyle_${value}`) })),
          ...(theme?.font ? [{ value: 'tema', label: t('newtabStyle_tema') }] : []),
          { value: 'custom', label: t('newtabStyle_custom') },
        ]),
        textRow('newtab.customTimeFont', 'newtabCustomTimeFont', { placeholder: t('fontPlaceholder'), valid: fontName,
          showIf: () => settings.newtab.style === 'custom' }),
        selectRow('newtab.customTimeWeight', 'newtabCustomTimeWeight', () =>
          [100, 200, 300, 400, 500, 600, 700, 800, 900].map((value) => ({ value: String(value), label: String(value) })),
        { showIf: () => settings.newtab.style === 'custom' }),
        textRow('newtab.customDateFont', 'newtabCustomDateFont', { placeholder: t('fontPlaceholder'), valid: fontName,
          showIf: () => settings.newtab.style === 'custom' }),
        selectRow('newtab.clock', 'newtabClock', () => ['auto', '24', '12'].map((value) => ({ value, label: t(`newtabClock_${value}`) }))),
        switchRow('newtab.greeting', 'newtabGreeting'),
        textRow('newtab.name', 'newtabName', { placeholder: t('newtabNamePlaceholder'), showIf: () => settings.newtab.greeting }),
        switchRow('newtab.date', 'newtabDate'),
        switchRow('newtab.time', 'newtabTime'),
        switchRow('newtab.switcher', 'newtabSwitcher'),
        switchRow('newtab.focusPage', 'newtabFocusPage', { hint: 'newtabFocusPageHint' }),
        localesList(),
      ]),
      panel('media', () => [
        switchRow('speed.enabled', 'speedEnabled'),
        rangeRow('speed.speed', 'speedGlobal', 0.25, 4, {
          step: 0.05, format: times, dependsOn: 'speed.enabled',
          extra: [el('span', { className: 'presets' }, ...[1, 1.25, 1.5, 1.75, 2].map((preset) =>
            el('button', { type: 'button', className: 'preset', textContent: times(preset), onclick: () => set('speed.speed', preset) })))],
        }),
        selectRow('speed.step', 'speedStep', () => [0.05, 0.1, 0.25].map((step) => ({ value: String(step), label: times(step) }))),
        switchRow('speed.shortcuts', 'speedShortcuts', { dependsOn: 'speed.enabled' }),
        switchRow('media.pauseAutoplay', 'mediaPauseAutoplay'),
        speedRules(),
        magnetSettings(),
      ]),
      panel('youtube', youtubeSettings),
      panel('blocking', () => [blockingEditor()]),
      panel('stats', () => [statsTable()]),
    ];
    document.querySelector('main').append(
      // The brand's lockup: the isotype, then "sobrio" with its square full stop.
      el('header', {}, el('h1', {}, sobrio.icons.isotype(22),
        el('span', { className: 'wordmark' }, 'sobrio', el('span', { className: 'stop' }))), version),
      el('p', { className: 'tagline', textContent: t('description') }),
      tabs(panels),
      backupBar(),
      el('p', { className: 'footer', textContent: t('optionsFooter') }),
    );
  }

  function paintTheme() {
    const vars = {
      '--bg': theme?.background,
      '--text': theme?.text,
      '--muted': theme?.textMuted,
      '--line-strong': theme?.border,
      '--line': theme?.border && `color-mix(in srgb, ${theme.border} 40%, ${theme.background ?? '#000'})`,
      '--accent': theme?.accent,
      '--font': theme?.font && `${theme.font}, system-ui, sans-serif`,
    };
    setVariables(vars);
    document.documentElement.style.colorScheme = theme?.scheme ?? '';
    setVariables(cornerVariables());
  }

  function setVariables(vars) {
    for (const [name, value] of Object.entries(vars)) {
      if (value) document.documentElement.style.setProperty(name, value);
      else document.documentElement.style.removeProperty(name);
    }
  }

  // Round corners when the theme asks for them, in the curve it gives (settings.roundCorners):
  // each one an image in the colors already painted, one per state. Square, all removed.
  const CORNER_NAMES = ['--r-small', '--sq-line', '--sq-line-soft', '--sq-accent', '--sq-on', '--sq-knob', '--sq-knob-on',
    '--sq-thumb', '--sq-clip', '--sq-clip-inner'];
  let probe = null;
  function cornerVariables() {
    const corners = roundCorners(theme);
    document.documentElement.classList.toggle('round', Boolean(corners));
    if (!corners) return Object.fromEntries(CORNER_NAMES.map((name) => [name, undefined]));
    // The page's own colors, resolved (--line is a color-mix): an image cannot read a variable.
    probe ??= document.documentElement.appendChild(el('span', { hidden: true }));
    const color = (name) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const { small: r, power: n } = corners;
    const line = color('--line-strong');
    const accent = color('--accent');
    return {
      '--r-small': `${r}px`,
      '--sq-line': squircleBorder(r, n, { stroke: line }),
      '--sq-line-soft': squircleBorder(r, n, { stroke: color('--line') }),
      '--sq-accent': squircleBorder(r, n, { stroke: accent }),
      '--sq-on': squircleBorder(r, n, { fill: accent, stroke: accent }),
      // The switch's knob sits 3px inside it, so its corners are 3px tighter.
      '--sq-knob': squircleBorder(Math.max(1, r - 3), n, { fill: color('--muted') }),
      '--sq-knob-on': squircleBorder(Math.max(1, r - 3), n, { fill: color('--bg') }),
      '--sq-thumb': squircleBorder(Math.max(1, r / 2), n, { fill: color('--text') }),
      '--sq-clip': squircleClip(r, n),
      '--sq-clip-inner': squircleClip(Math.max(1, r - 1), n),
    };
  }

  function apply(stored) {
    settings = mergeSettings(stored.settings);
    theme = stored.theme ?? null;
    const array = (value) => (Array.isArray(value) ? value.filter((p) => typeof p === 'string') : []);
    lists = {
      excluded: array(excludedList(stored)),
      cssOff: array(stored.cssOff),
      darkOff: array(stored.darkOff),
      animOff: Array.isArray(stored.animOff) ? array(stored.animOff) : DEFAULT_ANIM_OFF,
    };
    blockRules = sobrio.blocking.rules(stored.blockRules);
    stats = readStats(stored);
    paintTheme();
    repaint();
    if (applied) return;
    applied = true;
    inside.inert = false;
    requestAnimationFrame(() => setTimeout(() => [...unbuilt.keys()].forEach(buildPanel)));
  }

  document.title = `sobrio · ${t('settingsTitle')}`;
  const stored = chrome.storage.local.get(KEYS); // asked for first: it comes while the page is built
  build();
  stored.then(apply);
  // Every change comes back here, the ones made here too. An answer asked for before the last of those
  // would undo it on the page, and the next one would save that: it is asked for again.
  let asked = 0;
  async function follow() {
    const [mine, before] = [++asked, made];
    const now = await chrome.storage.local.get(KEYS);
    if (mine !== asked) return; // a later one is on its way
    if (made === before) apply(now);
    else follow();
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && KEYS.some((key) => changes[key])) follow();
  });
})();

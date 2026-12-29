// Keep network rules in step with the local clock and serialize changes with pass grants.
(() => {
  const blocking = sobrio.blocking;
  const network = chrome.declarativeNetRequest;
  const alarm = 'site-blocking';
  const blockedPage = chrome.runtime.getURL('blocked.html') + '#\\1';
  const hostFilter = '^https?://(?:[^/?#]*@)?([^/:?#]+).*$';
  const keys = ['blockRules', 'blockPasses'];
  // True once the browser has no rule nor alarm of ours left, and nothing to ask it. In Firefox, just
  // asking for the rules makes it check every request it makes against them until it closes.
  const IDLE = 'blockingIdle';
  let working = Promise.resolve();
  let timer;

  function queue(work) {
    const task = working.then(work);
    working = task.catch((error) => console.warn('sobrio: site blocking', error));
    return task;
  }

  async function read() {
    const stored = await chrome.storage.local.get([...keys, IDLE]);
    return { rules: blocking.rules(stored.blockRules), passes: stored.blockPasses ?? {}, idle: stored[IDLE] === true };
  }

  async function reconcile({ rules, passes, idle }) {
    if (idle) {
      if (!rules.length) return;
      await chrome.storage.local.remove(IDLE);
    }
    const now = Date.now();
    let next = Infinity;
    const domains = [];
    for (const rule of rules) {
      const until = blocking.passUntil(rule, passes, now);
      if (!until && blocking.scheduled(rule, new Date(now))) domains.push(...rule.domains);
      next = Math.min(next, blocking.nextCheck(rule, now, until));
    }

    const old = await network.getDynamicRules();
    const active = old.find(({ id }) => id === 1);
    if ((active?.condition.requestDomains ?? []).join() !== domains.join() ||
        (active && active.action.redirect?.regexSubstitution !== blockedPage)) {
      await network.updateDynamicRules({
        removeRuleIds: [1, 2],
        addRules: domains.length ? [
          { id: 1, action: { type: 'redirect', redirect: { regexSubstitution: blockedPage } },
            condition: { regexFilter: hostFilter, requestDomains: domains, resourceTypes: ['main_frame'] } },
          { id: 2, action: { type: 'block' }, condition: { requestDomains: domains, resourceTypes: ['sub_frame'] } },
        ] : [],
      });
    }

    clearTimeout(timer);
    if (Number.isFinite(next)) {
      // A live background can hit a short pass deadline even if alarms are batched.
      timer = setTimeout(refresh, Math.max(0, next - Date.now()));
      await chrome.alarms.create(alarm, { when: next });
    } else { // no rules: each one has a next check
      await chrome.alarms.clear(alarm);
      await chrome.storage.local.set({ [IDLE]: true });
    }
  }

  function refresh() {
    queue(async () => reconcile(await read())).catch(() => {});
  }

  async function grant(host, seconds, onlyWhenBlocked = false) {
    return queue(async () => {
      const state = await read();
      const rule = blocking.forHost(state.rules, host);
      if (!rule) return { status: 'missing' };
      const now = Date.now();
      const needsPass = blocking.scheduled(rule, new Date(now)) && !blocking.passUntil(rule, state.passes, now);
      if (onlyWhenBlocked && !needsPass) return { status: 'ok' };
      if (!Number.isInteger(seconds) || seconds < 1 || seconds > rule.max) return { status: 'limit', max: rule.max };
      if (needsPass) {
        state.passes = Object.fromEntries(state.rules
          .filter((item) => blocking.passUntil(item, state.passes, now))
          .map((item) => [item.id, state.passes[item.id]]));
        state.passes[rule.id] = { until: now + seconds * 1000 };
        await chrome.storage.local.set({ blockPasses: state.passes });
      }
      await reconcile(state);
      return { status: 'ok' };
    });
  }

  async function change(raw, remove) {
    return queue(async () => {
      const state = await read();
      const rule = remove ? null : blocking.normalize(raw);
      const id = remove ? raw : rule?.id;
      if (!id) return false;
      const others = state.rules.filter((item) => item.id !== id);
      if (rule && (others.length >= blocking.MAX_RULES || others.some((item) => blocking.overlaps(item, rule)))) return false;
      state.rules = rule ? [...others, rule] : others;
      const passes = { ...state.passes };
      delete passes[id];
      state.passes = passes;
      await chrome.storage.local.set({ blockRules: state.rules, blockPasses: passes });
      await reconcile(state);
      return true;
    });
  }

  chrome.alarms.onAlarm.addListener(({ name }) => { if (name === alarm) refresh(); });
  chrome.runtime.onStartup.addListener(refresh);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && keys.some((key) => changes[key])) refresh();
  });
  refresh();

  sobrio.blockingBackground = { grant, change };
})();

// The switcher's memory: how often and how lately each bookmark was opened from it, and the
// weight that gives it in the search. Pure; the background stores it as storage.local.memory, one
// JSON text: every frame of every tab receives each change of storage, old value and new, and 2,000
// pages cost each of them 4 ms as objects and 1.3 as a text (Firefox).
(() => {
  const DAY = 24 * 3600 * 1000;

  // The memory, from what is stored: the text in `memory` or, until there is one, the object that the
  // versions up to 0.8.2 kept in `stats`. That one stays as they left it, for who goes back to them.
  function fromStorage({ memory, stats } = {}) {
    let found = stats;
    try {
      if (typeof memory === 'string') found = JSON.parse(memory);
    } catch {}
    return found && typeof found === 'object' ? found : {};
  }

  function weightOf(entry, now = Date.now()) {
    if (!entry?.count) return 0;
    const age = now - (entry.last ?? 0);
    const recency = age < DAY ? 1 : age < 7 * DAY ? 0.8 : age < 30 * DAY ? 0.5 : 0.3;
    return Math.log2(1 + entry.count) * recency;
  }

  // Added to a bookmark's search score: enough to settle close calls, never to beat a title
  // match with a url-only one.
  const boostOf = (entry, now) => Math.min(40, 8 * weightOf(entry, now));

  function recordOpen(stats, url, title, now = Date.now()) {
    const previous = stats?.[url];
    return { ...stats, [url]: { count: (previous?.count ?? 0) + 1, last: now, title: title || previous?.title || '' } };
  }

  function pruneStats(stats, max = 2000, now = Date.now()) {
    const entries = Object.entries(stats);
    if (entries.length <= max) return stats;
    entries.sort(([, a], [, b]) => weightOf(b, now) - weightOf(a, now) || b.last - a.last);
    return Object.fromEntries(entries.slice(0, max));
  }

  const api = { fromStorage, weightOf, boostOf, recordOpen, pruneStats };
  globalThis.sobrio = globalThis.sobrio || {};
  globalThis.sobrio.stats = api;
  if (typeof module === 'object') module.exports = api;
})();

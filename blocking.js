(() => {
  const MAX_SECONDS = 86400;
  const MAX_RULES = 100;
  const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

  function duration(text) {
    const parts = /^(\d{1,6})(['"]?)$/.exec(text.trim());
    if (!parts) return null;
    const seconds = Number(parts[1]) * (parts[2] === '"' ? 1 : 60);
    return seconds > 0 && seconds <= MAX_SECONDS ? seconds : null;
  }

  function command(query) {
    const parts = /^(.+)\$\s*(\d{1,6}['"]?|comments)$/i.exec(query.trim());
    if (!parts) return null;
    if (parts[2].toLowerCase() === 'comments') return { title: parts[1].trim(), seconds: 300, comments: true };
    const seconds = duration(parts[2]);
    return { title: parts[1].trim(), seconds };
  }

  function domain(text) {
    if (typeof text !== 'string' || !/^[\p{L}\p{N}.-]+$/u.test(text)) return '';
    try {
      const host = new URL('https://' + text.toLowerCase()).hostname.replace(/\.$/, '');
      if (!host.includes('.')) return '';
      return host.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ? host : '';
    } catch {
      return '';
    }
  }

  function includes(host, target) {
    return host === target || host.endsWith('.' + target);
  }

  function normalize(rule) {
    if (!rule || typeof rule.id !== 'string' || !/^[a-f0-9-]{36}$/.test(rule.id)) return null;
    if (!Array.isArray(rule.domains) || !Array.isArray(rule.days)) return null;
    const domains = [...new Set(rule.domains.map(domain))];
    const days = [...new Set(rule.days)];
    if (!domains.length || domains.length > 30 || domains.includes('') || !days.length ||
        !days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) ||
        !Number.isInteger(rule.max) || rule.max < 1 || rule.max > MAX_SECONDS) return null;
    const hours = rule.hours;
    if (hours != null && (!Array.isArray(hours) || hours.length !== 2 ||
        !hours.every((time) => typeof time === 'string' && TIME.test(time)) || hours[0] === hours[1])) return null;
    return { id: rule.id, domains, days, max: rule.max, hours: hours ?? null };
  }

  function overlaps(a, b) {
    return a.domains.some((host) => b.domains.some((target) => includes(host, target) || includes(target, host)));
  }

  function rules(value) {
    const clean = [];
    if (!Array.isArray(value)) return clean;
    for (const item of value.slice(0, MAX_RULES)) {
      const rule = normalize(item);
      if (rule && !clean.some((other) => other.id === rule.id || overlaps(other, rule))) clean.push(rule);
    }
    return clean;
  }

  function scheduled(rule, date) {
    const day = date.getDay();
    if (!rule.hours) return rule.days.includes(day);
    const time = date.toTimeString().slice(0, 5);
    const [start, end] = rule.hours;
    if (start < end) return rule.days.includes(day) && time >= start && time < end;
    return (rule.days.includes(day) && time >= start) || (rule.days.includes((day + 6) % 7) && time < end);
  }

  function passUntil(rule, passes, now) {
    return validExpiry(rule, passes?.[rule.id]?.until, now);
  }

  function validExpiry(rule, until, now) {
    return Number.isSafeInteger(until) && until > now && until <= now + rule.max * 1000 ? until : 0;
  }

  function nextCheck(rule, now, until) {
    const date = new Date(now);
    // Check at the next wall-clock hour or at an edge within this hour.
    const minute = date.getMinutes();
    const elapsed = minute * 60000 + date.getSeconds() * 1000 + date.getMilliseconds();
    let at = Math.min(until || Infinity, now + 3600000 - elapsed);
    for (const time of rule.hours ?? []) {
      const [hour, edgeMinute] = time.split(':').map(Number);
      if (hour === date.getHours() && edgeMinute > minute) {
        at = Math.min(at, now + edgeMinute * 60000 - elapsed);
      }
    }
    return at;
  }

  function reopens(rule, now) {
    if (!rule.hours && rule.days.length === 7) return null;
    // A weekly schedule repeats within eight local days, including a clock change.
    const end = now + 8 * 86400000;
    let at = now;
    while (at < end && scheduled(rule, new Date(at))) at = nextCheck(rule, at);
    return at < end ? at : null;
  }

  function forHost(list, host) {
    const canonical = host.toLowerCase().replace(/\.$/, '');
    return list.find((rule) => rule.domains.some((target) => includes(canonical, target)));
  }

  function format(seconds) {
    return seconds % 60 ? seconds + '"' : seconds / 60 + "'";
  }

  const api = { MAX_RULES, duration, command, normalize, overlaps, rules, scheduled, passUntil, validExpiry, nextCheck, reopens, forHost, format };
  (globalThis.sobrio ??= {}).blocking = api;
  if (typeof module !== 'undefined') module.exports = api;
})();

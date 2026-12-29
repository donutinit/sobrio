// Open tabs follow the same deadlines as future navigations, including after a suspended tab resumes.
(() => {
  if (!['http:', 'https:'].includes(location.protocol)) return;
  const { blocking } = sobrio;
  const root = document.documentElement;
  const top = window === window.top;
  let rule, expiry, timer, cover, detail, style;
  const pause = (event) => event.target.pause?.();

  function render() {
    clearTimeout(timer);
    const now = Date.now();
    const until = rule && blocking.validExpiry(rule, expiry, now);
    const blocked = rule && !until && blocking.scheduled(rule, new Date(now));
    // Top documents apply grayscale to their entire viewport, including embedded media.
    const css = blocked ? 'html > :not(sobrio-blocked, sobrio-switcher) { display: none !important; }' :
      until ? 'html:root { filter: grayscale(1) !important; }' : '';
    if (css && !style) {
      style = document.createElement('style');
      style.className = 'darkreader'; // Leave this sheet alone when recoloring the site.
      root.append(style);
    }
    if (style && style.textContent !== css) style.textContent = css;

    if (blocked && !cover) {
      cover = document.createElement('sobrio-blocked');
      cover.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483646!important';
      const shadow = cover.attachShadow({ mode: 'closed' });
      const panel = document.createElement('main');
      panel.style.cssText = 'box-sizing:border-box;height:100%;display:grid;place-content:center;text-align:center;padding:2rem;background:Canvas;color:CanvasText;font:1rem system-ui;color-scheme:light dark';
      const heading = document.createElement('h1');
      heading.textContent = chrome.i18n.getMessage('blockSite');
      detail = document.createElement('p');
      panel.append(heading, detail);
      if (top) {
        const button = document.createElement('button');
        button.textContent = chrome.i18n.getMessage('commandOpen');
        button.addEventListener('click', (event) => { if (event.isTrusted) sobrio.toggleSwitcher?.(); });
        panel.append(button);
      }
      shadow.append(panel);
      root.append(cover);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      document.querySelectorAll('video, audio').forEach((media) => media.pause());
      document.addEventListener('play', pause, true);
    } else if (!blocked && cover) {
      cover.remove();
      cover = detail = null;
      document.removeEventListener('play', pause, true);
    }
    if (detail) {
      const opens = blocking.reopens(rule, now);
      detail.textContent = opens ? `${location.hostname} · ${new Date(opens).toLocaleString()}` : location.hostname;
    }
    if (rule) timer = setTimeout(render, blocking.nextCheck(rule, now, until) - now);
  }

  // Reuse page.js's per-frame storage read. A frame without a rule, nearly all of them, has no
  // deadline to follow: the clock is only checked again on these events once there has been one.
  let following = false;
  sobrio.onSettings((settings, stored) => {
    const next = stored?.blockRules?.length ? blocking.forHost(blocking.rules(stored.blockRules), location.hostname) : undefined;
    const nextExpiry = stored?.blockPasses?.[next?.id]?.until;
    if (JSON.stringify(rule) === JSON.stringify(next) && expiry === nextExpiry) return;
    rule = next;
    expiry = nextExpiry;
    if (!following) {
      following = true;
      addEventListener('pageshow', render);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
    }
    render();
  });
})();

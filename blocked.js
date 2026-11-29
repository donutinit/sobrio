(() => {
  if (window !== window.top) return;
  document.title = document.querySelector('h1').textContent = chrome.i18n.getMessage('blockSite');
  document.querySelector('main').hidden = false;
  const site = document.querySelector('#site');
  const hostname = location.hash.slice(1);
  const { blocking } = sobrio;
  if (hostname) {
    chrome.storage.local.get('blockRules').then(({ blockRules }) => {
      const rule = blocking.forHost(blocking.rules(blockRules), hostname);
      if (!rule) return;
      const until = blocking.reopens(rule, Date.now());
      site.textContent = until && until > Date.now() ? `${hostname} · ${new Date(until).toLocaleString()}` : hostname;
      site.hidden = false;
    });
  }
  const host = document.querySelector('#switcher');
  const button = document.querySelector('button');
  button.textContent = chrome.i18n.getMessage('commandOpen');
  const shadow = host.attachShadow({ mode: 'closed' });
  const close = () => { host.hidden = true; button.hidden = false; };
  const switcher = sobrio.mountSwitcher(shadow, { layout: 'inline', hostname: '', close });
  shadow.addEventListener('keydown', switcher.onKey);
  close();
  button.addEventListener('click', () => {
    button.hidden = true;
    host.hidden = false;
    switcher.focus();
  });
})();

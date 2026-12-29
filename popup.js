// The toolbar button, and pages where nothing can be injected (about:, chrome://, the stores),
// get the switcher here. pz, px and pe act on the site of the active tab.
sobrio.warmSwitcher(); // what it shows, asked for along with the tab
chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  const hostname = sobrio.match.siteHost(tab?.url);
  const { onKey } = sobrio.mountSwitcher(document.body, { layout: 'popup', hostname, close: () => window.close() });
  document.addEventListener('keydown', onKey);
});

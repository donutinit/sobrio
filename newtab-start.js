// The new tab's first script, ahead of the stylesheets: what takes a trip to the browser is asked for
// while the rest loads.
// The page the browser opens most often gives its place to another like it, with ?focus (takeFocus).
// The other scripts held back the answers that decide it, so they wait in a <template>, and run in the
// page that stays.
(() => {
  // What the new tab needs of storage: one text the background keeps for every page (storePage).
  // The first time, before there is one, the keys themselves.
  const stored = chrome.storage.local.get('page').then(({ page }) => {
    try {
      return JSON.parse(page);
    } catch {
      return chrome.storage.local.get(['settings', 'theme', 'darkPause']);
    }
  });
  // newtab.js draws with it. The other scripts hear of the settings as in a page, where page.js tells.
  const listeners = [];
  globalThis.sobrio = globalThis.sobrio || {};
  sobrio.newtab = { stored, listeners };
  sobrio.onSettings = (listener) => listeners.push(listener);
  document.title = chrome.i18n.getMessage('newTab');

  // The fonts of each style that comes with its own. Asked for now, not when the first text is laid
  // out in them, so that text does not show in another font first.
  const FONTS = new Map([
    ['editorial', ['instrument-serif-latin-400-normal', 'inter-latin-wght-normal']],
    ['suizo', ['inter-latin-wght-normal']],
    ['maquina', ['ibm-plex-mono-latin-300-normal', 'ibm-plex-mono-latin-400-normal']],
    ['libro', ['eb-garamond-latin-wght-normal']],
  ]);
  const askFonts = ({ settings }) => {
    for (const name of FONTS.get(settings?.newtab?.style ?? 'editorial') ?? []) {
      document.head.append(Object.assign(document.createElement('link'), {
        rel: 'preload', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous', href: `fonts/${name}.woff2`,
      }));
    }
  };

  // Browsers keep the focus in the address bar on a new tab, and nothing a page or an extension
  // does moves it: not focus(), not loading the tab again. Only a tab an extension creates with
  // another address starts with the page focused (New Tab Override does the same). So with
  // focusPage this tab gives its place to a new one with ?focus: same window, position and
  // group. The address bar then shows its address, except in Firefox, which leaves it empty on the
  // new tab whatever comes after the ?. With another file it would show there too.
  async function takeFocus() {
    if (history.length > 1) return false; // reached from another page (the home button): keep its history
    const [{ settings }, tab] = await Promise.all([stored, chrome.tabs.getCurrent()]);
    if (settings?.newtab?.focusPage === false) return false; // on unless turned off, as mergeSettings reads it
    if (!tab?.active) return false; // in the background there is no focus to take
    // Opening a tab in a Firefox container needs the cookies permission: a container tab keeps
    // its container and the address bar its focus. Private windows need nothing.
    if (tab.cookieStoreId && !['firefox-default', 'firefox-private'].includes(tab.cookieStoreId)) return false;
    const created = await chrome.tabs.create({
      url: chrome.runtime.getURL('newtab.html?focus'),
      windowId: tab.windowId,
      index: tab.index,
      active: true,
      ...(tab.openerTabId != null && { openerTabId: tab.openerTabId }),
    });
    if (tab.groupId !== undefined && tab.groupId !== -1 && chrome.tabs.group) {
      await chrome.tabs.group({ groupId: tab.groupId, tabIds: created.id }).catch(() => {});
    }
    await chrome.tabs.remove(tab.id);
    return true;
  }

  // The page's other scripts go in, to run in their order.
  function run() {
    const scripts = document.importNode(document.querySelector('template').content, true);
    for (const script of scripts.children) script.async = false;
    document.body.append(scripts);
  }

  if (new URLSearchParams(location.search).has('focus')) {
    stored.then(askFonts);
    document.addEventListener('DOMContentLoaded', run);
    return;
  }

  takeFocus().catch((error) => {
    console.warn('sobrio: cannot take the focus', error);
    return false;
  }).then((replaced) => {
    if (replaced) return;
    stored.then(askFonts);
    // Put in before the load event they would delay it, and Firefox paints nothing until then.
    if (document.readyState === 'complete') run();
    else addEventListener('load', run);
  });
})();

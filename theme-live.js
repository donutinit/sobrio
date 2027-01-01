// The theme, live. userContent.css is read only when the browser starts; a program on this computer
// (the native messaging host sobrio.theme, which dot installs) sends the theme as sobrio connects and
// again each time it changes: { hook: the --sobrio-* variables, browser: { colors, properties } }.
// sobrio sends it nothing. Firefox only, in its background page: Chrome has no theme API. The open port
// keeps that page awake. One that closes (no such program, or it ended) is opened again the next time
// the background starts.
(() => {
  const NATIVE = 'nativeMessaging';
  let port = null;
  let followed = Promise.resolve(); // the last theme, once it is in storage

  // async: Firefox refuses a theme with a value of the wrong type by throwing right here, not with a
  // rejection.
  const paintBrowser = async ({ colors, properties }) => chrome.theme.update({ colors, properties });

  function connect() {
    if (port) return;
    port = chrome.runtime.connectNative('sobrio.theme');
    port.onMessage.addListener(({ hook, browser }) => {
      // Each on its own: the websites follow even when the browser does not take its colors.
      paintBrowser(browser).catch((error) => console.warn('sobrio: the browser did not take the theme', error));
      followed = followTheme((name) => hook[name], true);
    });
    port.onDisconnect.addListener(({ error }) => {
      port = null;
      if (error) console.warn('sobrio: the program of the live theme closed', error);
    });
  }

  chrome.permissions.onAdded.addListener(({ permissions }) => {
    if (permissions?.includes(NATIVE)) connect();
  });
  chrome.permissions.onRemoved.addListener(async ({ permissions }) => {
    if (!permissions?.includes(NATIVE)) return;
    port?.disconnect();
    port = null;
    chrome.theme.reset();
    await followed;
    await chrome.storage.session.remove('liveTheme');
    readTheme();
  });
  chrome.permissions.contains({ permissions: [NATIVE] }).then((given) => given && connect())
    .catch((error) => console.warn('sobrio: cannot connect the live theme', error));
})();

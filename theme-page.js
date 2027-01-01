// The live theme (theme-live.js) in sobrio's own pages. Their styles read the --sobrio-* variables from
// the first frame, and userContent.css still has the ones the browser started with: these go over them.
(() => {
  const { style } = document.documentElement;
  let set = [];

  // The theme as settings.parseThemeHook left it: textMuted is --sobrio-text-muted.
  function paint(theme) {
    for (const name of set) style.removeProperty(name);
    set = Object.entries(theme ?? {}).map(([key, value]) => {
      const name = `--sobrio-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
      style.setProperty(name, value);
      return name;
    });
  }

  chrome.storage.session.get('liveTheme').then(({ liveTheme }) => paint(liveTheme));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'session' && changes.liveTheme) paint(changes.liveTheme.newValue);
  });
})();

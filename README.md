<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.png">
    <img src="docs/brand/banner-light.png" alt="sobrio. An opinionated extension on how the web should look and how a browser should feel.">
  </picture>
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> ·
  <a href="#settings">Settings</a> ·
  <a href="#install">Install</a> ·
  <a href="#development">Development</a>
</p>

<p align="center"><sub>
  <b>English</b> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.nl.md">Nederlands</a> ·
  <a href="README.sv.md">Svenska</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.cs.md">Čeština</a> ·
  <a href="README.hu.md">Magyar</a> ·
  <a href="README.ro.md">Română</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.uk.md">Українська</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.vi.md">Tiếng Việt</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</sub></p>

sobrio takes one small part of [Stylus](https://github.com/openstyles/stylus), [Dark Reader](https://github.com/darkreader/darkreader), [Search Bookmarks, History and Tabs](https://github.com/Fannon/search-bookmarks-history-and-tabs), [Tabliss](https://github.com/joelshepherd/tabliss) and [Global Speed](https://github.com/polywock/globalSpeed). One extension for Firefox, LibreWolf and Chrome, two colors, and no rounded corners.

![The switcher open over Wikipedia, which sobrio turned black: typing "ru" lists Rust bookmarks with the matched letters in bold.](docs/screens/switcher.png)

## What it does

### One stylesheet, everywhere

No rounded corners, shadows, text shadows or blur. Animations and transitions cut to nothing, except in YouTube's player. No scrollbars, no smooth scrolling, backgrounds that scroll with the page. Links underlined, any text selectable, no capitals forced by CSS.

Each piece is a switch in the settings (thin scrollbars instead of none, too), and two more start off: images and video in grayscale, and a visible focus ring. Below them, a box for your own CSS (up to 50,000 characters), in a sheet of its own after sobrio's on every site, so an `@import` at its top works.

### Black, smartly

![Wikipedia's article on typography: the left half as the site draws it, white, and the right half with sobrio, black.](docs/screens/wikipedia.png)

Dark Reader's dynamic engine turns every site black (`#000`), color by color. Sites that already have a dark theme of their own keep it. Brightness, contrast, sepia, grayscale and the colors are in the settings; there are no schedules.

### A switcher

<kbd>Ctrl</kbd>+<kbd>Space</kbd> opens a box in the middle of the page, like Obsidian's quick switcher. Type to search your bookmarks; how fuzzy is a setting (strict, normal or loose). If nothing matches, <kbd>Enter</kbd> searches the web instead. <kbd>Tab</kbd> cycles through Google, DuckDuckGo, YouTube, Wikipedia, GitHub and your own engines (any address with `%s`, like a SearXNG instance); the default engine comes first. Any of those pieces can be turned off.

It remembers what you open from it: a bookmark you open often, and lately, climbs in the results. The Stats tab in the settings shows how many times each page was opened and its weight, and resets one or all.

| Key | |
|---|---|
| <kbd>↓</kbd> <kbd>Ctrl</kbd>+<kbd>J</kbd> / <kbd>↑</kbd> <kbd>Ctrl</kbd>+<kbd>K</kbd> | move |
| <kbd>Enter</kbd> | open here |
| <kbd>Ctrl</kbd>/<kbd>Alt</kbd>+<kbd>Enter</kbd> | open in a new tab |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | next / previous engine |
| <kbd>Esc</kbd> | close |

Five commands, typed in the switcher. They work from the toolbar button too, on the site of the active tab, and their words are yours to change in Settings › Switcher:

| Command | |
|---|---|
| `pz` | dark mode on or off for the current site |
| `px` | the stylesheet on or off for the current site |
| `pe` | exclude the current site: it loads as if sobrio were not there, until you type `pe` again |
| `pd` | dark mode and the stylesheet off everywhere for 3 minutes, then back on by themselves; a number right after it sets the minutes (`pd15`, from 1 to 999), and `pd` during a pause ends it |
| `settings` | the settings (`options` works too) |

### A new tab

![The six layouts of the new tab: classic, just the time, one line, stacked, corner and analog.](docs/screens/layouts.png)

The date and the time, set with care, and the switcher under them. Six layouts: classic, just the time, one line, stacked (hours over minutes), corner and a minimal analog clock. Four typographic styles: Editorial (Instrument Serif and Inter), Swiss (Inter), Machine (IBM Plex Mono) and Book (EB Garamond), or fonts of your own installed on the machine. An optional greeting with your name. Give it a list of languages and every new tab says the date in one of them, at random. In Firefox and LibreWolf the new tab is also the home page: the browser starts on it, and so does every new window.

Browsers keep the focus in the address bar on a new tab, and no extension can take it from there. So that you can type into the switcher right away, the tab is replaced by a new one in the same place, which starts with the page focused; the address bar then shows the page's address instead of staying empty. In a Firefox container tab it stays as it is. Turn off *Take the focus from the address bar* to keep the browser's way.

### A quieter YouTube

Settings › YouTube has ten groups of options, and many of them start on: no Shorts, no ads in the feeds, a theater mode over black, 1440p. Turn off the ones you do not want.

Hide Shorts, or open them in the regular player. With Hide Shorts on, the Shorts feed opens Subscriptions; turn on the regular player option as well to watch a single Short from a direct link. With Hide the Home feed on, opening YouTube lands on Subscriptions, and the Home button still opens the full feed. The logo can open Subscriptions too.

Filters take out Mixes, playlists, movies, upcoming, live or past streams, and videos for members only, dubbed by a machine, with few views or already watched. Each video's menu can get a *Hide channel* entry, and the list in the settings brings a channel back. Separate switches hide sponsored videos, Premium offers, shopping, related videos, end cards, the suggestions at the end, extra suggestions in search, comments, live chat and inline previews.

Show full titles, see Home and Subscriptions as a list or in the columns you want, cap them at 16 videos (four columns on wide screens), pick the size of the thumbnails in search and clean up the sidebar.

In the player, set the video quality, the original audio instead of a dub, autoplay off, YouTube's previous controls or a theater mode that centers the video over black with only the search bar above it, and add buttons to save a frame or the transcript. Descriptions can open by themselves. YouTube's previous player and its theme need the page to load again.

When comments are hidden, type `yt$comments` in the switcher to show them for five minutes, using the title of your YouTube bookmark in place of `yt`. Live chat and its replays have a switch of their own. What you turn on also applies during a temporary pass to a blocked site.

YouTube serves different pages by device, language and account, so an option only does something where YouTube shows what it changes.

Thanks to [Control Panel for YouTube](https://github.com/insin/control-panel-for-youtube) and its creator, insin, for inspiring these controls.

### Media speed

Every video and audio plays at the speed you set, or at a site's own rule. <kbd>]</kbd> faster, <kbd>[</kbd> slower, <kbd>\\</kbd> back to 1×. Anything from 0.91× to 1.09× is just 1×. If you change the speed with a site's own controls, sobrio leaves it alone on that page. Optionally, video and audio that start playing sound before you touch the page are paused; muted ones play on.

In Settings › Media, you can send clicked magnet links to your own qBittorrent server over HTTPS. The API key stays out of backups.

### Shortcuts of your own

Record a key combination in the settings and pick what it does: open the switcher, search in an engine (or search the selected text), toggle dark mode or the stylesheet on the site, dark mode everywhere, open an address here or in a new tab, set the media speed, copy the page's link without tracking parameters (`utm_*`, `fbclid`, `gclid` and friends), or open the settings. They need <kbd>Ctrl</kbd>, <kbd>Alt</kbd> or <kbd>Meta</kbd>, or a function key. They also work with the focus inside an embedded frame (Google Docs, a video player), and always act on the site in the address bar.

## Settings

![The settings, on the Style tab: a list of switches beside the tabs Style, Dark mode, Exceptions, Switcher, Shortcuts, New tab, Media and Stats.](docs/screens/settings.png)

`settings` in the switcher, or the extension's preferences in `about:addons` / `chrome://extensions`. One tab per part: Style, Dark mode, Exceptions, Switcher, Shortcuts, New tab, Media, YouTube, Site blocking and Stats. Every change saves itself and applies to open tabs right away.

A backup at the bottom of every tab saves everything (settings, exceptions, shortcuts and the switcher's memory) to a file, and restores it in another browser. The welcome guide, which opens once on install, is there too.

Local addresses (`localhost`, `127.0.0.1`, `192.168.x`, `.local` names and the rest of your machine or network, on any port) are excluded by default, so your own work shows as it is. So are the files you open from your disk, and a PDF or an image opened on its own from any site. A switch at the top of the Exceptions tab changes that.

Exceptions take sites as `example.com` (that site only) or `*.example.com` (the site and its subdomains). The first list, the one `pe` fills, excludes a site from everything sobrio does to a page: no dark mode, no stylesheet, no YouTube controls, no media speed, no shortcuts, no magnet links. Only the switcher, when you open it, and your blocked sites still work there. It starts with `*.songsterr.com` and `*.vondiego.com`; take them out if you want. Two more lists leave out only the stylesheet or only dark mode. The last one keeps a site's own animations and transitions while the rest of the stylesheet applies; it starts with `chatgpt.com`, whose view drifts while it writes if its animations are cut.

### Theme it from `userContent.css`

In Firefox and LibreWolf, sobrio reads these variables from `userContent.css` (with `toolkit.legacyUserProfileCustomizations.stylesheets` on) and uses them for dark mode, the switcher, the settings and the new tab. They win over the colors in the settings. The `@-moz-document` rule keeps them on extension pages only: no website sees them.

```css
@-moz-document url-prefix("moz-extension://") {
  :root {
    --sobrio-scheme: dark;          /* or light: websites take this paper and ink */
    --sobrio-background: #07090f;   /* dark mode, switcher and new tab background */
    --sobrio-text: #edf1ff;         /* on websites, its lightness only: text stays gray */
    --sobrio-text-muted: #7c86a0;
    --sobrio-selection: #171d2b;    /* the selected row, and selected text */
    --sobrio-border: #4a5470;
    --sobrio-accent: #f5a9cf;       /* the selection bar and the matched letters */
    --sobrio-corners: square;       /* square or round: overrides the corners switch */
    --sobrio-radius: 10px;          /* round: sobrio's own switcher, otherwise square */
    --sobrio-radius-small: 6px;     /* round: the fields and buttons of its pages */
    --sobrio-corner-power: 6;       /* their curve: 2 a circle, 4 a squircle (Hyprland's rounding_power) */
    --sobrio-font: "SF Pro Text";   /* optional: a font installed on this machine */
  }
}
```

The browser reads `userContent.css` when it starts, so changes show after a restart.

## Install

- **Chrome:** `chrome://extensions`, turn on *Developer mode*, *Load unpacked* and pick this folder.
- **LibreWolf:** set `xpinstall.signatures.required` to `false` in `about:config`, run `scripts/pack.sh` and open `dist/sobrio-<version>.xpi` from `about:addons` (*Install Add-on From File*). For a quick try, `about:debugging` › *Load Temporary Add-on* works without the pref.
- **Firefox:** release builds only install signed add-ons. Upload the zip to [addons.mozilla.org](https://addons.mozilla.org/developers/) as *unlisted* to get it signed for yourself.

Firefox asks once whether to keep the new tab an extension set; keep it. The shortcut can be changed in `about:addons` › *Manage Extension Shortcuts* or `chrome://extensions/shortcuts`.

On pages where extensions cannot run (`about:` and `chrome://` pages, the add-on stores, PDFs) the shortcut opens the switcher from the toolbar button instead. The toolbar button always opens it too. In Firefox a few pages are only recognized too late (a PDF without `.pdf` in its address, error pages): there the shortcut does nothing and the toolbar button still works.

**Tip:** set your browser or system to a dark appearance. Sites with a dark theme of their own (GitHub, YouTube and many more) then switch to it, and sobrio leaves them alone.

## Development

No build step and no npm dependencies.

```sh
node --test                                   # unit tests
python3 -I tools/marionette.py . <url>...     # headless LibreWolf/Firefox with sobrio loaded
python3 -I tools/cdp.py . <url>...            # headless Chromium with sobrio loaded
python3 -I tools/vendor-darkreader.py 4.9.135 # update the bundled Dark Reader
python3 -I tools/vendor-fonts.py              # update the bundled fonts
python3 -I tools/make-icons.py                # redraw the icons from the isotype's grid
scripts/pack.sh                               # dist/sobrio-<version>.zip and .xpi
```

To release, bump the version in `manifest.json`, commit, and push a tag `v<version>`. The release workflow tests, packs and publishes a GitHub release with the zip and the xpi, and sends the xpi to addons.mozilla.org when the repository variable `AMO_PUBLISH` is `true` (with the secrets `AMO_JWT_ISSUER` and `AMO_JWT_SECRET`).

The brand (the isotype, the two colors, the type and the icons) is in [docs/brand](docs/brand/README.md).

## License

sobrio is under the [MIT License](LICENSE). Bundled Dark Reader code and fonts retain their own licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

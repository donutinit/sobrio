# Third-party notices

The [MIT license for sobrio](LICENSE) covers sobrio’s own code. The bundled code and fonts listed here retain their original licenses.

## Dark Reader

- `darkreader.js` is the `darkreader` npm package, version 4.9.135, with the changes of
  `tools/darkreader.patch` (each marked `sobrio:`). It reads stylesheets from their text and in
  slices, writes its colors in its rules and rebuilds only the ones that change, puts no script in
  the page, and makes dark a few cases that stayed light.
- `proxy.js` is Dark Reader's `injectProxy` function, copied from `darkreader.js` by
  `tools/vendor-darkreader.py`.
- `detector.js` is a simplified port of Dark Reader's `src/inject/detector.ts`.

Source: https://github.com/darkreader/darkreader

```
MIT License

Copyright (c) 2026 Dark Reader Ltd.

All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts

The new tab bundles these fonts from [Fontsource](https://fontsource.org), latin and latin-ext
subsets only, unchanged. All are under the SIL Open Font License 1.1; each license is in
`fonts/` next to its files.

- Instrument Serif (`fonts/instrument-serif-LICENSE.txt`)
- Inter (`fonts/inter-LICENSE.txt`)
- IBM Plex Mono (`fonts/ibm-plex-mono-LICENSE.txt`)
- EB Garamond (`fonts/eb-garamond-LICENSE.txt`)

## Acknowledgment

[Control Panel for YouTube](https://github.com/insin/control-panel-for-youtube) by insin inspired sobrio’s YouTube settings. The implementation is original to sobrio.

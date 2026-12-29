#!/usr/bin/env python3
"""How long sobrio's new tab takes to come up and to take keys, in headless Firefox or Chromium.

    python3 -I tools/newtablag.py . --binary ~/.cache/sobrio-firefox/firefox/firefox
    python3 -I tools/newtablag.py . ../sobrio-before --binary /usr/bin/chromium-browser

Opens a new tab as a person does, --opens times in each of --runs fresh profiles with 300
bookmarks, and times it from there. With several folders their profiles alternate, so what else the
machine does falls on all of them. Prints one JSON line per folder, each time in ms as [median, first
quartile, third quartile]: frame_ms, the first frame with the clock and the switcher that is still
as it was a second later (with focusPage the tab gives its place to another, and what the first one
showed is gone); seen_ms, the first frame with a clock, even one that goes away; keys_ms, when the
switcher has the focus; places, how many ways the pieces were laid out on the way (2: something
moved, or its text came in another font first). --settings saves settings first:
'{"newtab":{"focusPage":false}}'.
In Firefox a folder goes in packed, as people have it: it reads the files of an unpacked one on the
thread that draws its own window. Reuses tools/marionette.py and tools/cdp.py: only the stdlib.
"""
import argparse
import importlib.util
import json
import os
import select
import shutil
import statistics
import subprocess
import tempfile
import time
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, f'{name}.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# What is on the page: whether the clock and the switcher are there, where each piece is, and
# whether the switcher has the focus. page: {start, frames: [[ms, whole, places]], seen, keys}.
LOOK = '''
const page = { start: Date.now(), frames: [], seen: null, keys: null };
const look = (doc) => {
  const [time, date, slot] = ['.time', '.date', '.switcher'].map((name) => doc.querySelector(name));
  const box = slot?.shadowRoot?.querySelector('.box');
  const place = (node) => {
    if (!node) return null;
    const range = doc.createRange(); // the text itself: in another font it is not as wide
    range.selectNodeContents(node);
    const { x, y, width, height } = (node === box ? node : range).getBoundingClientRect();
    return [x, y, width, height].map(Math.round);
  };
  return { clock: Boolean(time?.textContent), whole: Boolean(time?.textContent && (box || slot.hidden)),
    places: JSON.stringify([time, date, box].map(place)), focused: Boolean(slot) && doc.activeElement === slot };
};
const drawn = ({ clock, whole, places }) => {
  if (clock) page.seen ??= Date.now();
  if (clock) page.frames.push([Date.now(), whole, places]);
};
'''
# In the process of the extension's pages, for each one as its document begins. MozAfterPaint: a
# frame is on screen.
FIREFOX_PROBE = '''(() => { Services.obs.addObserver({ observe(doc) {
  const win = doc.defaultView;
  if (!win || !/^moz-extension:.*\\/newtab\\.html/.test(doc.documentURI)) return;
  %s
  const send = () => Services.cpmm.sendAsyncMessage('newtablag', JSON.stringify(page));
  const target = win.docShell.chromeEventHandler;
  target.addEventListener('MozAfterPaint', () => {
    if (win.closed || win.document !== doc) return;
    drawn(look(doc));
    send();
  });
  const wait = win.setInterval(() => {
    if (!doc.hasFocus() || !look(doc).focused) return;
    page.keys = Date.now();
    win.clearInterval(wait);
    send();
  }, 1);
} }, 'document-element-inserted'); })();''' % LOOK
FIREFOX_OPEN = '''return (async () => {
  const pages = new Map();
  const listener = { receiveMessage({ data }) { const page = JSON.parse(data); pages.set(page.start, page); } };
  Services.ppmm.addMessageListener('newtablag', listener);
  const before = new Set(gBrowser.tabs);
  await new Promise((done) => requestIdleCallback(done, { timeout: 2000 }));
  const start = Date.now();
  BrowserCommands.openTab();
  await new Promise((done) => setTimeout(done, 1200));
  Services.ppmm.removeMessageListener('newtablag', listener);
  for (const tab of [...gBrowser.tabs]) if (!before.has(tab)) gBrowser.removeTab(tab);
  await new Promise((done) => setTimeout(done, 400));
  return [start, [...pages.values()]];
})()'''
# A task behind an animation frame: that frame is done.
CHROMIUM_PROBE = '''(() => {
  if (!/\\/newtab\\.html/.test(location.href)) return;
  %s
  const send = () => newtablag(JSON.stringify(page));
  const frame = () => {
    const seen = look(document);
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      drawn(seen);
      send();
    };
    port2.postMessage(0);
    if (Date.now() - page.start < 1000) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  const wait = setInterval(() => {
    if (!document.hasFocus() || !look(document).focused) return;
    page.keys = Date.now();
    clearInterval(wait);
    send();
  }, 1);
})();''' % LOOK
# Run in one of the extension's own pages.
SEED = '''const api = globalThis.browser ?? chrome;
for (let i = 0; i < 300; i++) await api.bookmarks.create({ title: `Bookmark number ${i}`, url: `https://example${i}.com/path/${i}` });
const settings = %s;
if (settings) await api.storage.local.set({ settings });
return true;'''


def pack(folder, out):
    """The extension's files as an .xpi, without what the repo keeps next to them."""
    apart = {'docs', 'test', 'tools', 'scripts', 'dist', 'node_modules'}
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as xpi:
        for root, dirs, files in os.walk(folder):
            dirs[:] = [name for name in dirs if not name.startswith('.') and not (root == folder and name in apart)]
            for name in files:
                path = os.path.join(root, name)
                xpi.write(path, os.path.relpath(path, folder))


def firefox(ext_dir, opens, seed, binary, tmp):
    mn = load('marionette')
    port = mn.free_port()
    profile = os.path.join(tmp, 'profile')
    os.makedirs(profile)
    xpi = os.path.join(tmp, 'sobrio.xpi')
    pack(ext_dir, xpi)
    with open(os.path.join(profile, 'user.js'), 'w') as f:
        for name, value in {'marionette.port': port, 'browser.shell.checkDefaultBrowser': False,
                            'datareporting.policy.dataSubmissionEnabled': False,
                            'privacy.reduceTimerPrecision': False}.items():
            f.write(f'user_pref({json.dumps(name)}, {json.dumps(value)});\n')
    proc = subprocess.Popen([binary, '--headless', '--marionette', '-remote-allow-system-access', '--no-remote',
                             '--profile', profile], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                            env=mn.FIREFOX_ENV)
    try:
        m = mn.Marionette(port)
        m.call('WebDriver:NewSession', {'capabilities': {}})
        m.call('WebDriver:SetWindowRect', {'width': 1280, 'height': 800})
        m.call('Addon:Install', {'path': xpi, 'temporary': True})
        host = m.run(f'return WebExtensionPolicy.getByID({json.dumps(mn.ADDON_ID)}).mozExtensionHostname', 'chrome')
        m.call('WebDriver:Navigate', {'url': f'moz-extension://{host}/popup.html'})
        m.call('WebDriver:ExecuteScript', {'script': mn.wrap(seed), 'args': []})
        m.call('WebDriver:Navigate', {'url': 'about:blank'})
        time.sleep(2)  # the background keeps the settings for the pages
        m.run(f"Services.ppmm.loadProcessScript('data:,' + encodeURIComponent({json.dumps(FIREFOX_PROBE)}), true)", 'chrome')
        for _ in range(opens + 1):
            yield m.run(FIREFOX_OPEN, 'chrome')
    finally:
        proc.terminate()
        proc.wait(timeout=20)


def chromium(ext_dir, opens, seed, binary, tmp):
    chrome = load('cdp').Pipe(binary, os.path.join(tmp, 'profile'), [])
    pages = {}

    def post(method, params, session):  # call() waits for the reply, and these pages wait for us
        chrome.msg_id += 1
        os.write(chrome.to_chrome, json.dumps({'id': chrome.msg_id, 'method': method, 'params': params,
                                               'sessionId': session}).encode() + b'\0')

    def hear(seconds):
        """Every page there is gets the probe before its first script; pages keeps what they say."""
        end = time.time() + seconds
        while (left := end - time.time()) > 0:
            if chrome.events:
                event = chrome.events.pop(0)
            elif b'\0' in chrome.buf or select.select([chrome.from_chrome], [], [], left)[0]:
                event = chrome._read()
            else:
                return
            params = event.get('params', {})
            if event.get('method') == 'Target.attachedToTarget':
                session = params['sessionId']
                if params['targetInfo']['type'] == 'page':
                    post('Runtime.enable', {}, session)
                    post('Runtime.addBinding', {'name': 'newtablag'}, session)
                    post('Page.enable', {}, session)
                    post('Page.addScriptToEvaluateOnNewDocument', {'source': CHROMIUM_PROBE}, session)
                post('Runtime.runIfWaitingForDebugger', {}, session)
            elif event.get('method') == 'Runtime.bindingCalled':
                page = json.loads(params['payload'])
                pages[page['start']] = page

    try:
        ext_id = chrome.call('Extensions.loadUnpacked', {'path': ext_dir})['id']
        time.sleep(1)
        target = chrome.call('Target.createTarget', {'url': f'chrome-extension://{ext_id}/popup.html'})['targetId']
        session = chrome.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        time.sleep(1)
        chrome.evaluate(seed, session)
        chrome.call('Target.closeTarget', {'targetId': target})
        time.sleep(2)
        chrome.call('Target.setAutoAttach', {'autoAttach': True, 'waitForDebuggerOnStart': True, 'flatten': True})
        hear(0.5)
        for _ in range(opens + 1):
            pages.clear()
            start = time.time() * 1000
            chrome.call('Target.createTarget', {'url': 'chrome://newtab/'})
            hear(1.2)
            yield start, list(pages.values())
            for info in chrome.call('Target.getTargets')['targetInfos']:
                if info['type'] == 'page' and 'newtab' in info['url']:
                    chrome.call('Target.closeTarget', {'targetId': info['targetId']})
            hear(0.4)
    finally:
        chrome.proc.terminate()
        chrome.proc.wait(timeout=20)


def times(start, pages):
    """One opening: its pages, the last of which stayed."""
    pages = sorted(pages, key=lambda page: page['start'])
    if not pages or not pages[-1]['frames']:
        return {}
    frames = pages[-1]['frames']
    steady = [ms for ms, whole, places in frames if whole and places == frames[-1][2]]
    seen = [page['seen'] for page in pages if page['seen']]
    found = {'frame_ms': steady and steady[0] - start, 'seen_ms': seen and min(seen) - start,
             'keys_ms': pages[-1]['keys'] and pages[-1]['keys'] - start, 'places': len({places for _, _, places in frames})}
    return {name: value for name, value in found.items() if value}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ext_dirs', nargs='+')
    ap.add_argument('--runs', type=int, default=2, help='fresh profiles for each folder')
    ap.add_argument('--opens', type=int, default=10, help='new tabs timed in each profile, after a first one')
    ap.add_argument('--settings', default='null', help='settings to save first, as JSON')
    ap.add_argument('--binary', default=shutil.which('librewolf') or shutil.which('firefox'))
    args = ap.parse_args()
    seed = SEED % json.dumps(json.loads(args.settings))
    browser = chromium if 'chrom' in os.path.basename(args.binary) else firefox
    results = {folder: [] for folder in args.ext_dirs}
    for run in range(args.runs):
        for folder in args.ext_dirs if run % 2 == 0 else args.ext_dirs[::-1]:
            tmp = tempfile.mkdtemp(prefix='sobrio-newtablag-')
            try:
                opened = [times(*one) for one in browser(os.path.abspath(folder), args.opens, seed, args.binary, tmp)]
                results[folder] += opened[1:]
            finally:
                shutil.rmtree(tmp, ignore_errors=True)
    for folder, rows in results.items():
        line = {'folder': folder, 'opens': len(rows)}
        for name in ('seen_ms', 'frame_ms', 'keys_ms', 'places'):
            values = [row[name] for row in rows if name in row]
            if len(values) > 1:
                low, middle, high = statistics.quantiles(values, n=4, method='inclusive')
                line[name] = [round(middle), round(low), round(high)]
        print(json.dumps(line), flush=True)


if __name__ == '__main__':
    main()

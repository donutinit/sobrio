#!/usr/bin/env python3
"""Whether what a page writes while it is in use comes out dark, whatever the way it does it, in headless
Firefox or Chromium.

    python3 -I tools/darkroads.py . --binary ~/.cache/sobrio-firefox/firefox/firefox
    python3 -I tools/darkroads.py . --binary /usr/bin/chromium-browser

Opens tools/darkroads.html: style attributes, components, the sheets they share, rules and images that come
later. Each road ends in an element that has to have the colors of another that had them from the start.
Prints JSON: "wrong", the roads that did not get there in three seconds and what they look like, and
"late_ms", the ones not right two frames after. Then changes the colors of the dark mode, turns it off, where
no component has to keep a style of Dark Reader's, turns it on and puts the first colors back: "wrong" and
"styled" are what is not right after each. Ends with 1 if there is something. Run it after a change to
darkreader.js, or with a new version of it.
"""
import argparse
import http.server
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SET = '''const api = globalThis.browser ?? chrome;
const { settings = {} } = await api.storage.local.get('settings');
await api.storage.local.set({ settings: { ...settings, dark: { ...settings.dark, ...%s } } });
return true;'''
STATES = {
    'with other colors': {'background': '#102030', 'text': '#ffeecc'},
    'off': {'enabled': False},
    'on again': {'enabled': True},
    'with the first colors': {'background': '#000000', 'text': '#e8e6e3'},
}


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, f'{name}.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Page(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        # The page is parsed long before it has loaded, and a sheet takes its time, also when its link is moved.
        time.sleep({'/late': 1.5, '/slow.css': 0.4}.get(self.path, 0))
        kind, body = {'/slow.css': ('text/css', b'.moved { background-color: #ffd; color: #300; border: 1px solid #0a0 }')}.get(
            self.path, ('text/html; charset=utf-8', b''))
        if self.path == '/':
            with open(os.path.join(HERE, 'darkroads.html'), 'rb') as f:
                body = f.read()
        self.send_response(200 if body else 404)
        self.send_header('Content-Type', kind)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class Firefox:
    def __init__(self, ext_dir, binary, tmp):
        self.mn = load('marionette')
        port = self.mn.free_port()
        with open(os.path.join(tmp, 'user.js'), 'w') as f:
            for name, value in {'marionette.port': port, 'browser.shell.checkDefaultBrowser': False,
                                'datareporting.policy.dataSubmissionEnabled': False,
                                'network.dns.localDomains': 'sobrio.test'}.items():
                f.write(f'user_pref({json.dumps(name)}, {json.dumps(value)});\n')
        self.proc = subprocess.Popen([binary, '--headless', '--marionette', '-remote-allow-system-access',
                                      '--no-remote', '--profile', tmp], stdout=subprocess.DEVNULL,
                                     stderr=subprocess.DEVNULL, env=self.mn.FIREFOX_ENV)
        self.m = self.mn.Marionette(port)
        self.m.call('WebDriver:NewSession', {'capabilities': {}})
        self.m.call('Addon:Install', {'path': ext_dir, 'temporary': True})
        host = self.m.run(f'return WebExtensionPolicy.getByID({json.dumps(self.mn.ADDON_ID)}).mozExtensionHostname', 'chrome')
        self.popup = f'moz-extension://{host}/popup.html'

    def go(self, url):
        self.m.call('WebDriver:Navigate', {'url': url})

    def page(self, script):
        return self.m.call('WebDriver:ExecuteScript', {'script': self.mn.wrap(script), 'args': []})

    def extension(self, script):
        """In a page of the extension, in a window of its own: the other one is still in view."""
        page = self.m.call('WebDriver:GetWindowHandle')
        aside = self.m.call('WebDriver:NewWindow', {'type': 'window'})['handle']
        self.m.call('WebDriver:SwitchToWindow', {'handle': aside})
        self.go(self.popup)
        self.page(script)
        self.m.call('WebDriver:CloseWindow')
        self.m.call('WebDriver:SwitchToWindow', {'handle': page})


class Chromium:
    def __init__(self, ext_dir, binary, tmp):
        self.pipe = load('cdp').Pipe(binary, tmp, ['--host-resolver-rules=MAP sobrio.test 127.0.0.1'])
        self.proc = self.pipe.proc
        self.id = self.pipe.call('Extensions.loadUnpacked', {'path': ext_dir})['id']
        self.session = self.open('about:blank')[1]

    def open(self, url, behind=False):
        target = self.pipe.call('Target.createTarget', {'url': url, 'background': behind})['targetId']
        return target, self.pipe.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']

    def go(self, url):
        self.pipe.call('Page.navigate', {'url': url}, self.session)

    def page(self, script):
        return self.pipe.evaluate(script, self.session)

    def extension(self, script):
        target, session = self.open(f'chrome-extension://{self.id}/popup.html', behind=True)
        time.sleep(1)
        self.pipe.evaluate(script, session)
        self.pipe.call('Target.closeTarget', {'targetId': target})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ext_dir')
    ap.add_argument('--binary', default=shutil.which('librewolf') or shutil.which('firefox'))
    args = ap.parse_args()
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Page)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    tmp = tempfile.mkdtemp(prefix='sobrio-darkroads-')
    browser = (Chromium if 'chrom' in os.path.basename(args.binary) else Firefox)(os.path.abspath(args.ext_dir), args.binary, tmp)
    try:
        time.sleep(1.5)
        browser.go(f'http://sobrio.test:{server.server_address[1]}/')
        end = time.time() + 240
        while not (roads := browser.page('return window.roads ?? null')) and time.time() < end:
            time.sleep(1)
        if not roads:
            raise SystemExit('the page did not get to the end of its roads')
        missed = {name: got for name, got in roads.items() if isinstance(got, str)}
        late = {name: got for name, got in roads.items() if name not in missed and got > 20}
        print(json.dumps({'roads': len(roads), 'wrong': missed, 'late_ms': late}, indent=1), flush=True)
        wrong = bool(missed)
        for state, dark in STATES.items():
            browser.extension(SET % json.dumps(dark))
            time.sleep(3)
            left = browser.page('return check()')
            print(json.dumps({f'dark mode {state}': left}), flush=True)
            wrong = wrong or bool(left['wrong']) or (state == 'off' and left['styled'] > 0)
        return 1 if wrong else 0
    finally:
        browser.proc.terminate()
        browser.proc.wait(timeout=20)
        shutil.rmtree(tmp, ignore_errors=True)
        server.shutdown()


if __name__ == '__main__':
    sys.exit(main())

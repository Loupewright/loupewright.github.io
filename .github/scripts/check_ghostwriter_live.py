#!/usr/bin/env python3
"""Daily check that the live Ghostwriter Files pages match this repository and that their links work.

Covers the ghostwriter/ folder only (the pages built by the game repository, rstu746/Claude-Games).
1. Every .html and .css file in ghostwriter/ is fetched from the live site and compared
   byte for byte (GitHub Pages serves the main branch, so a difference means a failed deploy).
2. Every link on every page is followed: links inside the site must work; outside links
   must not return 404 or 410 (other errors, such as sites that block robots, only warn).
Standard library only. Exit code 1 on any problem.
"""
import html.parser
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SITE = 'https://loupewright.github.io/'
BASE = SITE + 'ghostwriter/'
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ghostwriter')
SKIP_DIRS = {'.git', '.github'}
UA = 'Mozilla/5.0 (compatible; site-check/1.0)'


def fetch(url, method='GET'):
    req = urllib.request.Request(url, method=method, headers={'User-Agent': UA, 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read() if method == 'GET' else b''


class Links(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if k in ('href', 'src') and v and not v.startswith(('mailto:', 'data:', '#', 'tel:')):
                self.links.append(v)


def files():
    for d, dirs, names in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for n in names:
            if n.endswith(('.html', '.css')):
                yield os.path.relpath(os.path.join(d, n), ROOT).replace(os.sep, '/')


def live_url(rel):
    if rel == 'index.html':
        return BASE
    if rel.endswith('/index.html'):
        return BASE + rel[:-len('index.html')]
    return BASE + rel


def main():
    errors, warnings, links = [], [], {}
    for rel in sorted(files()):
        url = live_url(rel)
        with open(os.path.join(ROOT, rel), 'rb') as f:
            want = f.read()
        try:
            status, got = fetch(f'{url}?nocache={int(time.time())}')
        except urllib.error.HTTPError as e:
            if rel == '404.html':
                continue  # served only for missing pages
            errors.append(f'{rel}: live page returns {e.code}')
            continue
        if rel != '404.html' and got != want:
            errors.append(f'{rel}: live page differs from the repository ({url})')
        if rel.endswith('.html'):
            p = Links()
            p.feed(want.decode('utf-8'))
            for link in p.links:
                links.setdefault(urllib.parse.urljoin(url, link).split('#')[0], rel)
    for target, page in sorted(links.items()):
        internal = target.startswith(SITE)
        try:
            fetch(target, 'GET' if internal else 'HEAD')
        except urllib.error.HTTPError as e:
            if e.code in (405, 403) and not internal:
                try:
                    fetch(target)
                    continue
                except urllib.error.HTTPError as e2:
                    e = e2
                except Exception:
                    pass
            msg = f'{page}: link {target} returns {e.code}'
            (errors if internal or e.code in (404, 410) else warnings).append(msg)
        except Exception as e:  # network trouble on an outside site
            (errors if internal else warnings).append(f'{page}: link {target} failed: {e}')
    for w in warnings:
        print('warning:', w)
    for e in errors:
        print('ERROR:', e)
    if errors:
        return 1
    print(f'OK: live site matches the repository; {len(links)} links checked.')
    return 0


if __name__ == '__main__':
    sys.exit(main())

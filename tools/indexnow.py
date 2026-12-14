#!/usr/bin/env python3
"""Tells Bing, through IndexNow, which pages' words changed in this run. Plain Python, no dependencies.

  python3 tools/indexnow.py report.json --site https://www.matthewbushell.life

The generator lists in its report ('changed') each page whose words changed, or that went up. This sends
those addresses to Bing in one request, after the deploy, so Bing reads them again soon. It holds no
secret: an IndexNow key is public by design. The generator serves it from the site at /<KEY>.txt, and Bing
reads that file to check the request came from whoever runs the site.
With nothing changed it sends nothing. A ping that fails is said in the run's log and not tried again.
"""
import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request

KEY = 'aa8a75db54b35c9d4e5478a650d02f8e'
ENDPOINT = 'https://www.bing.com/indexnow'


def payload(site, urls):
    """The IndexNow request: the host, the key and where it is served, and the addresses on that host."""
    site = site.rstrip('/')
    host = urllib.parse.urlsplit(site).hostname
    ours = [u for u in urls if urllib.parse.urlsplit(u).hostname == host and u.startswith(site + '/')]
    return {'host': host, 'key': KEY, 'keyLocation': '%s/%s.txt' % (site, KEY), 'urlList': ours}


def send(body, endpoint=ENDPOINT):
    req = urllib.request.Request(endpoint, data=json.dumps(body).encode('utf-8'), method='POST', headers={
        'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'matthewbushell.life generator'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status


def main(argv=None):
    ap = argparse.ArgumentParser(description='Tell Bing which pages changed, through IndexNow.')
    ap.add_argument('report', help="the generator's report (JSON)")
    ap.add_argument('--site', required=True, help='the site address the pages were made for')
    ap.add_argument('--endpoint', default=ENDPOINT, help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    try:
        with open(a.report, encoding='utf-8') as f:
            report = json.load(f)
    except (OSError, ValueError) as e:
        print('No report, so nothing sent: %s' % e)
        return 0
    body = payload(a.site, report.get('changed') or [])
    if not body['urlList']:
        print('No page changed its words: nothing sent to Bing.')
        return 0
    try:
        status = send(body, a.endpoint)
    except urllib.error.HTTPError as e:
        print('Bing said %d to IndexNow for %s' % (e.code, ', '.join(body['urlList'])))
        return 1
    except (urllib.error.URLError, OSError) as e:
        print('IndexNow could not be reached (%s) for %s' % (e, ', '.join(body['urlList'])))
        return 1
    print('Told Bing (%d): %s' % (status, ', '.join(body['urlList'])))
    return 0 if status in (200, 202) else 1


if __name__ == '__main__':
    sys.exit(main())

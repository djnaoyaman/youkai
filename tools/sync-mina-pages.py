"""Sync only the public route list when sitemap URLs are added or removed."""
from pathlib import Path
from xml.etree import ElementTree as ET
import json,re
ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://djnaoyaman.github.io'
def public_paths():
    urls = [x.text for x in ET.parse(ROOT/'sitemap.xml').findall('{*}url/{*}loc')]
    paths = sorted(u.removeprefix(BASE) for u in urls)
    if not paths or len(paths) != len(set(paths)):
        raise ValueError('Empty/duplicate URLs in sitemap')
    for url in urls:
        if not re.fullmatch(re.escape(BASE) + r'/youkai/(?:(?:[a-z0-9-]+/)*[a-z0-9-]+[.]html)?', url):
            raise ValueError('Unexpected public URL')
    ids = [p.removeprefix('/youkai/').removesuffix('.html').replace('/', '_') or 'index' for p in paths]
    if len(ids) != len(set(ids)) or '/youkai/404.html' in paths:
        raise ValueError('Duplicate IDs or 404 in sitemap')
    return paths

if __name__ == '__main__':
    file = ROOT/'mina-measure.js'
    source = file.read_text(encoding='utf-8')
    payload = json.dumps(public_paths(), separators=(',',':'))
    updated, count = re.subn(r'const pages = new Set\(\[.*?\]\);', 'const pages = new Set(' + payload + ');', source)
    if count != 1:
        raise ValueError('Cannot locate route list')
    if source != updated:
        file.write_text(updated,encoding='utf-8')

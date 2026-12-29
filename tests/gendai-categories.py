"""Category membership, ordering, metadata, return links and rebuild consistency."""
from pathlib import Path
import hashlib, json, re, runpy, subprocess
ROOT=Path(__file__).resolve().parents[1]
build=runpy.run_path(str(ROOT/'build-gendai-categories.py'))
attrs=build['attrs']; categories=build['CATEGORIES']; filename=build['filename']; base=build['BASE']
index=(ROOT/'gendai-yokai.html').read_text()
cards=[attrs(s) for s in re.findall(r'<a class="gendai-card\b.*?</a>',index,re.S)]
for key,slug,label in categories:
 page=(ROOT/filename(slug)).read_text()
 actual=[attrs(s)['href'] for s in re.findall(r'<a class="gendai-card\b.*?</a>',page,re.S)]
 expected=[a['href'] for a in cards if (a['data-dai']=='1' if key=='__DAI__' else a['data-era']==key)]
 assert actual==expected,(label,actual,expected)
 assert f'<option value="{key}">{label}（{len(expected)}体）</option>' in index
 assert f'<h1>{label}</h1>' in page
 assert f'<link rel="canonical" href="{base}{filename(slug)}">' in page
 assert '完全な創作' in page
 assert 'ほかのカテゴリから探す' in page
 for schema in re.findall(r'<script type="application/ld\+json">(.*?)</script>',page,re.S):
  data=json.loads(schema)
  if data['@type']=='CollectionPage': assert data['mainEntity']['numberOfItems']==len(expected)
 for href in re.findall(r'(?:href|src)="([^"]+)"',page):
  if re.match(r'^(?:https?:|data:|#)',href):continue
  assert (ROOT/href.split('#')[0].split('?')[0]).exists(),(label,href)
 assert base+filename(slug) in (ROOT/'sitemap.xml').read_text()
for card in cards:
 page=(ROOT/card['href']).read_text()
 slug=next(slug for key,slug,label in categories if key==card['data-era'])
 assert '../'+filename(slug) in page
 if card['data-dai']=='1':assert '../gendai-category-daiyokai.html' in page
paths=[ROOT/'gendai-yokai.html',ROOT/'llms.txt',ROOT/'sitemap.xml',*ROOT.glob('gendai-category-*.html'),* (ROOT/'gendai').glob('*.html')]
before={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
subprocess.run(['python3',str(ROOT/'build-gendai-categories.py')],check=True)
assert all(hashlib.sha256(p.read_bytes()).hexdigest()==digest for p,digest in before.items()),'Rebuild is not reproducible'
print(f'PASS: {len(categories)} indexes, {len(cards)} unchanged cards, membership/order, metadata, local links, return links and reproducible build')

# Every illustrated entry has its own painting and thumbnail, including after a rebuild.
paintings=build['PAINTINGS']
assert len(paintings)+sum(len(order) for _,order in build['ROUTES'].values())==len(cards)
assert index.count('class="gendai-card-art"')==len(cards)
digests=set()
for slug,art in paintings.items():
 page=(ROOT/'gendai'/(slug+'.html')).read_text()
 src='assets/gendai/'+slug+'.webp'
 thumb='assets/gendai/'+slug+'-sm.webp'
 assert index.count('src="'+thumb+'"')==1 and (ROOT/thumb).is_file(),slug
 assert page.count('<!-- GENDAI ART -->')==1 and 'class="parallax-img"' not in page,slug
 img=attrs(re.search(r'<img src="\.\./assets/gendai/[^>]+>',page)[0])
 assert img['src']=='../'+src and img['alt']==art['alt'],slug
 assert (int(img['width']),int(img['height']))==(art['width'],art['height']),slug
 assert '"image": "'+base+src+'"' in page,slug
 digests.add(hashlib.sha256((ROOT/src).read_bytes()).digest())
assert len(digests)==len(paintings)
print('PASS: individual paintings, thumbnails, alt text, and structured data',len(paintings))

# Check full coverage, including office and bath, and every reciprocal reading link.
catalogue={Path(a['href']).stem:a for a in cards}
art={**paintings,**build['SPA'],**json.loads((ROOT/'workplace-art.json').read_text())}
assert set(catalogue)==set(art)==set(build['MOMENTS'])
assert index.count('class="gy-moment"')==len(catalogue)
assert index.count('class="gy-cover"')==len(build['SERIES'])==5
assert index.count('class="gy-duo"')==len(build['PAIRS'])
paired=set()
full=set()
small=set()
assert f'すべてのカテゴリ（{len(cards)}体）' in index
groups=re.findall(r'<details class="gy-duo".*?</details>',index,re.S)
for group,(*members,title,note) in zip(groups,build['PAIRS']):
 assert 2<=len(members)<=3 and len(members)==len(set(members)) and title and note
 assert re.findall(r'href="gendai/([^"]+)\.html"',group)==members
 for slug in members:
  assert slug not in paired,slug
  paired.add(slug)
  page=(ROOT/catalogue[slug]['href']).read_text()
  assert page.count('class="gy-companion"')==1,slug
  aside=re.search(r'<aside class="gy-companion">.*?</aside>',page,re.S)[0]
  assert re.findall(r'href="([^"]+)\.html"',aside)==[x for x in members if x!=slug],slug
  assert ('二体で読む' if len(members)==2 else '三体で読む') in aside
  assert page.count('<figure class="gy-print')==1,slug
  image=attrs(re.search(r'<figure class="gy-print[^"]*">(<img[^>]+>)',page)[1])
  assert image['alt']==art[slug]['alt'] and catalogue[slug]['data-name'] in image['alt'],slug
  assert (int(image['width']),int(image['height']))==(art[slug]['width'],art[slug]['height']),slug
  assert image['src']=='../'+attrs(build['artwork'](slug,True))['src'],slug
  thumb=attrs(build['artwork'](slug))['src']
  assert 'src="'+thumb+'"' in index,slug
  full.add(hashlib.sha256((ROOT/'gendai'/image['src']).read_bytes()).digest())
  small.add(hashlib.sha256((ROOT/thumb).read_bytes()).digest())
assert paired==set(catalogue) and len(full)==len(small)==len(cards)
print(f'PASS: {len(cards)} distinct paintings and thumbnails, {len(groups)} reciprocal reading groups, five covers')

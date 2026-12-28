"""Enforce the existing measurement policy and inspect changed documents and media."""
import json, os, re, sys
from pathlib import Path
from risk import Page, read, tree, TRACK, RASTER, HTML
config=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
level=plan['level']
assert str(level)==sys.argv[1] and level in (1,2,3,4) and not plan['errors']
root=Path(config['public_root'])
base=plan['base']
old=tree(base)
all_paths=tree('HEAD')
def files(paths):
    return {Path(p).relative_to(root).as_posix() for p in paths if Path(p).is_relative_to(root)}
paths=files(all_paths)
previous=files(old)
loader=root/config['loader']
raw=loader.read_bytes()
def policy(data):
    pattern=rb'const pages = new Set\((\[.*?\])\);'
    routes,=re.findall(pattern,data)
    return re.sub(pattern,b'ROUTES',data),set(json.loads(routes))
current,allowed=policy(raw)
baseline,previously_allowed=policy(read(base,str(loader)))
assert current==baseline and previously_allowed <= allowed, 'Measurement policy migration requires separate approval'
assert all(x in raw for x in [b'G-H8FLV1B8H1', b'GTM-5C8NB8QH', b'consent'])
def urls(css):
    return [url.strip() for _,url in re.findall(r"""url\(\s*(['"]?)(.*?)\1\s*\)""",css,re.I) if url.strip() and not url.startswith(('data:','#'))]
def broken(css,p,paths):
    a=Page(''); a.refs=urls(css)
    return a.missing(p,config['site_url'],paths)
for p in plan['reasons']:
    path=Path(p)
    if p not in all_paths or not path.is_relative_to(root) or any(x.startswith('.') for x in path.parts):continue
    ext=path.suffix.lower()
    if ext not in HTML|{'.js','.mjs','.css','.svg'}:continue
    new=path.read_text(encoding='utf-8-sig')
    prior=read(base,p).decode('utf-8-sig') if p in old else ''
    if ext in HTML:
        a,b=Page(new),Page(prior)
        assert not (a.fragments-a.targets)-(b.fragments-b.targets), ('missing anchor',p)
        if 'data-mina-consent' in prior:assert 'data-mina-consent' in new, p
        if prior:assert a.tracking==b.tracking and a.private()==b.private() and a.canon==b.canon, p
        if not prior and not a.private():assert Path(config['loader']).name in new, p
    if ext in HTML|{'.js','.mjs'}:
        assert TRACK.findall(new)==TRACK.findall(prior), ('unexpected measurement change',p)
    if ext in HTML|{'.css','.svg'}:
        rel=path.relative_to(root).as_posix()
        assert not broken(new,rel,paths)-broken(prior,rel,previous), ('missing CSS resource',p)
if level>=2:
    for p in plan['html']:
        assert (Path(p).stat().st_size and Page(Path(p).read_text()).shape),p
    for p in plan['images']:
        from PIL import Image
        with Image.open(p) as im: im.verify()
        with Image.open(p) as im: im.load()
print('Policy and targeted checks passed',level,len(plan['html']),len(plan['images']))



from collections import Counter
def identities(ref):
    db=json.loads(read(ref,'data/yokai-registry.json'))
    rows=Counter((k,a['n'],a['p'],a['u']) for k in ('articles','registrations') for a in db[k])
    rows.update(('story',a['slug']) for a in json.loads(read(ref,'shin-tono-data.json')))
    assert sum(rows.values())>=748
    return rows
assert not identities(base)-identities('HEAD'), 'Missing story or registry entry'
assert not old.keys()-all_paths.keys(), 'Removed files'
assert len([p for p in all_paths if re.fullmatch(r'kaidan/[^/]+\.html',p)])==99
assert read(base,'source-materials/tono-aozora-utf8.txt')==read('HEAD','source-materials/tono-aozora-utf8.txt')
print('Registry, 99 kaidan and story slugs preserved')

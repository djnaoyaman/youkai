"""Build category indexes from the existing catalogue; run after adding a yokai."""
from pathlib import Path
from html import escape, unescape
from html.parser import HTMLParser
from urllib.parse import quote
import re, json
ROOT = Path(__file__).resolve().parent
BASE = 'https://djnaoyaman.github.io/youkai/'
RELEASE = '2026-12-29'
SPA=json.loads((ROOT/'sauna-art.json').read_text())
PAINTINGS = json.loads((ROOT/'gendai-art.json').read_text())
# The historical publication order remains the default. These are optional reading sequences.
ROUTES = {
 'shokuba': ('職場の一日', 'zenin-cc-bou midoku-uba iioki-jii kage-watashi kazami-bou mitabi-teburinyudo kimetsuke-oni matome-ma sewayaki-baba iatsu-gui hito-goma zunen shu-nyudo nagari-gitsune kenson-danuki koutou-boomerang-hagebou'.split()),
 'sauna': ('ひと風呂、十体。', 'tamuroh kerorinpa asefurashi loyly-mugenbou neppa-jizou bichonse mizu-moguri isu-gui ashi-nure samesi-rounin'.split())
}
CATEGORIES = [
 ('__DAI__','daiyokai','大妖怪のみ'),('産業革命','sangyo','産業革命'),
 ('モータリゼーション','motorization','モータリゼーション'),('IT革命','it','IT革命'),
 ('職場にいる妖怪','shokuba','職場にいる妖怪'),
 ('人と人の関係を邪魔する妖怪','ningen','人と人の関係を邪魔する妖怪'),
 ('みんなの場所にいる妖怪','kokyo','みんなの場所にいる妖怪'),('終末妖怪','shumatsu','終末妖怪'),
 ('温浴施設とサウナにいる妖怪','sauna','温浴施設とサウナにいる妖怪'),('AI革命','ai','AI革命'),
 ('戦争','senso','戦争'),('いてほしい妖怪','itehoshii','いてほしい妖怪'),
 ('家と暮らしにいる妖怪','kurashi','家と暮らしにいる妖怪'),('学校と学びにいる妖怪','gakko','学校と学びにいる妖怪'),
 ('お金と商いにいる妖怪','okane','お金と商いにいる妖怪'),('体と心にいる妖怪','karada','体と心にいる妖怪'),
 ('旅と道にいる妖怪','tabi','旅と道にいる妖怪')]
class Attrs(HTMLParser):
 def handle_starttag(self,tag,attrs):
  if not hasattr(self,'attrs'): self.attrs=dict(attrs)
def attrs(s):
 p=Attrs();p.feed(s);return p.attrs

def filename(slug): return 'gendai-category-'+slug+'.html'

def clean(fragment):
 return unescape(re.sub(r'<[^>]+>', '', re.sub(r'<rt>.*?</rt>', '', fragment))).strip()

def enrich(match):
 card=match[0]; slug=Path(attrs(card)['href']).stem
 # Rebuild from the published text, never truncate at the first period.
 card=re.sub(r' data-(?:condition|scene)="[^"]*"', '', card)
 card=re.sub(r'<span class="gendai-card-art">.*?</span>', '', card,flags=re.S)
 text=(ROOT/'gendai'/(slug+'.html')).read_text()
 lede=clean(re.search(r'<div class="record-lede">(.*?)</div>',text,re.S)[1])
 condition=' '.join(clean(x) for x in re.findall(r'<dd>(.*?)</dd>',text,re.S))
 card=re.sub(r'<span class="gendai-card-lede">.*?</span>',lambda _: '<span class="gendai-card-lede">'+escape(lede)+'</span>',card,flags=re.S)
 extra=' data-condition="'+escape(condition)+'"'
 for title,order in ROUTES.values():
  if slug in order: extra+=' data-scene="'+str(order.index(slug)+1)+'"'
 art=artwork(slug).replace('loading="lazy"','loading="lazy" fetchpriority="low"')
 preview=('<span class="gendai-card-art">'+art+'</span>') if art else ''
 return re.sub(r'(<a\b[^>]*?)>',lambda m:m[1]+extra+'>'+preview,card,count=1)

def artwork(slug,hero=False):
 if slug in ROUTES['shokuba'][1]:
  src='assets/workplace/'+slug+('.jpg' if hero else '-sm.webp')
 elif slug in ROUTES['sauna'][1]:
  src='parallax-'+slug+'.jpg' if hero else 'assets/workplace/'+slug+'-sm.webp'
 elif slug in PAINTINGS:
  src='assets/gendai/'+slug+('.webp' if hero else '-sm.webp')
  art=PAINTINGS[slug]
  w,h=(art['width'],art['height']) if hero else (480,270)
  return f'<img src="{src}" alt="" width="{w}" height="{h}" loading="{"eager" if hero else "lazy"}" decoding="async">'
 else: return ''
 w,h=(1280,720) if hero else (560,315)
 return f'<img src="{src}" alt="" width="{w}" height="{h}" loading="{"eager" if hero else "lazy"}" decoding="async">'

def gates(records,category=None):
 groups=[category] if category else list(ROUTES)
 html='<div class="gy-gates'+(' gy-single' if category else '')+'">'
 for kind in groups:
  title,order=ROUTES[kind]
  key=order[0] if category else ('midoku-uba' if kind=='shokuba' else 'samesi-rounin')
  card,a=records[key]
  quote=clean(re.search(r'class="gendai-card-lede">(.*?)</span>',card)[1]).split('。',1)[-1]
  if not category:
   link=filename(kind)
   label=('職場' if kind=='shokuba' else '温浴施設とサウナ')+'　'+str(len(order))+'体'
   action='一覧を開く'
  else:
   link=a['href']+'?order=scene'
   label=title+'　全'+str(len(order))+'体'
   action='一体目から読む'
  html+=f'<a class="gy-gate" href="{link}">'+artwork(key,bool(category))+f'<span><small>{label}</small><b>{a["data-name"]}</b><span>{escape(quote)}</span><strong>{action} →</strong></span></a>'
 return html+'</div>'

READING=json.loads((ROOT/'gendai-reading.json').read_text())
PAIRS=READING['pairs']
MOMENTS=READING['moments']
SERIES=[
 ('shuudenmachi-jii','運行記録には、五十二秒の遅れ。あの人には、家に帰れた五十二秒。','いつもより長く開いた扉。駅員帽の下で、誰が時計を確かめているだろう。'),
 ('futakatame-oni','「力、入れてないよ」と言われた。鬼がもう手を離したのだ。','二人目の手に渡るまで、瓶の上で何が踏ん張っていたのだろう。'),
 ('akegata-baba','昼なら笑えることが、なぜ夜明け前には胸に刺さるのだろう。','窓が白む頃、古い記憶を引き出しているのは誰だろう。'),
 ('joriko','いつもの人が、あの席に座ると判断を変える。席のほうに何かいる。','部屋の誰もが資料を見ている。椅子の背に重なる顔は、いくつあるだろう。'),
 ('fukuin-mushi','人を運び続けた車両には、降りていった人の重みが残る。','窪んだ座席のすぐ上に、小さな白い翅が見えるだろうか。')
]
def hero(records):
 out=['<section class="gy-show" aria-label="絵から読む、五つの場面">']
 for i,(k,line,tip) in enumerate(SERIES):
  a=records[k][1]; art=PAINTINGS[k]
  cue=('終電が、','蓋が、','失敗を','会議で','背もたれが、')[i]
  line1,mark,line2=MOMENTS[k].partition(cue)
  assert mark and line2
  scene='<span>'+escape(line1+mark)+'</span><span>'+escape(line2)+'</span>'
  img=artwork(k,True).replace('alt=""','alt="'+escape(art['alt'])+'"')
  if i==0:img=img.replace('loading="eager"','loading="eager" fetchpriority="high"')
  slide=f'''<article class="gy-cover" data-tip="{escape(tip)}">
<figure class="gy-frame">{img}</figure>
<div class="gy-copy"><div class="gy-supra">絵から読む <i></i> {i+1:02d} / {len(SERIES):02d}</div>
<h2>{scene}</h2>
<div class="gy-gloss"><span>{a['data-name']}</span> {a['data-kana']}</div>
<p>{line}</p>
<a class="gy-read" href="{a['href']}">この話を読む <span aria-hidden="true">→</span></a></div></article>'''
  if i:slide='<template>'+slide+'</template>'
  out.append(slide)
 return ''.join(out)+'''<div class="gy-turn" hidden><button type="button" aria-label="前の場面">←</button><button type="button" aria-label="次の場面">→</button></div><span class="gy-sr" role="status"></span></section>'''

def moment(match):
 card=re.sub(r'<span class="gy-moment">.*?</span>','',match[0])
 k=Path(attrs(card)['href']).stem
 return card.replace('<span class="gendai-card-lede">','<span class="gy-moment">'+escape(MOMENTS[k])+'</span><span class="gendai-card-lede">')

def pairs(records):
 items=[]
 for i,(*members,title,note) in enumerate(PAIRS,1):
  links=''.join(f'<a href="gendai/{k}.html">{records[k][1]["data-name"]} <span aria-hidden="true">↗</span></a>' for k in members)
  items.append(f'<details class="gy-duo" name="duet"><summary><span>{i:02d}</span>{escape(title)}</summary><p>{escape(note)}</p><div>{links}</div></details>')
 return '<details id="gyPairs" name="contents" class="gy-pane"><summary>読み比べる <small>'+str(len(items))+'組</small></summary><div class="gy-matches">'+''.join(items)+'</div><a class="gy-pair-end" href="#gySearch">検索へ進む ↓</a></details>'

def tools(search):
 search=search.replace('type="text"','type="search"').replace('placeholder="妖怪名・場所・記録・条件で検索"','placeholder="名前や出来事を検索　例：終電、会議"')
 s=search[search.index('<div class="gendai-search-wrap">'):search.index('<!-- FIND END -->')].strip()
 s=s.replace('<div class="gendai-search-count" id="gendaiSearchCount" role="status"></div>','')
 return '''<!-- FIND START --><div class="gy-find" id="gySearch"><div class="gy-toolrow">'''+s+'''<div class="gy-options" hidden><button type="button" data-layout="art" aria-pressed="true">挿絵</button><button type="button" data-layout="list" aria-pressed="false">目録</button><button type="button" data-only aria-pressed="false">栞</button></div></div>
<div class="gy-resultbar"><span id="gendaiSearchCount" role="status"></span><button type="button" class="gy-clear" hidden>絞り込みを解除</button></div></div><!-- FIND END -->'''

def series_title():
 return '''<header class="gy-title"><div><h1>近現代妖怪</h1><span class="gy-seal">創作</span></div><p>日常の出来事に、姿と名前を与えてみる。<br>絵の中の人が気づかないもの、見えますか。</p><a href="#gySearch">全'''+str(len(MOMENTS))+'''体を探す <span aria-hidden="true">↓</span></a></header>'''

def catalogue(source,records,nav,search):
 essays=re.search(r'<!-- ESSAYS -->(.*?)<!-- /ESSAYS -->',source,re.S)
 old=essays[1] if essays else source[source.index('<div class="stance-box">'):source.index('<section id="gendaiResults"')].strip()
 browse=nav().replace('<section class="gendai-category-nav" aria-label="カテゴリ別の索引"><h2>カテゴリから探す</h2>','<details class="gy-pane" name="contents"><summary>分類から探す</summary>').replace('</section>','</details>')
 context='<details class="gy-pane" name="contents" id="gyEssay"><summary>妖怪が生まれるまで</summary><div class="gy-essay"><p class="gy-thesis">時刻表では間に合わないのに、乗れた。間に合うはずなのに、乗れなかった。時刻表と足どりのあいだに、二体の妖怪がいる。</p><p class="gy-examples"><a href="gendai/shuudenmachi-jii.html">終電待ち爺を読む →</a><a href="gendai/norikaenogashi-bou.html">乗り換え逃し坊を読む →</a></p><!-- ESSAYS -->'+old+'<!-- /ESSAYS --></div></details>'
 browse=browse.replace('<div class="gendai-category-links">','<div class="gy-examples"><a href="gendai-category-shokuba.html?order=scene">職場の一日をたどる →</a><a href="gendai-category-sauna.html?order=scene">サウナを巡る →</a></div><div class="gendai-category-links">')
 contents='<div class="gy-contents">'+browse+pairs(records)+context+'</div>'
 prefix=source[:source.index('<div class="wrap">')].replace('class="creative-work"','class="creative-work gy-index"')
 sequence=source[source.index('<section id="gendaiResults"'):]
 sequence=re.sub(r'(<h2>新しく加わった妖怪から</h2>)\s*<p>[^<]+</p>',r'\1',sequence)
 return prefix+'<div class="wrap">\n'+series_title()+hero(records)+contents+'\n'+search+sequence

def companion(kind,records):
 *members,title,desc=next(row for row in PAIRS if kind in row[:-2])
 label='二体で読む' if len(members)==2 else '三体で読む'
 links=[]
 for other in members:
  if other==kind: continue
  pic=artwork(other).replace('src="','src="../')
  links.append(f'<a href="{other}.html">{pic}<span>{records[other][1]["data-name"]}を読む →</span></a>')
 targets=links[0] if len(links)==1 else '<div class="gy-companions">'+''.join(links)+'</div>'
 return f'''<!-- READ TOGETHER --><aside class="gy-companion"><div><small>{label}</small><h2>{escape(title)}</h2><p>{escape(desc)}</p></div>{targets}</aside><!-- /READ TOGETHER -->\n'''


def illustrated_record(s,kind,name):
 # Keep the independently designed social cards, text, and original publication dates.
 art=PAINTINGS[kind]
 src='assets/gendai/'+kind+'.webp'
 assert (ROOT/src).is_file() and (ROOT/('assets/gendai/'+kind+'-sm.webp')).is_file(), kind
 assert name in art['alt'] and art['width']>0 and art['height']>0,kind
 if '../gendai-categories.css' not in s:
  s=s.replace('</head>','<link rel="stylesheet" href="../gendai-categories.css">\n</head>')
 s=re.sub(r'<!-- GENDAI ART -->.*?<!-- /GENDAI ART -->\s*','',s,flags=re.S)
 if kind=='fuukiri-nyudo':
  # Retain the original scroll as an asset and on the original sharing card.
  s=re.sub(r'<section class="parallax-section reveal" aria-label="封切り入道の想像画">.*?</section>\n  ','',s,flags=re.S)
 marker='<div class="record-body">'
 assert s.count(marker)==1, kind
 alt=escape(art['alt'],quote=True)
 picture=(f'<!-- GENDAI ART --><figure class="gy-print gy-silk"><img src="../{src}" width="{art["width"]}" height="{art["height"]}" alt="{alt}" decoding="async" fetchpriority="high"></figure><!-- /GENDAI ART -->\n  ')
 s=s.replace(marker,picture+marker,1)
 def add_image(match):
  obj=json.loads(match[1])
  if obj.get('@type')!='CreativeWork':return match[0]
  obj.update(dateModified=RELEASE,image=BASE+src)
  return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False)+'</script>'
 return re.sub(r'<script type="application/ld\+json">(.*?)</script>',add_image,s,flags=re.S)

def articles(s,slug,key,a,records):
 name=a['data-name']; kind=Path(a['href']).stem
 if kind in PAINTINGS: s=illustrated_record(s,kind,name)
 s=s.replace('<body class="creative-work">','<body class="creative-work gy-entry">')
 if '../gendai-reading.js' not in s:
  s=s.replace('</head>','<script defer src="../gendai-reading.js"></script>\n</head>')
 if slug=='sauna':
  art=SPA[kind]
  src='parallax-'+kind+'.jpg'
  fig=f'<figure class="gy-print gy-bath"><img src="../{src}" width="{art["width"]}" height="{art["height"]}" alt="{escape(art["alt"])}" decoding="async" fetchpriority="high"></figure>'
  s=re.sub(r'<section class="parallax-section reveal sauna-parallax".*?</section>|<figure class="gy-print gy-bath">.*?</figure>',lambda m:fig,s,flags=re.S)
 s=re.sub(r'<!-- READ TOGETHER -->.*?<!-- /READ TOGETHER -->\s*','',s,flags=re.S)
 s=re.sub(r'<!-- READING ORDER -->.*?<!-- /READING ORDER -->\s*','',s,flags=re.S)
 s=re.sub(r'<!-- WORKPLACE ART -->.*?<!-- /WORKPLACE ART -->\s*(?=<div class="record-body">)','',s,flags=re.S)
 if '../gendai-categories.css' not in s:
  s=s.replace('</head>','<link rel="stylesheet" href="../gendai-categories.css">\n<script defer src="../gendai-reading.js"></script>\n</head>')
 if slug=='shokuba':
  art=json.loads((ROOT/'workplace-art.json').read_text())[kind]
  src='assets/workplace/'+kind+'.jpg'
  alt=escape(art['alt'],quote=True)
  picture=(f'<!-- WORKPLACE ART --><figure class="gy-print"><img src="../{src}" width="{art["width"]}" height="{art["height"]}" alt="{alt}" decoding="async" fetchpriority="high"></figure><!-- /WORKPLACE ART -->\n  ')
  # The original drawing remains in the repository.
  s=re.sub(r'<section class="parallax-section reveal" aria-label="図粘の想像画">.*?</section>\n','',s,flags=re.S)
  s=s.replace('<div class="record-body">',picture+'<div class="record-body">',1)
  for tag,value in [('og:image',BASE+src),('twitter:image',BASE+src),('og:image:width',str(art['width'])),('og:image:height',str(art['height'])),('og:image:alt',alt),('twitter:image:alt',alt)]:
   s=re.sub(r'(<meta (?:name|property)="'+tag+r'" content=")[^"]*',lambda m:m[1]+value,s)
 if slug not in ROUTES and kind not in ('kidoku-tsuki','nokorihitoseki-okina'):
  return s.replace('<div class="kaidan-prevnext',companion(kind,records)+'<div class="kaidan-prevnext',1)
 lede=clean(re.search(r'<div class="record-lede">(.*?)</div>',s,re.S)[1])
 desc='近現代妖怪「'+name+'」｜'+key+'。'+lede+' 一見坊による創作。'
 s=re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*',lambda m:m[1]+escape(desc,quote=True),s)
 def structured(m):
  obj=json.loads(m[1])
  if obj.get('@type')!='CreativeWork':return m[0]
  obj.update(description=desc,dateModified=RELEASE)
  if slug in ROUTES:obj['image']=BASE+src
  return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False)+'</script>'
 s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',structured,s,flags=re.S)
 share=quote('「'+name+'」　'+lede+'｜一見坊の近現代妖怪（創作）',safe='')
 s=re.sub(r'((?:twitter.com/intent/tweet\?text=|social-plugins.line.me/lineit/share\?url=[^"&]+&(?:amp;)?text=))[^"&]+',lambda m:m[1]+share,s)
 extra=''
 if slug in ROUTES:
  title,order=ROUTES[slug]
  latest=[k for k,(_,r) in records.items() if r['data-era']==key]
  assert sorted(latest)==sorted(order)
  extra='<!-- READING ORDER --><nav class="gy-course" aria-label="同じ場所の妖怪">'
  for mode,items,label in [('new',latest,'新着順'),('scene',order,title)]:
   n=items.index(kind)
   extra+=f'<div data-order="{mode}"'+(' hidden' if mode=='scene' else '')+f'><div class="gy-step">{key}　{label}　{n+1} / {len(items)}</div><div class="gy-steps">'
   for i in [n-1,n+1]:
    if 0<=i<len(items):
     other=items[i]; text=records[other][1]['data-name']
     caption='← '+text if i<n else text+' →'
     extra+=f'<a href="{other}.html?order={mode}">{caption}</a>'
    else:
     extra+=f'<a href="../{filename(slug)}?order={mode}">'+('← 一覧へ' if i<0 else '一覧へ戻る →')+'</a>'
   extra+='</div></div>'
  extra+='</nav><!-- /READING ORDER -->\n'
  # Retain the original cross-category sequence as a secondary choice.
  opening='<details class="gy-other"><summary>カテゴリをまたいで読む</summary>'
  if opening not in s:
   s=re.sub(r'<div class="kaidan-prevnext">.*?</div>',lambda m:opening+m[0]+'</details>',s,count=1,flags=re.S)
 extra+=companion(kind,records)
 marker=opening if slug in ROUTES else '<div class="kaidan-prevnext'
 return s.replace(marker,extra+marker,1)

def build():
 share_cards=json.loads((ROOT/'ogp-editorial.json').read_text())
 index=ROOT/'gendai-yokai.html'
 source=index.read_text().replace('<div class="gendai-card-grid" id="gendaiCardGrid">','<div class="gendai-card-grid gendai-art-grid" id="gendaiCardGrid">')
 source=re.sub(r'<!-- GY OPEN -->.*?<!-- /GY OPEN -->\s*','',source,flags=re.S)
 source=re.sub(r'<a class="gendai-card\b.*?</a>',enrich,source,flags=re.S)
 source=re.sub(r'("dateModified": ")[^"]+',lambda m:m[1]+RELEASE,source)
 source=re.sub(r'<a class="gendai-card\b.*?</a>',moment,source,flags=re.S)
 cards=[(s,attrs(s)) for s in re.findall(r'<a class="gendai-card\b.*?</a>',source,re.S)]
 assert len(cards)==len({a['href'] for s,a in cards})
 counts={key:sum(a['data-dai']=='1' if key=='__DAI__' else a['data-era']==key for s,a in cards) for key,_,_ in CATEGORIES}
 assert {a['data-era'] for s,a in cards}=={k for k,_,_ in CATEGORIES if k!='__DAI__'}
 def nav(current=None):
  links=['<a href="gendai-yokai.html"'+(' aria-current="page"' if current is None else '')+'>すべてのカテゴリ<span>'+str(len(cards))+'体</span></a>']
  for key,slug,label in CATEGORIES:
   links.append('<a href="'+filename(slug)+'"'+(' aria-current="page"' if key==current else '')+'>'+label+'<span>'+str(counts[key])+'体</span></a>')
  markup = '<!-- GENDAI CATEGORY NAV START -->\n<section class="gendai-category-nav" aria-label="カテゴリ別の索引"><h2>カテゴリから探す</h2><div class="gendai-category-links">'+''.join(links)+'</div></section>\n<!-- GENDAI CATEGORY NAV END -->'
  return markup if current is None else markup.replace('<section class="gendai-category-nav" aria-label="カテゴリ別の索引"><h2>カテゴリから探す</h2>', '<details class="gendai-category-nav"><summary>ほかのカテゴリから探す</summary>').replace('</section>', '</details>')
 records={Path(a['href']).stem:(card,a) for card,a in cards}
 assert set(PAINTINGS)==set(records)-set(ROUTES['shokuba'][1])-set(ROUTES['sauna'][1])
 # Each entry belongs to one reading group. A trio can accompany the existing pairs.
 assert all(len(row) in (4,5) for row in PAIRS)
 members=[k for row in PAIRS for k in row[:-2]]
 assert set(records)==set(MOMENTS)==set(members)
 assert len(members)==len(records)
 prefix=source[:source.index('<div class="wrap">')].replace('class="creative-work gy-index"','class="creative-work"')
 prefix=prefix.replace('class="creative-work"', 'class="creative-work gy-category"')+'<div class="wrap">\n<div class="pref-head"><div class="region-tag"><a href="gendai-yokai.html">近現代妖怪</a>　／　創作</div><h1>近現代妖怪</h1></div>\n'+nav()+'\n'
 suffix=source[source.index('<footer class="sitefoot">'):]
 search=re.search(r'<!-- FIND START -->.*?<!-- FIND END -->',source,re.S).group()
 if 'class="gy-find"' not in search: search=tools(search)
 search=re.sub(r'(?m)^[ \t]+$', '', search)
 search=search.replace('名前や出来事を検索　例：終電、会議','名前や出来事を検索　例　終電')
 # The dropdown and the adjacent category links must show the same counts.
 totals={'':len(cards),**counts}
 search=re.sub(r'(<option value="([^"]*)">[^<]*?（)\d+体）',lambda m:m[1]+str(totals[m[2]])+'体）',search)
 index.write_text(catalogue(source,records,nav,search))
 for key,slug,label in CATEGORIES:
  path=filename(slug);url=BASE+path;title=label+' ｜ 近現代妖怪 ｜ 一見坊の【日本妖怪学体系】'
  subset=[s for s,a in cards if (a['data-dai']=='1' if key=='__DAI__' else a['data-era']==key)]

  desc=f'近現代妖怪の「{label}」{len(subset)}体を、追加が新しい順に紹介するカテゴリ別索引。一見坊による完全な創作です。妖怪と人間は別の存在として描いています。'
  if slug not in ROUTES:
   desc=desc.replace('追加が新しい順に紹介するカテゴリ別索引。','挿絵とともに新着順で紹介します。')
  if slug in ROUTES:
   desc=desc.replace('追加が新しい順に紹介するカテゴリ別索引。','挿絵とともに紹介します。新着順と「'+ROUTES[slug][0]+'」の二通りで読めます。')
  head=re.sub(r'<!-- GENDAI CATEGORY NAV START -->.*?<!-- GENDAI CATEGORY NAV END -->',nav(key),prefix,flags=re.S)
  head=head.replace('<h1>近現代妖怪</h1>','<h1>'+label+'</h1>')
  head=head.replace(' ／ 近現代妖怪</div>',' ／ <a href="gendai-yokai.html">近現代妖怪</a> ／ '+label+'</div>')
  head=re.sub(r'<title>.*?</title>','<title>'+title+'</title>',head)
  head=re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*',lambda m:m[1]+escape(desc,quote=True),head)
  head=re.sub(r'(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*',lambda m:m[1]+title,head)
  head=head.replace(BASE+'gendai-yokai.html',url)
  # Category cards are independent of the landing page card copied into the template.
  share=share_cards.get(path)
  image=BASE+(share['image'] if share else 'og-gendai.png')
  head=re.sub(r'(<meta (?:property|name)="(?:og:image|twitter:image)" content=")[^"]*',lambda m:m[1]+image,head)
  for name in ('og:image:type','og:image:alt','twitter:image:alt'):
   value=('image/jpeg' if name=='og:image:type' else share['alt']) if share else None
   key=('property' if name.startswith('og:') else 'name')
   pattern=r'<meta '+key+'="'+name+r'" content="[^"]*">\n'
   count=len(re.findall(pattern,head))
   if count:
    markup='<meta '+key+'="'+name+'" content="'+escape(value,quote=True)+'">\n' if value else ''
    head=re.sub(pattern,lambda _:markup,head)
   elif value:
    parent=name.rsplit(':',1)[0]
    anchor=rf'<meta {key}="{parent}" content="[^"]*">'
    markup='\n<meta '+key+'="'+name+'" content="'+escape(value,quote=True)+'">'
    head=re.sub(anchor,lambda m:m[0]+markup,head,count=1)
  head=re.sub(r'<script type="application/ld\+json">.*?</script>','',head,flags=re.S)
  breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':name,'item':u} for i,(name,u) in enumerate([('日本妖怪学体系',BASE),('近現代妖怪',BASE+'gendai-yokai.html'),(label,url)])]}
  collection={'@context':'https://schema.org','@type':'CollectionPage','name':label,'url':url,'description':desc,'mainEntity':{'@type':'ItemList','numberOfItems':len(subset),'itemListElement':[{'@type':'ListItem','position':i+1,'url':BASE+attrs(s)['href'],'name':attrs(s)['data-name']} for i,s in enumerate(subset)]}}
  head=head.replace('</head>',''.join('<script type="application/ld+json">'+json.dumps(o,ensure_ascii=False)+'</script>\n' for o in [breadcrumb,collection])+'</head>')
  local_search=re.sub(r'<div class="gendai-search-filters">.*?</div>','<select id="gendaiFilterEra" hidden aria-label="現在のカテゴリ"><option value="">'+label+'</option></select>',search,flags=re.S)
  local_search=local_search.replace('名前や出来事を検索　例　終電','このカテゴリの妖怪を検索')
  tail=suffix.replace(BASE+'gendai-yokai.html',url).replace(quote(BASE+'gendai-yokai.html',safe=''),quote(url,safe='')).replace(quote('近現代妖怪（完全創作）',safe=''),quote(label+'（近現代妖怪）',safe=''))
  tail=tail.replace('entry/s/djnaoyaman.github.io/youkai/gendai-yokai.html','entry/s/djnaoyaman.github.io/youkai/'+path)
  body='<div class="stance-box"><p>'+desc+'</p><p><a href="gendai-yokai.html">← 近現代妖怪の総合索引へ</a></p></div>\n'+local_search+'<section id="gendaiResults" aria-label="'+label+'の一覧"><h2>'+label+'の一覧</h2><p>追加が新しい順に掲載しています。</p><div class="gendai-card-grid" id="gendaiCardGrid">\n'+'\n'.join(subset)+'\n</div></section>\n'
  if slug in ROUTES:
   # Start with a scene, and keep the publication order available.
   name,order=ROUTES[slug]
   head=head.replace('<div class="wrap">','<div class="wrap gy-feature">',1)
   head=head.replace('<!-- GENDAI CATEGORY NAV START -->',gates(records,slug)+'<!-- GENDAI CATEGORY NAV START -->')
   controls=f'<div class="gy-switch" hidden><button type="button" data-mode="new" aria-pressed="true">新着順</button><button type="button" data-mode="scene" aria-pressed="false">{name}</button></div>'
   body=body.replace('<p>追加が新しい順に掲載しています。</p>',controls)
  body=body.replace('<p>追加が新しい順に掲載しています。</p>','')
  body=body.replace('class="gendai-card-grid"','class="gendai-card-grid gendai-art-grid"')
  (ROOT/path).write_text(head+body+tail)
 for _,a in cards:
  p=ROOT/a['href'];s=p.read_text();key=a['data-era'];slug=next(sl for k,sl,_ in CATEGORIES if k==key)
  s=s.replace(' ／ '+key+'</div>',' ／ <a href="../'+filename(slug)+'">'+key+'</a></div>',1)
  s=re.sub(r'<!-- GENDAI CATEGORY RETURN -->.*?<!-- /GENDAI CATEGORY RETURN -->\s*','',s,flags=re.S)
  marker='<p style="margin-top:20px;" class="reveal-text"><a href="../gendai-yokai.html">'
  back='<!-- GENDAI CATEGORY RETURN --><p class="gendai-category-return"><a href="../'+filename(slug)+'">← '+key+'の一覧へ</a>'
  if a['data-dai']=='1': back+=' ／ <a href="../gendai-category-daiyokai.html">大妖怪の一覧へ</a>'
  back+='</p><!-- /GENDAI CATEGORY RETURN -->\n'
  assert marker in s,p
  s=s.replace(marker,back+marker,1);p.write_text(articles(s,slug,key,a,records))
 sitemap=ROOT/'sitemap.xml';s=sitemap.read_bytes().decode()
 rows={slug:'  <url><loc>'+BASE+filename(slug)+'</loc><lastmod>'+RELEASE+'</lastmod><priority>0.6</priority></url>\n' for _,slug,_ in CATEGORIES}
 def keep_category_position(match):
  return rows.pop(match[1],'')
 s=re.sub(r'  <url><loc>'+re.escape(BASE)+r'gendai-category-([a-z0-9-]+)\.html</loc>[^\r\n]*</url>\r?\n',keep_category_position,s)
 anchor='  <url><loc>'+BASE+'shin-tono.html'
 if anchor not in s: anchor='</urlset>'
 s=s.replace(anchor,''.join(rows.values())+anchor,1)
 updated=['gendai-yokai.html']+[a['href'] for _,a in cards]
 for path in updated:
  s=re.sub(r'(<loc>'+re.escape(BASE+path)+r'</loc><lastmod>)[^<]+',lambda m:m[1]+RELEASE,s)
 sitemap.write_bytes(s.encode())
 llms=ROOT/'llms.txt';s=llms.read_text();s=re.sub(r'\n<!-- GENDAI CATEGORIES -->.*?<!-- /GENDAI CATEGORIES -->\n','\n',s,flags=re.S)
 s=s.rstrip()+'\n\n<!-- GENDAI CATEGORIES -->\n## 近現代妖怪のカテゴリ別索引\n既存の16カテゴリと大妖怪の一覧。各索引は完全な創作であり、実在の伝承ではありません。全'+str(len(cards))+'体をそれぞれの挿絵とともに掲載しています。職場'+str(counts['職場にいる妖怪'])+'体と温浴施設・サウナ'+str(counts['温浴施設とサウナにいる妖怪'])+'体は、新着順のほかに場面順でも読めます。\n'+''.join('- '+label+f'（{counts[key]}体） '+BASE+filename(slug)+'\n' for key,slug,label in CATEGORIES)+'<!-- /GENDAI CATEGORIES -->\n';llms.write_text(s)
 print(f'Built {len(CATEGORIES)} category indexes from {len(cards)} yokai.')
if __name__=='__main__': build()

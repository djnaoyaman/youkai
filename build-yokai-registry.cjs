'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
const {compile}=require('./yokai-registry-model.js');
const root=__dirname;
function read(file){return fs.readFileSync(path.join(root,file),'utf8');}
function html(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);}
const ledger=JSON.parse(read('data/yokai-registry.json'));
assert.equal(ledger.version,1);
assert.equal(new Set(ledger.regionOrder).size,ledger.regionOrder.length);
assert(ledger.regionOrder.includes('全国区'));
const detailURLs=new Set();
for(const r of ledger.articles){
 assert(!detailURLs.has(r.u),'duplicate article: '+r.u);
 assert(/^yokai\/[a-z0-9-]+\.html$/.test(r.u) && r.n && ledger.regionOrder.includes(r.p),'invalid article: '+r.u);
 assert(fs.existsSync(path.join(root,r.u)),'missing article: '+r.u);
 detailURLs.add(r.u);
}
const rows=new Set();
for(const r of ledger.registrations){
 assert(/^((yokai|pref)\/[a-z0-9-]+|zenkoku)\.html$/.test(r.u) && r.n && ledger.regionOrder.includes(r.p),'invalid registration '+JSON.stringify(r));
 assert(fs.existsSync(path.join(root,r.u)),'missing registration target: '+r.u);
 if(r.detail) assert(detailURLs.has(r.detail),'unlisted detail: '+r.detail);
 if(r.u.startsWith('yokai/')) assert.equal(r.u,r.detail);
 const key=r.p+'\n'+r.n;
 assert(!rows.has(key),'duplicate region and name '+key); rows.add(key);
}
const {stats}=compile(ledger);
const release='2026-12-04';
const checked=process.argv.includes('--check');
function update(file,edit){
 const original=read(file), unix=original.replace(/\r\n/g,'\n');
 const changed=file==='sitemap.xml' ? edit(original) : edit(unix);
 const output=file!=='sitemap.xml' && original.includes('\r\n') ? changed.replace(/\n/g,'\r\n') : changed;
 if(checked) assert.equal(output,original,file+' is not generated from the ledger');
 else if(output!==original) fs.writeFileSync(path.join(root,file),output);
}
function swap(s,expr,value,n=1){
 let count=0; const next=s.replace(expr, (...args)=>{count++;return typeof value==='function'?value(...args):value;});
 assert.equal(count,n,String(expr)); return next;
}
function description(s, desc){
 return swap(s,/<meta (?:name="description"|property="og:description"|name="twitter:description") content="[^"]*">/g,tag=>tag.replace(/content="[^"]*"/,'content="'+html(desc)+'"'),3)
 .replace(/<script type="application\/ld\+json">(.*?)<\/script>/g,(tag,body)=>{
  const j=JSON.parse(body);
  if(!['WebSite','CollectionPage'].includes(j['@type'])) return tag;
  // Keep structured data field order; update only this description.
  return tag.replace(/"description":\s*"(?:\\.|[^"\\])*"/, '"description": '+JSON.stringify(desc));
 });
}
const breakdown='都道府県の延べ登録 '+stats.regional+'件、全国区 '+stats.nationwide+'件';
const countNote='種類数は、このサイトで同名の登録や同じ図鑑記事への表記違いをまとめた数です。都道府県の延べ登録は、同じ妖怪が複数の都道府県に載る場合もそれぞれ数えます。全国区の登録は別集計。図鑑記事のみの妖怪は種類数に含め、延べ登録には加えません。';
function summary(id){
 return '<p class="reveal-text registry-summary" id="'+id+'">妖怪の種類 '+stats.types+'、'+breakdown+'。図鑑記事 '+stats.articles+'件。'+countNote+'</p>';
}
function region(start,end){return new RegExp('<!-- '+start+' -->[\\s\\S]*?<!-- '+end+' -->');}
function regionText(start,end,contents){return '<!-- '+start+' -->\n'+contents+'\n<!-- '+end+' -->';}
const range=(key,contents)=>regionText('REGISTRY '+key+' START','REGISTRY '+key+' END',contents);
const updateRange=(s,key,contents)=>swap(s,region('REGISTRY '+key+' START','REGISTRY '+key+' END'),range(key,contents));

update('index.html',s=>{
 const statsHtml=[
  [stats.types,'妖怪の種類'],[stats.regional,'地域別の延べ登録'],[stats.nationwide,'全国区の登録'],[stats.articles,'図鑑記事']
 ].map(([num,label])=>'    <div class="stat"><div class="n">'+num+'</div><div class="l">'+label+'</div></div>').join('\n');
 const statTag='<div class="stat-row" aria-describedby="registryHomeSummary">\n'+statsHtml+'\n  </div>';
 const desc='今日から妖怪やる人がうらやましい。一見坊の【日本妖怪学体系】。妖怪の種類 '+stats.types+'、'+breakdown+'。伝承・出典・信頼度をたどれる図鑑記事 '+stats.articles+'件。妖怪の起源分類、近現代妖怪、江戸怪談百物語つき。';
 s=description(s,desc);
 s=swap(s,/"dateModified": *"(\d{4}-\d{2}-\d{2})"/,(m,d)=>d<release?'"dateModified": "'+release+'"':m);
 s=swap(s,/最終更新日：(\d{4})年(\d{1,2})月(\d{1,2})日（日本時間）/,(m,y,mn,d)=>{
  const stamp=[y,mn.padStart(2,'0'),d.padStart(2,'0')].join('-');
  return stamp<release?'最終更新日：2026年12月4日（日本時間）':m;
 });
 s=s.replace(/図鑑掲載の全\d+体を見る|図鑑記事\s*全\d+件を見る/,'図鑑記事 全'+stats.articles+'件を見る');
 // Other existing prose carrying article counts is kept in sync too.
 s=s.replace(/都道府県\+全国区の\d+体/g,'都道府県+全国区の図鑑記事 '+stats.articles+'件').replace(/都道府県＋全国区の\d+体/g,'都道府県＋全国区の図鑑記事 '+stats.articles+'件').replace(/図鑑掲載\s*\d+体/g,'図鑑記事 '+stats.articles+'件').replace(/(?:現在)?\d+体を図鑑/g,'図鑑記事 '+stats.articles+'件を図鑑');
 if(s.includes('<!-- REGISTRY HOME-STATS START -->')) s=updateRange(s,'HOME-STATS',statTag);
 else s=swap(s,/<div class="stat-row">\n(?:    <div class="stat">.*\n)+  <\/div>/,range('HOME-STATS',statTag));
 if(s.includes('<!-- REGISTRY HOME-CTA START -->')) s=updateRange(s,'HOME-CTA',summary('registryHomeSummary'));
 else s=swap(s,/<p class="reveal-text">登録\d+体、47都道府県すべてに最低1体以上を収録。[^<]+<\/p>/,range('HOME-CTA',summary('registryHomeSummary')));
 return s.replace('href="map.html">妖怪マップで探す・検索する','href="map.html#yokai-search">妖怪マップで探す・検索する');
});

update('map.html',s=>{
 const desc='妖怪の名前・読み・都道府県から、図鑑記事や地域台帳を検索できます。妖怪の種類 '+stats.types+'、'+breakdown+'、図鑑記事 '+stats.articles+'件。';
 s=description(s,desc);
 const intro=summary('registryMapSummary')+'\n<p class="reveal-text">タイルの数字は各都道府県の台帳登録件数です。地図は地方の並びを大まかに示した模式図です。</p>';
 if(s.includes('<!-- REGISTRY MAP-INTRO START -->'))s=updateRange(s,'MAP-INTRO',intro);
 else s=swap(s,/<p class="reveal-text">詳細記事のない妖怪は、この地図から都道府県ごとに探せる。[^<]+<\/p>/,range('MAP-INTRO',intro));
 s=swap(s,/(<a class="map-tile[^"]*" href="pref\/[a-z0-9-]+\.html"><span class="mt-name">)([^<]+)(<\/span><span class="mt-count">)\d+(<\/span>)/g,
  (all,a,pref,b,c)=>{ assert(stats.regionalByName[pref],'unknown map tile '+pref);return a+pref+b+stats.regionalByName[pref]+c;},stats.prefectures);
 const assets='<script id="yokaiSearchData" type="application/json">'+JSON.stringify(ledger).replaceAll('<','\\u003c')+'</script>\n<script src="yokai-registry-model.js?v=1" defer></script>\n<script src="map-search.js?v=1" defer></script>\n<script src="youkai-reader-metrics.js?v=20261204" defer></script>';
 if(s.includes('<!-- REGISTRY MAP-DATA START -->')) s=updateRange(s,'MAP-DATA',assets);
 else s=swap(s,/<script id="yokaiSearchData"[\s\S]*?<script>\n\(function\(\)\{\n  var DATA[\s\S]*?<\/script>/,range('MAP-DATA',assets));
 return s;
});

update('zukan.html',s=>{
 const hrefs=[...new Set(Array.from(s.matchAll(/href="(yokai\/[^"]+\.html)"/g),x=>x[1]))];
 assert.deepEqual(new Set(hrefs),detailURLs,'図鑑の掲載URLと台帳の不一致。新規記事追加時は両方を編集してください。');
 const desc='伝承・出典・信頼度をたどれる日本の妖怪の図鑑記事 '+stats.articles+'件。都道府県・全国区別。一見坊の【日本妖怪学体系】。';
 s=description(s,desc);
 const intro='<div class="pref-intro"><p class="reveal-text">伝承・出典・信頼度をたどれる図鑑記事は '+stats.articles+'件。'+
 '<a href="map.html#yokai-search">妖怪名・読みから検索する</a>。同じ台帳を使って、'+breakdown+'を探せます。</p></div>';
 if(s.includes('<!-- REGISTRY ZUKAN-INTRO START -->'))return updateRange(s,'ZUKAN-INTRO',intro);
 return swap(s,/<div class="pref-intro"><p class="reveal-text">詳細記事のある妖怪、現在\d+体。[^<]+<\/p><\/div>/,range('ZUKAN-INTRO',intro));
});
update('llms.txt',s=>{
 const line='- 妖怪図鑑: https://djnaoyaman.github.io/youkai/zukan.html — 図鑑記事 '+stats.articles+'件の一覧';
 const map='- 妖怪マップ: https://djnaoyaman.github.io/youkai/map.html#yokai-search — 名前・読み・都道府県を検索。妖怪の種類 '+stats.types+'、'+breakdown;
 return swap(s,/^- 妖怪図鑑: [^\n]+(?:\n- 妖怪マップ: [^\n]+)?/m,line+'\n'+map);
});
update('sitemap.xml',s=>swap(s,/(<loc>https:\/\/djnaoyaman\.github\.io\/youkai\/(?:map\.html|zukan\.html)?<\/loc><lastmod>)(\d{4}-\d{2}-\d{2})(<\/lastmod>)/g,(v,l,d,r)=>d<release?l+release+r:v,3));
console.log((checked?'Verified':'Built')+' shared registry: '+stats.articles+' articles, '+stats.types+' grouped entries, '+stats.regional+' prefectural registrations, '+stats.nationwide+' nationwide.');

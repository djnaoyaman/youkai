'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {normalize,compile}=require('../yokai-registry-model.js'), ledger=require('../data/yokai-registry.json');
const root=path.join(__dirname,'..'), read=n=>fs.readFileSync(path.join(root,n),'utf8');
const c=compile(ledger);
const guideFiles=fs.readdirSync(path.join(root,'yokai')).filter(x=>x.endsWith('.html')).map(x=>'yokai/'+x);
assert.deepEqual(new Set(ledger.articles.map(x=>x.u)),new Set(guideFiles));
const map=read('map.html');
assert.deepEqual(JSON.parse(map.match(/id="yokaiSearchData"[^>]*>(.*?)<\/script>/)[1]),ledger);
assert.equal(c.stats.regional,517);
assert.equal(c.stats.nationwide,100);
assert.equal(c.stats.articles,126);
assert.equal(c.stats.types,485);
assert.equal(c.rows.filter(x=>x.articleOnly).length,7);
assert.equal(c.stats.prefectures,47);
assert.equal(normalize(' ｶｯﾊﾟ　 カッパ '),'かっぱ かっぱ');
assert.equal(normalize('カ\u3099ゴゼ'),'がごぜ');
const exact=new Map([['建長寺','kentyojitanuki'],['狸和尚','kentyojitanuki'],['河童','kappa'],['かっぱ','kappa'],['カッパ','kappa'],['ｶｯﾊﾟ','kappa'],['建長寺 神奈川','kentyojitanuki'],['殺生石','tamamonomae']]);
for(const [query,slug] of exact)assert.equal(c.find(query).groups[0].url,'yokai/'+slug+'.html',query);
const articles=c.find('',{articles:true}).groups;
assert.deepEqual(new Set(articles.map(x=>x.url)),new Set(guideFiles));
for(const a of ledger.articles){
 assert(c.find(a.n).groups.some(x=>x.url===a.u),a.n+' must find '+a.u);
 assert(!a.k || c.find(a.k).groups.some(x=>x.url===a.u),a.k+' must find '+a.u);
 assert(c.find(a.n,{pref:a.p,articles:true}).groups.some(x=>x.url===a.u),a.p+' must find '+a.u);
}
assert.equal(c.find('🧪未登録のテスト文字').groups.length,0);
assert.equal(c.find('建長寺',{pref:'北海道'}).groups.length,0);
assert(c.find('雷獣').groups.some(x=>x.url==='yokai/raijuu.html'&&x.prefs.size>1));
for(const rel of ['index.html','map.html','zukan.html']){
 for(const n of [c.stats.articles,c.stats.regional,c.stats.nationwide]) assert(read(rel).includes(String(n)),rel+' shows '+n);
}
console.log('PASS 126 article names/readings/locations, representative queries, normalized variants, and shared count/ledger');

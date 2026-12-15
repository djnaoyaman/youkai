'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const root=path.resolve(process.env.YOKAI_FIXTURE || path.join(__dirname,'..'));
const articles=require('../data/yokai-registry.json').articles;
const sizes=[[320,720],[390,844],[768,1024],[1440,900]];
const probes=[['建長寺','kentyojitanuki'],['狸和尚','kentyojitanuki'],['河童','kappa'],['かっぱ','kappa'],['カッパ','kappa'],['坂ノ下','kappa'],['鎌倉 坂ノ下','kappa'],['御供流し','kappa'],['遠野','kappa'],['紫波','kakabe'],['旧紫波郡','kakabe']];
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(!u.pathname.startsWith('/youkai/'))return res.writeHead(404).end();
 const f=path.resolve(root,u.pathname.slice('/youkai/'.length)||'index.html');
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(res);
});
async function run(name,engine,loc,origin){
 const b=await engine.launch({...loc?{executablePath:loc}:{},...(name==='Chromium'?{args:['--no-sandbox']}:{})});
 try{
  for(const [w,h] of sizes){
   const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:w<600});
   const errors=[];
   p.on('pageerror',e=>errors.push(String(e)));
   await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await p.goto(origin+'map.html#yokai-search');
   const input=p.locator('#yokaiSearchInput'), results=p.locator('#yokaiSearchResults'), links=results.locator('a');
   assert.equal(await p.locator('#yokaiFilterPref option').count(),49);
   for(const [q,slug] of probes){
     await input.fill(q);
     assert.equal(await links.first().getAttribute('href'),'yokai/'+slug+'.html',q);
     assert.equal(await results.getAttribute('data-search-outcome'),'found');
   }
   await links.first().click();
   await p.waitForURL(url=>url.pathname.endsWith('/yokai/kakabe.html'));
   assert.match(await p.locator('h1').innerText(),/カカベ/);
   assert(await p.locator('a[href*="ndl.go.jp"]').count()>0);
   await p.goBack();
   await input.fill('坂ノ下');
   await links.first().click();
   await p.waitForURL(url=>url.pathname.endsWith('/yokai/kappa.html'));
   assert.match(await p.locator('h1').innerText(),/河童/);
   await p.goBack();
   await input.fill('建長寺');
   await links.first().click();
   await p.waitForURL(url=>url.pathname.endsWith('/yokai/kentyojitanuki.html'));
   assert.match(await p.locator('h1').innerText(),/建長寺の狸和尚/);
   await p.goto(origin+'map.html#yokai-search');
   await input.fill('🧪未登録のテスト文字');
   assert.equal(await results.getAttribute('data-search-outcome'),'empty');
   assert.match(await results.innerText(),/見つかりません/);
   await p.locator('#yokaiFilterPref').selectOption('北海道');
   assert.equal(await results.getAttribute('data-search-outcome'),'ignored');
   await p.locator('#yokaiFilterPref').selectOption('');
   await input.fill('');
   await p.locator('#yokaiFilterArticles').check();
   assert.equal(await links.count(),60);
   const more=p.locator('#yokaiSearchMore');
   await more.click();assert.equal(await links.count(),120);
   await more.click();assert.equal(await links.count(),126);
   assert.equal(await more.isVisible(),false);
   assert.deepEqual(new Set(await links.evaluateAll(xs=>xs.map(x=>x.getAttribute('href')))),new Set(articles.map(x=>x.u)));
   const overflow=await p.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth);
   assert(overflow<=0, name+' horizontal overflow '+w+': '+overflow);
   assert.deepEqual(errors,[]);
   await p.goto(origin+'index.html');
   assert.match(await p.locator('#registryHomeSummary').innerText(),/485.+517件.+100件.+126件/);
   await p.goto(origin+'zukan.html');
   assert.equal(await p.locator('a[href="map.html#yokai-search"]').count(),1);
   console.log('PASS',name,w,h,'eleven lookups, actual three page opens, 126 links after paging, filters, counts, no overflow');
   await p.close();
  }
 }finally{await b.close();}
}
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const origin='http://127.0.0.1:'+server.address().port+'/youkai/';
 await run('Chromium',chromium,process.env.CHROME,origin);
 if(process.env.WEBKIT) await run('WebKit',webkit,process.env.WEBKIT,origin);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());

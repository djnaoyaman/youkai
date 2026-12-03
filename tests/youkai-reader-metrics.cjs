const assert = require('node:assert/strict');
const {install, safeTermId} = require('../youkai-reader-metrics.js');

function harness({path='/youkai/map.html', article=null, marked=false, storage=new Map(), time=()=>1000, disabled=false, hostname='djnaoyaman.github.io', storageFails=false}={}) {
  const searches={}, docs={}, events=[], input={value:'', addEventListener:(k,fn)=>searches[k]=fn};
  const results={dataset:{searchOutcome:'ignored'}};
  const win={
    location:{protocol:'https:',hostname,pathname:path,origin:'https://'+hostname,search:'?password=secret',hash:'#my-private-terms'},
    document:{
      getElementById: id=>id==='yokaiSearchInput' ? input : results,
      querySelector: s=>s.startsWith('meta') ? article && {getAttribute:()=>article} : marked && {},
      addEventListener: (k,fn)=>docs[k]=fn
    },
    'ga-disable-G-9ZDWL2GBLG':disabled,
    gtag:(...args)=>events.push(args),
    requestAnimationFrame:f=>f(),
    sessionStorage:{getItem:k=>{if(storageFails)throw Error('disabled');return storage.get(k)}, setItem:(k,v)=>{if(storageFails)throw Error('disabled');storage.set(k,v)}}
  };
  install(win,time);
  function query(value,outcome,event={type:'keydown',key:'Enter',isTrusted:true}) {
    input.value=value;results.dataset.searchOutcome=outcome;searches[event.type]?.(event);
  }
  function click({original=true, isTrusted=true,type='click',button=0,defaultPrevented=false}={}) {
    docs[type]?.({type,button,isTrusted,defaultPrevented,target:{closest:()=>original ? {protocol:'https:',href:'https://public.net/?secret=do-not-capture'} : null}});
  }
  return {events,query,click,win,storage};
}

assert.equal(safeTermId(' ｶｯﾊﾟ '),'kappa_katakana');
assert.equal(safeTermId('かっぱ'),'kappa_kana');
assert.equal(safeTermId('河童'),'kappa_kanji');
assert.equal(safeTermId('建長寺'),'kenchoji');
assert.equal(safeTermId('狸和尚'),'tanuki_osho');
assert.equal(safeTermId('someone@example.org'),'unclassified');
assert.equal(safeTermId('__proto__'),'unclassified');
assert.equal(safeTermId('建長寺 個人情報'),'unclassified');
const map=harness();
map.query('建長寺','found');map.query('狸和尚','ignored');
map.query('カッパ','empty',{type:'keydown',key:'Enter',isTrusted:false});
map.query('カッパ','empty',{type:'keydown',key:'Enter',isTrusted:true,isComposing:true});
map.query('カッパ','empty',{type:'keydown',key:'Enter',isTrusted:true,keyCode:229});
map.query('カッパ','empty',{type:'keydown',key:'ArrowDown',isTrusted:true});
assert.equal(map.events.length,0);
map.query('カッパ','empty');map.query('カッパ','empty',{type:'change',isTrusted:true});
map.query('someone@example.org','empty');map.query('09012345678','empty');
assert.deepEqual(map.events.map(x=>[x[1],x[2].term_id]),[['youkai_search_no_result','kappa_katakana'],['youkai_search_no_result','unclassified']]);
assert.doesNotMatch(JSON.stringify(map.events),/private|secret|someone|09012345678|カッパ/);
assert.doesNotMatch(JSON.stringify([...map.storage.values()]),/someone|09012345678|カッパ/);
for(const overrides of [{disabled:true},{hostname:'example.com'}]) {
 const h=harness(overrides);h.query('カッパ','empty');assert.equal(h.events.length,0);
}

let t=1000;
const base={path:'/youkai/shin-tono.html',article:'tono_archive',marked:true,time:()=>t};
const a=harness(base);
a.click({original:false});a.click({isTrusted:false});a.click({defaultPrevented:true});a.click({type:'auxclick',button:2});
assert.deepEqual(a.events.map(x=>x[1]),['youkai_source_reader']);
a.click({type:'auxclick',button:1});a.click();
assert.deepEqual(a.events.map(x=>x[1]),['youkai_source_reader','youkai_source_open']);
assert.equal(a.events[1][2].article_id,'tono_archive');
assert.equal(a.events[1][2].page_referrer,'');
assert.doesNotMatch(JSON.stringify(a.events),/private|secret|public.net/);
const reload=harness({...base,storage:a.storage});
reload.click();assert.deepEqual(reload.events,[]);
t+=30*60*1000;
reload.click();assert.deepEqual(reload.events.map(x=>x[1]),['youkai_source_reader','youkai_source_open']);
for(const overrides of [{marked:false},{article:'unknown'},{path:'/youkai/other.html'}]) assert.equal(harness({...base,...overrides}).events.length,0);
const noStorage=harness({...base,storageFails:true});noStorage.click();noStorage.click();assert.equal(noStorage.events.length,2);
console.log('PASS analytics stub: vetted terms only, trusted/committed, PII omission, precise denominator, dual-hit de-duplication, safe routes');

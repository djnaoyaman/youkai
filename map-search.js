(function() {
  'use strict';
  var reading = document.getElementById('yokaiSearchData');
  var input = document.getElementById('yokaiSearchInput');
  var pref = document.getElementById('yokaiFilterPref');
  var category = document.getElementById('yokaiFilterCat');
  var reliability = document.getElementById('yokaiFilterRel');
  var onlyArticles = document.getElementById('yokaiFilterArticles');
  var results = document.getElementById('yokaiSearchResults');
  var count = document.getElementById('yokaiSearchCount');
  var more = document.getElementById('yokaiSearchMore');
  if (!reading || !input || !window.YoukaiRegistry) return;
  var ledger = JSON.parse(reading.textContent);
  var catalog = window.YoukaiRegistry.compile(ledger);
  var pageSize = 60, shown = pageSize;
  var composing = false;

  function node(tag, klass, text) {
    var el = document.createElement(tag);
    if (klass) el.className=klass;
    if (text) el.textContent=text;
    return el;
  }
  function addOption(select, value) {
    var k=node('option','',value);
    k.value=value;
    select.appendChild(k);
  }
  ledger.regionOrder.forEach(function(v) { if(catalog.stats.regionalByName[v]) addOption(pref,v); });
  var cats=Array.from(new Set(catalog.rows.map(function(i) { return i.row.c || i.detail?.c; }).filter(Boolean))).sort();
  cats.forEach(function(v) { addOption(category,v); });

  function render() {
    var q=input.value.trim(), pf=pref.value, ct=category.value, rl=reliability.value;
    var narrowed=Boolean(pf || ct || rl || onlyArticles.checked);
    if (!q && !narrowed) {
      results.replaceChildren();
      results.dataset.searchOutcome='ignored';
      more.hidden=true;
      count.textContent='妖怪名、読み、地名で探せます。「図鑑記事があるものだけ」を選ぶと、全記事を一覧できます。';
      return;
    }
    var found=catalog.find(q,{pref:pf,category:ct,reliability:rl,articles:onlyArticles.checked});
    var groups=found.groups;
    results.dataset.searchOutcome=groups.length ? 'found' : !narrowed && q ? 'empty' : 'ignored';
    count.textContent=groups.length+'種類（台帳登録 '+found.matchedRegistrations+'件）。'+
      (groups.length>shown?'先頭'+shown+'件を表示しています。':'');
    more.hidden=groups.length<=shown;
    if (!groups.length) {
      results.replaceChildren(node('div','yokai-search-empty','見つかりませんでした。別の名前や地名で探すか、絞り込みを外してください。'));
      return;
    }
    var fragment=document.createDocumentFragment();
    groups.slice(0,shown).forEach(function(g) {
      var link=node('a','yokai-search-row');
      link.setAttribute('href',g.url);
      var title=node('span','');
      title.append(node('span','ysr-name',g.name),node('span','ysr-kana',g.kana));
      var places=Array.from(g.prefs);
      var area=places.length>1?places[0]+'　ほか'+(places.length-1)+'地域':places[0];
      var kind=g.article?'図鑑記事':'地域台帳';
      var extra=[kind,g.category,g.reliability].filter(Boolean).join(' ／ ');
      link.append(title,node('span','ysr-pref',area),node('span','ysr-cat',extra));
      fragment.appendChild(link);
    });
    results.replaceChildren(fragment);
  }
  function reset() { shown=pageSize; render(); }
  input.addEventListener('compositionstart',function() { composing=true; });
  input.addEventListener('compositionend',function() { composing=false; reset(); });
  input.addEventListener('input',function(e) { if(!composing && !e.isComposing) reset(); });
  [pref,category,reliability,onlyArticles].forEach(function(control) { control.addEventListener('change',reset); });
  more.addEventListener('click',function() { shown+=pageSize; render(); });
  render();
})();

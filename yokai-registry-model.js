/* Shared by the static build, search runtime and tests. */
(function(root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.YoukaiRegistry = make();
})(typeof globalThis === 'object' ? globalThis : this, function() {
  'use strict';

  function normalize(value) {
    return String(value || '').normalize('NFKC').replace(/[\u30a1-\u30f6\u30fd\u30fe]/g, function(c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x60);
    }).toLowerCase().replace(/[\u0020\u3000\t\r\n]+/g, ' ').trim();
  }

  function compile(ledger) {
    var byUrl = new Map(ledger.articles.map(function(row) { return [row.u, row]; }));
    var covered = new Set();
    var placements = new Set();
    var rows = ledger.registrations.map(function(row) {
      var detail = byUrl.get(row.detail);
      if (detail) { covered.add(detail.u); placements.add(detail.u+'\n'+row.p); }
      return {row:row, detail:detail, registered:true};
    });
    ledger.articles.forEach(function(row) {
      if (!placements.has(row.u+'\n'+row.p)) {
        rows.push({row:row, detail:row, registered:false, articleOnly:!covered.has(row.u)});
      }
    });
    rows.forEach(function(item) {
      var a = item.detail || {};
      var r = item.row;
      item.key = a.u || 'name:' + normalize(r.n);
      item.name = a.n || r.n;
      item.kana = a.k || r.k;
      item.search = [r.n,r.k,r.p,a.n,a.k].concat(a.terms || []).map(normalize).filter(Boolean).join(' ');
      item.exact = [r.n,r.k,a.n,a.k].concat(a.terms || []).map(normalize).filter(Boolean);
    });

    var regions = new Map();
    ledger.registrations.forEach(function(row) { regions.set(row.p,(regions.get(row.p) || 0)+1); });
    var worldwide = regions.get('全国区') || 0;
    var stats = {
      types:new Set(rows.map(function(item) { return item.key; })).size,
      regional:ledger.registrations.length - worldwide,
      nationwide:worldwide,
      articles:ledger.articles.length,
      prefectures:regions.size - Number(regions.has('全国区')),
      regionalByName:Object.fromEntries(regions)
    };

    function find(query, filters) {
      filters = filters || {};
      var raw = normalize(query);
      var terms = raw.split(' ').filter(Boolean);
      var groups = new Map();
      var matchedRegistrations = 0;
      rows.forEach(function(item) {
        var r = item.row, a = item.detail;
        var c = r.c || a?.c || '', l = r.r || a?.r || '';
        if (filters.pref && r.p !== filters.pref) return;
        if (filters.category && c !== filters.category) return;
        if (filters.reliability && l !== filters.reliability) return;
        if (filters.articles && !a) return;
        if (!terms.every(function(term) { return item.search.includes(term); })) return;
        if (item.registered) matchedRegistrations++;
        var g = groups.get(item.key);
        if (!g) {
          g = {name:item.name,kana:item.kana,url:a?.u || r.u,category:c,reliability:l,prefs:new Set(),registered:false,article:Boolean(a),rank:2};
          groups.set(item.key,g);
        }
        if (r.p) g.prefs.add(r.p);
        if (item.registered) g.registered = true;
        if (raw && item.exact.includes(raw)) g.rank=0;
        else if (raw && g.rank > 1 && item.exact.some(function(v) { return v.startsWith(raw); })) g.rank=1;
      });
      var sorted = Array.from(groups.values());
      if (raw) sorted.sort(function(a,b) { return a.rank-b.rank || Number(b.article)-Number(a.article); });
      return {groups:sorted, matchedRegistrations:matchedRegistrations};
    }
    return {stats:stats, find:find, rows:rows};
  }

  return {normalize:normalize, compile:compile};
});

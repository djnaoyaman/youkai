/* Analytics only: never send search input, URLs, sources clicked or a visitor ID. */
(function (root) {
  'use strict';
  const ARTICLES = Object.freeze({tono_archive:'/youkai/shin-tono.html'});
  const STATE_KEY = 'youkai-reader-metrics-v2';
  const WINDOW_MS = 30 * 60 * 1000;

  function install(win, now = () => Date.now()) {
    const loc = win.location;
    if (loc.protocol !== 'https:' || loc.hostname !== 'djnaoyaman.github.io' || !loc.pathname.startsWith('/youkai/')) return;
    if (win.__youkaiReaderMetrics) return;
    win.__youkaiReaderMetrics = true;
    const doc = win.document;
    let fallback = null;

    function allowed() {
      return typeof win.minaTrack === 'function' && win.minaMeasurementEnabled?.() === true;
    }
    function read() {
      let record = fallback;
      try {
        const cached = win.sessionStorage.getItem(STATE_KEY);
        if (cached) record = JSON.parse(cached);
      } catch (_) {}
      const t = now();
      return record && Number.isFinite(record.last) && t >= record.last && t - record.last < WINDOW_MS
        && record.sent && typeof record.sent === 'object' && !Array.isArray(record.sent)
        ? {last:t, sent:Object.assign(Object.create(null),record.sent)}
        : {last:t, sent:Object.create(null)};
    }
    function save(record) {
      fallback = record;
      try { win.sessionStorage.setItem(STATE_KEY,JSON.stringify(record)); } catch (_) {}
    }
    function emitOnce(eventName, key, values) {
      if (!allowed()) return;
      const record = read();
      if (record.sent[key] === true) { save(record); return; }
      try {
        if (!win.minaTrack(eventName, values)) return;
        record.sent[key] = true;
        save(record);
      } catch (_) { /* Reading/search is never blocked by measurement. */ }
    }

    if (loc.pathname === '/youkai/map.html') {
      const input = doc.getElementById('yokaiSearchInput');
      const results = doc.getElementById('yokaiSearchResults');
      if (!input || !results) return;
      function committed(event) {
        if (!event.isTrusted || event.isComposing || event.keyCode === 229 ||
            (event.type === 'keydown' && event.key !== 'Enter')) return;
        if (results.dataset.searchOutcome !== 'empty') return;
        emitOnce('youkai_search_no_result', 'empty', {});
      }
      input.addEventListener('keydown', committed);
      input.addEventListener('change', committed);
    }

    const articleId = doc.querySelector('meta[name="youkai-metrics-article"]')?.getAttribute('content');
    if (!Object.prototype.hasOwnProperty.call(ARTICLES, articleId) || ARTICLES[articleId] !== loc.pathname ||
        !doc.querySelector('main a[data-yokai-original][href]')) return;
    function articleViewed() { emitOnce('youkai_source_reader', 'view:'+articleId, {article_id:articleId}); }
    doc.addEventListener('mina:analytics-ready', articleViewed);
    articleViewed();
    function trackOriginal(event) {
      if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1)) return;
      const link = event.target?.closest?.('main a[data-yokai-original][href]');
      if (!link || event.defaultPrevented || !/^https?:$/.test(link.protocol)) return;
      // A newly renewed 30-minute window gets its denominator before its first source opening.
      articleViewed();
      emitOnce('youkai_source_open', 'open:'+articleId, {article_id:articleId});
    }
    doc.addEventListener('click', trackOriginal);
    doc.addEventListener('auxclick', trackOriginal);
  }

  if (typeof module === 'object' && module.exports) module.exports = { install };
  else if (root) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => install(root), {once:true});
    else install(root);
  }
})(typeof window === 'object' ? window : null);

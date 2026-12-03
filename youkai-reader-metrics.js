/* Analytics only: never send search input, URLs, sources clicked or a visitor ID. */
(function (root) {
  'use strict';
  const TERM_IDS = Object.freeze({
    '建長寺':'kenchoji', 'けんちょうじ':'kenchoji_kana',
    '狸和尚':'tanuki_osho', 'たぬきおしょう':'tanuki_osho_kana',
    '建長寺の狸和尚':'kenchoji_tanuki_osho',
    '河童':'kappa_kanji', 'かっぱ':'kappa_kana', 'カッパ':'kappa_katakana',
    '鎌倉':'kamakura', '遠野':'tono', '紫波':'shiwa',
    'カカベ':'kakabe_katakana', 'かかべ':'kakabe_kana'
  });
  const ARTICLES = Object.freeze({
    tono_archive:'/youkai/shin-tono.html',
    kappa:'/youkai/yokai/kappa.html',
    kakabe:'/youkai/yokai/kakabe.html'
  });
  const DESTINATION = 'G-9ZDWL2GBLG';
  const STATE_KEY = 'youkai-reader-metrics-v1';
  const WINDOW_MS = 30 * 60 * 1000;

  function safeTermId(raw) {
    if (typeof raw !== 'string') return 'unclassified';
    const normalized = raw.trim().normalize('NFKC');
    return Object.prototype.hasOwnProperty.call(TERM_IDS, normalized) ? TERM_IDS[normalized] : 'unclassified';
  }

  function install(win, now = () => Date.now()) {
    const loc = win.location;
    if (loc.protocol !== 'https:' || loc.hostname !== 'djnaoyaman.github.io' || !loc.pathname.startsWith('/youkai/')) return;
    if (win.__youkaiReaderMetrics) return;
    win.__youkaiReaderMetrics = true;
    const doc = win.document;
    let fallback = null;

    function allowed() {
      return !win['ga-disable-' + DESTINATION] && typeof win.gtag === 'function';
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
        win.gtag('event', eventName, Object.assign({
          send_to:DESTINATION, transport_type:'beacon', page_location:loc.origin+loc.pathname,
          page_referrer:''
        },values));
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
        if (results.dataset.searchOutcome !== 'empty' || !input.value.trim()) return;
        const termId = safeTermId(input.value);
        emitOnce('youkai_search_no_result', 'zero:' + termId, {term_id:termId});
      }
      input.addEventListener('keydown', committed);
      input.addEventListener('change', committed);
    }

    const articleId = doc.querySelector('meta[name="youkai-metrics-article"]')?.getAttribute('content');
    if (!Object.prototype.hasOwnProperty.call(ARTICLES, articleId) || ARTICLES[articleId] !== loc.pathname ||
        !doc.querySelector('main a[data-yokai-original][href]')) return;
    function articleViewed() { emitOnce('youkai_source_reader', 'view:'+articleId, {article_id:articleId}); }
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

  if (typeof module === 'object' && module.exports) module.exports = { safeTermId, install };
  else if (root) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', () => install(root), {once:true});
    else install(root);
  }
})(typeof window === 'object' ? window : null);

// Queries stay in the page. Only the non-personal reading order travels with a link.
(() => {
  const mode = new URLSearchParams(location.search).get('order') === 'scene' ? 'scene' : 'new';
  const course = document.querySelector('.gy-course');
  if (course) {
    for (const item of course.querySelectorAll('[data-order]')) item.hidden = item.dataset.order !== mode;
    const back = document.querySelector('.gendai-category-return a');
    if (back && mode === 'scene') back.search = '?order=scene';
    return;
  }
  const get = id => document.getElementById(id);
  const grid = get('gendaiCardGrid');
  if (!grid) return;
  const input = get('gendaiSearchInput'), era = get('gendaiFilterEra');
  const prev = get('gendaiPrev'), next = get('gendaiNext');
  const switcher = document.querySelector('.gy-switch');
  const cards = Array.from(grid.querySelectorAll('.gendai-card'));
  const set = new Set(cards.map(c => c.dataset.era));
  const heading = get('gendaiResults').querySelector('h2');
  const defaultHeading = heading.textContent;
  const normalize = s => (s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,
    ch => String.fromCharCode(ch.charCodeAt(0) - 96)).replace(/\s+/g,'');
  const records = new Map(cards.map(c => [c, [c.dataset.name,c.dataset.kana,c.dataset.body,
    c.dataset.condition,c.dataset.era,c.querySelector('.gendai-card-lede').textContent].map(normalize)]));
  const exact = new Map();
  set.forEach(name => exact.set(normalize(name), name));
  for (const word of ['サウナ','温浴施設','職場','いてほしい']) {
    const label = Array.from(set).find(name => name.includes(word));
    if (label) exact.set(normalize(word),label);
  }
  exact.set('大妖怪','__DAI__');
  exact.set('大妖怪のみ','__DAI__');
  let order = switcher ? mode : 'new', page = 0;
  const size = 20;
  function setOrder() {
    if (!switcher) return;
    switcher.hidden = false;
    switcher.querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.mode === order)));
    const list = cards.slice();
    if (order==='scene') list.sort((a,b) => +a.dataset.scene - +b.dataset.scene);
    list.forEach(c => { c.search = '?order=' + order; grid.append(c); });
  }
  const belongs = (c,label) => !label || (label === '__DAI__' ? c.dataset.dai === '1' : c.dataset.era === label);
  function render() {
    const q = normalize(input.value), category = exact.get(q);
    const matching = Array.from(grid.children).filter(c => belongs(c,era.value) &&
      (!q || (category ? belongs(c,category) : records.get(c).some(v => v.includes(q)))));
    const pages = Math.ceil(matching.length / size);
    page = Math.max(0,Math.min(page,pages-1));
    const active = q || era.value;
    document.body.classList.toggle('gy-filtering', !!active);
    heading.textContent = active ? '検索結果' : defaultHeading;
    const shown = new Set(matching.slice(page*size, (page+1)*size));
    cards.forEach(c => {
      c.hidden = !shown.has(c);
      if (!c.hidden) c.classList.add('is-visible');
    });
    get('gendaiSearchCount').textContent = matching.length ?
      (pages > 1 ? matching.length+'体中 '+(page*size+1)+'〜'+Math.min(matching.length,(page+1)*size)+'体' : matching.length+'体') :
      '該当する妖怪はいません。ほかの言葉でお試しください。';
    get('gendaiPageStatus').textContent = (page+1)+' / '+pages+'ページ';
    prev.disabled = page === 0;
    next.disabled = page+1 >= pages;
    prev.parentElement.hidden = pages <= 1;
  }
  if (switcher) switcher.addEventListener('click',e => {
    const b = e.target.closest('button[data-mode]');
    if (!b) return;
    order = b.dataset.mode;
    const url = new URL(location.href);
    url.searchParams.set('order',order);
    if (/^https?:$/.test(location.protocol)) history.replaceState(history.state,'',url);
    page=0; setOrder(); render();
  });
  function move(step) {
    page += step;
    render();
    get('gendaiResults').scrollIntoView({block:'start'});
  }
  input.addEventListener('input',() => { page=0; render(); });
  era.addEventListener('change',() => { page=0; render(); });
  prev.addEventListener('click',() => move(-1));
  next.addEventListener('click',() => move(1));
  setOrder();
  render();
  window.addEventListener('pageshow',render);
})();

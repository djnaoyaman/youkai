// Art and reading controls. Everything also has a direct, static reading route.
(() => {
  const $ = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => [...parent.querySelectorAll(s)];
  const make = (tag,cls,text) => {
    const element=document.createElement(tag);
    element.className=cls;
    if (text) element.textContent=text;
    return element;
  };
  function action(label,cls,text) {
    const b=make('button',cls,text);
    b.type='button';
    b.setAttribute('aria-label',label);
    return b;
  }
  const keepKey='youkai.gendai.saved.v1';
  const read = () => {
    try {
      const a=JSON.parse(localStorage.getItem(keepKey)||'[]');
      return new Set(Array.isArray(a) ? a : []);
    } catch {return new Set();}
  };
  let saved=read();
  const paintIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 6v8M6 10h8"/></svg>';
  function enlarge(figure) {
    if (!figure) return;
    const img=$('img',figure);
    const btn=action('挿絵を拡大','gy-enlarge');
    btn.innerHTML=paintIcon;
    figure.append(btn);
    function open(event){
      if (typeof HTMLDialogElement==='undefined') { window.open(img.src,'_blank','noopener'); return; }
      const original=img.getBoundingClientRect();
      const box=make('dialog','gy-light');
      box.setAttribute('aria-label','挿絵の鑑賞');
      const paper=make('div','gy-paper');
      paper.tabIndex=0;
      const pic=img.cloneNode();
      pic.removeAttribute('loading');
      const controls=make('div','gy-magnify');
      const zoom=action('拡大する','gy-zoom','拡大 ＋');
      const close=action('鑑賞を閉じる','gy-close','閉じる ×');
      paper.append(pic);
      const tip=figure.closest('.gy-cover')?.dataset.tip;
      controls.append(make('p','gy-legend',tip||img.alt),zoom,close);
      box.append(paper,controls);
      document.body.append(box);
      box.showModal();
      close.focus({preventScroll:true});
      const old=document.documentElement.style.overflow;
      document.documentElement.style.overflow='hidden';
      function scale(ev,fromPage=false) {
        const rect=fromPage?original:pic.getBoundingClientRect();
        const x=(fromPage||ev.target===pic) ? (ev.clientX-rect.left)/rect.width : .5;
        const y=(fromPage||ev.target===pic) ? (ev.clientY-rect.top)/rect.height : .5;
        const large=paper.classList.toggle('is-large');
        zoom.textContent=large ? '全体 −':'拡大 ＋';
        zoom.setAttribute('aria-label',large ? '全体を表示':'拡大する');
        paper.scrollLeft=pic.offsetWidth*x-paper.clientWidth/2;
        paper.scrollTop=pic.offsetHeight*y-paper.clientHeight/2;
        if(large) paper.focus({preventScroll:true});
      }
      // A tap on the artwork on a small screen should enlarge that detail immediately.
      if(event.target===img && original.width>=innerWidth*.9 && innerWidth<=600)scale(event,true);
      pic.addEventListener('click',scale);
      zoom.addEventListener('click',scale);
      close.addEventListener('click',()=>box.close());
      box.addEventListener('click',e=>{if(e.target===paper||e.target===box)box.close()});
      box.addEventListener('close',()=>{
        document.documentElement.style.overflow=old;box.remove();btn.focus({preventScroll:true});
      },{once:true});
    }
    btn.addEventListener('click',open);
    img.addEventListener('click',open);
  }
  // Keep the chosen painting and open reading panels in this history entry.
  function retain(patch) {
    try { history.replaceState({...history.state,...patch},''); } catch {}
  }
  const show=$('.gy-show');
  if (show) {
    const first=$('.gy-cover',show);
    const slides=[first.cloneNode(true),...all('template',show).map(t=>t.content.firstElementChild)];
    let index=0, ticket=0;
    const arrows=all('.gy-turn button',show);
    $('.gy-turn',show).hidden=false;
    enlarge($('.gy-frame',first));
    async function change(step,restoring=false) {
      const id=++ticket;
      const target=(index+step+slides.length)%slides.length;
      const slide=document.importNode(slides[target],true);
      const picture=$('img',slide);
      const status=$('[role=status]',show);
      try {
        if(!restoring && picture.decode) await picture.decode();
      } catch {
        if(ticket===id) status.textContent='絵を読み込めませんでした。';
        return;
      }
      if (id!==ticket) return;
      index=target;
      enlarge($('.gy-frame',slide));
      $('.gy-cover',show).replaceWith(slide);
      if(restoring) return;
      retain({gyCover:index});
      status.textContent=$('h2',slide).textContent+'　'+$('.gy-gloss',slide).textContent;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && slide.animate)
        slide.animate([{opacity:.6},{opacity:1}],{duration:260});
    }
    const previous=history.state?.gyCover;
    if(Number.isInteger(previous) && previous>0 && previous<slides.length)change(previous,true);
    arrows[0].onclick=()=>change(-1);
    arrows[1].onclick=()=>change(1);
    let start=null;
    show.addEventListener('touchstart',e=>{
      start=e.touches.length===1 && e.target.closest('.gy-frame') ? e.touches[0] : null;
    },{passive:true});
    show.addEventListener('touchcancel',()=>{ start=null; },{passive:true});
    show.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2)change(dx>0?-1:1);
    },{passive:true});
  }
  const mode = new URLSearchParams(location.search).get('order')==='scene' ? 'scene' : 'new';
  const course=$('.gy-course');
  if(course) {
    all('[data-order]',course).forEach(el=>{el.hidden=el.dataset.order!==mode});
    const back=$('.gendai-category-return a');
    if (back && mode==='scene') back.search='?order=scene';
  }
  const header=$('.gy-entry .record-head');
  if(header){
    enlarge($('.gy-print'));
    const id=location.pathname.split('/').pop();
    const rail=make('div','gy-rail');
    const book=action('栞を挟む','gy-bookmark');
    function sync() {
      const on=saved.has(id);
      book.setAttribute('aria-pressed',String(on));
      book.textContent=on?'栞を外す':'栞を挟む';
      book.setAttribute('aria-label',book.textContent+'　'+$('.record-name').textContent);
    }
    const message=make('span','gy-notice');
    message.setAttribute('role','status');
    book.onclick=()=>{
      saved=read();
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      try {
        localStorage.setItem(keepKey,JSON.stringify([...saved]));
        message.textContent=saved.has(id)?'この端末に保存しました。':'栞を外しました。';
      } catch {message.textContent='この端末には保存できません。';saved=read()}
      sync();
    };
    sync();
    const back=make('a','gy-back','← 図鑑へ');
    back.href='../gendai-yokai.html#gySearch';
    if (document.referrer) {
      const ref=new URL(document.referrer);
      if(ref.origin===location.origin && /\/gendai-(yokai|category-[a-z-]+)\.html$/.test(ref.pathname) && history.length>1){
        back.href=ref.href;
        back.textContent='← 一覧に戻る';
        back.addEventListener('click',e=>{
          if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
          e.preventDefault();history.back();
        });
      }
    }
    rail.append(back,message,book);
    $('.gy-entry .record').before(rail);
    addEventListener('pageshow',()=>{saved=read();sync()});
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
    c.dataset.condition,c.dataset.era,c.querySelector(".gy-moment").textContent,c.querySelector('.gendai-card-lede').textContent].map(normalize)]));
  const exact = new Map();
  set.forEach(name => exact.set(normalize(name), name));
  for (const word of ['サウナ','温浴施設','職場','いてほしい']) {
    const label = Array.from(set).find(name => name.includes(word));
    if (label) exact.set(normalize(word),label);
  }
  exact.set('大妖怪','__DAI__');
  exact.set('大妖怪のみ','__DAI__');
  let order = switcher ? mode : 'new', page = 0;
  const size=20, options=$('.gy-options'),only=$('[data-only]'),clear=$('.gy-clear');
  const source=history.state?.gYokai || {};
  let layout=source.layout==='list'?'list':'art', bookmarks=!!source.bookmarks;
  page=Number(source.page)||0;
  input.value=source.q || '';era.value=source.era||'';
  options.hidden=false;
  const id=c=>c.pathname.split('/').pop();
  const pageNav=$('.gendai-pagination');
  const numbers=make('div','gy-numbers');
  pageNav.insertBefore(numbers,next);
  const back=make('a','gy-search-back','検索・絞り込みへ ↑');
  back.href='#gySearch';
  pageNav.after(back);
  const search=$('#gySearch');
  search.tabIndex=-1;
  $('.gy-pair-end')?.addEventListener('click',e=>{
    e.preventDefault();get('gyPairs').open=false;
    search.focus({preventScroll:true});search.scrollIntoView({block:'start'});
  });
  // The query stays inside this session history entry. Never append it to links.
  function remember(anchor=''){
    try {history.replaceState({...history.state,gYokai:{q:input.value,era:era.value,page,layout,bookmarks,anchor}},'')} catch {}
  }
  function setOrder(){
    if (!switcher) return;
    switcher.hidden=false;
    all('button',switcher).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===order)));
    const list=cards.slice();
    if(order==='scene')list.sort((a,b)=>+a.dataset.scene- +b.dataset.scene);
    list.forEach(c=>{c.search='?order='+order;grid.append(c)});
  }
  const belongs=(c,label)=>!label||(label==='__DAI__'?c.dataset.dai==='1':c.dataset.era===label);
  function move(p){
    page=p;render();remember();
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    get('gendaiResults').scrollIntoView({block:'start',behavior:'instant'});
  }
  function render(){
    const terms=input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const list=Array.from(grid.children).filter(c=>belongs(c,era.value) && (!bookmarks||saved.has(id(c))) &&
      terms.every(t=>exact.has(t)?belongs(c,exact.get(t)):records.get(c).some(v=>v.includes(t))));
    const total=list.length, pages=Math.ceil(total/size);
    page=Math.max(0,Math.min(page,pages-1));
    const active=!!(terms.length||era.value||bookmarks);
    heading.textContent=active?(bookmarks?'栞を挟んだ妖怪':'検索結果'):defaultHeading;
    clear.hidden=!active;
    grid.classList.toggle('gy-list',layout==='list');
    all('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(layout===b.dataset.layout)));
    only.setAttribute('aria-pressed',String(bookmarks));
    only.textContent='栞 '+cards.filter(c=>saved.has(id(c))).length;
    const shown=new Set(list.slice(page*size,(page+1)*size));
    for (const c of cards){
      c.hidden=!shown.has(c);
      c.classList.toggle('gy-saved',saved.has(id(c)));
      if(!c.hidden)c.classList.add('is-visible');
    }
    get('gendaiSearchCount').textContent=total?
     (pages>1?total+'体中 '+(page*size+1)+'〜'+Math.min(total,(page+1)*size)+'体':total+'体'):
     (bookmarks&&!terms.length&&!era.value?'各話の「栞を挟む」で、この端末に保存できます。':'該当する妖怪はいません。別の言葉でお試しください。');
    get('gendaiPageStatus').textContent=pages?(page+1)+' / '+pages+'ページ':'';
    prev.disabled=page===0;next.disabled=page+1>=pages;
    pageNav.hidden=pages<=1;
    back.hidden=total<6;
    numbers.replaceChildren();
    for(let i=0;i<pages;i++) {
      const n=action((i+1)+'ページへ','gy-number',String(i+1));
      if(page===i)n.setAttribute('aria-current','page');
      n.onclick=()=>{move(i);};
      numbers.append(n);
    }
  }
  if(switcher)switcher.addEventListener('click',e=>{
    const b=e.target.closest('button[data-mode]');if(!b)return;
    order=b.dataset.mode;const url=new URL(location.href);url.searchParams.set('order',order);
    if(/^https?:$/.test(location.protocol)) history.replaceState(history.state,'',url);
    page=0;setOrder();render();remember();
  });
  options.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b===only){bookmarks=!bookmarks;page=0;}
    else layout=b.dataset.layout;
    render();remember();
  });
  function filter(){page=0;render();remember()}
  clear.onclick=()=>{bookmarks=false;input.value='';era.value='';filter();input.focus({preventScroll:true})};
  input.addEventListener('input',filter);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();search.scrollIntoView({block:'start'})}});
  era.addEventListener('change',filter);
  prev.addEventListener('click',()=>move(page-1));
  next.addEventListener('click',()=>move(page+1));
  grid.addEventListener('click',e=>{
    const link=e.target.closest('.gendai-card');
    if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)remember(id(link));
  });
  // details[name] is enhanced for browsers without native accordion grouping.
  for (const [selector,key] of [['.gy-pane','gyPane'],['.gy-duo','gyDuo']]) {
    const group=all(selector);
    const previous=history.state?.[key];
    if(group[previous]) group[previous].open=true;
    group.forEach(panel=>panel.addEventListener('toggle',()=>{
      if(panel.open) group.forEach(p=>{if(p!==panel)p.open=false});
      retain({[key]:group.findIndex(p=>p.open)});
    }));
  }
  setOrder();render();
  addEventListener('pageshow',e=>{
    saved=read();render();
    const anchor=history.state?.gYokai?.anchor;
    if(!anchor)return;
    const card=cards.find(c=>id(c)===anchor&&!c.hidden);
    if(card)requestAnimationFrame(()=>{
      card.focus({preventScroll:true});
      const pos=card.getBoundingClientRect();
      if(pos.bottom>innerHeight||pos.top<75)card.scrollIntoView({block:'center',behavior:'instant'});
    });
    remember();
  });
})();

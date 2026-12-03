const fs = require('node:fs');
const path = require('node:path');
const shareCards = require('./ogp-editorial.json');
const stories = JSON.parse(fs.readFileSync('shin-tono-data.json', 'utf8'));
const {annotate,renderParagraphs,wordNotes,validDate,japaneseDate,syncRelated}=require('./shin-tono-editorial.cjs');
const originalUpdatedAt='2026-11-08';
for(const story of stories){validDate(story.updatedAt);validDate(story.sourceCheckedAt);}
const collectionUpdatedAt=stories.map(s=>s.updatedAt).sort().at(-1);
syncRelated(stories,originalUpdatedAt);
const home = fs.readFileSync('index.html', 'utf8');
const shell = home.slice(home.indexOf('<nav class="topnav">'), home.indexOf('<div class="wrap">'));
// The homepage footer ends with the closing tag of its outer .wrap.
// Give the extracted footer its own wrapper instead of retaining an orphan end tag.
const footer = '<div class="wrap tono-wrap tono-footer-wrap">' + home.slice(home.indexOf('<footer class="sitefoot">'), home.indexOf('<script src="script.js">'));
const out='shin-tono'; fs.mkdirSync(out,{recursive:true});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const paras=renderParagraphs;
const ruby=annotate;
function page(file,title,desc,body,kind='CreativeWork',modifiedAt=collectionUpdatedAt){
 const nested=file.includes('/'),prefix=nested?'../':'';
 const localize=s=>nested?s.replace(/(href|src)="(?!https?:|#|\/|mailto:)([^"]+)"/g,'$1="../$2"'):s;
 const nav=localize(shell).replace('<div class="crumbs"></div>',`<div class="crumbs"><a href="${prefix}shin-tono.html">新・遠野物語</a></div>`);
 const pageFooter=localize(footer).replace(/最終更新日：\d{4}年\d{1,2}月\d{1,2}日（日本時間）/,`最終更新日：${japaneseDate(modifiedAt)}（日本時間）`);
 const measureArchive = file === 'shin-tono.html';
 const share=shareCards[file];
 const shareUrl='https://djnaoyaman.github.io/youkai/'+(share?.image || 'og-image.jpg');
 const shareAlt=esc(share?.alt || '一見坊の【日本妖怪学体系】 — 伝承・出典・信頼度つき図鑑');
 const html=`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} ｜ 一見坊の【日本妖怪学体系】</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="一見坊の【日本妖怪学体系】"><meta property="og:locale" content="ja_JP"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="${shareUrl}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${shareAlt}"><meta name="twitter:image" content="${shareUrl}"><meta name="twitter:image:alt" content="${shareAlt}"><link rel="canonical" href="https://djnaoyaman.github.io/youkai/${file}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:url" content="https://djnaoyaman.github.io/youkai/${file}"><link rel="icon" href="${prefix}favicon.ico"><link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}shin-tono.css"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':kind,name:title,inLanguage:'ja',dateModified:modifiedAt,isPartOf:{'@type':'WebSite',name:'一見坊の【日本妖怪学体系】',url:'https://djnaoyaman.github.io/youkai/'}})}</script><script async src="https://www.googletagmanager.com/gtag/js?id=G-9ZDWL2GBLG"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-9ZDWL2GBLG');
</script>
${measureArchive ? '<meta name="youkai-metrics-article" content="tono_archive">' : ''}</head><body class="creative-work tono-page"><script src="${prefix}brand-ui.js"></script><a class="tono-skip" href="#main">本文へ進む</a>${nav}<main class="wrap tono-wrap" id="main">${body}</main>${pageFooter}<script src="${prefix}script.js"></script><script src="${prefix}shin-tono.js"></script>${measureArchive ? '<script src="youkai-reader-metrics.js" defer></script>' : ''}</body></html>`;
 fs.writeFileSync(file,html);
}
function tools(){return '<div class="tono-tools" aria-label="読みやすさの設定"><span>文字の大きさ</span><button type="button" data-size="normal" aria-pressed="true">標準</button><button type="button" data-size="large" aria-pressed="false">大きく</button></div>';}
const list=stories.map((s,i)=>`<a class="tono-card" href="shin-tono/${s.slug}.html"><span class="tono-label">${s.status || '創作'} ／ 第${i+1}話 ／ ${ruby(s.place)}</span><h2>${ruby(s.title)}</h2><p>${ruby(s.lead)}</p><span>読む →</span></a>`).join('');
page('shin-tono.html','新・遠野物語 ― 紫波異聞',`遠野物語の原作全文と、紫波の伝承に根ざした現代の創作。全${stories.length}話。`,`<header class="tono-head"><p class="region-tag">新・遠野物語 ／ 紫波異聞</p><h1>この町にも、<br>まだ話の続きがある。</h1><p class="tono-lead">昔の話を、今の暮らしのそばへ。</p><p>水を返す夜。家を出る朝。道具を預かる店。<br>岩手県紫波町に伝わる話から、現代の物語を作っています。</p></header><div class="tono-note"><strong>紫波の伝承をもとにした創作です。</strong>各話の後ろに、確認した伝承と出典、創作した部分を記しています。挿絵は、文章の推敲後に検討します。</div><section class="tono-list" aria-label="紫波を舞台にした創作${stories.length}話">${list}</section><section class="tono-section"><p class="tono-label">原作に会う</p><h2>『遠野物語』を読む</h2><p>柳田国男の序文・題目・全119話を、新字新仮名の青空文庫版で読めます。文語の文章はそのまま残しています。</p><a class="tono-button" href="shin-tono/original.html" data-yokai-original>原作全文と話番号の目次へ →</a><p>各話に、主題の響き合う原作のやさしい再話も添えました。再話は原作本文と区別して表示しています。</p></section><section class="tono-section"><h2>この連作の作法</h2><p>土地に残る話を確かめ、そこから今の暮らしを想像する。短い文と具体的な場面で書き、分からない部分は分からないまま残す。昔の話に、無理に答えをつけない。</p><p>『遠野物語』の各話を順に移し替える連作ではありません。紫波の伝承と響き合う話を選び、その関係を一話ずつ示します。</p><p><a href="shin-tono/sources.html">伝承・資料・創作の区分と出典一覧 →</a></p><p><a href="sasaki-kizen.html">佐々木喜善について</a> ／ <a href="hyakumonogatari.html">江戸怪談百物語</a></p></section>`,'CollectionPage');
stories.forEach((s,i)=>{
 const n=s.original;
 const prev=i?`<a href="${stories[i-1].slug}.html">← ${stories[i-1].title}</a>`:'<a href="../shin-tono.html">← 連作の入口</a>';
 const next=i<stories.length-1?`<a href="${stories[i+1].slug}.html">${stories[i+1].title} →</a>`:'<a href="../shin-tono.html">連作の入口へ →</a>';
 page(`${out}/${s.slug}.html`,s.title,`新・遠野物語 第${i+1}話。${s.place}の「${s.sourceTitle}」を土台にした現代の創作。`, `<header class="tono-head"><p class="tono-label">${s.status || '創作'} ／ 第${i+1}話 ／ ${ruby(s.place)}</p><h1>${ruby(s.title)}</h1><p class="tono-lead">${ruby(s.lead)}</p><p class="tono-small">紫波の伝承をもとにしたフィクションです。登場人物・現代の出来事は創作です。</p></header>${tools()}<article class="tono-reading" aria-label="${s.title} 本文">${paras(s.paragraphs)}</article><p class="tono-end" aria-hidden="true">＊</p><nav class="tono-next" aria-label="前後の話">${prev}${next}</nav><section class="tono-section"><h2>この話の足元</h2><dl><dt>確認した資料</dt><dd><a href="${s.sourceUrl}">${ruby(s.sourceIssue+'「'+s.sourceTitle+'」')}</a>（紫波町公式サイトで確認、${japaneseDate(s.sourceCheckedAt)}閲覧）。</dd><dt>資料に記録された伝承</dt><dd>${ruby(s.evidence)}</dd><dt>『遠野物語』との関係</dt><dd>${ruby(s.relation)} <a href="original.html#story-${n}">第${n}話の原文へ →</a></dd>${wordNotes(s)}<dt>創作した部分</dt><dd>${ruby(s.invented)}</dd></dl></section><section class="tono-section"><p class="tono-label">やさしい再話 ／ 原作本文とは異なります</p><h2>『遠野物語』第${n}話</h2><div class="tono-reading">${paras(s.retelling)}</div><p class="tono-small">底本は青空文庫の新字新仮名版。短文化・語句の言い換え・一部省略をした再話初稿です。原作の細部・注記は、<a href="original.html#story-${n}">原文</a>で確認できます。</p></section><p><a href="sources.html">出典一覧・編集方針</a></p>`,'CreativeWork',s.updatedAt);
});
let src=fs.readFileSync('source-materials/tono-aozora-utf8.txt','utf8');
const start=src.indexOf('<div class="main_text">')+'<div class="main_text">'.length;
const end=src.indexOf('<div class="bibliographical_information">');
let main=src.slice(start,end).trim().replace(/<\/div>\s*$/,'');
let count=0;
main=main.replace(/<h3([^>]*)><a([^>]*)>([^<]+)<\/a><\/h3>/g,(all,a,b,label)=>{
 if(label==='題目')return `<h2 id="subjects">題目</h2>`;
 count++;return `<h2 id="story-${count}"><a${b}>第${count}話 <span class="tono-small">（${label}）</span></a></h2>`;
});
if(count!==119)throw new Error(`Expected 119 stories; got ${count}`);
main=main.replace(/<img\b[^>]*src="([^"]+)"[^>]*>/g,(tag,url)=>{const alt=tag.match(/alt="([^"]*)"/)?.[1]||'原典図版';return `<a class="tono-source-image" href="${new URL(url,'https://www.aozora.gr.jp/cards/001566/files/52504_49667.html').href}">${alt}（青空文庫の画像を開く）</a>`;});
const bib=src.slice(end,src.indexOf('<div class="notation_notes">'));
const toc=Array.from({length:119},(_,i)=>`<a href="#story-${i+1}">${i+1}</a>`).join('');
page(`${out}/original.html`,'遠野物語 原作全文','柳田国男『遠野物語』。青空文庫の新字新仮名版。序文・題目・全119話。',`<header class="tono-head"><p class="tono-label">原作 ／ 柳田国男</p><h1>遠野物語</h1><p>青空文庫・新字新仮名版。序文、題目、全119話。</p></header><div class="tono-note">表記は新字新仮名ですが、文章は文語です。原作の時代の表現や認識を含みます。やさしい再話と現代の創作は、<a href="../shin-tono.html">連作の入口</a>から読めます。</div>${tools()}<details class="tono-toc" open><summary>話番号から選ぶ（全119話）</summary><div class="tono-numbers">${toc}</div></details><article class="tono-reading tono-original">${main}</article><section class="tono-section" id="credits"><h2>底本・電子化の情報</h2>${bib}<h3>このサイトでの変更</h3><p>2026年11月8日：文字コードをUTF-8へ変換。青空文庫の本文と書誌情報を抽出し、サイトの見出し・話番号目次・文字サイズ設定を追加。画像は元画像へのリンクに置換。本文の語句は変更していません。改ページ等の注記は原ファイルのままです。</p><p><a href="https://www.aozora.gr.jp/cards/001566/card52504.html">青空文庫の図書カード</a> ／ <a href="https://www.aozora.gr.jp/cards/001566/files/52504_49667.html">取得元の本文</a> ／ <a href="https://www.aozora.gr.jp/guide/kijyunn.html">収録ファイルの取り扱い規準</a></p></section>`,'Book',originalUpdatedAt);
page(`${out}/sources.html`,'紫波異聞の出典と編集方針','新・遠野物語の資料記録と創作の境界。',`<header class="tono-head"><p class="tono-label">資料と編集</p><h1>話の出どころを、<br>残しておく。</h1></header><section class="tono-section"><h2>三つの文章を区別する</h2><dl><dt>原作</dt><dd>柳田国男『遠野物語』。青空文庫の新字新仮名版を用い、本文の語句を保存します。</dd><dt>やさしい再話</dt><dd>原作の内容を、短い文と身近な言葉で語り直したもの。省略と解釈を含むため、原文とは分けます。現在は第${stories.map(s=>s.original).join('・')}話を添えています。</dd><dt>紫波異聞</dt><dd>紫波町に伝わる話を土台にした現代の創作。資料に記録された伝承と創作の箇所を、各話の後ろに記します。</dd></dl><p>現在は公開資料による文献調査の段階です。現地取材・聞き取りは行っていません。資料に記された伝承の存在と、その出来事が実際にあったことは区別します。資料刊行当時の状況を、現在の状況とは扱いません。</p><p>「紫波郡」は現在の紫波町だけを指す名称ではありません。この連作では、町の公開資料で採録地と内容を確認した伝承を選んでいます。『紫波郡昔話』の採録地については別途確認し、未確認のものを採用済みの出典にはしません。</p></section>${stories.map((s,i)=>`<section class="tono-section"><h2>第${i+1}話 ${ruby(s.title)}</h2><p><a href="${s.sourceUrl}">${ruby(s.sourceIssue+'「'+s.sourceTitle+'」')}</a>。紫波町公式サイト、最終更新2023年3月29日。${japaneseDate(s.sourceCheckedAt)}閲覧。</p><p>${ruby(s.evidence)}</p><p>${ruby(s.relation)}</p><p><strong>創作：</strong>${ruby(s.invented)}</p><p><a href="${s.slug}.html">作品を読む →</a></p></section>`).join('')}<section class="tono-section"><h2>表記・挿絵・推敲</h2><p>文は短く、段落には余白を置きます。地名・人名と、読みを迷いやすい道具・農作業の語には初出でふりがなを添えます。意味の補足が必要な語は、各話の「ことばの補足」に短く記します。疑問の会話・メッセージ・直接の自問には「？」を付けます。文章の大きさも選べます。原作の読みやすい表記と、やさしい再話は同じものとして扱いません。</p><p>各話は、生活の具体性、人物の選択、説明し尽くさない結末を重ねて推敲しています。編者自身の実体験としては書いていません。</p><p>挿絵は文章の推敲後に検討します。人物や怪異をどこまで見せるか、読みを助ける場面はどこかを、作品ごとに決めます。現時点では新しい挿絵を入れていません。</p></section><a href="../shin-tono.html">← 連作の入口へ</a>`,'WebPage');
console.log(`Generated entry, ${stories.length} stories, original (119 chapters), sources.`);

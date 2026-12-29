/* MINA Official • 2026-12-28. One explicitly opted-in stream, no automatic page views. */
(() => {
  'use strict';
  const host = 'https://djnaoyaman.github.io';
  const measurement = 'G-H8FLV1B8H1';
  const container = 'GTM-5C8NB8QH';
  const site = 'youkai', category = 'culture', group = 'encyclopedia';
  // Fixed public paths only. Keep this list in sync with the published edition.
  const pages = new Set(["/youkai/","/youkai/category.html","/youkai/chronicle.html","/youkai/essay.html","/youkai/gendai-category-ai.html","/youkai/gendai-category-daiyokai.html","/youkai/gendai-category-gakko.html","/youkai/gendai-category-it.html","/youkai/gendai-category-itehoshii.html","/youkai/gendai-category-karada.html","/youkai/gendai-category-kokyo.html","/youkai/gendai-category-kurashi.html","/youkai/gendai-category-motorization.html","/youkai/gendai-category-ningen.html","/youkai/gendai-category-okane.html","/youkai/gendai-category-sangyo.html","/youkai/gendai-category-sauna.html","/youkai/gendai-category-senso.html","/youkai/gendai-category-shokuba.html","/youkai/gendai-category-shumatsu.html","/youkai/gendai-category-tabi.html","/youkai/gendai-yokai.html","/youkai/gendai/akegata-baba.html","/youkai/gendai/asefurashi.html","/youkai/gendai/ashi-nure.html","/youkai/gendai/bichonse.html","/youkai/gendai/bug-tsuki.html","/youkai/gendai/chouawase-baba.html","/youkai/gendai/cursor-de.html","/youkai/gendai/denchikirashi-nezumi.html","/youkai/gendai/densen-uba.html","/youkai/gendai/entotsu-onna.html","/youkai/gendai/fukuin-mushi.html","/youkai/gendai/futakatame-oni.html","/youkai/gendai/fuukiri-nyudo.html","/youkai/gendai/gakushuu-damashii.html","/youkai/gendai/haisen-karamashigumo.html","/youkai/gendai/hanashimori-danuki.html","/youkai/gendai/hasuu-gui.html","/youkai/gendai/hikae-gui.html","/youkai/gendai/hito-goma.html","/youkai/gendai/iatsu-gui.html","/youkai/gendai/iioki-jii.html","/youkai/gendai/isu-gui.html","/youkai/gendai/iware-jakki.html","/youkai/gendai/jogen-ma.html","/youkai/gendai/joriko.html","/youkai/gendai/juuden-nukimushi.html","/youkai/gendai/juuen-bou.html","/youkai/gendai/kagami-danuki.html","/youkai/gendai/kage-watashi.html","/youkai/gendai/kagimodoshi-kozou.html","/youkai/gendai/kaidan-hitodanoni.html","/youkai/gendai/kasagaeshi-gitsune.html","/youkai/gendai/kasamizu-bouzu.html","/youkai/gendai/kasawasure-ameonna.html","/youkai/gendai/kata-tebukuro.html","/youkai/gendai/kazami-bou.html","/youkai/gendai/keisen-tsukashinezumi.html","/youkai/gendai/kenson-danuki.html","/youkai/gendai/kerorinpa.html","/youkai/gendai/keshigomu-korogashidanuki.html","/youkai/gendai/kidoku-tsuki.html","/youkai/gendai/kidou-mushi.html","/youkai/gendai/kie-session-baba.html","/youkai/gendai/kigen-nezumi.html","/youkai/gendai/kikai-fuujioni.html","/youkai/gendai/kimetsuke-oni.html","/youkai/gendai/kizusamashi-de.html","/youkai/gendai/klaxon-bou.html","/youkai/gendai/kotoba-sazuke.html","/youkai/gendai/kouteikoi-douji.html","/youkai/gendai/koutou-boomerang-hagebou.html","/youkai/gendai/kozeni-korogashinezumi.html","/youkai/gendai/kurougaeshi-baba.html","/youkai/gendai/kusuriwasure-nezumi.html","/youkai/gendai/kuushuu-keihouchou.html","/youkai/gendai/kyuugyou-ategitsune.html","/youkai/gendai/kyuujitsu-netsuoni.html","/youkai/gendai/kyuushoku-tsukashinushi.html","/youkai/gendai/loyly-mugenbou.html","/youkai/gendai/maboroshi-prompt.html","/youkai/gendai/machiwabi-hime.html","/youkai/gendai/matome-ma.html","/youkai/gendai/menkyo-kawa.html","/youkai/gendai/michizure-gitsune.html","/youkai/gendai/midoku-uba.html","/youkai/gendai/miokuri-baba.html","/youkai/gendai/mitabi-teburinyudo.html","/youkai/gendai/mitsumori-fukuramioni.html","/youkai/gendai/mizu-moguri.html","/youkai/gendai/monzen-naoshibaba.html","/youkai/gendai/nagari-gitsune.html","/youkai/gendai/najimi-gui.html","/youkai/gendai/nantene-bou.html","/youkai/gendai/nayamidaki-onna.html","/youkai/gendai/nebou-okoshidori.html","/youkai/gendai/nefuda-danuki.html","/youkai/gendai/neppa-jizou.html","/youkai/gendai/nesage-atodashigitsune.html","/youkai/gendai/nigenigoshi-nezumi.html","/youkai/gendai/nokorihitoseki-okina.html","/youkai/gendai/norikaenogashi-bou.html","/youkai/gendai/okureitami-oni.html","/youkai/gendai/otomorashi-mushi.html","/youkai/gendai/otoshimono-shirasedori.html","/youkai/gendai/reigon-mushi.html","/youkai/gendai/retsutsumari-jii.html","/youkai/gendai/retsuwari-gitsune.html","/youkai/gendai/rinshitsu-sawagashidanuki.html","/youkai/gendai/sagashimono-kakushidanuki.html","/youkai/gendai/sakekiokutori-gitsune.html","/youkai/gendai/sakiayamari-san.html","/youkai/gendai/samesi-rounin.html","/youkai/gendai/seijaku-haranarimushi.html","/youkai/gendai/sekitan-nodo.html","/youkai/gendai/sekitori-danuki.html","/youkai/gendai/sentakumono-nurashionna.html","/youkai/gendai/sewayaki-baba.html","/youkai/gendai/shajiku-hime.html","/youkai/gendai/shashin-kuruwasezaru.html","/youkai/gendai/shikenmae-wasureoni.html","/youkai/gendai/shimeiate-gitsune.html","/youkai/gendai/shoui-ko.html","/youkai/gendai/shu-nyudo.html","/youkai/gendai/shukudai-kakushigitsune.html","/youkai/gendai/shuudenmachi-jii.html","/youkai/gendai/taiikumae-ameonna.html","/youkai/gendai/tamuroh.html","/youkai/gendai/tobirashime-kozou.html","/youkai/gendai/tsukuebarai-bou.html","/youkai/gendai/uragoe-bou.html","/youkai/gendai/wasuremono-tsugedori.html","/youkai/gendai/yofuke-nyudo.html","/youkai/gendai/yukagen-mori.html","/youkai/gendai/zenin-cc-bou.html","/youkai/gendai/zunen.html","/youkai/gender-yokai.html","/youkai/hare-ke.html","/youkai/hearn.html","/youkai/hyakumonogatari.html","/youkai/inoue-enryo.html","/youkai/joriko-story.html","/youkai/joriko.html","/youkai/kaidan/akazunoma.html","/youkai/kaidan/arinogyouretsu.html","/youkai/kaidan/ashiwokaruonna.html","/youkai/kaidan/atowoouotoko.html","/youkai/kaidan/choochinnohiwake.html","/youkai/kaidan/choochinnokaeshiwasure.html","/youkai/kaidan/chounoigon.html","/youkai/kaidan/egusashi.html","/youkai/kaidan/eitaibashinoyakusoku.html","/youkai/kaidan/fumitsukai.html","/youkai/kaidan/futagonohashi.html","/youkai/kaidan/hakononaka.html","/youkai/kaidan/hanabishi.html","/youkai/kaidan/hanami.html","/youkai/kaidan/henshin.html","/youkai/kaidan/hotarunoshuku.html","/youkai/kaidan/hyakumonogatarinoato.html","/youkai/kaidan/hyakumonogatarinohi.html","/youkai/kaidan/hyakumonogatarinohyakuichiwame.html","/youkai/kaidan/hyakumonogatariwoyameruotoko.html","/youkai/kaidan/ishinokioku.html","/youkai/kaidan/iwainohi.html","/youkai/kaidan/joumaeyanokagi.html","/youkai/kaidan/kagamishinoigon.html","/youkai/kaidan/kageboushinoshakkin.html","/youkai/kaidan/kagenobundake.html","/youkai/kaidan/kageokuri.html","/youkai/kaidan/kagononakanokoe.html","/youkai/kaidan/kakashimondou.html","/youkai/kaidan/kamadononakanokoe.html","/youkai/kaidan/kaminingyounokoi.html","/youkai/kaidan/kamiyui.html","/youkai/kaidan/karasunoigon.html","/youkai/kaidan/katatsumurinoshisha.html","/youkai/kaidan/kawatare.html","/youkai/kaidan/kietahanayome.html","/youkai/kaidan/kikunoyakusoku.html","/youkai/kaidan/kingyonome.html","/youkai/kaidan/kitsunenoyomeiri.html","/youkai/kaidan/kodamanoshukudai.html","/youkai/kaidan/koorinurinokage.html","/youkai/kaidan/koumoridonya.html","/youkai/kaidan/kubinashijizou.html","/youkai/kaidan/kujinomura.html","/youkai/kaidan/kujuukunohi.html","/youkai/kaidan/kumonoito.html","/youkai/kaidan/kuranonakanokoe.html","/youkai/kaidan/kyoukinonuma.html","/youkai/kaidan/mikazukinokatana.html","/youkai/kaidan/miminashihouichinootouto.html","/youkai/kaidan/mitsugonosanba.html","/youkai/kaidan/mittsunonegai.html","/youkai/kaidan/miyazakinohi.html","/youkai/kaidan/mojiuri.html","/youkai/kaidan/momijinotayori.html","/youkai/kaidan/momoyogayoi.html","/youkai/kaidan/morinonakanoutagai.html","/youkai/kaidan/mukadenochuukoku.html","/youkai/kaidan/mushinooto.html","/youkai/kaidan/nawanorennokoe.html","/youkai/kaidan/noumennoonna.html","/youkai/kaidan/obochigainokateikyoushi.html","/youkai/kaidan/okenonakanokao.html","/youkai/kaidan/ouraikippu.html","/youkai/kaidan/rashoumonnoato.html","/youkai/kaidan/ryousainokyaku.html","/youkai/kaidan/saigonokyaku.html","/youkai/kaidan/saigonotoushin.html","/youkai/kaidan/sainome.html","/youkai/kaidan/sakenominowana.html","/youkai/kaidan/sanninshimai.html","/youkai/kaidan/sanninshogen.html","/youkai/kaidan/seminoyadogae.html","/youkai/kaidan/senryoubako.html","/youkai/kaidan/shakkintori.html","/youkai/kaidan/shamisen.html","/youkai/kaidan/shamisenborinotsuki.html","/youkai/kaidan/shichiya.html","/youkai/kaidan/shinkiroonomise.html","/youkai/kaidan/sobayatai.html","/youkai/kaidan/sonryoya.html","/youkai/kaidan/sugorokunohate.html","/youkai/kaidan/suzurinonakanoumi.html","/youkai/kaidan/takeboukinoodori.html","/youkai/kaidan/taketorinogojitsu.html","/youkai/kaidan/tanmononoyukue.html","/youkai/kaidan/tonbonomichishirube.html","/youkai/kaidan/toushinnotsuzuki.html","/youkai/kaidan/tsujigirinoie.html","/youkai/kaidan/tsurunoongaeshinoato.html","/youkai/kaidan/ugokanaibantou.html","/youkai/kaidan/uwasa.html","/youkai/kaidan/wasuremono.html","/youkai/kaidan/yakushae.html","/youkai/kaidan/yanaginoshitanootoko.html","/youkai/kaidan/yoban.html","/youkai/kaidan/yomenaifumi.html","/youkai/kaidan/yoseatsumenoningyou.html","/youkai/kaidan/yuya.html","/youkai/kamakura-line-stamp.html","/youkai/kamakura-taxi-kaidan-01.html","/youkai/kamakura-taxi-kaidan-02.html","/youkai/kamakura-taxi-kaidan-03.html","/youkai/kamakura-taxi-kaidan-04.html","/youkai/kamakura-taxi-kaidan-05.html","/youkai/kamakura-taxi-kaidan-06.html","/youkai/kamakura-taxi-kaidan-07.html","/youkai/kamakura-taxi-kaidan-08.html","/youkai/kamakura-taxi-kaidan-09.html","/youkai/kamakura-taxi-kaidan-10.html","/youkai/kamakura-taxi-kaidan-11.html","/youkai/kamakura-taxi-kaidan-12.html","/youkai/kamakura-taxi-kaidan-13.html","/youkai/kamakura-taxi-kaidan.html","/youkai/kamakura.html","/youkai/kappa-color.html","/youkai/kitaro.html","/youkai/komatsu-kazuhiko.html","/youkai/kotsu-yokai.html","/youkai/map.html","/youkai/miyata-noboru.html","/youkai/mizuki-shigeru.html","/youkai/origuchi-shinobu.html","/youkai/pref/aichi.html","/youkai/pref/akita.html","/youkai/pref/aomori.html","/youkai/pref/chiba.html","/youkai/pref/ehime.html","/youkai/pref/fukui.html","/youkai/pref/fukuoka.html","/youkai/pref/fukushima.html","/youkai/pref/gifu.html","/youkai/pref/gunma.html","/youkai/pref/hiroshima.html","/youkai/pref/hokkaido.html","/youkai/pref/hyogo.html","/youkai/pref/ibaraki.html","/youkai/pref/ishikawa.html","/youkai/pref/iwate.html","/youkai/pref/kagawa.html","/youkai/pref/kagoshima.html","/youkai/pref/kanagawa.html","/youkai/pref/kochi.html","/youkai/pref/kumamoto.html","/youkai/pref/kyoto.html","/youkai/pref/mie.html","/youkai/pref/miyagi.html","/youkai/pref/miyazaki.html","/youkai/pref/nagano.html","/youkai/pref/nagasaki.html","/youkai/pref/nara.html","/youkai/pref/niigata.html","/youkai/pref/oita.html","/youkai/pref/okayama.html","/youkai/pref/okinawa.html","/youkai/pref/osaka.html","/youkai/pref/saga.html","/youkai/pref/saitama.html","/youkai/pref/shiga.html","/youkai/pref/shimane.html","/youkai/pref/shizuoka.html","/youkai/pref/tochigi.html","/youkai/pref/tokushima.html","/youkai/pref/tokyo.html","/youkai/pref/tottori.html","/youkai/pref/toyama.html","/youkai/pref/wakayama.html","/youkai/pref/yamagata.html","/youkai/pref/yamaguchi.html","/youkai/pref/yamanashi.html","/youkai/profile.html","/youkai/reliability.html","/youkai/researchers-map.html","/youkai/sasaki-kizen.html","/youkai/shin-tono.html","/youkai/shin-tono/kaeru-hi.html","/youkai/shin-tono/mizu-no-junban.html","/youkai/shin-tono/original.html","/youkai/shin-tono/saisho-no-hito.html","/youkai/shin-tono/sources.html","/youkai/shin-tono/togi-dai.html","/youkai/shin-tono/toguchi.html","/youkai/shokugyo-yokai.html","/youkai/shukyo-yokai.html","/youkai/tengu-junrei-01-tarobo.html","/youkai/tengu-junrei.html","/youkai/tengu-map.html","/youkai/terada-torahiko.html","/youkai/yama-yokai.html","/youkai/yanagita-kunio.html","/youkai/yokai/aburasumashi.html","/youkai/yokai/akaname.html","/youkai/yokai/akashaguma.html","/youkai/yokai/amamehagi.html","/youkai/yokai/amanojaku.html","/youkai/yokai/aoandon.html","/youkai/yokai/azukiarai.html","/youkai/yokai/azukibaba.html","/youkai/yokai/bakeneko.html","/youkai/yokai/betobetosan.html","/youkai/yokai/bunbukuchagama.html","/youkai/yokai/choukeshin.html","/youkai/yokai/danzaburodanuki.html","/youkai/yokai/dojohoshi.html","/youkai/yokai/dorotabo.html","/youkai/yokai/enkou.html","/youkai/yokai/furutsubakinorei.html","/youkai/yokai/futakuchionna.html","/youkai/yokai/gagoze.html","/youkai/yokai/gashadokuro.html","/youkai/yokai/gobodane.html","/youkai/yokai/hakutaku.html","/youkai/yokai/hakuzosu.html","/youkai/yokai/hashihime.html","/youkai/yokai/hitotsumekozo.html","/youkai/yokai/honeonna.html","/youkai/yokai/hyousube.html","/youkai/yokai/ibarakidoji.html","/youkai/yokai/ichimokuren.html","/youkai/yokai/inugami.html","/youkai/yokai/inugamigyoubu.html","/youkai/yokai/ippondatara.html","/youkai/yokai/isoonna.html","/youkai/yokai/itsumade.html","/youkai/yokai/ittanmomen.html","/youkai/yokai/jami.html","/youkai/yokai/jorougumo.html","/youkai/yokai/kakabe.html","/youkai/yokai/kamaitachi.html","/youkai/yokai/kanedama.html","/youkai/yokai/kappa.html","/youkai/yokai/kasha.html","/youkai/yokai/kawahime.html","/youkai/yokai/kawauso.html","/youkai/yokai/kawayagami.html","/youkai/yokai/kenmun.html","/youkai/yokai/kentyojitanuki.html","/youkai/yokai/keukegen.html","/youkai/yokai/kijimunaa.html","/youkai/yokai/kitsunebi.html","/youkai/yokai/konakijijii.html","/youkai/yokai/koropokkuru.html","/youkai/yokai/kudan.html","/youkai/yokai/kurababa.html","/youkai/yokai/kurozuka.html","/youkai/yokai/kyokotsu.html","/youkai/yokai/kyuuso.html","/youkai/yokai/maikubi.html","/youkai/yokai/makuragaeshi.html","/youkai/yokai/miagenyudo.html","/youkai/yokai/mikoshinyudo.html","/youkai/yokai/mokumokuren.html","/youkai/yokai/momijigari.html","/youkai/yokai/namahage.html","/youkai/yokai/nekomata.html","/youkai/yokai/nobusuma.html","/youkai/yokai/nopperabo.html","/youkai/yokai/nue.html","/youkai/yokai/nurarihyon.html","/youkai/yokai/nureonna.html","/youkai/yokai/nurikabe.html","/youkai/yokai/nurunurubouzu.html","/youkai/yokai/ogama.html","/youkai/yokai/onmoraki.html","/youkai/yokai/osakabehime.html","/youkai/yokai/oshirasama.html","/youkai/yokai/otoragitsune.html","/youkai/yokai/raijuu.html","/youkai/yokai/rajomonnooni.html","/youkai/yokai/rokurokubi.html","/youkai/yokai/ryomensukuna.html","/youkai/yokai/sakenoosuke.html","/youkai/yokai/sankichioni.html","/youkai/yokai/sanmotogorozaemon.html","/youkai/yokai/sarugami.html","/youkai/yokai/seko.html","/youkai/yokai/senpokukanpoku.html","/youkai/yokai/shichinindougyou.html","/youkai/yokai/shichininmisaki.html","/youkai/yokai/shii-yamaarashi.html","/youkai/yokai/shiramiyuuren.html","/youkai/yokai/shiranui.html","/youkai/yokai/shoujou.html","/youkai/yokai/shutendoji.html","/youkai/yokai/sodehikikozo.html","/youkai/yokai/sunakakebaba.html","/youkai/yokai/tairanomasakado.html","/youkai/yokai/takekiridanuki.html","/youkai/yokai/tamamonomae.html","/youkai/yokai/tantankororin.html","/youkai/yokai/tatamitataki.html","/youkai/yokai/tengaiyabu.html","/youkai/yokai/tengu.html","/youkai/yokai/tenka.html","/youkai/yokai/tenome.html","/youkai/yokai/tesso.html","/youkai/yokai/tsuchigumo.html","/youkai/yokai/tsukumogami.html","/youkai/yokai/tsuraraonna.html","/youkai/yokai/tsurubeotoshi.html","/youkai/yokai/ubume.html","/youkai/yokai/umibouzu.html","/youkai/yokai/ura.html","/youkai/yokai/ushioni.html","/youkai/yokai/uwan.html","/youkai/yokai/waira.html","/youkai/yokai/wanyudo.html","/youkai/yokai/yamabiko.html","/youkai/yokai/yamanba.html","/youkai/yokai/yamaotoko.html","/youkai/yokai/yamatanoorochi.html","/youkai/yokai/yanari.html","/youkai/yokai/yatonokami.html","/youkai/yokai/yoreiboshi.html","/youkai/yokai/yukionna.html","/youkai/yokai/zashikiwarashi.html","/youkai/zenkoku.html","/youkai/zetsumetsu-yokai.html","/youkai/zukan.html"]);
  const normalize = () => location.pathname.replace(/\/index\.html$/, '/');
  const path = normalize();
  if (location.origin !== host || !pages.has(path) || window.top !== window.self || window.__minaOfficial) return;
  const panel = document.querySelector('[data-mina-consent]');
  if (!panel || window.gtag || window.google_tag_manager ||
      document.querySelector('script[src*="googletagmanager.com/"]')) return;
  window.__minaOfficial = true;
  const consent = 'mina:consent:' + site + ':v1';
  const disable = 'ga-disable-' + measurement;
  const internal = ['mina:production','mina:opt-out','mina_internal','mina_analytics_disabled',
                    'mina.kpp.internal','kpp_internal','mina.kikizake.internal','buncho.analytics.qa'];
  const contentId = p => p.slice('/youkai/'.length).replace(/\.html$/, '').replace(/\//g, '_') || 'index';
  const item = contentId(path);
  const page = Object.freeze({
    site_id: site, site_category: category, content_group: group, content_id: item,
    page_location: host + path, page_title: '一見坊の【日本妖怪学体系】' + ' | ' + item, page_referrer: ''
  });
  let started = false, stopped = false, failed = false;
  const on = value => value === '1' || value === 'true';
  function choice() {
    try {
      const query = new URLSearchParams(location.search);
      if (query.get('mina_no_track') === '1' || query.get('mina_internal') === '1') {
        localStorage.setItem('mina:production','1');
        return 'blocked';
      }
      if (query.has('q') || location.origin !== host || normalize() !== path || navigator.webdriver ||
          navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
          window.minaOptOut || window.__MINA_INTERNAL__ ||
          (window[disable] && !stopped) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && k !== disable && window[k]) ||
          internal.some(k => on(localStorage.getItem(k)) || on(sessionStorage.getItem(k))) ||
          localStorage.getItem('analytics_consent') === 'denied' ||
          /(?:^|;\s*)(?:(?:mina_internal|mina_analytics_disabled|kpp_internal|mina:production|mina:opt-out)=(?:1|true)|analytics_consent=denied)(?:;|$)/.test(document.cookie) ||
          [...query.keys()].some(k => /^(?:(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal|mina_no_track)(?:$|[_-])|gtm_)/i.test(k)) ||
          query.get('via') === 'test' || /^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash)) return 'blocked';
      return localStorage.getItem(consent) === 'granted' ? 'granted' : 'denied';
    } catch { return 'blocked'; }
  }
  function stop() {
    if (started) {
      window[disable] = true;
      stopped = true;
    }
  }
  // Explicit lists prevent raw search terms, names and arbitrary URLs entering events.
  const categories = new Set('all daiyokai sangyo motorization it shokuba ningen kokyo shumatsu sauna ai senso itehoshii kurashi gakko okane karada tabi'.split(' '));
  const sections = new Set('nature deity shrine human animal household boundary urban visitor mystery'.split(' '));
  function params(name, p) {
    if (name === 'share' && ['native','copy_link'].includes(p.method)) {
      return {method:p.method,content_type:'page'};
    }
    if (name === 'encyclopedia_expand') return {};
    if (name === 'reading_mode_select' && item === 'profile' &&
        ['kamaitachi','nurikabe','kitsunebi','yanari','akaname','mokumokuren','sunakake','default'].includes(p.reading_mode))
      return {reading_mode:p.reading_mode};
    if (name === 'map_filter' && item === 'map' &&
        ['yokaiFilterPref','yokaiFilterCat','yokaiFilterRel'].includes(p.filter_key))
      return {filter_key:p.filter_key};
    if (name === 'youkai_category_select' &&
        ((p.selection_source === 'category_section' && sections.has(p.category_id)) ||
         (['category_link','category_filter'].includes(p.selection_source) && categories.has(p.category_id))))
      return {category_id:p.category_id,selection_source:p.selection_source};
    if (name === 'encyclopedia_navigate' && typeof p.target_path === 'string' &&
        ['navigation','content'].includes(p.selection_source)) {
      const target = p.target_path.replace(/\/index\.html$/, '/');
      if (pages.has(target) && target !== path)
        return {target_content_id:contentId(target),selection_source:p.selection_source};
    }
    if (name === 'youkai_search_no_result' && item === 'map') return {};
    if (['youkai_source_reader','youkai_source_open'].includes(name) &&
        item === 'shin-tono' && p.article_id === 'tono_archive') return {article_id:'tono_archive'};
    return null;
  }
  function tag() { window.dataLayer.push(arguments); }
  function publish(name, fields) {
    if (stopped || failed || document.prerendering || choice() !== 'granted') {
      if (started && choice() !== 'granted') stop();
      return false;
    }
    tag('event', name, {...page, ...fields, send_to:measurement});
    return true;
  }
  window.minaTrack = (name, p = {}) => {
    try {
      if (!started || name === 'page_view') return false;
      const safe = params(name, p);
      return safe !== null && publish(name, safe);
    } catch { return false; }
  };
  window.NaoyamanAnalytics = {track:window.minaTrack};
  window.minaMeasurementEnabled = () => started && !failed && !stopped && choice() === 'granted';
  function start() {
    if (started || stopped || failed || document.prerendering || choice() !== 'granted') return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied', personalization_storage:'denied'});
    tag('set',{...page, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, ads_data_redaction:true, url_passthrough:false});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tagScript = document.createElement('script');
    tagScript.async = true;
    tagScript.referrerPolicy = 'no-referrer';
    tagScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
    tagScript.onerror = () => { failed = true; stop(); refresh(); };
    document.head.appendChild(tagScript);
    if (publish('page_view', {})) document.dispatchEvent(new Event('mina:analytics-ready'));
  }
  function button(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mina-choice';
    b.textContent = label;
    return b;
  }
  const toggle = button('アクセス解析の設定');
  const details = document.createElement('span');
  details.className = 'mina-details';
  details.hidden = true;
  details.id = 'mina-analytics-details';
  toggle.setAttribute('aria-controls',details.id);
  toggle.setAttribute('aria-expanded','false');
  const yes = button('許可する'), no = button('許可しない');
  details.append(' このサイトの閲覧と操作を、サイト改善のためGoogle アナリティクスで集計します。許可するとCookieを使います。広告には利用しません。いつでも変更できます。 ',yes,' ',no);
  panel.append(toggle,details);
  function refresh() {
    const state = choice();
    if (state !== 'granted') stop();
    else try { start(); } catch { failed = true; stop(); }
    yes.disabled = state === 'blocked';
    toggle.setAttribute('aria-pressed',String(state === 'granted' && !failed && !stopped));
    toggle.textContent = 'アクセス解析の設定　' + (failed ? '読込失敗' : state !== 'granted' ? 'オフ' :
      stopped ? '次の表示からオン' : 'オン');
  }
  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded',String(!details.hidden));
    refresh();
  });
  function choose(value) {
    try {
      if (value === 'denied' || choice() !== 'blocked') localStorage.setItem(consent,value);
    } catch { stop(); }
    details.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    refresh();
    toggle.focus();
  }
  yes.addEventListener('click', () => choose('granted'));
  no.addEventListener('click', () => choose('denied'));
  ['pageshow','storage','popstate','hashchange'].forEach(e => window.addEventListener(e,refresh));
  ['visibilitychange','prerenderingchange'].forEach(e => document.addEventListener(e,refresh));
  refresh();
})();

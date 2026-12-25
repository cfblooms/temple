import { LANGS, lang as curLang, setLang, t as tr } from './i18n.js'; // 多語言（繁/簡/英）：畫面層翻譯，要很早載入
import { TEST, testSaveKey, initTestPanel } from './testmode.js'; // 試玩模式（?test=1），要最先載入：日期平移
import './style.css';
import './polish.css'; // 介面質感統一（圓角、陰影、描金線、按下回饋）
import './onboard-ux.css'; // 外部審核改善：人物分頁、供品推薦
import './readable.css'; // 文字可讀性：紅底白字加深、照片上的小字加描邊
import './review.css'; // 1216 審查：泡泡縮小、小徽章、說明字底色
import './hall-top.css';
import './fixes-1220.css'; // 12/20 試玩修正 // 手機殿內上方：神明列收合、小按鈕排一列，不擋神像
import './fixes-1222.css'; // 12/22 試玩修正
import './donate-info.css'; // 贊助說明頁＋香油錢提醒的字色
import './fixes-1223.css'; // 12/23 重玩檢查：連續天數膠囊、香油錢入口
import './launch.css'; // 上線前整理：觸控範圍
import './desktop.css'; // 電腦版版面
import './focus.css'; // 專注模式＋統一結果卡
import './vow.css'; // 心願簿＋還願
import './round2.css'; // 12-22 回訪新點子
import './desk.js'; // 電腦版右欄說明卡
import { applyIcons } from './icons.js'; // 全部按鈕圖示統一風格
import { SCENE_SVG } from './scene.js';
import { CHARS, DEFAULT_CHAR, charById, AV_W, AV_H } from './chars.js';
import { FORTUNES, CATEGORIES, DAILY, cn } from './fortunes.js';
import { QIAN_LISTS } from './qian-more.js';
import { HIDDEN_NO, lineFor, TITLE } from './rewards.js';
import { createQianBook } from './qianbook.js';
import { createDecor, DECOR } from './decor.js';
import { createRetention } from './retention.js';
import { createRegulars } from './regulars.js'; // 籤詩加量（各殿 24 首、心安籤 36 首）
import { initDaily, QIYU } from './daily.js';
import { createAtlas } from './atlas.js';
import { createRhythm } from './rhythm.js';
import { initSocial } from './social.js'; // 一起拜：人數、祈福牆、好友點燈、邀請碼、全家廟（D1） // 今日小規則、晨鐘暮鼓、虎爺今日心情 // 廟宇圖鑑總覽＋每月主題 // 每日輕任務、奇遇、香火
import { initNpc } from './npc.js'; // 殿裡的其他香客
import { initFx, emit, burst, onTick, setFxView, REDUCED_MOTION } from './fx.js';
import * as sfx from './audio.js';
import { renderCard } from './card.js';
import { renderQianImage, renderAmuletImage, renderThanksImage, shareCanvas, canShareFiles, GAME, siteUrl, shareLink } from './share.js';
import { furnaceSvg, bindJoss } from './joss.js';
import { initCaishen } from './caishen.js';
import { initYuelao } from './yuelao.js';
import { initTudigong } from './tudigong.js';
import { initMini, runMini, maybeMini } from './mini/index.js';
import { initWenchang } from './wenchang.js';
import { initJigong } from './jigong.js';
import { initSantaizi } from './santaizi.js';
import { initGuanyin } from './guanyin.js';
import { initGuangong } from './guangong.js';
import { initZhusheng } from './zhusheng.js';
import { initTaisui } from './taisui.js';
import { initMuniang } from './muniang.js';
import { initMile } from './mile.js';
import { initJigai } from './jigai.js';
import { initBanquet } from './banquet.js';
import { initPond } from './pond.js';
import { initStudy, initSleep, initBoard, initGate, initWash } from './places.js';
import { initXiaoren } from './xiaoren.js';
import { initNightMarket } from './nightmarket.js';
import { initShoujing } from './shoujing.js';
import { initFahui, fahuiNews } from './fahui.js';
import { initJingxin } from './jingxin.js';
import { initJieqian, TOPICS as ASK_TOPICS } from './jieqian.js';
import { initXitai, BIRTHDAYS } from './xitai.js';
import { initTiangong } from './tiangong.js';
import { tossJiao } from './jiaotoss.js';
import { initToday } from './today.js'; // 「今日」膠囊：節慶倒數＋每日小任務合成一顆
import { initAnalytics, onTrack } from './analytics.js';
import { createSeason } from './season.js';
import { createKeep, keepImg } from './keep.js'; // 節慶限定小物 // 香火季（每月一季的免費獎勵軌） // Umami 使用數據（沒設定就不載入）
import { initCloud } from './cloud.js'; // 匿名雲端存檔＋復原碼
import { initGuide } from './guide.js'; // 參拜流程進度條（新手引導）
import { initAmulet, AMULETS } from './amulet.js';
import { initFest } from './fest/index.js';
import { lunarFix, lunarOf, FESTIVALS, todayFests } from './fest/core.js';
import { wallet, EARN } from './wallet.js';
import { initShop, RESP, pantry, itemById, favOf, VEG_HALLS, notForHall, ITEMS as SHOP_ITEMS } from './shop.js';
import { initComeback, BX_PRICE } from './comeback.js';
import { createVows } from './vow.js'; // 心願簿＋還願＋年底心願回顧卡 // 補香券、虎爺離線禮物
import { lazyHosts } from './lazyhost.js'; // 還沒打開的殿／攤位先不下載圖
import { openInfo, infoFromUrl } from './donate-info.js'; // 聯絡／贊助說明／退款／條款／隱私
import { openDonate, donateOn, createDonate } from './donate.js'; // 香油錢箱（真的錢，自願贊助作者）
import mapUrl from './assets/temple-map.webp';
import hallBg from './assets/hall-bg.webp';
import hallFest from './assets/hall-festival.webp';
import caiBg from './assets/cai/cai-bg.webp';
import caiFest from './assets/cai/cai-festival.webp';
import yueBg from './assets/yue/yue-bg.webp';
import yueFest from './assets/yue/yue-festival.webp';
import tudiBg from './assets/tudi/tudi-bg.webp';
import tudiFest from './assets/tudi/tudi-festival.webp';
import wenBg from './assets/wen/wen-bg.webp';
import wenFest from './assets/wen/wen-festival.webp';
import jiBg from './assets/ji/ji-bg.webp';
import jiFest from './assets/ji/ji-festival.webp';
import sanBg from './assets/san/san-bg.webp';
import sanFest from './assets/san/san-festival.webp';
import gyBg from './assets/gy/gy-bg.webp';
import gyFest from './assets/gy/gy-festival.webp';
import ggBg from './assets/gg/gg-bg.webp';
import ggFest from './assets/gg/gg-festival.webp';
import zsBg from './assets/zs/zs-bg.webp';
import zsFest from './assets/zs/zs-festival.webp';
import tsBg from './assets/ts/ts-bg.webp';
import tsFest from './assets/ts/ts-festival.webp';
import tgBg from './assets/tg/tg-bg.webp';
import tgFest from './assets/tg/tg-festival.webp';
import tubeUrl from './assets/tube.webp';
import tubeFrontUrl from './assets/tube-front.webp';
import godMazu from './assets/gods/mazu.webp';
import godCai from './assets/gods/caishen.webp';
import godYue from './assets/gods/yuelao.webp';
import godWen from './assets/gods/wenchang.webp';
import godGuan from './assets/gods/guangong.webp';
import godGuanyin from './assets/gods/guanyin.webp';
import godJi from './assets/gods/jigong.webp';
import godTudi from './assets/gods/tudigong.webp';
import godZhu from './assets/gods/zhusheng.webp';
import godSan from './assets/gods/santaizi.webp';
import godTai from './assets/gods/taisui.webp';
import godTian from './assets/gods/tiangong.webp';
import godMu from './assets/gods/muniang.webp';
import godMile from './assets/gods/mile.webp';
// 神明列、選殿用的小圓頭像（168px 方形裁切），整張神像要 60～90KB，小頭像只要幾 KB
const UI_ART = import.meta.glob('./assets/ui/*.webp', { eager: true, import: 'default' }); // 介面小圖（設定齒輪等）：放進 src/assets/ui/ 就自動換上
const GOD_THUMB = import.meta.glob('./assets/gods/thumb/*.webp', { eager: true, import: 'default' });
const thumb = (id) => GOD_THUMB[`./assets/gods/thumb/${id}.webp`] || HALLS[id]?.face;
import muBg from './assets/mu/mu-bg.webp';
import muFest from './assets/mu/mu-festival.webp';
import mlBg from './assets/ml/ml-bg.webp';
import mlFest from './assets/ml/ml-festival.webp';
import flowersUrl from './assets/offer/flowers.webp';
import fruitUrl from './assets/offer/fruit.webp';
import cakesUrl from './assets/offer/cakes.webp';
import teaUrl from './assets/offer/tea.webp';
import { initCelebrate } from './celebrate.js'; // 聖筊慶祝
import { shakeInput, askMotion, motionReady } from './shakeinput.js'; // 搖手機搖籤
import { initBlink } from './blink.js'; // 神明眨眼
import { initTransition, go } from './transition.js'; // 進殿、換殿的過場
import './real/real.css'; // 真實體驗感（時間光線、天氣、煙、香客走動…）
import './ux-1222b.css'; // 12/22 試玩 UX 第二輪
import { initLight, timeLine } from './real/light.js';
import { initNightWin } from './real/nightwin.js';
import { initHaze } from './real/haze.js';
import { initBells } from './real/bells.js';
import { createJourney, OPEN_DAY as JOURNEY_OPEN } from './journey.js';
import { createHabit } from './habit.js';
import { createJieqi } from './jieqi.js';
import { createWeekend } from './weekend.js';
import { createRemind } from './remind.js';
import { createStory } from './story.js';
import { createOverseas, MAP_ICON as OVERSEAS_ICON, STATIONS as OVERSEAS_STATIONS } from './overseas.js';
import { createTrip } from './trip.js';
import { createParade } from './parade.js';
import { termOf } from './jieqi.js';
const SEASON_IMG = import.meta.glob('./assets/season/*.webp', { eager: true, import: 'default' });
import { initWeather } from './real/weather.js';
import { notices, boardHtml, memoLine, weekNo } from './real/board.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- 存檔（只存在這支手機的瀏覽器） ---------- */
const REAL_KEY = 'cyber-temple.v1', KEY = testSaveKey(REAL_KEY); // 試玩模式用另一份存檔
const state = {
  name: '香客', char: DEFAULT_CHAR, muted: false, amb: true, haptic: true,
  fish: 0, streak: 0, lastCheckin: '', affection: 0,
  fortune: null, // { no, cat, wish, date }
};
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
// 隱藏中的殿／攤位，背景和道具圖等第一次打開才下載（首次打開少抓好幾 MB）
lazyHosts([...document.querySelectorAll('#sceneWrap > div[id$="Host"]')].filter((h) => h.id !== 'sceneHost'),
  { first: () => Object.entries(HALLS).filter(([id]) => id !== hall).map(([, H]) => (festive ? H.fest : H.bg)) });
// 雲端備份（cloud.js）：每次存檔記下時間，4 秒後悄悄備份；試玩模式、內嵌預覽不備份
const cloud = initCloud({ key: KEY, state, bootT: state._t || 0, enabled: KEY === REAL_KEY && window.top === window.self && location.protocol.startsWith('http') });
const save = () => { state._t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} cloud.schedule(); };
wallet.bind(state, save, { emit });
const stats = initAnalytics({ state, save, enabled: KEY === REAL_KEY && window.top === window.self });
// 只在這次參拜有效的狀態
const session = { lit: false, incenseUntil: 0, xiaoRun: 0, busy: false, drawFails: 0, shengRun: 0, confirming: false };
let trip = null, parade = null;
let daily = null, npc = null, vows = null, rhythm = null, social = null, journey = null, habit = null, jieqi = null, weekend = null; // 最後面才建立（要等各殿、攤位都準備好）
let weather = null; // 真實天氣（real/weather.js），沒開就是 null
const wxSmoke = () => weather?.smokeOpts() || {}; // 冷天香煙比較濃

/* ---------- 日期與農曆 ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const LM = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const LD = (n) => n === 10 ? '初十' : n === 20 ? '二十' : n === 30 ? '三十'
  : (n < 10 ? '初' : n < 20 ? '十' : n < 30 ? '廿' : '三十') + '一二三四五六七八九'[(n % 10) - 1];
function lunar(d = new Date()) {
  const fx = lunarFix(d); if (fx) return { text: `農曆${LM[fx.mon - 1]}月${LD(fx.day)}`, ...fx };
  try {
    const parts = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d);
    const m = parts.find((p) => p.type === 'month').value, day = +parts.find((p) => p.type === 'day').value;
    const leap = /閏|bis/.test(m), mon = parseInt(m.replace(/\D/g, ''), 10);
    if (!mon || !day) return null;
    return { text: `農曆${leap ? '閏' : ''}${LM[mon - 1]}月${LD(day)}`, day, mon, leap };
  } catch { return null; }
}
const L = lunar();
const isYa = !!L && (L.day === 2 || L.day === 16); // 初二、十六做牙
// 節慶廟（方案三）：春節 正月初一～十五、土地公與濟公生 二月初二（頭牙）、文昌生 二月初三、媽祖生 三月廿三、中秋 八月十五、三太子 九月初九、觀音 二月／六月／九月十九、註生娘娘 三月二十、關公 六月廿四、尾牙 臘月十六（太歲殿的正月安太歲季跟春節同一段）。中元不換紅燈籠。
const FESTS = [[1, 1, 15, '春節'], [2, 2, 2, '土地公・濟公聖誕'], [2, 3, 3, '文昌帝君聖誕'], [3, 23, 23, '媽祖聖誕'], [8, 15, 15, '中秋'], [9, 9, 9, '三太子聖誕'], [2, 19, 19, '觀音菩薩聖誕'], [6, 19, 19, '觀音菩薩成道日'], [9, 19, 19, '觀音菩薩出家日'], [3, 20, 20, '註生娘娘聖誕'], [6, 24, 24, '關聖帝君聖誕'], [7, 18, 18, '瑤池金母聖誕'], [12, 16, 16, '尾牙'], [3, 15, 15, '趙公明元帥聖誕'], [7, 22, 22, '財神爺聖誕']];
const fest = L && !L.leap ? FESTS.find(([m, a, b]) => L.mon === m && L.day >= a && L.day <= b) : null;
let festive = !!fest;
// 每座殿：背景、人偶跪的高度（拜墊）、香爐的上下位移。點燭、上香、擲筊、抽籤共用同一套。
const HALLS = {
  main: { name: '正殿', god: '媽祖', face: godMazu, bg: hallBg, fest: hallFest, base: 545, burnerDy: 14, noZoom: true, candles: [[26, 4], [-26, 4]] }, // 新背景（媽祖＋千里眼順風耳）照月老閣的近景構圖，不放大；拜墊畫在背景上，人跪的高度 545
  cai: { name: '財神聚寶閣', god: '財神', face: godCai, bg: caiBg, fest: caiFest, base: 536, burnerDy: 0 },
  yue: { name: '月老閣', god: '月老', face: godYue, bg: yueBg, fest: yueFest, base: 593, burnerDy: 14 },
  tudi: { name: '福德祠', god: '土地公', face: godTudi, bg: tudiBg, fest: tudiFest, base: 536, burnerDy: 0 },
  wen: { name: '文昌閣', god: '文昌', face: godWen, bg: wenBg, fest: wenFest, base: 536, burnerDy: 0 },
  ji: { name: '濟公堂', god: '濟公', face: godJi, bg: jiBg, fest: jiFest, base: 536, burnerDy: 0 },
  san: { name: '三太子殿', god: '三太子', face: godSan, bg: sanBg, fest: sanFest, base: 536, burnerDy: 0 },
  gy: { name: '觀音殿', god: '觀音', face: godGuanyin, bg: gyBg, fest: gyFest, base: 536, burnerDy: 0 },
  gg: { name: '關帝殿', god: '關公', face: godGuan, bg: ggBg, fest: ggFest, base: 536, burnerDy: 0 },
  zs: { name: '註生娘娘殿', god: '註生娘娘', face: godZhu, bg: zsBg, fest: zsFest, base: 536, burnerDy: 0 },
  ts: { name: '太歲殿', god: '太歲', face: godTai, bg: tsBg, fest: tsFest, base: 545, burnerDy: 14, noZoom: true, npcLeftOnly: true },
  // 母娘、彌勒的背景照月老閣的構圖生，不用放大
  mu: { name: '瑤池宮', god: '母娘', face: godMu, bg: muBg, fest: muFest, base: 593, burnerDy: 14, noZoom: true },
  ml: { name: '歡喜堂', god: '彌勒', face: godMile, bg: mlBg, fest: mlFest, base: 593, burnerDy: 14, noZoom: true, candles: [[30, 0], [-8, 0]] }, // 左邊燭台往內挪，不被供桌上的金橘盆擋住
  tg: { name: '凌霄寶殿', god: '天公', face: godTian, bg: tgBg, fest: tgFest, base: 545, burnerDy: 14, noZoom: true }, // 新背景照月老閣的構圖生，不用放大；拜墊畫在背景上，比月老高一些，所以人跪的高度 545
};
// 月老閣的鏡頭比較近（神像大、供桌大），其他殿的背景以供桌桌面 (182, 380) 為中心放大到同樣的比例
const ZOOM = 1.38, ANCHOR = [182, 380];
for (const [k, H] of Object.entries(HALLS)) {
  if (k === 'yue' || H.noZoom) continue;
  H.zoom = ZOOM; H.base = Math.round(ANCHOR[1] + (H.base - ANCHOR[1]) * ZOOM);
}
const bgTransform = (H) => (H.zoom ? `translate(${ANCHOR[0]} ${ANCHOR[1]}) scale(${H.zoom}) translate(${-ANCHOR[0]} ${-ANCHOR[1]})` : '');
let hall = 'main';
const hallImg = () => { const u = festive ? HALLS[hall].fest : HALLS[hall].bg; try { localStorage.setItem('temple-boot-bg', u); } catch {} return u; }; // 下次打開時 index.html 先抓這張
const today = new Date();
const dateLine = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}${L ? '・' + L.text : ''}`;
const lunarLine = () => { $('#lunar').innerHTML = L ? `${L.text.replace(/^農曆/, '<span class="lp">農曆</span>').replace(/(月)(?!.*月)(.+)$/, '$1<span class="ld">$2</span>')}${fest ? `<br><b>${fest[3]}</b>` : isYa ? '<br><b>今日做牙</b>' : ''}` : ''; };
lunarLine();

/* ---------- 對話列 ---------- */
const WHO = { temple: ['廟公', ''], cat: ['虎爺', 'cat'], god: ['神明指引', 'god'] };
// 手機上廟公那格改成浮在畫面上方的小泡泡：讀完自己收起來，手指一碰畫面或點泡泡就馬上收，不會一直擋著（桌機一樣是固定的一條）
const SAY_FLOAT = matchMedia('(max-width: 600px), (pointer: coarse)');
let lastKnow = '';
let sayCount = 0, sayTimer = 0, sayAt = 0, sceneSince = 0, sayPending = false;
const sayHide = () => { clearTimeout(sayTimer); $('#say').classList.add('gone'); };
// 進殿／進攤位的招呼語：今天看過一次就不再自己跳出來（換殿換來換去不會一直被同一段話擋住）
const SEEN_KEY = 'cyber-temple.saySeen';
const hashText = (t) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h.toString(36); };
let saySeen = { d: dayKey(), h: [] };
try { const o = JSON.parse(localStorage.getItem(SEEN_KEY)); if (o && o.d === saySeen.d && Array.isArray(o.h)) saySeen = o; } catch {}
const greetSeen = (t) => {
  const h = hashText(t); if (saySeen.d !== dayKey()) saySeen = { d: dayKey(), h: [] };
  if (saySeen.h.includes(h)) return true;
  saySeen.h = [...saySeen.h.slice(-80), h]; try { localStorage.setItem(SEEN_KEY, JSON.stringify(saySeen)); } catch {}
  return false;
};
// 英文：整段含標籤的字串逐個文字節點翻（跟畫面層一樣的切法），不會翻成半英半中
function trHtml(h) {
  if (!/</.test(h)) return tr(h);
  const d = document.createElement('template'); d.innerHTML = h;
  const w = document.createTreeWalker(d.content, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/[\u3400-\u9fff]/.test(n.nodeValue)) n.nodeValue = tr(n.nodeValue);
  return d.innerHTML;
}
function say(text, who = 'temple') {
  const el = $('#say'), w = $('#sayWho');
  // 知識層：<small class="know"> 裡的習俗補充不跟操作指令擠在一起，收進「了解習俗」按鈕，點了才用面板展開
  lastKnow = '';
  text = String(text).replace(/<br>\s*<small class="know">([\s\S]*?)<\/small>|<small class="know">([\s\S]*?)<\/small>/g, (_, a, b) => { lastKnow += (lastKnow ? '<br>' : '') + (a || b); return ''; });
  // 手機上神明指引只留第一句（約 24 字內），其餘收進「看更多」，不再三四行蓋住神明列
  let knowLabel = '了解習俗';
  const en = curLang === 'en';
  if (en) { text = trHtml(text); knowLabel = tr(knowLabel); } // 英文：先翻整句再切第一句（切成半句中文就翻不到了）
  if (who === 'god' && SAY_FLOAT.matches && !$('#sceneWrap').classList.contains('festing')) {
    const plain = text.replace(/<[^>]+>/g, ''), m = en ? plain.match(/^[^.!?]{4,90}[.!?](?=\s|$)/) : plain.match(/^[^。！？]{4,40}[。！？]/);
    if (m && plain.length > m[0].length + (en ? 12 : 6) && !/<[a-z]/i.test(text)) { lastKnow = (plain.slice(m[0].length) + (lastKnow ? '<br>' + lastKnow : '')); text = m[0]; knowLabel = en ? tr('看更多') : '看更多'; }
  }
  const full = text + (lastKnow ? ` <button type="button" class="say-know">${knowLabel}</button>` : '');
  const same = $('#sayText').innerHTML === full && !el.classList.contains('gone') && performance.now() - sayAt < 8000;
  w.textContent = WHO[who][0]; w.className = 'say-who ' + WHO[who][1];
  $('#sayText').innerHTML = full;
  // 同一個畫面第 2 次起縮成一行（只留第一句），不重複蓋住神像上方
  if (!same) sayCount++;
  el.classList.toggle('short', sayCount > 1 && !$('#sceneWrap').classList.contains('festing'));
  // 字被「…」切掉的話，放寬到 6 行讓整句看得到（手機泡泡會自己收，不會一直擋著）——審查 #8
  { const tx = $('#sayText'); el.classList.remove('long'); if (SAY_FLOAT.matches && tx.scrollHeight > tx.clientHeight + 2) el.classList.add('long'); }
  clearTimeout(sayTimer);
  // 左邊有「參拜 n/4」教學面板時，進殿招呼語不再重複一次（只留一層提示）
  const riteOn = (() => { const r = $('.rite'); return !!(r && !r.hidden && r.offsetParent); })();
  if (SAY_FLOAT.matches && performance.now() - sceneSince < 1500 && riteOn && who !== 'cat') { el.classList.add('gone'); sayFit(); return; }
  if (SAY_FLOAT.matches && performance.now() - sceneSince < 1500 && greetSeen($('#sayText').textContent)) { el.classList.add('gone'); sayFit(); return; }
  // 手指正按著畫面做動作：先不跳泡泡（不要在拖東西的時候擋住上面），放開手指再出來
  if (SAY_FLOAT.matches && $('#sceneWrap').classList.contains('touching')) { el.classList.add('gone'); sayPending = true; return; }
  sayPending = false;
  sayAt = performance.now();
  if (!same) { el.classList.remove('pop', 'open', 'gone'); void el.offsetWidth; el.classList.add('pop'); }
  sayFit();
  if (SAY_FLOAT.matches) {
    const n = $('#sayText').textContent.length; // 大約一秒讀 10 個字，最短 2.2 秒、最長 9 秒；手指一碰畫面任何地方就收
    const cap = $('#sceneWrap').classList.contains('festing') ? 4500 : who === 'god' ? 4000 : 9000; // 節慶小遊戲：說明最多留 4.5 秒，不要一直蓋在玩法上方
    sayTimer = setTimeout(sayHide, Math.min(cap, Math.max(2200, 900 + n * 95)));
  }
}
// 廟公只佔兩行，話太長就出現 ▾，點一下展開（蓋在場景上，場景不會被推下去）
function sayFit() { const t = $('#sayText'); $('#say').classList.toggle('more', !SAY_FLOAT.matches && (t.scrollHeight > t.clientHeight + 2 || $('#say').classList.contains('open'))); }
$('#say').addEventListener('click', (e) => {
  const k = e.target.closest('.say-know');
  if (k) { e.stopPropagation(); openSheet('小知識', `<p class="know-body">${lastKnow}</p><p class="hint">各地、各廟習慣不太一樣，真的去廟裡時照廟方的說明就好。</p>`); return; }
  const el = $('#say'); if (SAY_FLOAT.matches) { sayHide(); return; } if (el.classList.contains('more')) el.classList.toggle('open'); });
// 手機上泡泡不擋手指（點下去直接點到底下的神明、按鈕），手指一碰畫面任何地方說明字就收起來
document.addEventListener('pointerdown', (e) => { if (SAY_FLOAT.matches && !e.target.closest?.('.say-know')) sayHide(); }, true);
// 桌機：碰遊戲畫面就把展開的長說明收回兩行
$('.stage').addEventListener('pointerdown', () => { if (!SAY_FLOAT.matches) $('#say').classList.remove('open'); }, true);
$('#sceneWrap').addEventListener('pointerdown', (e) => { if (e.target.closest?.('.today-chip, .basket-chip, .gods, .fest-chip, .quest-chip, .say-know, .tap-easy')) return; $('#sceneWrap').classList.add('touching'); }, true); // 按在「今日／供品／換神明」這些浮動按鈕上不算在操作場景：否則按鈕在放開前就被藏起來，滑鼠點了沒反應（審查 #4）
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => {
  $('#sceneWrap').classList.remove('touching');
  if (sayPending) { sayPending = false; const t2 = $('#sayText').innerHTML, w = $('#sayWho').className.split(' ')[1] || ''; setTimeout(() => say(t2, Object.keys(WHO).find((k) => WHO[k][1] === w) || 'temple'), 120); }
});
SAY_FLOAT.addEventListener?.('change', () => { clearTimeout(sayTimer); $('#say').classList.remove('gone', 'open'); sayFit(); });
addEventListener('resize', () => { $('#say').classList.remove('open'); sayFit(); });
addEventListener('resize', () => { if (!$('#sceneWrap').hidden) applyView(view); }); // 轉向、網址列收起時，重算全景要往上露多少
document.fonts?.ready.then(sayFit);

/* ---------- 場景 ---------- */
$('#sceneHost').innerHTML = SCENE_SVG(hallImg());
// 點農曆可預覽平日／節慶兩種廟（試玩用）
$('#lunar').addEventListener('click', () => {
  festive = !festive;
  $('#hallBg').setAttribute('href', hallImg()); paintBlink();
  const FEST_SAY = { yue: '這是七夕的月老閣：滿天燈籠和愛心，桃花瓣飄下來。', tudi: '這是頭牙（二月初二）和尾牙（臘月十六）的福德祠：榕樹上掛滿紅燈籠和銅錢串。', wen: '這是文昌帝君聖誕和考季的文昌閣：紅燈籠和許願木牌掛滿書架。', ji: '這是濟公聖誕的濟公堂：橘色燈籠一串一串，紅葫蘆掛在柱子上。', san: '這是九月初九三太子聖誕：紅燈籠、彩色氣球，供桌鋪上紅桌巾。', gy: '這是觀音菩薩紀念日的觀音殿：蓮花燈一盞一盞飄在空中。', gg: '這是六月廿四關聖帝君聖誕：紅燈籠掛滿大殿，供桌鋪上龍紋紅桌巾。', zs: '這是三月二十註生娘娘聖誕：花環和燈籠掛滿殿裡，花瓣飄下來。', ts: '這是正月安太歲季的太歲殿：紅燈籠一串一串掛起來。', mu: '這是七月十八瑤池金母聖誕：燈籠和桃花掛滿瑤池宮。', ml: '這是正月初一彌勒佛誕：紅燈籠、鞭炮串和金橘擺滿歡喜堂。', tg: '這是正月初九天公生的凌霄寶殿：甘蔗立在供桌兩旁，紅燈籠掛滿大殿。' };
  say(festive ? `${FEST_SAY[hall] || '這是過年過節的廟：紅燈籠全掛上了。'}再點一次農曆換回平日。` : '換回平日的廟。');
});
const blink = initBlink($('#blinkImg'));
const nightWin = initNightWin($('#winNight'), () => state.fxLight !== false);
const paintBlink = () => { blink.set(hall, festive, bgTransform(HALLS[hall])); nightWin.set(hall, festive, bgTransform(HALLS[hall])); };
initFx($('#fx'));
const celebrate = initCelebrate({ emit, burst, sfx, say, reduced: REDUCED_MOTION });
const svg = $('#sceneHost svg');
const S = (id) => svg.getElementById ? svg.getElementById(id) : svg.querySelector('#' + id);

/* ---------- 鏡頭：點燭、上香、獻供時把供桌拉近 ---------- */
const VH = 645 / 360, FULL = { x: 0, y: 0, w: 360 };
let view = { ...FULL }, camRun = 0, camTimer = 0;
const zoomed = () => view.w < 359;
// 殿內（不含攤位）畫面在手機上可以比 360:645 寬一點：多出來的寬度用「從上面裁掉一點天花板」換，底下的地板、跪墊、道具都不動
const HALL_SVGS = '#sceneHost > svg, #caiHost > svg, #yueHost > svg, #tudiHost > svg, #wenHost > svg, #jiHost > svg, #sanHost > svg, #gyHost > svg, #ggHost > svg, #zsHost > svg, #tsHost > svg, #muHost > svg, #mlHost > svg, #tgHost > svg, #jgHost > svg';
function fitHallSvgs() { document.querySelectorAll(HALL_SVGS).forEach((el) => el.setAttribute('preserveAspectRatio', 'xMidYMax slice')); }
const VIEW_LIFT = 16, PULL_BACK = 1.07;
function applyView(v) {
  // 畫面比 360:645 寬時上面會被裁掉一截；拉近時把鏡頭往上挪一半裁掉的量，要看的東西才會在看得到的那塊正中間（全景時不挪，裁掉的是天花板）
  const wrap = $('#sceneWrap'), r = wrap.getBoundingClientRect();
  // 手機上放大過背景的殿：全景時鏡頭再退後一點（底邊不動），神像上方的屋頂、光圈完整露出來；拉近時漸漸回到原本的特寫
  if (r.width && v.w > 220 && HALLS[hall]?.zoom && SAY_FLOAT.matches && wrap.classList.contains('wide') && !wrap.classList.contains('festing')) {
    const w2 = v.w * (1 + (PULL_BACK - 1) * Math.max(0, Math.min(1, (v.w - 220) / 140)));
    v = { x: v.x - (w2 - v.w) / 2, y: v.y + (v.w - w2) * VH, w: w2 };
  }
  if (r.width) {
    const hidden = Math.max(0, v.w * (VH - r.height / r.width)), k = Math.max(0, Math.min(1, (360 - v.w) / 140));
    // 手機上天花板被裁很多時，全景再往上多露 16 單位（少裁天花板、改裁拜墊前面一點空地），神像頭頂不會頂到上面的神明列
    const lift = hidden > 60 && !$('#sceneHost').hidden ? VIEW_LIFT * (1 - k) : 0; // 只有殿內往上露；攤位的底下有道具名字（魚飼料、小烏龜…），往上挪會被切掉
    v = { ...v, y: v.y - hidden * k / 2 - lift };
  }
  const box = `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${(v.w * VH).toFixed(2)}`;
  document.querySelectorAll('#sceneHost > svg, #caiHost > svg, #yueHost > svg, #tudiHost > svg, #wenHost > svg, #jiHost > svg, #sanHost > svg, #gyHost > svg, #ggHost > svg, #zsHost > svg, #tsHost > svg, #muHost > svg, #mlHost > svg, #jgHost > svg, #bzHost > svg, #xrHost > svg, #sjHost > svg, #fhHost > svg, #jxHost > svg, #fsHost > svg, #xiHost > svg, #tgHost > svg, #jqHost > svg, #ysHost > svg, #zxHost > svg, #xdHost > svg, #rjHost > svg, #smHost > svg, #waHost > svg').forEach((el) => el.setAttribute('viewBox', box));
  setFxView(v.x, v.y, v.w);
}
function camera(to, ms = 650) {
  clearTimeout(camTimer);
  const from = { ...view }, run = ++camRun;
  $('#sceneWrap').classList.toggle('close-up', to.w < 359);
  if (REDUCED_MOTION || !ms || (from.x === to.x && from.y === to.y && from.w === to.w)) { view = { ...to }; applyView(view); return; }
  let t0 = null;
  onTick((t) => {
    if (run !== camRun) return false;
    if (t0 === null) t0 = t;
    const k = Math.min(1, (t - t0) / (ms / 1000)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    view = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e };
    applyView(view);
    if (k >= 1) return false;
  });
}
// 供桌特寫：兩支蠟燭、香爐、供品都在畫面裡，下面還看得到跪著的自己
function altarView(dy = 0) { const w = 214, cy = 384 + dy + (HALLS[hall] ? HALLS[hall].burnerDy : 0); return { x: 182 - w / 2, y: cy - (w * VH) / 2, w }; }
const zoomIn = () => camera(altarView());
// 給各殿用的鏡頭：做動作時把那一塊放大，放開再拉回全景
// 換殿／換遊戲後，手指還沒碰任何東西之前不准自己拉近（上一個遊戲留下的計時器、一進門就放大，都會讓畫面莫名其妙變大）
let lastInput = 0, sceneAt = 0;
const markScene = () => { sceneAt = sceneSince = performance.now(); sayCount = 0; };
document.addEventListener('pointerdown', () => { lastInput = performance.now(); }, true);
document.addEventListener('keydown', () => { lastInput = performance.now(); }, true);
const cam = {
  zoom(cx, cy, w = 220, ms = 450) {
    if (lastInput <= sceneAt) return; const h = w * VH; camera({ x: Math.max(0, Math.min(360 - w, cx - w / 2)), y: Math.max(0, Math.min(645 - h, cy - h / 2)), w }, ms); },
  reset(delay = 0) { zoomOut(delay); },
};
function zoomOut(delay = 0) { clearTimeout(camTimer); camTimer = setTimeout(() => camera(FULL), delay); }

let prayTimer = 0; // 閉眼祈禱換圖的計時（見 prayEyes）
function paintAvatar() {
  const c = charById(state.char);
  const el = S('avatarImg'), h = AV_H * c.scale, w = AV_W * c.scale;
  el.setAttribute('href', c.kneel); clearTimeout(prayTimer);
  for (const u of [c.pray, ...Object.values(c.poses || {})]) if (u) new Image().src = u; // 先載好閉眼版，換圖時才不會閃一下空白
  el.setAttribute('width', w); el.setAttribute('height', h);
  el.setAttribute('x', 182 - w / 2); el.setAttribute('y', 536 - h); // 其他殿用 #avatarG 整組往下移
  $('#meThumb').src = c.face;
  $('#meName').textContent = state.name;
}
paintAvatar();

// 頂列連續天數：今天上過＝金色「連續 N 天」；昨天上過、今天還沒＝「今天上香＝第 N+1 天」；更早就不顯示（已經斷了）
function paintStreak() {
  const el = $('#streakPill'); if (!el) return;
  const n = state.streak || 0, y = new Date(); y.setDate(y.getDate() - 1);
  const today = state.lastCheckin === dayKey(), alive = today || state.lastCheckin === dayKey(y);
  if (n < 2 || !alive) { el.hidden = true; return; }
  el.hidden = false; el.classList.toggle('done', today);
  el.textContent = today ? `連續 ${n} 天` : `上香＝第 ${n + 1} 天`;
  el.setAttribute('aria-label', today ? `已連續參拜 ${n} 天` : `連續 ${n} 天，今天上香就是第 ${n + 1} 天`);
}
setInterval(() => paintStreak(), 30000);
function updateFish() { paintStreak(); $('#fishCount').textContent = state.fish; const f = $('.fish'); if (f) f.hidden = !state.fish && !(state.affection > 0); } // 還沒有小魚乾也沒餵過虎爺：先不顯示「虎爺 0」
updateFish();

/* ---------- 福氣幣（全廟共用的遊戲幣，見 wallet.js） ---------- */
wallet.bind(state, save, {
  emit,
  short: (need) => { sfx.knock(); say(`福氣幣還差 <b>${need}</b> 枚。每天上香、到各殿上香、摸財神元寶都會得到福氣幣。`); },
});
// 每次福氣幣增減都跳一行「+X 福氣幣（原因）」，同一瞬間的多筆合併成一行（審查 #7）
let fuToastEl = null, fuToastT = 0, fuToastSum = 0, fuToastWhy = [];
function fuToast(d, why) {
  if (!d || why === 'bind' || why === 'short') return;
  why = why || '獎勵'; fuToastSum += d; if (!fuToastWhy.includes(why)) fuToastWhy.push(why);
  if (!fuToastEl) { fuToastEl = document.createElement('div'); fuToastEl.className = 'fu-toast'; fuToastEl.setAttribute('role', 'status'); document.body.appendChild(fuToastEl); }
  const dots = fuToastWhy.length > 2 ? '…' : '', sg = fuToastSum > 0 ? '+' : '−', nn = Math.abs(fuToastSum);
  fuToastEl.textContent = curLang === 'en' ? `${sg}${nn} fortune coins (${fuToastWhy.slice(0, 2).map((w) => tr(w)).join(', ')}${dots})` : `${sg}${nn} 福氣幣（${fuToastWhy.slice(0, 2).join('、')}${dots}）`;
  fuToastEl.classList.add('on');
  clearTimeout(fuToastT);
  fuToastT = setTimeout(() => { fuToastEl.classList.remove('on'); fuToastSum = 0; fuToastWhy = []; }, 2200);
}
wallet.onChange((n, d, why) => {
  fuToast(d, why);
  $('#fuCount').textContent = n;
  if (d) { const el = $('#btnFu'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  if (d > 0 && !REDUCED_MOTION && el0()) flyCoin(d);
});
const el0 = () => $('#btnFu')?.getBoundingClientRect().width > 0;
// 賺到福氣幣：一枚金幣從畫面中間飛到頂欄的福氣數字（C5）
function flyCoin(d) {
  const to = $('#btnFu').getBoundingClientRect(), c = document.createElement('div');
  c.className = 'fly-coin'; c.textContent = '福';
  c.style.cssText = `left:${innerWidth / 2 - 14}px;top:${innerHeight * 0.55}px;--dx:${to.left + 14 - innerWidth / 2}px;--dy:${to.top + 14 - innerHeight * 0.55}px`;
  document.body.appendChild(c); setTimeout(() => c.remove(), 900);
}
const paintBasket = () => { const n = pantry.total(); $('#basketN').textContent = n; $('#basketN').hidden = !n; };

/* 殿內動作列：常用四顆（點燭、上香、擲筊、該殿的籤）＋「更多」，其餘收進往上彈的小面板。按鈕仍在原本的 nav 裡，各殿的點擊委派不用改 */
function compactBars() {
  const closeAll = (except) => document.querySelectorAll('.bar-pop:not([hidden])').forEach((p) => { if (p !== except) { p.hidden = true; p.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
  document.querySelectorAll('nav.bar').forEach((nav) => {
    const btns = [...nav.children].filter((b) => b.tagName === 'BUTTON');
    if (btns[0]?.dataset.act !== 'candle' || btns.length <= 4) return;
    const more = document.createElement('button'), pop = document.createElement('div');
    more.type = 'button'; more.className = 'more-btn'; more.setAttribute('aria-expanded', 'false'); more.setAttribute('aria-label', `更多動作（${btns.length - 4} 個）`);
    more.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="3" fill="var(--red)"/><circle cx="17" cy="7" r="3" fill="var(--gold)"/><circle cx="7" cy="17" r="3" fill="var(--gold)"/><circle cx="17" cy="17" r="3" fill="var(--jade)"/></svg><span>更多</span><i hidden></i>`;
    pop.className = 'bar-pop'; pop.hidden = true; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', '更多動作');
    pop.append(...btns.slice(4));
    if (donateOn()) { const dn = document.createElement('button'); dn.type = 'button'; dn.className = 'pop-donate'; dn.textContent = '香油錢'; dn.addEventListener('click', () => donateMod?.open('more')); pop.append(dn); } // 12-23 D2：香油錢箱也放進「更多」
    const st = document.createElement('button'); st.type = 'button'; st.className = 'pop-set'; st.innerHTML = `${UI_ART['./assets/ui/gear.webp'] ? `<img class="set-ic" src="${UI_ART['./assets/ui/gear.webp']}" alt="" width="22" height="22">` : ''}設定`; st.addEventListener('click', () => openSound()); pop.append(st); // 音效鈕從頂欄移進「更多」
    nav.classList.add('has-more'); nav.append(more, pop);
    more.addEventListener('click', () => { closeAll(pop); pop.hidden = !pop.hidden; more.setAttribute('aria-expanded', String(!pop.hidden)); });
    pop.addEventListener('click', (e) => { if (e.target.closest('button')) setTimeout(() => { pop.hidden = true; more.setAttribute('aria-expanded', 'false'); }); });
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.bar-pop, .more-btn')) closeAll(); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
}
compactBars();

const SUB = {}; // 專科殿堂模組（財神、月老、土地公、文昌、濟公），初始化後填入
const hiddenOpen = (h) => !!HIDDEN_NO[h] && (daily?.xh(h).lv || 0) >= 3; // 隱藏籤：該殿香火第 3 級才抽得到
const qbook = createQianBook({ state, save, QIAN_LISTS, HALLS, SUB, openSheet, esc, cn, HIDDEN_NO, hiddenOpen, goldOf: (h) => (daily?.xh(h).lv || 0) >= 4, onFull: (h) => setTimeout(() => daily?.showToast(`<b>${HALLS[h].god}的籤集滿了</b><br>擺飾：${decor.gift('籤詩冊')}`), 1500) });
const ret = createRetention({ state, save, HALLS, lockDay: (id) => journey?.lockDay(id), FESTS, lunar, dayKey, get daily() { return daily; }, get decor() { return decor; }, qbook, openSheet, closeSheet, esc });
const regs = createRegulars({ state, save, CHARS, openSheet, esc, daily: () => daily, decor: () => decor });
const decor = createDecor({ state, save, openSheet, say: (...a) => say(...a), sfx, esc, svg: () => svg, getBase: () => HALLS[hall].base, getHall: () => hall, hideOutfit: () => tigerStage() === 2 && state.tigerLook !== 'outfit', leftOnly: () => !!HALLS[hall]?.npcLeftOnly });
const drawnToday = () => (hall === 'main' ? !!state.fortune : SUB[hall].hasQianToday());
function markNext() {
  const d = drawnToday();
  const next = !session.lit ? 'candle' : session.incenseUntil < Date.now() && !d ? 'incense' : !d ? 'draw' : hall === 'main' ? 'card' : '';
  document.querySelectorAll('.bar button[data-act]').forEach((b) => b.classList.toggle('next', b.dataset.act === next));
  document.querySelectorAll('.bar .more-btn').forEach((m) => { const on = !!m.nextElementSibling?.querySelector('.next'); m.classList.toggle('next', on); const i = m.querySelector('i'); if (i) { i.hidden = !on; i.textContent = ''; } });
  paintRite();
}
// 參拜流程進度條：點燭 → 上香 → 抽籤 → 擲筊確認（guide.js 負責畫）
let guide = null;
function riteStatus() {
  if (stall || hall !== 'main' || $('#sceneWrap').hidden) return null; // 參拜步驟卡只在正殿出現
  const key = `${hall}|${dayKey()}`;
  if (drawnToday()) return { done: true, key };
  if (session.confirming) return { step: 3, key, tip: '問神明：「這是你要給我的籤嗎？」擲出聖筊才算數' };
  if (!session.lit) { const n = (lit.L ? 1 : 0) + (lit.R ? 1 : 0); return { step: 0, key, sub: `亮 ${n}／2` }; }
  if (!rite().until) return { step: 1, key };
  return { step: 2, key };
}
function paintRite() { guide?.paint(riteStatus()); }
// 今天每座殿點過的蠟燭、上過的香要存檔，重新整理後進度還在
function rite(h = hall) {
  if (!state.rite || state.rite.date !== dayKey()) state.rite = { date: dayKey(), h: {} };
  return state.rite.h[h] || (state.rite.h[h] = { L: false, R: false, until: 0 });
}

/* ---------- 手上的工具：打火機、三炷香 ---------- */
const WICK0 = { L: [106, 345], R: [258, 345] }, FIRE0 = { L: [106, 335], R: [258, 335] };
const WICK = { L: [...WICK0.L], R: [...WICK0.R] };   // 燭芯（每個殿可以用 HALLS[k].candles 挪位置）
const FIRE = { L: [...FIRE0.L], R: [...FIRE0.R] };   // 燭火
let BURNER = [182, 356];                         // 香爐口（換殿時會變）
let lit = { L: false, R: false };
const tool = { kind: null, x: 0, y: 0, down: false, hold: 0, sticksLit: false, then: null, smoke: 0 };
const dist = (x, y, [tx, ty]) => Math.hypot(x - tx, y - ty);
function svgPt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function placeTool(x, y) { tool.x = x; tool.y = y; S('tool').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tool.kind === 'sticks' ? -8 : 0})`); }
// 手機上手指會擋住東西：工具浮在手指上方一段距離，靠近目標時自動吸過去
const LIFT = 92;
function magnetTarget() {
  if (tool.kind === 'lighter') { const k = ['L', 'R'].find((id) => !lit[id]); return k ? WICK[k] : null; }
  if (!tool.sticksLit) { const k = lit.L && lit.R ? (dist(tool.x, tool.y, FIRE.L) < dist(tool.x, tool.y, FIRE.R) ? 'L' : 'R') : lit.L ? 'L' : lit.R ? 'R' : null; return k ? FIRE[k] : null; }
  return [BURNER[0], BURNER[1] - 58]; // 香腳對準香爐口
}
function follow(p) {
  let x = p.x, y = p.y - LIFT * view.w / 360; // 拉近時抬高的距離跟著縮，手指和工具在螢幕上的距離不變
  const t = magnetTarget();
  if (t) {
    const d = Math.hypot(x - t[0], y - t[1]), R = 46;
    if (d < R) { const k = 1 - d / R; x += (t[0] - x) * Math.min(1, k * 1.6); y += (t[1] - y) * Math.min(1, k * 1.6); }
  }
  placeTool(x, y);
}
function aimAt(p) {
  const a = S('aim');
  if (!p) { a.setAttribute('opacity', '0'); return; }
  a.setAttribute('cx', p[0]); a.setAttribute('cy', p[1]);
  a.setAttribute('opacity', (0.55 + 0.45 * Math.sin(performance.now() / 180)).toFixed(2));
}
function equip(kind, then) {
  tool.kind = kind; tool.then = then || null; tool.hold = 0; tool.down = false; tool.sticksLit = false; tool.auto = false;
  S('tool').style.display = '';
  S('toolLighter').style.display = kind === 'lighter' ? '' : 'none';
  S('toolSticks').style.display = kind === 'sticks' ? '' : 'none';
  S('handTips').setAttribute('opacity', '0');
  svg.style.touchAction = 'none'; $('#sceneWrap').classList.add('tooling');
  // 從人偶手上拿出來，停在人偶右上方，不擋到臉
  const [rx, ry] = kind === 'lighter' ? LIGHTER_REST : [272, 432];
  pullOut(rx, ry);
  onTick(toolTick);
  zoomIn();
  demoDrag(kind);
  if (kind === 'lighter') { S('wickRings').style.display = ''; paintWickRings(); clearTimeout(tapTimer); tapTimer = setTimeout(() => { if (tool.kind === 'lighter' && !tool.auto) tapBtn(true); }, 6000); }
}
const LIGHTER_REST = [272, 428], HAND = [182, 488];
// 前兩次拿起打火機／香時，工具自己示範一次「拖過去、停一下」（停在目標前一小段，不會真的點著），手指一按就收
function demoDrag(kind) {
  const seen = (state.demo = state.demo || {});
  if ((seen[kind] || 0) >= 2) return;
  seen[kind] = (seen[kind] || 0) + 1; save();
  const id = ++demoId;
  setTimeout(() => {
    if (demoId !== id || tool.kind !== kind || tool.down || tool.auto) return;
    const k = kind === 'lighter' ? ['L', 'R'].find((q) => !lit[q]) : (lit.L ? 'L' : 'R');
    const tgt = (kind === 'lighter' ? WICK : FIRE)[k]; if (!tgt) return;
    const [x0, y0] = [tool.x, tool.y], x1 = tgt[0] + 6, y1 = tgt[1] - 30; // 停在目標上方一點點
    const T = REDUCED_MOTION ? 1 : 2400, t0 = performance.now();
    onTick(() => {
      if (demoId !== id || !tool.kind || tool.down || tool.auto) { demoId = 0; return false; }
      const q = Math.min(1, (performance.now() - t0) / T);
      const e = q < .45 ? (1 - (1 - q / .45) ** 3) : q < .75 ? 1 : 1 - ((q - .75) / .25) ** 2; // 移過去、停住、慢慢回原位
      placeTool(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e);
      if (kind === 'lighter') { S('lighterFlame').style.display = e > .05 ? '' : 'none'; S('lighterFlame').setAttribute('transform', `scale(${(1 + .1 * Math.sin(q * 90)).toFixed(3)})`); }
      aimAt(tgt);
      if (q >= 1) { demoId = 0; placeTool(x0, y0); return false; }
    });
    say(kind === 'lighter' ? '看：<b>拖住打火機</b>，停在燭芯上' : '看：<b>拖住香</b>，停在燭火上');
  }, 700);
}
let demoId = 0;
function pullOut(x, y) {
  const t0 = performance.now(), D = REDUCED_MOTION ? 1 : 320;
  onTick(() => {
    const k = Math.min(1, (performance.now() - t0) / D), e = 1 - (1 - k) ** 3;
    if (!tool.kind || tool.down) { S('tool').removeAttribute('opacity'); return false; }
    placeTool(HAND[0] + (x - HAND[0]) * e, HAND[1] + (y - HAND[1]) * e);
    S('tool').setAttribute('opacity', (0.3 + 0.7 * e).toFixed(2));
    if (k >= 1) { S('tool').removeAttribute('opacity'); return false; }
  });
}
function paintWickRings() { for (const k of ['L', 'R']) S('wickRing' + k).style.display = lit[k] ? 'none' : ''; }
// 簡易模式：不用按住拖曳，按一下打火機自己飛過去點
let tapEl = null, tapTimer = 0;
function tapBtn(on) {
  if (!on) clearTimeout(tapTimer);
  if (!on) { tapEl?.remove(); tapEl = null; return; }
  if (tapEl) return;
  tapEl = document.createElement('button');
  tapEl.type = 'button'; tapEl.className = 'tap-easy'; tapEl.textContent = '點一下點燭';
  tapEl.addEventListener('click', autoLight);
  $('#sceneWrap').appendChild(tapEl);
}
async function autoLight() {
  if (tool.kind !== 'lighter' || tool.auto) return;
  tool.auto = true; tapBtn(false);
  for (const k of ['L', 'R']) {
    if (lit[k] || tool.kind !== 'lighter') continue;
    const [x0, y0] = [tool.x, tool.y], [x1, y1] = WICK[k], t0 = performance.now(), D = REDUCED_MOTION ? 1 : 420;
    await new Promise((ok) => onTick(() => {
      const q = Math.min(1, (performance.now() - t0) / D), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
      placeTool(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - 24 * Math.sin(Math.PI * q));
      if (q >= 1) { ok(); return false; }
    }));
    tool.down = true; sfx.flick();
    await sleep(REDUCED_MOTION ? 50 : 450); // toolTick 會在燭芯上停 0.35 秒點著
    if (!lit[k]) lightOne(k);
    tool.down = false;
  }
  tool.auto = false;
}
function unequip(outDelay = 500) {
  demoId = 0;
  tapBtn(false); S('wickRings').style.display = 'none';
  tool.kind = null; tool.down = false; zoomOut(outDelay);
  S('tool').style.display = 'none'; S('lighterFlame').style.display = 'none'; aimAt(null);
  svg.style.touchAction = ''; $('#sceneWrap').classList.remove('tooling');
}
function toolTick(t, dt) {
  if (!tool.kind) return false;
  if (tool.kind === 'lighter') {
    S('lighterFlame').style.display = tool.down ? '' : 'none';
    if (tool.down) S('lighterFlame').setAttribute('transform', `scale(${(1 + .08 * Math.sin(t * 30)).toFixed(3)} ${(1 + .12 * Math.sin(t * 23)).toFixed(3)})`);
    const id = ['L', 'R'].find((k) => !lit[k] && dist(tool.x, tool.y, WICK[k]) < 18);
    const next = ['L', 'R'].find((k) => !lit[k]);
    aimAt(next ? WICK[next] : null);
    if (tool.down && id) {
      tool.hold += dt;
      if (Math.random() < .3) emit('spark', WICK[id][0], WICK[id][1]);
      if (tool.hold > .35) { tool.hold = 0; lightOne(id); }
    } else tool.hold = 0;
  } else {
    if (!tool.sticksLit) {
      const id = ['L', 'R'].find((k) => lit[k] && dist(tool.x, tool.y, FIRE[k]) < 18);
      aimAt(FIRE[dist(tool.x, tool.y, FIRE.L) < dist(tool.x, tool.y, FIRE.R) ? 'L' : 'R']);
      if (id) {
        tool.hold += dt;
        S('handTips').setAttribute('opacity', Math.min(1, tool.hold / .7).toFixed(2));
        if (tool.hold > .7) {
          tool.sticksLit = true; sfx.ignite(0.7); sfx.buzz(8); burst('spark', tool.x, tool.y, 8);
          say('香點著了。舉香拜一拜，在心裡報上名字、說說心願，再把香插進中間的香爐。');
        }
      } else if (tool.hold < .7) { tool.hold = Math.max(0, tool.hold - dt); S('handTips').setAttribute('opacity', Math.min(1, tool.hold / .7).toFixed(2)); }
    } else {
      aimAt(BURNER);
      S('handTips').setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 6)).toFixed(2));
      tool.smoke += dt;
      if (tool.smoke > (REDUCED_MOTION ? .6 : .2)) { tool.smoke = 0; emit('smoke', tool.x + rand(-6, 6), tool.y - 2); }
      // 香腳碰到香爐口就插進去
      if (dist(tool.x, tool.y + 58, BURNER) < 22) { unequip(2200); plantIncense(); return false; }
    }
  }
}
svg.addEventListener('pointerdown', (e) => {
  if (!tool.kind || tool.auto) return;
  demoId = 0;
  e.preventDefault(); svg.setPointerCapture(e.pointerId);
  tool.down = true; if (tool.kind === 'lighter') sfx.flick();
  follow(svgPt(e));
});
svg.addEventListener('pointermove', (e) => { if (tool.kind && tool.down && !tool.auto) follow(svgPt(e)); });
const lift = () => { if (!tool.auto) tool.down = false; };
svg.addEventListener('pointerup', lift); svg.addEventListener('pointercancel', lift);

/* ---------- 點燭 ---------- */
let flicker = false;
function lightOne(id) {
  if (lit[id]) return;
  lit[id] = true; rite()[id] = true; save();
  daily?.hit('candle');
  paintWickRings();
  sfx.ignite(); sfx.buzz(8);
  S('flame' + id).setAttribute('opacity', '1');
  burst('spark', WICK[id][0], WICK[id][1] - 10, 14);
  startFlicker();
  if (lit.L && lit.R) {
    session.lit = true; markNext();
    const then = tool.then;
    if (!then && !tool.quiet) setTimeout(() => { if (!session.busy) maybeMini('candle', {}, null, .35); }, 3200); // 加碼：擋風／剪燭芯
    if (tool.kind === 'lighter') setTimeout(() => { putBack(() => { unequip(then ? 500 : 1300); then && then(); }); }, 450);
    if (!then && !tool.quiet) say('兩支蠟燭都點亮了（2／2），殿裡暖起來了。接著<b>上香</b>吧。<br><small class="know">真的廟裡燭火通常一直點著，香客多半直接取火點香。</small>');
  } else if (tool.kind === 'lighter') say('點著一支了！<b>已點亮 1／2</b>，再把火移到另一支蠟燭芯上。');
  paintRite();
}
// 點完把打火機收回人偶手上
function putBack(then) {
  if (!tool.kind || REDUCED_MOTION) { then(); return; }
  const [x0, y0] = [tool.x, tool.y], t0 = performance.now(), D = 300;
  tool.auto = true;
  onTick(() => {
    const k = Math.min(1, (performance.now() - t0) / D), e = k * k;
    placeTool(x0 + (HAND[0] - x0) * e, y0 + (HAND[1] - y0) * e);
    S('tool').setAttribute('opacity', (1 - 0.8 * e).toFixed(2));
    if (k >= 1) { tool.auto = false; S('tool').removeAttribute('opacity'); then(); return false; }
  });
}
function startFlicker() {
  if (flicker) return;
  flicker = true;
  onTick((t) => {
    // 規格書的燭光公式：alpha = 0.8 + 0.2 * sin(time * frequency)
    if (lit.L) {
      S('glowL').setAttribute('opacity', (0.8 + 0.2 * Math.sin(t * 7)).toFixed(3));
      S('flameL').setAttribute('transform', `translate(106 346) scale(${(.65 * (0.95 + 0.07 * Math.sin(t * 11))).toFixed(3)} ${(.65 * (0.97 + 0.08 * Math.sin(t * 9))).toFixed(3)})`);
    }
    if (lit.R) {
      S('glowR').setAttribute('opacity', (0.8 + 0.2 * Math.sin(t * 5.3 + 1)).toFixed(3));
      S('flameR').setAttribute('transform', `translate(258 346) scale(${(.65 * (0.95 + 0.07 * Math.sin(t * 10 + 2))).toFixed(3)} ${(.65 * (0.97 + 0.08 * Math.sin(t * 8 + 1))).toFixed(3)})`);
    }
    if (session.lit) S('halo').setAttribute('opacity', (0.45 + 0.12 * Math.sin(t * 1.5)).toFixed(3));
  });
}
function startLighter(then, text) {
  if (session.lit) { say('燭火已經點著了，很亮喔。接著可以上香。'); return; }
  equip('lighter', then);
  say(text || '<b>拖打火機</b>到虛線圈燭芯，兩支都點');
}
function lightCandlesNow() { tool.quiet = true; lightOne('L'); lightOne('R'); tool.quiet = false; }

/* ---------- 上香 ---------- */
const BURN = 180; // 秒
// 各殿香爐（畫在背景圖裡）的爐口：[中心 x, 爐口上緣 y, 爐口半寬]，場景座標；平日、節慶背景同位置（2026-12-05 量）
const POTS = {
  main: [184.5, 359.5, 14.5], cai: [181, 351, 16], yue: [180, 364, 12], tudi: [180, 351.5, 17], wen: [181.5, 350.5, 16],
  ji: [180.5, 353, 16], san: [181.5, 351.5, 15.5], gy: [182, 351, 16], gg: [181.5, 352, 15.5], zs: [180.5, 352, 17],
  ts: [181.5, 359.5, 11.5], tg: [183, 360, 13], mu: [180, 363.5, 10], ml: [180, 365, 10],
};
// 三炷香：香腳插在爐口中間（被爐口線切掉），往上微微張開；長度跟著香爐大小走。[腳 x, 腳 y, 頂 x, 頂 y]（burnerG 內的座標）
let STICKS = [], INC_W = 2;
function layoutIncense(h) {
  const [cx, rim, rx] = POTS[h] || POTS.main, dy = HALLS[h].burnerDy, y0 = rim - dy, L = rx * 3.6;
  STICKS = [-1, 0, 1].map((d) => [cx + d * rx * .1, y0 + 3, cx + d * rx * .5, y0 - L * (d ? .93 : 1)]);
  S('incClipR').setAttribute('y', (y0 - 200).toFixed(1)); S('incClipR').setAttribute('height', '200.8'); // 爐口線以下都看不到
  const w = Math.min(2.4, Math.max(1.5, rx * .14)).toFixed(2); INC_W = w;
  STICKS.forEach(([x1, y1, x2, y2], i) => {
    const fx = x1 + (x2 - x1) * .3, fy = y1 + (y2 - y1) * .3; // 下面三成是紅色香腳
    S('foot' + i).setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`);
    S('foot' + i).setAttribute('stroke-width', w); S('stick' + i).setAttribute('stroke-width', w); S('tip' + i).setAttribute('r', (w * .8).toFixed(2));
  });
  BURNER = [cx, rim + 8];
}
function startIncense() {
  if (session.incenseUntil > Date.now()) { say('香還在燒，心意神明收到了。可以抽籤或擲筊問事。'); return; }
  if (!session.lit) { startLighter(startIncense, '先點蠟燭才能上香：<b>拖打火機</b>到燭芯'); return; }
  equip('sticks');
  // 一天第一次上香、還沒敬天公：提一句真實廟裡多半先拜天公（不強制）
  const tgFirst = hall !== 'tg' && state.tg?.jing !== dayKey() && session.tgTip !== dayKey();
  if (tgFirst) session.tgTip = dayKey();
  say(`拿起三炷香了。拖住香，把香頭移到燭火上點著。${tgFirst ? '<br><small class="know">很多廟的習慣是先到廟口天公爐拜天公，想照做可以先去天公殿「敬天」。</small>' : ''}`);
}
function bow() {
  const a = S('avatarImg');
  a.classList.remove('bow'); void a.getBoundingClientRect(); a.classList.add('bow');
  prayEyes(3000); // 拜三下的時候閉上眼睛
}
// 閉眼祈禱：有閉眼版的角色，拜拜時閉眼，拜完張開；香在燒的時候偶爾自己閉眼默禱一下
function prayEyes(ms) {
  const c = charById(state.char), a = S('avatarImg');
  if (!c.pray && !c.poses?.incense) return;
  a.setAttribute('href', c.poses?.incense || c.pray);
  clearTimeout(prayTimer);
  prayTimer = setTimeout(() => S('avatarImg').setAttribute('href', charById(state.char).kneel), ms);
}
// 動作姿勢：擲筊、搖籤時換上手拿筊杯／籤筒的圖，沒有圖的角色維持跪姿
function pose(name, ms) {
  const c = charById(state.char), img = c.poses?.[name]; if (!img) return;
  S('avatarImg').setAttribute('href', img);
  clearTimeout(prayTimer);
  prayTimer = setTimeout(() => S('avatarImg').setAttribute('href', charById(state.char).kneel), ms);
}
function plantIncense() {
  session.incenseUntil = Date.now() + BURN * 1000;
  rite().until = session.incenseUntil;
  const st = (state.stubs ||= {}); st[hall] = [session.incenseUntil, ...(st[hall] || [])].slice(0, 3); // 燒完留下香腳
  save();
  routeDone(hall);
  sfx.pop(); sfx.buzz(8); bow();
  burst('spark', BURNER[0], STICKS[1][3] + HALLS[hall].burnerDy, 10);
  setTimeout(() => haze.smokeVeil(), 700); // 一縷煙飄到眼前
  runIncense();
  say('雙手持香拜三拜，再把香插進香爐（很多人習慣用左手插香），青煙裊裊往上飄。可以抽籤問事，拜完也可以去廟埕的金爐<b>燒金紙</b>。');
  // 每座殿當天第一次上香，福氣幣 +5（鼓勵到各殿走走）
  if (!state.fuHalls || state.fuHalls.date !== dayKey()) state.fuHalls = { date: dayKey(), list: [] };
  if (!state.fuHalls.list.includes(hall)) { state.fuHalls.list.push(hall); save(); wallet.earn(EARN.hall, `${HALLS[hall].god}上香`, 182, 290 + HALLS[hall].burnerDy); }
  const gain = checkin(); if (gain) social?.pray(); // 一起拜：記今天有來
  // 不管拜哪位神明，上完香就算今天參拜，連續天數 +1
  afterIncense(gain); ret.onIncense(hall); ret.maybeA2HS();
  if (gain) setTimeout(() => { burst('fish', 182, 470, Math.min(gain, 5)); say('今天的參拜完成了。可以抽籤問事，也可以去廟埕金爐<b>燒金紙</b>。', 'cat'); }, 1900);
  if (gain) setTimeout(() => ret.showPreview(hall), 8500);
  markNext();
  setTimeout(() => { if (!session.busy) maybeMini('incense', {}, null, .35); }, 3600); // 加碼：扶香／看煙
}
let incenseRun = 0;
function runIncense() {
  S('incense').style.display = '';
  const run = ++incenseRun, dy = HALLS[hall].burnerDy;
  let acc = 0, prayIn = 9 + Math.random() * 6, ashIn = 2;
  onTick((t, dt) => {
    if (run !== incenseRun) return false;
    // 香在燒：每 10～18 秒閉眼默禱 2.5 秒左右
    prayIn -= dt;
    if (prayIn <= 0) { prayIn = 10 + Math.random() * 8; if (!document.hidden) prayEyes(2400 + Math.random() * 800); }
    const left = (session.incenseUntil - Date.now()) / 1000;
    if (left <= 0) { S('incense').style.display = 'none'; paintStubs(); markNext(); return false; }
    const k = 0.4 + 0.6 * (left / BURN); // 香越燒越短（燒到紅色香腳上面就停）
    STICKS.forEach(([x1, y1, x2, y2], i) => {
      const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, fx = x1 + (x2 - x1) * .3, fy = y1 + (y2 - y1) * .3;
      S('stick' + i).setAttribute('d', `M${fx.toFixed(1)} ${fy.toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}`);
      S('tip' + i).setAttribute('cx', x.toFixed(1)); S('tip' + i).setAttribute('cy', y.toFixed(1));
      S('tip' + i).setAttribute('opacity', (0.7 + 0.3 * Math.sin(t * 6 + i)).toFixed(2));
    });
    acc += dt;
    if (acc > (REDUCED_MOTION ? 0.6 : 0.16)) {
      acc = 0;
      const i = Math.floor(Math.random() * 3), [x1, y1, x2, y2] = STICKS[i];
      emit('smoke', x1 + (x2 - x1) * k, dy + y1 + (y2 - y1) * k - 2, wxSmoke());
    }
    // 香灰：每兩三秒從某一支香頭掉一小片
    ashIn -= dt;
    if (ashIn <= 0) {
      ashIn = 1.8 + Math.random() * 1.6;
      const i = Math.floor(Math.random() * 3), [x1, y1, x2, y2] = STICKS[i];
      emit('ash', x1 + (x2 - x1) * k, dy + y1 + (y2 - y1) * k + 1);
    }
  });
}
/* 香會燒完：燒完的香在香爐裡留下短短的香腳，隔天回來還看得到；放超過兩天，廟公就會來清香爐 */
const STUB_KEEP = 48 * 3600 * 1000;
function paintStubs(entering = false) {
  const g = S('stubs'); if (!g) return;
  const now = Date.now(), all = state.stubs?.[hall] || [];
  const keep = all.filter((t) => now - t < STUB_KEEP);
  if (keep.length !== all.length) { // 廟公清過香爐了
    state.stubs[hall] = keep; save();
    if (entering) setTimeout(() => emit('text', 182, 300 + HALLS[hall].burnerDy, { text: '廟公清過香爐了', size: 12, color: '#FFF1D0' }), 900);
  }
  const done = keep.filter((t) => t <= now);
  g.innerHTML = done.map((t, j) => {
    const dx = [0, -3.5, 3][j] || 0, old = (now - t) / STUB_KEEP; // 越舊越灰
    return STICKS.map(([x1, y1, x2, y2], i) => {
      const L = 0.28 + ((t / 997 + i * 7) % 5) / 100; // 每支香腳長短不太一樣（大多是紅色香腳，爐口線以下被切掉）
      const bx = x1 + dx, ex = bx + (x2 - x1) * L, ey = y1 + (y2 - y1) * L;
      return `<path d="M${bx.toFixed(1)} ${y1.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${old > .5 ? '#9A5A48' : '#C2402E'}" stroke-width="${INC_W}" stroke-linecap="round" opacity="${(0.95 - old * .35).toFixed(2)}"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${(INC_W * .6).toFixed(2)}" fill="#A9A199"/>`;
    }).join('');
  }).join('');
  if (entering && done.some((t) => dayKey(new Date(t)) !== dayKey()) && !(session.incenseUntil > now)) {
    const k = `${hall}|${dayKey()}`;
    if (state.stubSeen !== k) { state.stubSeen = k; save(); setTimeout(() => emit('text', 182, 300 + HALLS[hall].burnerDy, { text: '昨天的香腳還在', size: 12, color: '#FFF1D0' }), 2700); }
  }
}
function incenseNow() { if (session.incenseUntil > Date.now()) return startIncense(); lightCandlesNow(); plantIncense(); }

/* ---------- 燒金紙 ---------- */
// 各殿常見的金紙（台灣一般習慣，各地差異大）。[名稱, 說明, 圖的 key]
// 生好的金紙圖放 src/assets/joss/<key>-sheet.webp、<key>-stack.webp 就會自動換上；沒有就用現在這款金紙圖
const JOSS_ART = import.meta.glob('./assets/joss/*.webp', { eager: true, import: 'default' });
const SHOU = ['壽金', '（拜一般神明最常用）', 'shoujin'];
const PAPER = {
  tg: ['天金', '（拜天公用，也叫天公金、太極金，比較大張）', 'tianjin'],
  tudi: ['福金', '（也叫土地公金；也有人用壽金、刈金一起燒）', 'fujin'],
  main: SHOU, cai: SHOU, yue: SHOU, wen: SHOU, ji: SHOU, san: SHOU, gg: SHOU, zs: SHOU, mu: SHOU,
  ts: ['壽金', '（有些廟會另外準備太歲金）', 'shoujin'],
  gy: ['壽金', '（觀音是佛教菩薩，有些人只上香、不燒金紙）', 'shoujin'], ml: ['壽金', '（彌勒是佛教菩薩，有些人只上香、不燒金紙）', 'shoujin'],
};
const jossArt = (k, part) => JOSS_ART[`./assets/joss/${k}-${part}.webp`];
let stopJoss = null;
function openJoss() {
  if (session.busy) return;
  const N = 5;
  const pre = session.incenseUntil > Date.now() ? '' : '一般是拜完、香燒了一段時間以後，才把金紙拿去金爐化掉。';
  const P = PAPER[hall] || PAPER.main;
  const body = openSheet('廟埕金爐・化金紙', `
    <p class="hint">剛剛拜的是${HALLS[hall].god}，一般常見是燒<b>${P[0]}</b>${P[1]}。${pre}把金紙<b>一份一份</b>拖進爐口（點一下也可以），不要整大疊丟，才燒得完整。</p>
    <p class="hint"><small>各地習慣不太一樣，現在也有不少廟宇提倡減少燒金紙或由廟方集中處理，真的去廟裡時照廟方規定就好。</small></p>
    <div class="joss-stage">${furnaceSvg(jossArt(P[2], 'sheet'), jossArt(P[2], 'stack'))}</div>
    <p class="joss-count" id="jossCount" aria-live="polite">手上還有 ${N} 份${P[0]}</p>`, () => { stopJoss && stopJoss(); stopJoss = null; });
  stopJoss = bindJoss(body, {
    total: N,
    onBurn: (left) => {
      sfx.jossBurn(); sfx.buzz(12);
      $('#jossCount').textContent = left ? `手上還有 ${left} 份${P[0]}` : '金紙都化完了';
    },
    onDone: () => {
      sfx.chime();
      $('#jossCount').insertAdjacentHTML('afterend', '<button class="btn" id="jossDone">化完了，回到大殿</button>');
      $('#jossDone').addEventListener('click', () => { closeSheet(); say('金紙化成輕煙往上送，這份心意神明收到了。', 'god'); routeDone('joss'); setTimeout(() => maybeMini('joss', {}, null, .5), 1600); });
    },
  });
}

/* ---------- 擲筊 ---------- */
const JIAO = {
  sheng: { name: '聖筊', faces: ['flat', 'round'], text: '一平一凸，是<b>聖筊</b>。神明同意，這件事可以放心去做。' },
  xiao: { name: '笑筊', faces: ['flat', 'flat'], text: '兩面都平，是<b>笑筊</b>。神明笑而不答，可能問題不夠清楚，換個說法再問。' },
  yin: { name: '陰筊', faces: ['round', 'round'], text: '兩面都凸，是<b>陰筊</b>。神明不太同意，或是時機還沒到，先緩一緩。' },
};
function setFace(el, face) {
  el.querySelector('.face-flat').style.display = face === 'flat' ? '' : 'none';
  el.querySelector('.face-round').style.display = face === 'round' ? '' : 'none';
}
async function throwJiao(tip, cancel = true) {
  pose('jiao', 6000);
  if (!(await tossJiao({ tip, cancel }))) return null;
  return new Promise((resolve) => {
    const r = Math.random(), b = STALLS.xi?.mod.boost(hall) || 0; // 酬神戲的好運加成
    const key = r < 0.5 + b ? 'sheng' : r < 0.75 + b / 2 ? 'xiao' : 'yin';
    const faces = [...JIAO[key].faces]; if (Math.random() < 0.5) faces.reverse();
    const jdy = Math.min(26, HALLS[hall].base - 536);
    const blocks = [
      { el: S('jiaoA'), x0: 172, y0: 480, x1: rand(132, 158), y1: rand(580, 596) + jdy, spin: rand(540, 900) * (Math.random() < .5 ? -1 : 1), end: rand(-25, 25) },
      { el: S('jiaoB'), x0: 192, y0: 480, x1: rand(206, 232), y1: rand(584, 600) + jdy, spin: rand(540, 900) * (Math.random() < .5 ? -1 : 1), end: rand(-25, 25) },
    ];
    const dur = REDUCED_MOTION ? 0.2 : 0.95, HOP = REDUCED_MOTION ? 0 : 0.32; // 落地後再彈一下才停
    let t0 = null, landed = false, thud = false;
    cam.zoom(182, 560 + jdy, 250, 380); // 鏡頭靠近地板看筊杯落地
    blocks.forEach((b, i) => { b.el.setAttribute('opacity', '1'); b.sh = S(i ? 'jiaoShB' : 'jiaoShA'); b.sh.setAttribute('cy', (b.y1 + 9).toFixed(1)); });
    onTick((t) => {
      if (t0 === null) t0 = t;
      const el = t - t0, k = Math.min(1, el / dur), h = Math.min(1, Math.max(0, (el - dur) / (HOP || 1)));
      if (k >= 1 && !thud) { thud = true; sfx.land(HOP); sfx.buzz(10); } // 兩片落地、彈跳、搖晃整段一起
      blocks.forEach((b, i) => {
        const hopY = HOP ? 9 * Math.sin(Math.PI * h) * (1 - h * .4) : 0;
        const x = b.x0 + (b.x1 - b.x0) * k + (k >= 1 ? (i ? 4 : -4) * h : 0);
        const air = 150 * 4 * k * (1 - k);
        const y = b.y0 + (b.y1 - b.y0) * k - air - hopY;
        const rot = b.end + b.spin * (1 - k) + (k >= 1 ? (i ? 10 : -10) * Math.sin(Math.PI * h) : 0);
        const flipping = k < 1 && Math.floor((b.spin * k) / 150) % 2 === 0;
        setFace(b.el, k < 1 ? (flipping ? 'flat' : 'round') : faces[i]);
        const sc = 1 + 0.35 * Math.sin(Math.PI * k);
        b.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)} ${(sc * (k < 1 ? Math.abs(Math.cos((b.spin * k) * Math.PI / 300)) * .6 + .4 : 1)).toFixed(3)})`);
        // 接觸陰影：筊越高越淡、越大；落地時最清楚
        const lift = Math.min(1, (air + hopY * 6) / 150);
        b.sh.setAttribute('cx', x.toFixed(1));
        b.sh.setAttribute('rx', (14 + 10 * lift).toFixed(1));
        b.sh.setAttribute('opacity', (k < .15 ? k / .15 * .25 : .55 - .4 * lift).toFixed(2));
      });
      if (k >= 1 && h >= 1 && !landed) {
        landed = true; sfx.buzz([12, 50, 10]);
        daily?.hit('jiao'); // 擲一次就算，結果如何都算完成
        celebrate.result(key, [182, 585 + jdy], [182, HALLS[hall].zoom ? 270 : 300], 2150);
        setTimeout(() => resolve(key), 350); // 停穩了才說結果
        zoomOut(2100);
        setTimeout(() => blocks.forEach((b) => b.sh.setAttribute('opacity', '0')), 2300);
        return false;
      }
    });
  });
}
async function freeJiao() {
  if (session.busy) return;
  session.busy = true;
  say('在心裡默念想問的事，一次只問一件，問成「是不是」的問題。');
  const key = await throwJiao('一次只問一件事，問成「是不是」的問題');
  session.busy = false;
  if (!key) { say('想好要問什麼再來擲筊。'); return; }
  session.xiaoRun = key === 'xiao' ? session.xiaoRun + 1 : 0;
  if (session.xiaoRun >= 3) {
    session.xiaoRun = 0;
    say('連三個笑筊！虎爺從桌下探頭小聲說：「問題可能太籠統了，拆小一點再問一次喵。」', 'cat');
    catHappy();
    return;
  }
  if (key === 'sheng') { sfx.chime(); setTimeout(() => sfx.buzz([20, 60, 30]), 350); }
  say(JIAO[key].text, 'god');
  session.shengRun = key === 'sheng' ? session.shengRun + 1 : 0;
  if (key === 'sheng' && daily) {
    if (daily.chance(0.012)) daily.qiyu('goldjiao', () => { for (const k of ['A', 'B']) S('jiao' + k).classList.add('gold-jiao'); burst('spark', 182, 590, 30); setTimeout(() => { for (const k of ['A', 'B']) S('jiao' + k).classList.remove('gold-jiao'); }, 4000); });
    else if (session.shengRun === 3) daily.qiyu('triple', () => burst('spark', 182, 590, 24));
  }
}
const HALLS_IDS_REWARD = () => Object.keys(HALLS);
// 香火等級獎勵（見 rewards.js）：升到哪一級就補發到哪一級，不會漏發
function giveLevels(h, lv) {
  const got = (state.lvGot ||= {}), out = [], god = HALLS[h].god;
  for (let l = 1; l <= lv; l++) {
    const k = `${h}:${l}`; if (got[k]) continue; got[k] = 1;
    if (l === 1) out.push(`稱號「${TITLE(god, 1)}」`);
    else if (l === 2) out.push(`擺飾：${decor.gift(`${god}香火`)}`);
    else if (l === 3) out.push('隱藏籤解鎖');
    else if (l === 4) out.push('籤詩卡金邊');
    else if (l === 5) out.push(`${god}專屬的一句話`);
    else if (l === 6) { wallet.earn(200, `${god}香火 Lv6`); out.push('福氣幣 +200'); }
    else if (l === 7) { wallet.earn(300, `${god}香火 Lv7`); out.push('福氣幣 +300'); }
    else if (l === 8) out.push('全廟紀念章');
  }
  save(); return out;
}
// 上完香：委託、香火、奇遇
function afterIncense(gain) {
  if (!daily) return;
  if (gain) setTimeout(paintTomorrow, 6000);
  if (gain) daily.collect(4300, `<b>今天的參拜完成・連續 ${state.streak} 天</b><span class="dc-row">虎爺叼來小魚乾 ×${gain}，福氣幣 +${checkin.fu}${state.streak % 7 === 0 ? '（連續七天加碼！）' : ''}</span>`, tomorrowLine() + askRemind());
  daily.hit('incense', hall);
  journey?.incense(hall);
  const x = daily.incense(hall);
  paintGods();
  if (x?.up) { const rw = giveLevels(hall, x.lv); setTimeout(() => daily.showToast(`<b>${HALLS[hall].god}的香火升到 Lv.${x.lv}</b>　已經來上香 ${x.days} 天${x.lv < 8 ? `，再 ${x.next - x.days} 天升下一級` : ''}${rw.length ? `<br>獎勵：${rw.join('、')}` : ''}`), 400); }
  const hr = new Date().getHours(), by = HALLS[hall].burnerDy;
  if (gain && daily.chance(0.12) && state.qiyuDay !== dayKey()) { const pool = ['tigersnore', 'windbell', 'aunt', 'temple_dog']; state.qiyuDay = dayKey(); save(); setTimeout(() => daily.qiyu(pool[Math.floor(Math.random() * pool.length)]), 2200); }
  if (gain && daily.chance(0.04)) daily.qiyu('hongbao', () => { wallet.earn(66, '天降紅包', 182, 200); burst('spark', 182, 160, 20); });
  else if (gain && daily.isMoonDay() && state.qiyuMoon !== dayKey()) { state.qiyuMoon = dayKey(); save(); daily.qiyu('moonday'); }
  else if (gain && (hr >= 23 || hr < 4)) daily.qiyu('night');
  else if (gain && hr >= 5 && hr < 7) daily.qiyu('early');
  else if (daily.chance(0.05)) daily.qiyu('smokering', () => smokeRing(182, 230 + by));
}
function smokeRing(x, y) {
  const r = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  r.setAttribute('cx', x); r.setAttribute('cy', y); r.setAttribute('rx', 16); r.setAttribute('ry', 7);
  r.setAttribute('class', 'smoke-ring');
  svg.appendChild(r); setTimeout(() => r.remove(), 4200);
}

/* ---------- 底部面板 ---------- */
let onSheetClose = null;
function openSheet(title, html, onClose) {
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = html;
  $('#sheet').hidden = false; $('#sheetBack').hidden = false;
  onSheetClose = onClose || null;
  $('#sheetBody').scrollTop = 0;
  const slip = $('#sheetBody .slip'); // 籤詩：像捲軸攤開，配紙張聲
  if (slip) { slip.classList.add('unroll'); sfx.paper(); }
  return $('#sheetBody');
}
// 面板內容比畫面高、主按鈕在下面時，底部浮一個「往下還有」小提示，捲到底就消失（審查 #9）
{
  const body = $('#sheetBody'), hint = document.createElement('button');
  hint.type = 'button'; hint.className = 'sheet-more'; hint.hidden = true; hint.textContent = '往下還有 ▾';
  hint.addEventListener('click', () => body.scrollBy({ top: Math.max(160, body.clientHeight * .7), behavior: 'smooth' }));
  $('#sheet').appendChild(hint);
  const upd = () => { hint.hidden = $('#sheet').hidden || body.scrollHeight - body.clientHeight - body.scrollTop < 24; };
  body.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
  new MutationObserver(() => requestAnimationFrame(upd)).observe(body, { childList: true, subtree: true });
  new MutationObserver(upd).observe($('#sheet'), { attributes: true, attributeFilter: ['hidden'] });
}
function closeSheet() {
  $('#sheet').hidden = true; $('#sheetBack').hidden = true;
  const f = onSheetClose; onSheetClose = null; f && f();
}
$('#sheetClose').addEventListener('click', closeSheet);
$('#sheetBack').addEventListener('click', closeSheet);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

function chipGroup(name, items, current) {
  return `<div class="chips" data-group="${name}">${items.map((it) => `<button type="button" class="chip" data-v="${it.id}" aria-pressed="${it.id === current}">${esc(it.name)}</button>`).join('')}</div>`;
}
function bindChips(root, onPick) {
  root.querySelectorAll('[data-group]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    onPick(g.dataset.group, b.dataset.v);
  }));
}

/* ---------- 抽籤 ---------- */
const draft = { cat: 'peace', wish: '', no: 0 };
const askNow = () => (state.ask && state.ask.date === dayKey() && !state.ask.no && state.ask.hall === hall ? state.ask : null);
function openDraw() {
  if (session.busy) return;
  session.confirming = false; paintRite();
  const ask = askNow(), askT = ask && ASK_TOPICS.find((t) => t.id === ask.topic);
  if (askT) { draft.cat = askT.cat; if (ask.q) draft.wish = ask.q; }
  if (session.incenseUntil < Date.now() && !session.lit) say('通常會先點燭、上香再抽籤，不過心誠最重要，直接來也可以。');
  // 先抽再說：抽籤前不用填資料，心裡默念就好；抽到籤以後才邀請寫下心願（showFortune）
  if (!askT) draft.wish = '';
  // 稟報面板只在第一次、或廟公叫你問事時出現；之後心裡默念就好，直接搖籤（傳統模式移到設定）
  if (!askT && (state.reportN || 0) >= 1) {
    session.drawFails = 0; state.reportN = (state.reportN || 0) + 1; save();
    const perm = askMotion();
    if (session.permit === `${hall}|${dayKey()}`) { perm.finally(shake); return; }
    askPermit(perm); return;
  }
  const body = openSheet(`向${hall === 'main' ? '神明' : SUB[hall].god}稟報`, `
    <p class="hint rp-line" id="rpLine" hidden>沿用上次：<b id="rpCat"></b>　<button type="button" class="link-btn" id="rpEdit">要改</button></p>
    <div id="rpFull">
    <p class="hint">心裡先向神明說：<b>姓名、生日、住哪裡</b>，再說想問的事。一次問一件事。</p>
    ${askT ? `<p class="hint">問事：<b>${askT.name}</b>${ask.q ? `「${esc(ask.q)}」` : ''}。抽到籤、擲出聖筊後，拿去廟埕給廟公解。</p>` : ''}
    ${hall === 'main' ? `<div class="field"><span>想問的方向</span>${chipGroup('cat', CATEGORIES, draft.cat)}</div>` : `<p class="hint">今天抽的是<b>${SUB[hall].qianName}</b>。</p>`}
    </div>
    <button class="btn" id="goShake">稟報完畢，搖籤筒</button>`);
  bindChips(body, (_, v) => { draft.cat = v; });
  // 稟報做過 3 次以後，面板收成一行「沿用上次」，要改再展開
  if ((state.reportN || 0) >= 3 && !askT) {
    const cat = CATEGORIES.find((c) => (c.id ?? c[0] ?? c) === draft.cat), nm = cat?.name ?? cat?.label ?? cat?.[1] ?? (hall === 'main' ? '' : SUB[hall].qianName);
    $('#rpFull', body).hidden = true; $('#rpLine', body).hidden = false; $('#rpCat', body).textContent = nm || '同上次';
    $('#rpEdit', body).addEventListener('click', () => { $('#rpFull', body).hidden = false; $('#rpLine', body).hidden = true; });
  }
  $('#goShake').addEventListener('click', () => {
    session.drawFails = 0; state.reportN = (state.reportN || 0) + 1; save();
    const perm = askMotion(); // iPhone 要在這次點按裡要求動作感應權限
    if (session.permit === `${hall}|${dayKey()}`) { perm.finally(shake); return; }
    closeSheet(); askPermit(perm);
  });
}
// 求籤前先擲筊請示「可以賜我一支籤嗎？」，聖筊才去搖籤筒（同一殿同一天問過一次就好）
async function askPermit(perm) {
  const god = hall === 'main' ? '媽祖' : SUB[hall].god;
  session.busy = true;
  say(`先向${god}請示：弟子${esc(state.name)}想求一支籤，可以嗎？`);
  await sleep(300);
  const key = await throwJiao(`請示${god}：可以賜我一支籤嗎？`);
  session.busy = false;
  if (!key) return;
  if (key === 'sheng') {
    session.permit = `${hall}|${dayKey()}`; sfx.chime();
    say(`聖筊，${god}答應了。拿起籤筒搖一搖。`, 'god');
    await sleep(1000); await perm.catch(() => {}); shake(); return;
  }
  say(key === 'xiao' ? `${JIAO.xiao.name}，${god}笑而不答，可能想問的事還不夠清楚。想具體一點，再按「抽籤」重新稟報。`
    : `${JIAO.yin.name}，${god}覺得時機還沒到。可以先靜一下、深呼吸，再按「抽籤」請示一次。`, 'god');
}

const STICK_ART = Object.values(import.meta.glob('./assets/act/qian-stick.webp', { eager: true, import: 'default' }))[0];
// 籤筒三層：插滿籤的筒 → 冒出來的那支籤 → 筒身前緣（空筒圖挖掉筒口內側）。
// 籤枝從筒口裡、其他籤之間慢慢升起，下半截被筒身前緣擋住；冒出來以後籤號印在籤頭下方
const STICK_X = 64, STICK_W = 12; // 籤筒中心 x≈70
const TUBE = `<svg viewBox="0 -78 140 248" aria-hidden="true"><g class="tube" id="bigTube">
  <image href="${tubeUrl}" x="39" y="6" width="62" height="160"/>
  <g id="outStick" style="display:none"><g class="stick-rise">${STICK_ART ? `<image href="${STICK_ART}" x="${STICK_X}" y="12" width="${STICK_W}" height="128" preserveAspectRatio="none"/>` : `<rect x="${STICK_X}" y="12" width="${STICK_W}" height="128" rx="3" fill="#E8C77A" stroke="#B88A3A" stroke-width="1"/><rect x="${STICK_X}" y="12" width="${STICK_W}" height="14" rx="3" fill="#C8352B"/>`}<text id="stickTxt" x="${STICK_X + STICK_W / 2}" y="${STICK_ART ? 47 : 37}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#7A2216" font-family="serif"></text></g></g>
  <image href="${tubeFrontUrl}" x="39" y="6" width="62" height="160"/></g></svg>`;

async function shake() {
  pose('qian', 12000);
  const touch = matchMedia('(pointer: coarse)').matches, motion = touch && motionReady();
  const motionNo = touch && !motion && sfx.IOS ? '<br><small>（想用搖手機：要在跳出的視窗按「允許」動作與方向。這次先用手指。）</small>' : '';
  const body = openSheet('搖籤筒', `
    <div class="tube-stage" id="tubeStage">${TUBE}</div>
    <div class="shake-meter" aria-hidden="true"><i id="shakeFill"></i></div>
    <p class="stick-no" id="stickNo">搖一搖……</p>
    <p class="hint" id="shakeHint">${motion ? '<b>拿著手機搖一搖</b>，或用手指在籤筒上<b>來回搖</b>、連點籤筒也可以。' : '用手指在籤筒上<b>來回搖</b>（電腦用滑鼠左右拖），或<b>連點籤筒</b>，搖到一支籤跳出來。'}${motionNo}</p>
    <button class="btn" id="goConfirm" hidden>拿這支籤請示神明（擲筊）</button>
    <button class="link-btn" id="shakeSkip" type="button">搖不動？直接抽一支</button>`);
  const tube = $('#bigTube', body), fill = $('#shakeFill', body), stage = $('#tubeStage', body);
  sfx.tapHaptic(stage); // iPhone：手指點到籤筒就有輕觸
  let last = 0;
  const si = shakeInput({
    el: tube, stage, isOpen: () => !$('#sheet').hidden,
    onTick: (p, strong) => {
      fill.style.width = `${Math.round(p * 100)}%`;
      const now = performance.now();
      if (strong && now - last > 90) { last = now; sfx.rattle(0.16); sfx.buzz(p > 0.6 ? 22 : 14); }
    },
  });
  $('#shakeSkip', body).addEventListener('click', () => si.skip());
  if (REDUCED_MOTION) setTimeout(() => si.skip(), 300);
  if (!(await si.done)) return;
  fill.style.width = '100%'; $('#shakeSkip', body).hidden = true;
  sfx.rattle(0.7); sfx.buzz([20, 40, 20, 40, 20]);
  await sleep(REDUCED_MOTION ? 50 : 350);
  if ($('#sheet').hidden) return;
  draft.no = qbook.pick(hall, hall === 'main' ? FORTUNES.length : SUB[hall].qianCount);
  // 籤號直排印在籤枝上
  $('#stickTxt', body).innerHTML = [...cn(draft.no)].map((c, i) => `<tspan x="${STICK_X + STICK_W / 2}" dy="${i ? 10.5 : 0}">${c}</tspan>`).join('');
  $('#outStick', body).style.display = '';
  sfx.stick(); sfx.buzz([10, 60, 35]); // 籤枝「咔」地掉出來
  await sleep(REDUCED_MOTION ? 50 : 750);
  if ($('#sheet').hidden) return;
  $('#stickNo', body).textContent = `第${cn(draft.no)}籤`;
  $('#shakeHint', body).innerHTML = state.trad ? '<b>還差一步：</b>傳統模式，要<b>連續擲出三個聖筊</b>才算數；中間出現笑筊或陰筊，就把籤放回去重新搖。'
    : '<b>還差一步：</b>拿這支籤擲筊請示神明，擲出聖筊才算數。<br><small class="know">這裡擲到一個聖筊就算；不少廟宇的習慣是要連續三個聖筊（設定›求籤可以打開「傳統模式」），各廟規矩不同。</small>';
  session.confirming = true; paintRite();
  daily?.hit('draw'); // 看到籤號就算完成，不看擲筊結果
  stats.draw();
  const btn = $('#goConfirm', body); btn.hidden = false; btn.focus();
  btn.addEventListener('click', confirmStick);
}

async function confirmStick() {
  closeSheet();
  session.busy = true;
  say(`請示神明：弟子${esc(state.name)}抽到第${cn(draft.no)}籤，是這一支嗎？`);
  await sleep(300);
  // 傳統模式：連續三個聖筊才算，中間不是聖筊就重來；第二、三次只問「是不是這支籤」
  const need = state.trad ? 3 : 1;
  let key = null;
  for (let i = 0; i < need; i++) {
    key = await throwJiao(need > 1 ? `第 ${i + 1}／3 筊：抽到的是第${cn(draft.no)}籤嗎？` : `請示神明：抽到的是第${cn(draft.no)}籤嗎？`, false);
    if (key !== 'sheng' || i === need - 1) break;
    sfx.chime(); emit('text', 182, 540, { text: `聖筊 ${i + 1}／3`, color: '#FFE08A', life: 1.4, vy: -14 });
    say(`第 ${i + 1} 個聖筊！再擲一次，還差 ${need - 1 - i} 個。`, 'god');
    await sleep(1100);
  }
  session.busy = false;
  if (key === 'sheng') session.confirming = false;
  if (key === 'sheng') {
    stats.rite(hall); ret.hit('draw', hall);
    const qrec = qbook.record(hall, draft.no); // 籤詩冊
    // 廟公記得你上次求的籤（隔天回來會問後來怎麼樣）
    if (draft.wish) vows?.add(hall, draft.wish, draft.no); // 心願簿：過幾天神明回頭問
    state.qianMemo = { date: dayKey(), god: HALLS[hall].god, no: draft.no, wish: draft.wish || '', level: QIAN_LISTS[hall]?.find((x) => x.no === draft.no)?.level || '' };
    sfx.chime();
    if (daily) {
      const qf = QIAN_LISTS[hall]?.find((x) => x.no === draft.no);
      if (qf?.level === '上上') { setTimeout(() => daily.qiyu('topqian'), 1200); setTimeout(() => donateMod?.milestone('topqian'), 4000); }
    }
    const ask = askNow();
    if (ask) { // 問事：籤拿去給廟公解
      ask.no = draft.no; ask.read = false;
      if (hall === 'main') state.fortune = { no: draft.no, cat: draft.cat, wish: draft.wish, date: dayKey() }; else SUB[hall].setQian(draft.no);
      save(); markNext(); burst('spark', 182, 590, 18);
      say(`${need > 1 ? '連續三個聖筊' : '聖筊'}！神明確認就是第${cn(draft.no)}籤。帶著籤詩去<b>解籤處</b>，請廟公阿伯解給你聽。`, 'god');
      await sleep(1500); showStall('jq'); return;
    }
    say(`${need > 1 ? '連續三個聖筊' : '聖筊'}！神明確認就是第${cn(draft.no)}籤，去看籤詩吧。`, 'god');
    if (hall !== 'main') { SUB[hall].setQian(draft.no); markNext(); burst('spark', 182, 590, 18); await sleep(900); SUB[hall].openQian(); if (qrec.isNew) setTimeout(qbook.seal, 400); return; }
    state.fortune = { no: draft.no, cat: draft.cat, wish: draft.wish, date: dayKey() };
    save(); markNext();
    burst('spark', 182, 590, 18);
    await sleep(900);
    showFortune(); if (qrec.isNew) setTimeout(qbook.seal, 400);
  } else {
    session.drawFails++;
    if (session.drawFails >= 3) {
      session.confirming = false; paintRite();
      say(`${JIAO[key].name}。已經連續三次不是了，神明也許想讓你先靜一下。可以敲敲左下角的磬，深呼吸，再來搖籤。`, 'god');
      return;
    }
    say(`${JIAO[key].name}，神明示意不是這一支。把籤放回去，重新搖一次。`, 'god');
    await sleep(1400);
    shake();
  }
}

function showFortune() {
  const f = state.fortune && FORTUNES.find((x) => x.no === state.fortune.no);
  if (!f) { openDraw(); return; }
  const cat = CATEGORIES.find((c) => c.id === state.fortune.cat) || CATEGORIES[0];
  const others = CATEGORIES.filter((c) => c.id !== cat.id);
  openSheet(`第${cn(f.no)}籤・${f.title}`, `
    <div class="slip">
      <div class="slip-side"><span>心安籤第${cn(f.no)}首</span><span class="lv">${f.level}</span></div>
      <p class="poem">${f.poem.map((l) => `<span>${l}</span>`).join('')}</p>
    </div>
    <div class="explain">
      <h3>白話解籤</h3>
      <p>${f.gist}</p>
      <p><span class="tag">${cat.name}</span>${f[cat.id]}</p>
      ${state.fortune.wish ? `<p class="hint">你的心願：${esc(state.fortune.wish)}</p>` : ''}
      ${state.fortune.wish ? '' : `<div class="wish-ask" id="wishAsk">
        <h3>要把這件事留在廟裡嗎？</h3>
        <p class="hint">寫下來，會印在祈福卡上。不寫也可以。</p>
        <label class="field"><span>稱呼</span><input type="text" id="drawName" maxlength="12" value="${esc(state.name)}"></label>
        <label class="field"><span>心願</span><input type="text" id="drawWish" maxlength="30" placeholder="例：期末考順利歐趴"></label>
        <button class="btn gold" id="saveWish" type="button">留在廟裡</button>
      </div>`}
      <h3>神明小叮嚀</h3>
      <p>${f.tip}</p>
      <details><summary class="hint">看其他方向的解釋</summary>
        ${others.map((c) => `<p><span class="tag">${c.name}</span>${f[c.id]}</p>`).join('')}
      </details>
    </div>
    <p class="hint">籤詩是心靈參考，重要的決定還是要和信任的人商量。</p>
    <button class="btn gold" data-share="qian" data-hall="main" data-no="${f.no}">存成籤詩圖・分享給朋友</button>
    <div class="row"><button class="btn" id="toCard">做成祈福卡</button><button class="btn ghost" id="keep">收下籤詩</button></div>
    <button class="btn gold" id="toGong">拿去給廟公解籤</button>
    <button class="btn ghost" id="askOther">問另一件事</button>`);
  $('#saveWish')?.addEventListener('click', () => {
    const n = $('#drawName').value.trim(), w = $('#drawWish').value.trim();
    if (n) { state.name = n; paintAvatar(); }
    if (w) { state.fortune.wish = w; vows?.add('main', w, state.fortune.no); }
    save(); sfx.chime?.();
    $('#wishAsk').innerHTML = w ? `<p class="hint">你的心願：${esc(w)}。已經留在廟裡了，媽祖過幾天會問你後來怎麼了。</p>` : '<p class="hint">好，稱呼記下了。</p>';
  });
  $('#toGong').addEventListener('click', () => {
    state.ask = { date: dayKey(), topic: ASK_TOPICS.find((t) => t.cat === state.fortune.cat)?.id || 'work', hall: 'main', q: state.fortune.wish || '', no: state.fortune.no, read: false };
    save(); closeSheet(); showStall('jq');
  });
  $('#toCard').addEventListener('click', openCard);
  $('#askOther').addEventListener('click', openDraw);
  $('#keep').addEventListener('click', () => { closeSheet(); say('籤詩收好了。之後點「抽籤」可以再看一次，也能做成祈福卡分享。'); });
}

/* ---------- 祈福卡 ---------- */
function openCard() { maybeMini('card', { doneLabel: '掛好了' }, openCardNow, .4); }
async function openCardNow() {
  const body = openSheet('祈福卡', `<p class="hint">製作中……</p>`);
  const f = state.fortune && FORTUNES.find((x) => x.no === state.fortune.no);
  const cat = state.fortune && (CATEGORIES.find((c) => c.id === state.fortune.cat) || CATEGORIES[0]);
  const dIdx = [...dayKey()].reduce((a, c) => a + c.charCodeAt(0), 0) % DAILY.length;
  const c = await renderCard({ avatar: charById(state.char).kneel, name: state.name, dateLine, fortune: f, category: cat?.name, wish: state.fortune?.wish, daily: DAILY[dIdx], bg: hallImg() });
  if ($('#sheet').hidden) return;
  daily?.hit('card');
  const shareText = f
    ? `我在${GAME}抽到第${cn(f.no)}籤「${f.title}」${f.level}：${f.poem.join('，')}。`
    : `今日神明小指引：${DAILY[dIdx]}`;
  showShareImage(body, c, { alt: `祈福卡：${shareText}`, filename: `temple-card-${dayKey()}.png`, title: `${GAME}祈福卡`, text: shareText,
    extra: f ? '' : '<button class="btn" id="cardDraw">先去抽支籤</button>' });
  $('#cardDraw')?.addEventListener('click', openDraw);
}

/* ---------- 分享圖（籤詩、平安符、祈福卡） ---------- */
// 預覽＋「分享」(手機叫出分享選單：LINE、IG、Threads…)＋「存到手機」(下載 PNG)＋複製文字
function showShareImage(body, c, { alt, filename, title, text, extra = '', back }) {
  const files = canShareFiles();
  body.innerHTML = `
    <img class="card-img share-img" src="${c.toDataURL('image/png')}" alt="${esc(alt)}">
    <p class="hint">${files ? '按「分享」直接傳到 LINE、IG 限動、Threads，或先存到相簿。' : '按「存成圖片」下載，手機上也可以長按圖片儲存。'}</p>
    <div class="row">${files ? '<button class="btn gold" id="shShare">分享</button><button class="btn" id="shSave">存到手機</button>' : '<button class="btn gold" id="shSave">存成圖片</button>'}</div>
    <div class="row"><button class="btn ghost" id="shCopy">複製文字和網址</button>${back ? '<button class="btn ghost" id="shBack">回上一頁</button>' : ''}${extra}</div>`;
  const run = (mode) => async (e) => {
    const b = e.currentTarget, label = b.textContent; b.disabled = true;
    stats.track('share', { mode, title: String(title || '').slice(0, 12) });
    const r = await shareCanvas(c, { filename, title, text, mode });
    b.disabled = false;
    if (r === 'cancel') return;
    stats.track?.('share', { how: r, kind: filename.split('-')[1]?.replace('.png', '') });
    b.textContent = r === 'shared' ? '分享出去了！' : '已存好';
    setTimeout(() => { b.textContent = label; }, 1800);
  };
  $('#shShare', body)?.addEventListener('click', run('share'));
  $('#shSave', body).addEventListener('click', run('save'));
  $('#shCopy', body).addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(`${text}\n${shareLink()}`); e.target.textContent = '已複製'; }
    catch { e.target.textContent = '無法複製，請長按圖片分享'; }
  });
  $('#shBack', body)?.addEventListener('click', back);
}

async function shareQian(h, no) {
  const list = QIAN_LISTS[h], q = list?.find((x) => x.no === no);
  if (!q) return;
  const H = HALLS[h], qn = h === 'main' ? '心安籤' : SUB[h].qianName;
  const reopen = () => (h === 'main' ? showFortune() : SUB[h].openQian());
  const body = openSheet(`${qn}分享圖`, '<p class="hint">籤詩圖製作中……</p>');
  const cat = h === 'main' && state.fortune?.no === no ? CATEGORIES.find((c) => c.id === state.fortune.cat) : null;
  const c = await renderQianImage(q, {
    qianName: qn, no, god: H.god, hallName: H.name, bg: festive ? H.fest : H.bg, zoom: H.zoom, decor: decor.shareList(),
    face: me().face, name: state.name, dateLine,
    extra: cat && q[cat.id] ? `問${cat.name}：${q[cat.id]}` : '',
  });
  if ($('#sheet').hidden) return;
  const text = `我在${GAME}${H.name}抽到${qn}第${cn(no)}首「${q.title}」${q.level}：${q.poem.join('，')}。`;
  showShareImage(body, c, { alt: `籤詩圖：${text}`, filename: `temple-qian-${h}-${no}.png`, title: `${GAME}・${qn}`, text, back: reopen });
}

async function shareAmulet(id) {
  const a = AMULETS.find((x) => x.id === id);
  if (!a) return;
  const body = openSheet('平安符分享圖', '<p class="hint">平安符圖製作中……</p>');
  const got = state.amulet?.got || {};
  const c = await renderAmuletImage(a, {
    bg: festive ? HALLS.main.fest : HALLS.main.bg, zoom: HALLS.main.zoom, face: me().face, name: state.name, dateLine,
    count: AMULETS.filter((x) => got[x.id]).length, total: AMULETS.length,
  });
  if ($('#sheet').hidden) return;
  const text = `媽祖賜我一個「${a.name}」平安符：${a.note}`;
  showShareImage(body, c, { alt: `平安符圖：${text}`, filename: `temple-amulet-${a.id}.png`, title: `${GAME}・平安符`, text });
}

$('#sheetBody').addEventListener('click', (e) => {
  const b = e.target.closest('[data-share]');
  if (!b) return;
  if (b.dataset.share === 'qian') shareQian(b.dataset.hall, +b.dataset.no);
  else if (b.dataset.share === 'amulet') shareAmulet(b.dataset.id);
});

/* ---------- 虎爺 ---------- */
function catHappy() {
  const tiger = S('tiger');
  S('catEyesOpen').style.display = 'none'; S('catEyesClosed').style.display = '';
  tiger.classList.remove('happy'); void tiger.getBoundingClientRect(); tiger.classList.add('happy');
  burst('heart', 130, 420, 5);
  sfx.purr(); sfx.buzz([15, 30, 15, 30, 15]);
  clearTimeout(catHappy.t);
  catHappy.t = setTimeout(() => { S('catEyesOpen').style.display = ''; S('catEyesClosed').style.display = 'none'; tiger.classList.remove('happy'); }, 1600);
}
const level = () => 1 + Math.floor(state.affection / 50);
// 虎爺好感升級送服裝（擺飾店買得到的那四件）
const TIGER_GIFTS = [[3, 'tiger-hat', '小帽'], [6, 'tiger-flower', '花環'], [10, 'tiger-cape', '披風'], [15, 'tiger-robe', '長袍']];
// 虎爺成長（12-21 黏著度方案 R4 B）：小虎（心情 Lv.1–2）→ 虎爺（Lv.3–9）→ 大虎爺（Lv.10 起）。穿服裝時是「虎爺」的樣子。
const TIGER_GROW = import.meta.glob('./assets/tiger-grow/*.webp', { eager: true, import: 'default' });
const TIGER_STAGES = [
  { name: '小虎', lv: 1, open: 'small-awake', happy: 'small-happy', box: [122, 428, 36, 42] },
  { name: '虎爺', lv: 3, box: [119, 419, 42, 51] },
  { name: '大虎爺', lv: 10, open: 'big-awake', happy: 'big-happy', box: [112, 402, 56, 68] },
];
const tigerStage = () => (level() >= 10 ? 2 : level() >= 3 ? 1 : 0);
let tigerShown = -1;
// 殿內換季（12-22 N7-C）：照節氣分四季，上方兩側掛飾、供桌兩旁供花
const SEASON_OF = (i) => (i >= 2 && i <= 7 ? 'spring' : i >= 8 && i <= 13 ? 'summer' : i >= 14 && i <= 19 ? 'autumn' : 'winter');
const VASE = [40, 342, 34, 46]; // 供花放在供桌兩端桌面上（避開地上的籤筒、磬、盆栽）
function paintSeason(dy = HALLS[hall].base - 536) {
  const g = S('seasonG'); if (!g) return;
  if (state.seasonDeco === false) { g.innerHTML = ''; return; }
  const k = SEASON_OF(termOf().i), hang = SEASON_IMG[`./assets/season/hang-${k}.webp`], vase = SEASON_IMG[`./assets/season/vase-${k}.webp`];
  const one = (href, x, y, w, h) => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin meet"/>`;
  const pair = (href, x, y, w, h) => one(href, x, y, w, h) + (HALLS[hall].npcLeftOnly ? '' : `<g transform="translate(360 0) scale(-1 1)">${one(href, x, y, w, h)}</g>`); // 太歲殿右邊是光明燈櫃，只擺左邊
  g.innerHTML = (hang ? pair(hang, 28, 168, 36, 108) : '') + (vase ? pair(vase, VASE[0], VASE[1] + dy, VASE[2], VASE[3]) : '');
}
// 虎爺去旅行（12-22 N2）：出門時供桌下只剩紙條
function paintTripAway() {
  const a = !!trip?.away(), b = S('catBody'), n = S('tripNote');
  if (b) b.style.display = a ? 'none' : ''; if (n) n.style.display = a ? '' : 'none';
}
function paintTiger() {
  const i = tigerStage(), st = TIGER_STAGES[i], o = S('catEyesOpen'), c = S('catEyesClosed');
  if (!o || !c) return;
  if (tigerShown === -1) tigerShown = i;
  for (const im of [o, c]) if (!im.dataset.base) im.dataset.base = im.getAttribute('href');
  const g = (k) => (k && TIGER_GROW[`./assets/tiger-grow/${k}.webp`]);
  o.setAttribute('href', g(st.open) || o.dataset.base); c.setAttribute('href', g(st.happy) || c.dataset.base);
  for (const im of [o, c]) { const [x, y, w, h] = st.box; im.setAttribute('x', x); im.setAttribute('y', y); im.setAttribute('width', w); im.setAttribute('height', h); im.setAttribute('preserveAspectRatio', 'xMidYMax meet'); }
  if (i !== tigerShown) {
    tigerShown = i; burst('star', 140, 430, 18);
    setTimeout(() => daily?.showToast(`<b>虎爺長大了：${st.name}！</b><br>${i === 2 ? '修成正果，背後有了金色光環。' : '從小虎長成虎爺，可以穿服裝了。'}`), 1600);
  }
}
function tigerGifts() {
  paintTiger();
  const got = TIGER_GIFTS.filter(([lv, id]) => level() >= lv && !decor.owns(id));
  for (const [, id] of got) decor.grant(id);
  if (got.length) { decor.paint(); setTimeout(() => daily?.showToast(`<b>虎爺心情 Lv.${level()}</b><br>送你虎爺${got.map((g) => g[2]).join('、')}，到「廟宇擺飾」換上`), 1200); }
}

function checkin() {
  const k = dayKey();
  if (state.lastCheckin === k) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  // 虎爺守護：每週有一次，漏掉「一天」不歸零（隔天回來照樣接著算）
  const y2 = new Date(); y2.setDate(y2.getDate() - 2);
  const wk = (() => { const m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return dayKey(m); })();
  checkin.guarded = false;
  if (state.lastCheckin === dayKey(y)) state.streak += 1;
  else if (state.streak >= 2 && state.lastCheckin === dayKey(y2) && state.guardWeek !== wk) { state.streak += 1; state.guardWeek = wk; checkin.guarded = true; }
  else state.streak = 1;
  state.lastCheckin = k;
  if ((state.streak || 0) > (state.bestStreak || 0)) state.bestStreak = state.streak;
  let gain = state.streak % 7 === 0 ? 5 : 1;
  if (isYa) gain *= 2;
  state.fish += gain; save(); updateFish();
  ret.milestone(state.streak);
  if (state.streak === 7) donateMod?.milestone('streak7');
  if (state.streak === 14) donateMod?.milestone('streak14');
  checkin.fu = EARN.checkin + (state.streak % 7 === 0 ? EARN.week : 0);
  wallet.earn(checkin.fu, '每日上香');
  weekend?.checkin(checkin.fu);
  stats.track('checkin', { streak: state.streak, guarded: checkin.guarded ? 1 : 0 });
  if (checkin.guarded) setTimeout(() => daily?.showToast?.('<b>虎爺守護了你的連續天數</b><br>昨天沒來，虎爺幫你顧了一天。每週只有一次喔。'), 2500);
  return gain;
}

// 虎爺印記：同一天摸過虎爺、也餵過小魚乾，就蓋一個印記（第一次摸打招呼、再摸撒嬌、餵魚有獎勵）
function tigerMark(kind) {
  const d = (state.tigerDay = state.tigerDay && state.tigerDay.date === dayKey() ? state.tigerDay : { date: dayKey(), pet: 0, feed: 0 });
  d[kind] = (d[kind] || 0) + 1; save();
  rhythm?.tigerDid(kind);
  if (d.pet && d.feed && !d.marked) {
    d.marked = 1; (state.tigerMarks ||= []).push(dayKey()); save();
    setTimeout(() => { burst('heart', 130, 400, 8); wallet.earn(3, '虎爺印記', 130, 380); daily?.showToast(`<b>虎爺印記 +1</b><br>今天陪虎爺玩過了，已收集 ${state.tigerMarks.length} 個`); }, 700);
  }
}
function petTiger() {
  tigerMark('pet');
  catHappy(); daily?.hit('tiger');
  state.affection += 1; save(); tigerGifts();
  const gain = checkin();
  if (gain) {
    burst('fish', 130, 430, Math.min(gain, 5));
    say(`虎爺伸了個懶腰，叼來今天的開運小魚乾 ×${gain}、福氣幣 +${checkin.fu}！${state.streak % 7 === 0 ? '連續七天，加碼！' : `已連續參拜 ${state.streak} 天。`}${isYa ? '今天做牙，虎爺加菜雙倍。' : ''}點右上角小魚乾可以餵虎爺。`, 'cat');
  } else {
    if ((state.tigerDay?.pet || 0) === 2) { say('虎爺第一次被你摸，還有點害羞；這次主動把頭鑽進你手心撒嬌。', 'cat'); return; }
    const lines = ['呼嚕呼嚕……（虎爺翻出肚子）', '虎爺用頭蹭了蹭你的手。', '虎爺瞇起眼睛，鈴鐺叮了一聲。', '虎爺說：今天也辛苦了喵。', '虎爺把尾巴捲在你手上，看起來很放心。'];
    say(lines[Math.floor(Math.random() * lines.length)], 'cat');
  }
}

function openTiger() {
  const draw = () => {
    const lv = level(), pct = (state.affection % 50) * 2, done = state.lastCheckin === dayKey();
    const days = done ? ((state.streak - 1) % 7) + 1 : 0;
    return `
      <p class="hint">下壇將軍虎爺，鎮守神桌下，招財、防小人。每天來摸摸祂，就能領開運小魚乾。</p>
      ${rhythm ? (() => { const m = rhythm.mood(); return `<p class="t-mood${m.done ? ' done' : ''}">${m.done ? '虎爺今天心情大好！' : `虎爺今天想要：<b>${m.text}</b>（做到了福氣幣 +8）`}</p>`; })() : ''}
      <div class="cat-panel">
        <div class="stat"><small>開運小魚乾</small><b>${state.fish}</b></div>
        <div class="stat"><small>虎爺印記${state.tigerDay?.date === dayKey() && state.tigerDay.marked ? '（今天蓋好了）' : '（摸＋餵）'}</small><b>${(state.tigerMarks || []).length}</b></div>
        <div class="stat"><small>心情 Lv.${lv}${TIGER_GIFTS.find(([l]) => l > lv) ? `・Lv.${TIGER_GIFTS.find(([l]) => l > lv)[0]} 送虎爺${TIGER_GIFTS.find(([l]) => l > lv)[2]}` : ''}</small><b>${state.affection}</b><div class="meter"><i style="width:${pct}%"></i></div></div>
      </div>
      <div class="field"><span>虎爺成長（心情 Lv.3 長成虎爺、Lv.10 長成大虎爺）</span><div class="t-grow">${TIGER_STAGES.map((g, i) => `<b class="${i <= tigerStage() ? 'on' : ''}">${g.name}</b>`).join('<i>›</i>')}</div>
        ${tigerStage() === 2 && decor.owns(state.decor?.on?.tiger || '') ? `<div class="row"><button class="btn" id="tLook">${state.tigerLook === 'outfit' ? '換回大虎爺的樣子' : '穿上服裝（變回虎爺的樣子）'}</button></div>` : ''}</div>
      <div class="field"><span>這週簽到（第 7 天送 5 條${isYa ? '，今天做牙雙倍' : ''}）</span><div class="week">${Array.from({ length: 7 }, (_, i) => `<i class="${i < days ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="field"><span>補香券（漏一天也能接上連續參拜；每月送 1 張，最多 ${comeback.max} 張）</span><div class="row"><b>${comeback.tickets()} 張</b><button class="btn" id="tBx" ${comeback.tickets() >= comeback.max ? 'disabled' : ''}>用福氣幣 ${BX_PRICE} 買一張</button></div></div>
      <div class="row">
        <button class="btn gold" id="tCheck" ${done ? 'disabled' : ''}>${done ? '今天領過了' : '摸摸虎爺領小魚乾'}</button>
        <button class="btn" id="tFeed" ${state.fish ? '' : 'disabled'}>餵一條小魚乾</button>
      </div>`;
  };
  const body = openSheet('照顧虎爺', draw());
  const rebind = () => {
    $('#tCheck', body).addEventListener('click', () => { petTiger(); body.innerHTML = draw(); rebind(); });
    $('#tLook', body)?.addEventListener('click', () => { state.tigerLook = state.tigerLook === 'outfit' ? 'big' : 'outfit'; save(); decor.paint(); sfx.pop(); body.innerHTML = draw(); rebind(); });
    $('#tBx', body).addEventListener('click', () => { if (comeback.buy()) { sfx.pop(); body.innerHTML = draw(); rebind(); } });
    $('#tFeed', body).addEventListener('click', () => {
      if (!state.fish) return;
      const before = level();
      state.fish -= 1; state.affection += 10; save(); updateFish(); tigerGifts(); tigerMark('feed');
      daily?.hit('feed');
      catHappy(); burst('fish', 130, 435, 1);
      emit('text', 130, 400, { text: '心情 +10', color: '#FFD0A0' });
      say(level() > before ? `虎爺心情升到 Lv.${level()}！祂把鈴鐺搖得叮叮響。` : '虎爺吃得津津有味，舔舔嘴巴。', 'cat');
      body.innerHTML = draw(); rebind();
    });
  };
  rebind();
}

/* ---------- 磬與神明 ---------- */
const CALM = ['煩惱 -1', '心隨境寂', '呼——', '放鬆肩膀', '平安 +1'];
function ringQing() {
  const b = S('qingBowl');
  b.classList.remove('ring'); void b.getBoundingClientRect(); b.classList.add('ring');
  sfx.bowl(); sfx.buzz(200);
  emit('text', 309, 515, { text: CALM[Math.floor(Math.random() * CALM.length)] });
  say('噹——磬聲慢慢散開。跟著吸氣四秒，停兩秒，再吐氣四秒。');
}
/* ---------- 獻供：供桌拉近，自己把供品一樣一樣擺上去 ---------- */
// slot = 擺在供桌上的位置（場景座標），els = 場景裡對應的圖
const OFFERS = [
  { id: 'flowers', name: '鮮花', mean: '表敬意', img: flowersUrl, els: ['offFlowerL', 'offFlowerR'], slots: [[109, 368], [257, 368]] },
  { id: 'fruit', name: '水果', mean: '求平安', img: fruitUrl, els: ['offFruit'], slots: [[139, 373]] },
  { id: 'tea', name: '清茶', mean: '清心', img: teaUrl, els: ['offTea'], slots: [[180, 388]] },
  { id: 'cakes', name: '糕餅', mean: '圓滿', img: cakesUrl, els: ['offCakes'], slots: [[222, 374]] },
];
const TABLE = { x0: 92, x1: 272, y0: 326, y1: 418 }; // 放在這個範圍內都算擺上供桌
const offeredToday = () => (state.offer && state.offer.date === dayKey() ? state.offer.items : []);
function showOffers(anim) {
  const done = offeredToday();
  OFFERS.forEach((o) => o.els.forEach((id) => {
    const el = S(id), on = done.includes(o.id);
    el.style.display = on ? '' : 'none';
    if (on && anim === o.id) { el.classList.remove('pop'); void el.getBoundingClientRect(); el.classList.add('pop'); }
  }));
}
showOffers();
/* ---------- 供品店買來的供品：每殿供桌最多再擺 4 樣（當天有效） ---------- */
const SHRINE_MAX = 4;
// [中心 x, 底部 y]：正殿中間已經有鮮花水果，買的擺在蠟燭外側；其他殿擺在香爐兩邊
const SHRINE_SLOTS = { main: [[80, 389], [285, 389], [150, 395], [216, 395]], other: [[122, 390], [242, 390], [86, 393], [278, 393]] };
const shrineSlots = () => SHRINE_SLOTS[hall === 'main' ? 'main' : 'other'];
function shrineList(h = hall) {
  if (!state.shrine || state.shrine.date !== dayKey()) state.shrine = { date: dayKey(), halls: {} };
  return state.shrine.halls[h] || (state.shrine.halls[h] = []);
}
function paintShrine(pop = -1) {
  const slots = shrineSlots();
  S('shrine').setAttribute('transform', `translate(0 ${HALLS[hall].burnerDy})`);
  S('shrine').innerHTML = shrineList().map((id, i) => {
    const it = itemById(id); if (!it || !slots[i]) return '';
    const [cx, by] = slots[i], w = Math.round(it.w * 1.4), h = it.tall ? 80 : Math.round(w * 1.3);
    return `<g class="offer${i === pop ? ' pop' : ''}"><ellipse cx="${cx}" cy="${by - 1.5}" rx="${(w * 0.46).toFixed(1)}" ry="2.6" fill="url(#contact)"/>
      <image href="${it.img}" x="${cx - w / 2}" y="${by - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" filter="url(#lit)"/></g>`;
  }).join('');
}

let offerUI = null;
function offerGifts(skipMini) {
  if (offerUI) return;
  const main = hall === 'main', done = main ? offeredToday() : [];
  const basicsLeft = main && done.length < OFFERS.length;
  if (basicsLeft && !skipMini) { runMini('offer', { doneLabel: '擺上供桌' }, () => { OFFERS.filter((o) => !offeredToday().includes(o.id)).forEach((o, i) => setTimeout(() => placeOffer(o.id), 450 * i)); }); return; }
  if (!basicsLeft && !pantry.total()) {
    shop.openShop({
      back: () => { if (pantry.total()) offerGifts(); },
      line: main ? '今天的鮮花、水果、清茶、糕餅都擺好了。想多供一點，在供品店挑神明愛吃的，買好按下面的按鈕去擺。'
        : `供品籃是空的。挑幾樣${HALLS[hall].god}愛吃的，買好按下面的按鈕回來擺上供桌。`,
    });
    return;
  }
  session.busy = true; camera(altarView(58)); // 下面有供品盤，鏡頭往下移一點，讓供桌在畫面上半部
  const tray = document.createElement('div');
  tray.className = 'offer-tray'; tray.id = 'offerTray';
  $('#sceneWrap').append(tray);
  offerUI = { tray, drag: null };
  renderTray();
  const fav = favHere();
  say(main
    ? '供桌拉近了。把下面的供品<b>拖到供桌上</b>（點一下也會自己擺好）。鮮花放兩邊，水果、清茶、糕餅擺中間，供品店買的擺在蠟燭外側。'
    : `${HALLS[hall].god}的供桌拉近了。把供品籃裡的東西<b>拖到供桌上</b>。${fav.length ? `${HALLS[hall].god}最愛${fav.map((x) => x.name).join('、')}。` : ''}`);
  tray.addEventListener('pointerdown', offerDown);
  tray.addEventListener('click', (e) => {
    if (e.target.closest('#offerClose')) { endOffer(); return; }
    if (e.target.closest('#offerShop')) { endOffer(0); shop.openShop({ back: () => { if (pantry.total() || (hall === 'main' && offeredToday().length < OFFERS.length)) offerGifts(); } }); return; }
    const b = e.target.closest('.offer-item'); if (!b || b.classList.contains('done')) return;
    if (e.detail === 0) placeAny(b); // 鍵盤
  });
}
const favHere = () => favOf(hall);
function renderTray() {
  const main = hall === 'main', done = main ? offeredToday() : [], full = shrineList().length >= SHRINE_MAX;
  const basics = main && done.length < OFFERS.length ? OFFERS.map((o) => `<button type="button" class="offer-item${done.includes(o.id) ? ' done' : ''}" data-offer="${o.id}" aria-label="把${o.name}擺上供桌">
      <img src="${o.img}" alt="" draggable="false"><b>${o.name}</b><small>${o.mean}</small></button>`).join('') : '';
  const bag = pantry.list().filter((it) => !it.tags.includes('kuqian')).map((it) => `<button type="button" class="offer-item bag${full ? ' done' : ''}${notForHall(it, hall) ? ' nope' : ''}${it.fav.includes(hall) ? ' fav' : ''}" data-item="${it.id}" aria-label="把${it.name}擺上供桌，還有 ${pantry.count(it.id)} 份">
      <img src="${it.img}" alt="" draggable="false"><b>${it.name}</b><small>${it.fav.includes(hall) ? '最愛' : notForHall(it, hall) ? '這殿供素' : it.mean}</small><i class="offer-n">${pantry.count(it.id)}</i></button>`).join('');
  offerUI.tray.innerHTML = `<p class="offer-tip">${full ? `今天這張供桌已經擺了 ${SHRINE_MAX} 樣買來的供品` : '按住供品拖到供桌上，或點一下'}</p>
    <div class="offer-items">${basics}${bag}<button type="button" class="offer-item shop-tile" id="offerShop" aria-label="去廟口供品店買供品"><span class="shop-ico" aria-hidden="true">店</span><b>供品店</b><small>福氣幣 ${wallet.balance()}</small></button></div>
    <button type="button" class="offer-close" id="offerClose">先這樣</button>`;
}
function trayPick(b) {
  if (b.dataset.offer) { const o = OFFERS.find((x) => x.id === b.dataset.offer); return { ...o, place: () => placeOffer(o.id) }; }
  const it = itemById(b.dataset.item), slot = shrineSlots()[shrineList().length] || shrineSlots()[0];
  return { name: it.name, img: it.img, slots: [[slot[0], slot[1] - 14 + HALLS[hall].burnerDy]], place: () => placeItem(it.id) };
}
const placeAny = (b) => trayPick(b).place();
function offerDown(e) {
  const b = e.target.closest('.offer-item'); if (!b || b.id === 'offerShop' || b.classList.contains('done') || offerUI.drag) return;
  e.preventDefault(); b.setPointerCapture(e.pointerId);
  const o = trayPick(b);
  const ghost = document.createElement('img');
  ghost.src = o.img; ghost.className = 'offer-ghost'; ghost.alt = '';
  $('#sceneWrap').append(ghost);
  const d = offerUI.drag = { o, b, ghost, sx: e.clientX, sy: e.clientY, moved: false, run: 0 };
  sfx.knock(); b.classList.add('lifting');
  moveGhost(e);
  const move = (ev) => { if (Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 8) d.moved = true; moveGhost(ev); };
  const up = (ev) => {
    b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
    if (!offerUI) { ghost.remove(); return; }
    offerUI.drag = null; b.classList.remove('lifting'); aimAt(null); d.run = -1;
    const p = ghostPt(ev), dy = HALLS[hall].burnerDy;
    const onTable = p.x > TABLE.x0 - 40 && p.x < TABLE.x1 + 50 && p.y > TABLE.y0 + dy && p.y < TABLE.y1 + dy;
    if (!d.moved || onTable) { ghost.remove(); o.place(); return; }
    ghost.classList.add('back'); setTimeout(() => ghost.remove(), 250);
    say(`再往上一點，把${o.name}放到<b>供桌</b>上（金色虛線圈的位置）。`);
  };
  b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  onTick((t) => { if (d.run < 0) return false; aimAt(o.slots[Math.floor(t * 1.2) % o.slots.length]); });
}
// 供品浮在手指上方，跟工具一樣不會被手指擋住
const GHOST_LIFT = 80;
function ghostPt(e) { return svgPt({ clientX: e.clientX, clientY: e.clientY - GHOST_LIFT }); }
function moveGhost(e) {
  const r = $('#sceneWrap').getBoundingClientRect(), g = offerUI.drag.ghost;
  g.style.transform = `translate(${(e.clientX - r.left).toFixed(1)}px, ${(e.clientY - r.top - GHOST_LIFT).toFixed(1)}px) translate(-50%, -50%)`;
}
function placeOffer(id) {
  const o = OFFERS.find((x) => x.id === id);
  if (!state.offer || state.offer.date !== dayKey()) state.offer = { date: dayKey(), items: [] };
  if (state.offer.items.includes(id)) return;
  state.offer.items.push(id); save();
  daily?.hit('offer');
  showOffers(id);
  sfx.pop(); sfx.buzz(10);
  o.slots.forEach(([x, y]) => burst('spark', x, y - 8, 6));
  emit('text', 182, 412, { text: `${o.name}・${o.mean}`, size: 12 });
  if (offerUI) renderTray();
  const left = OFFERS.filter((x) => !state.offer.items.includes(x.id));
  if (left.length) { say(`${o.name}擺好了，${o.mean}。還有${left.map((x) => x.name).join('、')}。`); return; }
  const more = pantry.total();
  setTimeout(() => {
    if (!more) endOffer(1800);
    bow(); sfx.chime(); S('halo').setAttribute('opacity', '.7'); burst('heart', 182, 340, 6);
    say(`供品都擺好了：鮮花表敬意、水果求平安、清茶清心、糕餅圓滿。雙手合十拜一拜。${more ? '供品籃裡還有買來的供品，也可以擺上去。' : ''}`);
  }, 500);
}
function placeItem(id) {
  const it = itemById(id), list = shrineList();
  if (notForHall(it, hall)) { // 觀音、彌勒、天公一般供素：葷食和酒先留著，拜別的神明再用
    say(hall === 'tg'
      ? `天公一般<b>供素</b>（頂桌擺素齋），葷的供品習慣放下桌給從神。${it.name}先留在供品籃，拿去拜別的神明吧。`
      : `${VEG_HALLS[hall]}一般<b>供素</b>，不供肉和酒。${it.name}先留在供品籃，拿去拜別的神明吧。鮮花、水果、素點心都很合適。`, 'god');
    return;
  }
  if (list.length >= SHRINE_MAX) { say(`供桌上已經擺了 ${SHRINE_MAX} 樣買來的供品，明天再來換新的吧。`); return; }
  if (!pantry.take(id)) return;
  list.push(id); save(); paintShrine(list.length - 1); paintBasket();
  daily?.hit('offer');
  const [cx, by] = shrineSlots()[list.length - 1], dy = HALLS[hall].burnerDy;
  sfx.pop(); sfx.buzz(10);
  burst('spark', cx, by - 10 + dy, 6);
  emit('text', 182, 412 + dy, { text: `${it.name}・${it.mean}`, size: 12 });
  if (offerUI) renderTray();
  const god = HALLS[hall].god;
  if (it.fav.includes(hall)) {
    const back = Math.round(it.price / 2);
    setTimeout(() => {
      bow(); sfx.chime(); sfx.buzz([10, 40, 10]); burst('heart', 182, 300, 8);
      if (hall === 'main') S('halo').setAttribute('opacity', '.8');
      wallet.earn(back, `${god}回禮`, 182, 270);
      say(`${god}最愛${it.name}了！${RESP[it.id] ? `祂說：「${RESP[it.id]}」` : '神像好像笑了一下，'}回禮福氣幣 +${back}。`, 'god');
    }, 350);
    return;
  }
  const fav = favHere().filter((x) => !list.includes(x.id));
  say(`${it.name}擺上${god}的供桌了，${it.mean}。${fav.length ? `悄悄說：${god}最愛的是${fav.map((x) => x.name).join('、')}。` : ''}`);
}
function endOffer(delay = 300) {
  if (!offerUI) return;
  if (offerUI.drag) { offerUI.drag.run = -1; offerUI.drag.ghost.remove(); aimAt(null); }
  offerUI.tray.remove(); offerUI = null; session.busy = false;
  zoomOut(delay);
}
function greetDeity() {
  const h = S('halo'); h.setAttribute('opacity', '.75');
  daily?.hit('greet');
  burst('spark', 182, 290, 12);
  const i = Math.floor(Math.random() * DAILY.length);
  say(DAILY[i], 'god');
  if (hall === 'main') setTimeout(() => maybeMini('route', { once: true, doneLabel: '出發' }, null, .6), 1500); // 問航路加碼
  if (daily?.chance(0.06)) daily.qiyu('wink', () => { h.setAttribute('opacity', '1'); burst('spark', 182, 250, 26); });
}

/* ---------- 選角色 ---------- */
const CHAR_CATS = [
  ['推薦', ['shades', 'shorthair', 'hoodie', 'kid', 'mom', 'dad']],
  ['家庭', ['dad', 'mom', 'agong', 'ama', 'mama']],
  ['學生', ['kid', 'junior', 'senior', 'student']],
  ['職業', ['engineer', 'finance', 'lawyer', 'driver', 'boss', 'councilor']],
  ['廟口', ['pilgrim', 'pilgrim2', 'bajiu', 'miaokou', 'farmer', 'worker']],
  ['個性', ['hoodie', 'shorthair', 'guitar', 'shades', 'glam', 'taimei']],
];
function openAvatar() {
  let pick = charById(state.char).id;
  let cat = (CHAR_CATS.find(([, ids]) => ids.includes(pick)) || CHAR_CATS[0])[0];
  let catsOpen = cat !== '推薦'; // 第一次只看 6 個推薦，其餘分類收在「更多角色」
  const gridHtml = () => (CHAR_CATS.find(([n]) => n === cat) || CHAR_CATS[0])[1].map((id) => charById(id)).map((c) => `
      <button type="button" class="char" data-id="${c.id}" role="radio" aria-checked="${c.id === pick}">
        <img src="${c.face}" alt="" loading="lazy"><span>${c.name}</span></button>`).join('');
  const body = openSheet('選我的人偶', `
    <div class="av-tabs" role="tablist">
      <button type="button" role="tab" class="on" data-tab="look" aria-selected="true">人物外觀</button>
      <button type="button" role="tab" data-tab="info" aria-selected="false">稱呼資料</button>
      <button type="button" role="tab" data-tab="save" aria-selected="false">存檔與換機</button>
    </div>
    <section class="av-pane" data-pane="look">
      <div class="av-preview" aria-live="polite"><img id="avPrevImg" alt="" src="${charById(pick).kneel}"><b id="avPrevName">${esc(charById(pick).name)}</b></div>
      <div class="av-cats${catsOpen ? '' : ' collapsed'}" role="tablist" aria-label="角色分類">${CHAR_CATS.map(([n]) => `<button type="button" class="${n === cat ? 'on' : ''}" data-cat="${n}">${n}</button>`).join('')}<button type="button" class="av-more" data-more="1">更多角色 ▾</button></div>
      <div class="char-grid" role="radiogroup" aria-label="角色">${gridHtml()}</div>
    </section>
    <section class="av-pane" data-pane="info" hidden>
      <label class="field"><span>暱稱</span><input type="text" id="avName" maxlength="12" value="${esc(state.name)}"></label>
      <label class="field"><span>祖先姓氏（掃墓、普渡牌位用，可不填）</span><input type="text" id="avSur" maxlength="2" placeholder="例如：王" value="${esc(state.surname || '')}"></label>
    </section>
    <section class="av-pane" data-pane="save" hidden>
      <p class="hint" id="cloudState"></p>
      <div class="field"><span>你的復原碼（請自己存好，不要給別人）</span><div class="cloud-code"><input type="text" id="cloudCode" readonly value="${esc(cloud.code())}"><button type="button" class="btn ghost" id="cloudCopy">複製</button></div></div>
      <label class="field"><span>在新手機上：貼上舊手機的復原碼</span><input type="text" id="cloudIn" placeholder="貼上復原碼" autocomplete="off" spellcheck="false"></label>
      <button type="button" class="btn gold" id="cloudGo">接回進度</button>
      <p class="hint">存檔（包含寫下的心願）會備份在本站雲端，只用來還原你的進度，不會拿去做別的用途。</p>
    </section>
    <button class="btn" id="avSave">完成，回到大殿</button>`);
  body.querySelector('.av-tabs').addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (!t) return;
    body.querySelectorAll('.av-tabs button').forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', String(x === t)); });
    body.querySelectorAll('.av-pane').forEach((x) => { x.hidden = x.dataset.pane !== t.dataset.tab; });
  });
  body.querySelector('.av-cats').addEventListener('click', (e) => {
    if (e.target.closest('[data-more]')) { body.querySelector('.av-cats').classList.remove('collapsed'); return; }
    const t = e.target.closest('[data-cat]'); if (!t) return;
    cat = t.dataset.cat;
    body.querySelectorAll('.av-cats button').forEach((x) => x.classList.toggle('on', x === t));
    body.querySelector('.char-grid').innerHTML = gridHtml();
  });
  const st = cloud.status;
  $('#cloudState').textContent = !cloud.enabled ? '試玩模式不會備份。' : st.on ? (st.last ? `已備份到雲端（${new Date(st.last).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}）。` : '雲端備份已開啟。') : '目前只存在這支手機（雲端連不上）。';
  $('#cloudCopy').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(cloud.code()); e.target.textContent = '已複製'; } catch { $('#cloudCode').select(); e.target.textContent = '請長按複製'; } });
  $('#cloudGo').addEventListener('click', async (e) => {
    const v = $('#cloudIn').value.trim(); if (!v) return;
    if (v === cloud.code()) { $('#cloudState').textContent = '這就是這支手機的復原碼喔。'; return; }
    if (!confirmRestore()) return;
    e.target.disabled = true; e.target.textContent = '接回中…';
    const r = await cloud.restore(v);
    e.target.disabled = false; e.target.textContent = '接回進度';
    $('#cloudState').textContent = r === 'bad' ? '復原碼格式不對，請整段貼上。' : r === 'none' ? '找不到這個復原碼的存檔。' : r === 'offline' ? '現在連不上雲端，等一下再試。' : '';
  });
  function confirmRestore() {
    const b = $('#cloudGo');
    if (b.dataset.sure) return true;
    b.dataset.sure = '1'; b.textContent = '確定？這支手機的進度會被換掉（再按一次）';
    return false;
  }
  body.querySelector('.char-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.char'); if (!b) return;
    pick = b.dataset.id;
    body.querySelectorAll('.char').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    $('#avPrevImg').src = charById(pick).kneel; $('#avPrevName').textContent = charById(pick).name;
  });
  $('#avSave').addEventListener('click', () => {
    state.char = pick; state.name = $('#avName').value.trim() || '香客'; state.surname = $('#avSur').value.trim().slice(0, 2); save(); paintAvatar(); npc?.paint(hall);
    closeSheet(); say(`${esc(state.name)}，歡迎回到大殿。`);
  });
}

/* ---------- 綁定 ---------- */
const ACTIONS = {
  candle: () => startLighter(), incense: startIncense, jiao: freeJiao, joss: openJoss,
  draw: () => (hall !== 'main' ? (SUB[hall].hasQianToday() ? SUB[hall].openQian() : openDraw())
    : state.fortune && state.fortune.date === dayKey() ? showFortune() : openDraw()),
  card: openCard, offer: offerGifts, deity: greetDeity, tiger: petTiger, qing: ringQing,
  amulet: () => amulet.open(),
};
// 用鍵盤（沒有拖曳）時，點燭、上香直接完成
const QUICK = {
  candle: () => { if (session.lit) return startLighter(); lightCandlesNow(); say('兩支蠟燭都點亮了，殿裡暖起來了。接著上香吧。'); },
  incense: incenseNow,
};
function act(name, keyboard) {
  if (offerUI) { endOffer(name === 'offer' ? 300 : 0); if (name === 'offer') return; }
  if (tool.kind) { const same = (name === 'candle' && tool.kind === 'lighter') || (name === 'incense' && tool.kind === 'sticks'); unequip(); if (same) { say('先把手上的東西放下了。'); return; } }
  (keyboard && QUICK[name] ? QUICK[name] : ACTIONS[name])();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.bar button[data-act]'); if (b) act(b.dataset.act, e.detail === 0);
});
svg.addEventListener('click', (e) => {
  if (tool.kind) return; // 拿著工具時，點畫面是在移動工具
  const h = e.target.closest('[data-hit]'); if (h && !session.busy) act(h.dataset.hit);
});
svg.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const h = e.target.closest('[data-hit]'); if (h) { e.preventDefault(); act(h.dataset.hit, true); }
});
$('#btnAvatar').addEventListener('click', openAvatar);
$('.fish').setAttribute('role', 'button'); $('.fish').tabIndex = 0;
$('.fish').insertAdjacentHTML('afterbegin', '<small class="fish-lb">虎爺</small>'); $('.fish').title = '虎爺的開運小魚乾（點一下看虎爺）';
$('.fish').addEventListener('click', openTiger);
$('.fish').addEventListener('keydown', (e) => { if (e.key === 'Enter') openTiger(); });
const mute = $('#btnMute');
const paintMute = () => {
  sfx.setMuted(state.muted); sfx.setAmbOn(state.amb !== false); sfx.setHaptic(state.haptic !== false);
  mute.classList.toggle('off', state.muted);
  mute.setAttribute('aria-label', `設定：聲音、震動與畫面效果（音效${state.muted ? '關' : '開'}）`);
};
// 設定：聲音與震動、畫面效果，各自存檔
// [存檔鍵, 標題, 說明, 預設關（true＝預設關／muted 是反過來的）]
const SET_SOUND = [
  ['muted', '音效', '點燭、擲筊、木魚、籤筒這些動作的聲音'],
  ['amb', '背景聲', '很小聲的廟裡環境音：風鈴、遠處木魚、香爐細響；廟埕有鳥叫'],
  ['haptic', '手機震動', '搖籤、籤枝冒出來、擲筊落地、聖筊時震一下'],
  ['bells', '晨鐘暮鼓', '清晨 5:30–7:00、傍晚 4:30–6:00 打開，會聽到廟公敲鐘打鼓，一個時段一次'],
];
const SET_VIEW = [
  ['fxLight', '時間光線', '早上陽光斜照、傍晚夕陽、晚上燈籠燭光、深夜只剩長明燈，跟著手機的時間變'],
  ['fxSmoke', '煙與熱氣', '上香時一縷煙飄到眼前，金爐前的空氣微微晃動'],
  ['fxWalk', '香客走動', '殿裡的其他香客會走進來、上香、擲筊，拜完離開'],
  ['wx', '真實天氣', '跟你那裡的天氣一樣：下雨屋簷滴水、颱風天提醒在家拜。要允許手機「位置」；只用大概位置（約 10 公里）查天氣，不會存下來，也不會給其他人'],
];
const SET_DEFAULT_OFF = new Set(['trad', 'muted', 'wx']); // 天氣要用到位置，預設關、玩家自己打開
const setOn = (k) => (k === 'muted' ? !state.muted : SET_DEFAULT_OFF.has(k) ? !!state[k] : state[k] !== false);
const SET_HOOKS = {}; // 各功能自己掛：開關切換後要做的事
// 震動說明：誠實告訴玩家這支手機能震到什麼程度
function hapticNote() {
  if (!sfx.IOS) return navigator.vibrate ? 'Android 手機都支援震動，會有長短節奏。' : '這個瀏覽器不支援震動（電腦通常沒有）。';
  const v = sfx.IOS_VER;
  if (v && v < 18) return `你的 iPhone 是 iOS ${Math.floor(v)}，網頁還不能震動（要 iOS 18 以上）。`;
  if (v >= 26.5) return 'iPhone 網頁只能「輕觸一下」，沒有長短節奏；iOS 26.5 起 Apple 又限制成只有手指點按時會震，所以點籤筒會震，擲筊落地、聖筊這種自動的可能不震。按右邊試試你的手機。';
  return 'iPhone 網頁只能「輕觸一下」，沒有長短節奏。要在「設定 › 聲音與觸覺」打開「系統觸覺回饋」，低耗電模式時也可能不震。按右邊試試。';
}
// 設定裡顯示雲端備份有沒有開（網站要綁 D1 才會備份；沒綁時進度只存在這支手機）
async function cloudNote(el) {
  if (!el) return;
  if (!cloud.enabled) { el.textContent = '試玩模式不會備份。'; return; }
  try {
    const r = await fetch('/api/save', { headers: { 'x-temple-key': cloud.code() } });
    el.textContent = r.status === 200 || r.status === 404 ? '已開：進度會悄悄備份，換手機用「復原碼」接回（在人偶頁）。' : r.status === 503 ? '還沒開：網站還沒綁資料庫，進度只存在這支手機，清除瀏覽器資料就會消失。' : `暫時連不上（${r.status}），進度先存在這支手機。`;
  } catch { el.textContent = '目前沒有網路，進度先存在這支手機。'; }
}
const ADV = new Set(['bells', 'wx', 'fxWalk']); // 預設不用動的開關，收在「進階」
function openSound() {
  const row = ([k, t, d]) => `<div class="set-row"><div><b>${t}</b><small>${d}</small>${k === 'wx' ? '<small class="set-now" id="wxNow"></small>' : ''}</div>
    <button type="button" class="toggle" role="switch" data-k="${k}" aria-checked="${setOn(k)}" aria-label="${t}"${k === 'amb' && state.muted ? ' disabled' : ''}></button></div>`;
  const main = (a) => a.filter((r) => !ADV.has(r[0])), adv = (a) => a.filter((r) => ADV.has(r[0]));
  const body = openSheet('設定', `<h3 class="set-h">聲音與震動</h3><div class="set-list">${main(SET_SOUND).map(row).join('')}</div>
    <h3 class="set-h">畫面效果</h3><div class="set-list">${main(SET_VIEW).map(row).join('')}</div>
    <h3 class="set-h">求籤</h3><div class="set-list">${row(['trad', '傳統模式（連續三個聖筊）', '抽到籤後要連續三個聖筊才算，跟很多廟一樣（比較難）。關掉時一個聖筊就算。'])}</div>
    <details class="set-adv"><summary>更多設定（晨鐘暮鼓、試震、天氣…）</summary><div class="set-list">${adv(SET_SOUND).map(row).join('')}${adv(SET_VIEW).map(row).join('')}
    <div class="set-row"><div><b>試震一下</b><small id="hapNote">${hapticNote()}</small></div><span class="btn hap-test" id="hapTest" role="button">試震</span></div></div></details>
    <p class="hint">手機開了靜音模式時，iPhone 不會出聲。手機設定了「減少動態效果」時，煙、熱氣、走動會自動省略。</p>
    <h3 class="set-h">提醒</h3><div class="set-list"><div class="set-row"><div><b>提醒我回來</b><small>${remind.set() ? `已設定：${remind.label()}` : '自己選時間、只在大日子，或加到手機行事曆'}</small></div><button type="button" class="btn" id="remindBtn">設定</button></div></div>
    ${donateOn() ? `<div class="set-list">${row(['dnAsk', '香油錢提醒', '好事發生時（例如抽到上上籤、願望成真），每天最多輕輕問一次要不要贊助營運。關掉後就不會再主動問，香油錢箱還是一直在。'])}</div>` : ''}
    <h3 class="set-h">語言</h3>
    <div class="set-list"><div class="set-lang" data-no-i18n>${LANGS.map((l) => `<button type="button" data-lang="${l.id}" aria-pressed="${l.id === curLang}">${l.label}</button>`).join('')}</div></div>
    <h3 class="set-h">關於</h3>
    <div class="set-list"><div class="set-row"><div><b>聯絡與贊助說明</b><small>聯絡方式、贊助說明、退款政策、服務條款、隱私說明</small></div><button type="button" class="btn" id="infoBtn">查看</button></div>
    <div class="set-row"><div><b>雲端備份</b><small id="cloudNow">檢查中……</small></div></div></div>
    <p class="hint">心靈大廟的籤詩、運勢和神明畫面僅供娛樂與心靈安定，不代表任何宗教機構，也不保證預測結果。真的有重要的事，請找家人、朋友或專業的人談。</p>`);
  SET_HOOKS.paint?.(body);
  cloudNote($('#cloudNow', body));
  $('#remindBtn', body).addEventListener('click', () => { closeSheet(); setTimeout(() => remind.open(), 80); });
  $('#infoBtn', body).addEventListener('click', () => openInfo(openSheet));
  body.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.lang !== curLang) setLang(b.dataset.lang); }));
  const ht = $('#hapTest', body);
  sfx.tapHaptic(ht);
  ht.addEventListener('click', () => {
    if (state.haptic === false) { $('#hapNote', body).textContent = '震動目前關著，先打開上面的「手機震動」。'; return; }
    if (!sfx.IOS) { sfx.buzz([30, 80, 30, 80, 60]); return; }
    // iPhone：這一下是手指點到的（一定會震），0.7 秒後再用程式震一次，看這支手機自動震動有沒有用
    setTimeout(() => sfx.buzz(20), 700);
    $('#hapNote', body).textContent = '剛剛應該震了兩下：第一下是手指點的，第二下是遊戲自己震的。只感覺到一下，代表你的 iPhone 只有「點按」會震，擲筊落地、聖筊這種自動的就不會震。';
  });
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b || b.disabled) return;
    const k = b.dataset.k, next = !setOn(k);
    state[k] = k === 'muted' ? !next : next; save(); paintMute();
    body.querySelectorAll('[data-k]').forEach((x) => { x.setAttribute('aria-checked', String(setOn(x.dataset.k))); if (x.dataset.k === 'amb') x.disabled = state.muted; });
    if (k === 'muted' && !state.muted) sfx.chime();
    if (k === 'haptic' && state.haptic) sfx.buzz([15, 40, 15]);
    SET_HOOKS[k]?.(next, body);
  });
}
mute.addEventListener('click', openSound);
paintMute();
initTransition(sfx);
// 真實體驗感：時間光線（1）、煙與熱氣（8）
const light = initLight({ wrap: $('#sceneWrap'), before: $('#fx'), enabled: () => state.fxLight !== false });
const haze = initHaze({ wrap: $('#sceneWrap'), before: $('#fx'), enabled: () => state.fxSmoke !== false, reduced: REDUCED_MOTION });
SET_HOOKS.fxLight = () => { light.paint(); nightWin.paint(); };
SET_HOOKS.fxSmoke = () => haze.sync();
// 真實天氣（6）：預設關，打開時才向手機要大概位置
weather = initWeather({ wrap: $('#sceneWrap'), before: $('#fx'), light, sfx, say, dayKey, reduced: REDUCED_MOTION, enabled: () => !!state.wx,
  onFail: () => {
    state.wx = false; save(); weather.stop();
    document.querySelector('.toggle[data-k="wx"]')?.setAttribute('aria-checked', 'false');
    const n = $('#wxNow'); if (n) n.textContent = '沒有拿到位置，天氣先不顯示。要用的話，請在手機設定允許這個網站使用位置。';
  } });
SET_HOOKS.wx = (on, body) => {
  if (on) { weather.start(true); const n = $('#wxNow', body); if (n) n.textContent = '查詢中…'; setTimeout(() => SET_HOOKS.paint(body), 4000); }
  else { weather.stop(); SET_HOOKS.paint(body); }
};
SET_HOOKS.paint = (body) => { const n = $('#wxNow', body); if (n && weather) n.textContent = state.wx ? weather.label() : ''; };
// 晨鐘暮鼓（3）
initBells({ state, save, sfx, say, dayKey, enabled: () => state.bells !== false, inTemple: () => (!$('#sceneWrap').hidden || !$('#mapView').hidden) && !document.querySelector('#sceneWrap.tooling, #sceneWrap.touching, .sheet-open') });
sfx.setAmbience('off', { incense: () => !$('#sceneWrap').hidden && !stall && session.incenseUntil > Date.now() });

// 一進來的招呼
if (state.fortune && state.fortune.date !== dayKey()) state.fortune = null;
function greet() {
if (state.lastCheckin !== dayKey()) {
  // 老玩家不要每天聽新手招呼：依連續天數、昨天有沒有來換句（只有第一次來才說「歡迎來參拜」）
  const yk = (() => { const y = new Date(); y.setDate(y.getDate() - 1); return dayKey(y); })();
  const ya = isYa ? '今天是做牙日，虎爺的小魚乾雙倍。' : '';
  if (!state.lastCheckin) say(`歡迎來參拜！先點下面「點燭」。${ya}`);
  else if (state.lastCheckin === yk && (state.streak || 0) >= 2) say(`連續 ${state.streak} 天了，今天上香就是第 ${state.streak + 1} 天。先點下面「點燭」。${ya}`);
  else if (state.lastCheckin === yk) say(`昨天有來，今天再上一炷香，連續天數就累積起來了。${ya}`);
  else say(`好久不見，慢慢來。先點下面「點燭」就好。${ya}`);
}
else say('又見面了。今天想問什麼？擲筊可以隨時問神明。');
const fl = festMod.greetLine(); if (fl) say(`${$('#sayText').innerHTML}<br>${fl}`);
const tl = timeLine(light.phase()); if (tl && !fl) say(`${$('#sayText').innerHTML}<br>${tl}`);
if (state.memoAsked !== dayKey()) { const ml = memoLine(state.qianMemo, dayKey(), cn, esc); if (ml) { state.memoAsked = dayKey(); save(); say(`${$('#sayText').innerHTML}<br>${ml}`); } }
}
// 廟方公佈欄：放在殿內「更多」裡，每週一換新內容
function openBoard() {
  const b = notices({ fests: FESTS, lunar, fahuiLine: fahuiNews(state, dayKey()).line, wx: weather?.now() });
  openSheet('廟方公佈欄', boardHtml(b, esc));
  state.boardSeen = b.wk; save(); paintBoardDot();
}
const paintBoardDot = () => document.querySelectorAll('[data-real="board"]').forEach((x) => x.classList.toggle('new', state.boardSeen !== weekNo()));
document.querySelectorAll('.bar-pop').forEach((pop) => {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.real = 'board';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1.5" fill="#C8783E" stroke="#7A4A24" stroke-width="1.2"/><rect x="5.5" y="6.5" width="6" height="4" fill="#FFF6E4"/><rect x="13" y="6.5" width="5.5" height="7.5" fill="#FFF6E4"/><rect x="5.5" y="11.5" width="6" height="2.5" fill="#F4C55A"/><path d="M7 17v4M17 17v4" stroke="#7A4A24" stroke-width="1.8"/><circle cx="8.5" cy="6.5" r=".9" fill="#E8262E"/><circle cx="15.7" cy="6.5" r=".9" fill="#E8262E"/></svg><span>公佈欄</span>';
  b.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden = true; pop.previousElementSibling?.setAttribute('aria-expanded', 'false'); openBoard(); });
  pop.append(b);
});
paintBoardDot();

/* ---------- 全廟地圖 ---------- */
// x / y 是標籤中心在地圖上的百分比，w 是寬度百分比（要蓋住原圖上的標籤）
const AREAS = [
  { id: 'hall', name: '正殿・進入參拜', x: 51.1, y: 31.3, w: 24, main: true },
  { id: 'backyard', name: '後院靜心閣', x: 51.1, y: 3.7, w: 23, main: true, info: '後院靜心閣：每天抄一段心經或大悲咒，敲木魚念佛號，讓心靜下來。' },
  { id: 'study', name: '伴讀自習室', x: 70, y: 7.1, w: 19.5, main: true, info: '伴讀自習室：點一根蠟燭當番茄鐘，燒完就是讀完一段。' },
  { id: 'sleep', name: '睡前熄燈室', x: 78.7, y: 13.2, w: 13, main: true, info: '睡前熄燈室：睡前一分鐘擦去灰塵濁氣，敲磬三下，螢幕慢慢暗下來。' },
  { id: 'wings', name: '兩廂專科殿堂', x: 50.6, y: 19.2, w: 19.5, main: true, info: '兩廂專科殿堂：十多位神明各有一座殿。' },
  { id: 'jigong', name: '濟公解憂林', x: 25.3, y: 20.5, w: 12.5, main: true, info: '濟公解憂林：讓濟公師父用破芭蕉扇拍散執念，跳出看破人生的語錄。' },
  { id: 'yuelao', name: '月老閣', x: 79.1, y: 20.5, w: 11, main: true, info: '月老閣：抽清醒戀愛籤，和另一半一起綁定連理紅燭。' },
  { id: 'wenchang', name: '文昌閣', x: 14.4, y: 31.3, w: 9, main: true, info: '文昌閣：求考運，准考證順時針過香爐三圈。' },
  { id: 'caishen', name: '財神聚寶閣', x: 87.2, y: 31.3, w: 16, main: true, info: '財神聚寶閣：摸摸大金元寶，今日財氣 +88。' },
  { id: 'board', name: '媽祖遶境看板', x: 76.7, y: 61.1, w: 14, h: 4.4, main: true, info: '媽祖遶境看板：三月瘋媽祖，跟著神轎路線，用走路步數換算隨香公里數。' },
  { id: 'overseas', name: '海外參訪', x: 10.5, y: 61.1, w: 15, h: 4.4, main: true, info: '海外參訪：搭飛機到 10 個有華人香火的城市，留一句平安、蓋護照印章。' },
  { id: 'banquet', name: '流水席辦桌', x: 50.1, y: 77.7, w: 20.5, main: true, info: '流水席紅圓桌：拜完一起吃平安宴。' },
  { id: 'jinting', name: '環保金亭', x: 64.4, y: 74.4, w: 12.5, h: 4.4, main: true, info: '環保金亭：把寫好的祈願疏文化成青煙，上達天聽。' },
  { id: 'pond', name: '許願放生池', x: 86.2, y: 81.1, w: 12, main: true, info: '許願放生池：每天餵魚、放小烏龜、放蓮花水燈，池子會一天天變熱鬧。' },
  { id: 'fahui', name: '法會報名處', x: 19, y: 47.5, w: 15, main: true, info: '法會報名處：報名水懺、梁皇寶懺、禮斗法會，寫上家人的名字。' },
  { id: 'jieqian', name: '廟公解籤處', x: 64, y: 53, w: 14, main: true, info: '廟公解籤處：問事、抽籤，請廟公阿伯用白話解給你聽。' },
  { id: 'shoujing', name: '青衣阿嬤收驚', x: 17.6, y: 82.8, w: 22.5, main: true, info: '青衣阿嬤收驚攤：阿嬤持香幫你收驚安神。' },
  { id: 'xiaoren', name: '鵝頸橋打小人', x: 87.2, y: 85.4, w: 17.5, main: true, info: '鵝頸橋打小人攤：婆婆用舊拖鞋幫你打走霉運。' },
  { id: 'yeshi', name: '廟口夜市', x: 68, y: 96.4, w: 13, main: true, info: '廟口夜市：套圈圈、撈金魚、射氣球，贏彩券換點心。' },
  { id: 'shop', name: '廟口供品店', x: 22, y: 57, w: 18, main: true, info: '廟口供品店：用福氣幣買供品。' },
  { id: 'xitai', name: '酬神戲台', x: 22, y: 68.5, w: 16, main: true, info: '酬神戲台：神明生日那天，廟埕搭台演布袋戲。' },
  { id: 'gate', name: '朱紅牌樓山門', x: 50, y: 89.8, w: 15, main: true, info: '朱紅牌樓山門：跨過門檻，就從日常切換到廟裡的氛圍。' },
  { id: 'wash', name: '淨身石槽', x: 30, y: 98, w: 14, h: 4.4, main: true, info: '淨身石槽：用楊柳枝沾抹草水，擦去一身灰塵濁氣。' },
  // 香油錢箱：安靜的樣式、不閃爍；沒設收款連結就不出現（見 donate.js）
  ...(donateOn() ? [{ id: 'donate', name: '香油錢箱', x: 36, y: 43.5, w: 11, cls: 'donate' }] : []),
];

// 海外參訪（12-22 改搭飛機、10 站）：src/overseas.js
let overseasMod = null;
function openOverseas() {
  overseasMod ||= createOverseas({ state, save, dayKey, openSheet, esc, sfx, say, toast: (h) => daily?.showToast(h), track: (n, d) => stats.track(n, d) });
  overseasMod.open();
}

function buildMap() {
  const wrap = $('#mapWrap');
  $('#mapImg').src = mapUrl;
  const CORE = new Set(['hall', 'wings', 'caishen', 'yuelao', 'jieqian', 'shop', 'banquet', 'gate']); // 先顯示 8 個主要地點，其餘標籤按「顯示全部標籤」
  const html = AREAS.map((a) => `<button type="button" class="area${CORE.has(a.id) ? ' core' : ''}${a.main ? ' main' : ''}${a.title ? ' title' : ''}${a.cls ? ` ${a.cls}` : ''}" data-area="${a.id}"
    style="left:${a.x}%;top:${a.y}%;min-width:${a.w}%;${a.h ? `min-height:${a.h * 1.433}cqw;` : ''}">${esc(a.name)}</button>`).join('');
  $('#mapView').insertAdjacentHTML('afterbegin', '<div class="map-bar"><button type="button" class="map-rec" id="mapRec" hidden></button><button type="button" class="map-all" id="mapAll">全部地點</button></div>');
  $('#mapAll').addEventListener('click', openAllPlaces);
  wrap.classList.add('few');
  $('#mapAll').insertAdjacentHTML('afterend', '<button type="button" class="map-all" id="mapLabels">顯示全部標籤</button>');
  $('#mapLabels').addEventListener('click', (e) => { const f = wrap.classList.toggle('few'); e.currentTarget.textContent = f ? '顯示全部標籤' : '只看主要地點'; });
  $('#mapView').insertAdjacentHTML('beforeend', '<div class="map-foot"><button type="button" class="map-home" id="mapHome">回正殿參拜</button></div>');
  $('#mapHome').addEventListener('click', () => go('fade', () => SHOW[HALLS[state.home] ? state.home : 'main']()));
  wrap.insertAdjacentHTML('beforeend', `<button type="button" class="hall-hit" data-area="hall" aria-label="進入正殿參拜"></button><div class="plaque">心靈大廟</div><button type="button" class="map-ov-icon" data-area="overseas" aria-label="海外參訪"><img src="${OVERSEAS_ICON}" alt=""></button>${html}`);
  $('#mapRec').addEventListener('click', (e) => { wrap.querySelector(`.area[data-area="${e.currentTarget.dataset.area}"]`)?.click(); });
  wrap.addEventListener('click', (e) => {
    const b = e.target.closest('[data-area]'); if (!b) return;
    const a = AREAS.find((x) => x.id === b.dataset.area);
    if (a) { (state.seenArea ||= {})[a.id] = 1; save(); }
    const NOGATE = ['jinting', 'wings', 'shop', 'donate', 'overseas']; // 這些是打開面板，不用開廟門
    if (a && !NOGATE.includes(a.id) ) { go('door', () => onArea(a)); return; }
    onArea(a);
  });
  function onArea(a) {
    if (a.id === 'hall') { showHall(); return; }
    if (a.id === 'caishen') { showCai(); return; }
    if (a.id === 'yuelao') { showYue(); return; }
    if (a.id === 'wenchang') { showWen(); return; }
    if (a.id === 'jigong') { showJi(); return; }
    if (a.id === 'jinting') { openJoss(); return; }
    if (a.id === 'banquet') { showStall('bz'); return; }
    if (a.id === 'xiaoren') { showStall('xr'); return; }
    if (a.id === 'shoujing') { showStall('sj'); return; }
    if (a.id === 'fahui') { showStall('fh'); return; }
    if (a.id === 'backyard') { showStall('jx'); return; }
    if (a.id === 'jieqian') { showStall('jq'); return; }
    if (a.id === 'pond') { showStall('fs'); return; }
    if (a.id === 'overseas') { openOverseas(); return; }
    if (a.id === 'xitai') { showStall('xi'); return; }
    if (a.id === 'yeshi') { showStall('ys'); return; }
    const PLACE = { study: 'zx', sleep: 'xd', board: 'rj', gate: 'sm', wash: 'wa' };
    if (PLACE[a.id]) { showStall(PLACE[a.id]); return; }
    if (a.id === 'wings') { pickHall(); return; }
    if (a.id === 'shop') { shop.openShop(); return; }
    if (a.id === 'donate') { stats.track('donate_open'); openDonate({ openSheet, sfx, mod: donateMod }); return; }
    sfx.knock();
    say(`${a.info}這一區還在興建中。想拜拜可以點<b>兩廂專科殿堂</b>，十四位神明的殿都開了；廟埕的流水席辦桌、青衣阿嬤收驚、鵝頸橋打小人，還有後院的靜心閣、許願放生池、山門外的廟口夜市也開張了。`);
  }
}

// 兩廂專科殿堂：一次列出所有殿，點了就進去
// 新手 30 天旅程：還沒開門的殿，說第幾天開，可以選「我想先看全部」
// 今天的節慶名稱（節慶小遊戲那 17 個優先，其次各殿神明聖誕）：全體祈福、連載特別篇用
function bigFestName() { try { return todayFests()[0]?.f.name || (fest ? fest[3] : ''); } catch { return fest ? fest[3] : ''; } }
function lockedHall(id) {
  const lk = journey?.lockDay(id); if (!lk) return false;
  sfx.knock();
  const left = journey.daysLeft(id);
  const body = openSheet(`${HALLS[id].god}・還要拜 ${left} 天`, `<div class="jr-sil"><img src="${thumb(id)}" alt=""></div><p class="hb-say">${HALLS[id].name}正在打掃準備。你已經拜過 ${journey.prayed()} 天，<b>再拜 ${left} 天</b>祂就會開門。一天開一點，慢慢認識每一位神明。</p>
    <p class="hint">算的是「上香過幾天」，不用連續；中間沒來不會歸零。</p><div class="row"><button type="button" class="btn gold" id="jOk">好，等祂開門</button></div>`);
  body.querySelector('#jOk').addEventListener('click', () => closeSheet());
  return true;
}
function pickHall() {
  sfx.knock();
  const body = openSheet('兩廂專科殿堂', `<p style="margin:0 0 8px;color:#7A5A48;font-size:13px">想拜哪一位？點了就進殿。</p><div class="hall-pick">`
    + Object.entries(HALLS).map(([id, H]) => { const lk = journey?.lockDay(id); return `<button type="button" data-pick="${id}" class="${id === state.home ? 'on' : ''}${lk ? ' locked' : ''}"><img src="${thumb(id)}" alt=""><span>${H.god}</span><small>${lk ? `再拜 ${journey.daysLeft(id)} 天開門` : H.name}</small></button>`; }).join('')
    + SOON.map(([name, face]) => `<button type="button" class="soon" disabled><img src="${face}" alt=""><span>${name}</span><small>籌備中</small></button>`).join('')
    + '</div>');
  body.querySelector('.hall-pick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const id = b.dataset.pick; if (lockedHall(id)) return; closeSheet(); go(hall === id || $('#mapView').hidden ? 'smoke' : 'door', () => SHOW[id]());
  });
}

/* ---------- 今日參拜路線：像真的去廟裡，一殿一殿拜，最後到金亭化金紙 ---------- */
// 順序照一般廟宇習慣：先在廟口天公爐敬天公 → 正殿主神 → 陪祀、偏殿 → 最後化金紙（各廟不同，以廟方公告為準）
const ROUTE = [
  { id: 'tg', name: '天公爐', area: '', how: '敬天' },
  { id: 'main', name: '正殿', area: 'hall', how: '上香' },
  { id: 'cai', name: '財神閣', area: 'caishen', how: '上香' },
  { id: 'yue', name: '月老閣', area: 'yuelao', how: '上香' },
  { id: 'tudi', name: '福德祠', area: '', how: '上香' },
  { id: 'joss', name: '金亭', area: 'jinting', how: '化金紙' },
];
const routeDay = () => (!!L && (L.day === 1 || L.day === 15)) || !!fest || festive; // 初一、十五、節日才走全廟巡禮
function route() {
  if (!state.route || state.route.date !== dayKey()) state.route = { date: dayKey(), done: [], bonus: false };
  return state.route;
}
// 地圖小徽章：新（還沒去過）／今天有節慶／今天還沒做／做完了
const BADGE_IMG = Object.fromEntries(Object.entries(import.meta.glob('./assets/mini/ic-badge-*.webp', { eager: true, import: 'default' })).map(([k, v]) => [k.match(/ic-badge-(\w+)\./)[1], v]));
const AREA_HALL = { hall: 'main', caishen: 'cai', yuelao: 'yue', wenchang: 'wen', jigong: 'ji' };
const BADGE_TXT = { new: '新', fest: '今天有節慶', todo: '今天還沒拜', done: '今天拜過了' };
function areaState(a) {
  const h = AREA_HALL[a.id];
  if (h) {
    const done = h === 'main' ? !!state.fortune : !!SUB[h]?.hasQianToday?.();
    if (a.id === 'hall' && fest && !done) return 'fest';
    return done ? 'done' : 'todo';
  }
  if (a.info && !(state.seenArea || {})[a.id]) return 'new';
  return '';
}
// 全部地點：分四個區域列出，每個地點寫上狀態（今日推薦／尚未完成／已完成／節日限定／新）
const REGIONS = [
  ['正殿', '參拜與問事', ['hall', 'jieqian', 'fahui', 'jinting']],
  ['專科殿', '財神、月老、文昌等', ['wings', 'caishen', 'yuelao', 'wenchang', 'jigong']],
  ['後院', '靜心、伴讀、睡前', ['backyard', 'study', 'sleep', 'wash', 'pond']],
  ['廟口', '供品、夜市、戲台', ['shop', 'yeshi', 'xitai', 'banquet', 'shoujing', 'xiaoren', 'board', 'gate', 'donate']],
  ['海外', '海外香火與參訪護照', ['overseas']],
];
function placeTag(a, recId) {
  const st = areaState(a);
  if (a.id === recId) return ['rec', '今日推薦'];
  if (st === 'fest') return ['fest', '節日限定'];
  if (st === 'done') return ['done', '已完成'];
  if (st === 'todo') return ['todo', '尚未完成'];
  if (st === 'new') return ['new', '還沒去過'];
  return ['', ''];
}
function openAllPlaces() {
  sfx.knock();
  const recId = $('#mapRec')?.dataset.area;
  const body = openSheet('全部地點', REGIONS.map(([name, sub, ids]) => {
    const list = ids.map((id) => AREAS.find((x) => x.id === id)).filter(Boolean);
    if (!list.length) return '';
    return `<h4 class="pl-h">${name}<small>${sub}</small></h4><div class="pl-list">${list.map((a) => { const [c, t] = placeTag(a, recId);
      return `<button type="button" class="pl-row" data-pl="${a.id}"><span>${esc(a.name.replace('・進入參拜', ''))}</span>${t ? `<i class="pl-tag ${c}">${t}</i>` : ''}</button>`; }).join('')}</div>`;
  }).join(''));
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pl]'); if (!b) return;
    closeSheet(); $('#mapWrap').querySelector(`.area[data-area="${b.dataset.pl}"]`)?.click();
  });
}
function paintBadges() {
  document.querySelectorAll('#mapWrap .area').forEach((el) => {
    const a = AREAS.find((x) => x.id === el.dataset.area); if (!a) return;
    const st = areaState(a), cur = el.querySelector('.area-bd');
    el.classList.toggle('quiet', !st && !a.main && !a.title); // 今天沒事的地點淡一點，有徽章的才醒目
    if (cur && cur.dataset.st === st) return;
    cur?.remove();
    if (st && BADGE_IMG[st]) el.insertAdjacentHTML('beforeend', `<img class="area-bd" data-st="${st}" src="${BADGE_IMG[st]}" alt="${BADGE_TXT[st]}">`);
  });
  // 今天推薦：先看有節慶的正殿，其次還沒拜的殿，最後沒去過的地方
  const rec = AREAS.find((a) => areaState(a) === 'fest') || AREAS.find((a) => areaState(a) === 'todo') || AREAS.find((a) => areaState(a) === 'new');
  const box = $('#mapRec'); if (!box) return;
  box.hidden = !rec;
  if (rec) { box.dataset.area = rec.id; box.innerHTML = `<b>今天推薦</b><span>${curLang === 'en' ? `${areaState(rec) === 'new' ? 'Not visited yet: ' : 'Go to '}${esc(tr(rec.name.replace('・進入參拜', '')))}` : `${areaState(rec) === 'new' ? '還沒去過：' : '去'}${esc(rec.name.replace('・進入參拜', ''))}`}</span>`; }
}
function paintRoute() {
  const r = route(), next = ROUTE.find((x) => !r.done.includes(x.id));
  $('#routeBar').innerHTML = `<span class="route-h">今日參拜</span>${ROUTE.map((x, i) => `<button type="button" class="route-step${r.done.includes(x.id) ? ' done' : ''}${x === next ? ' next' : ''}" data-step="${x.id}" aria-label="${x.name}${r.done.includes(x.id) ? '，已完成' : ''}"><b>${r.done.includes(x.id) ? '✓' : i + 1}</b>${x.name}</button>`).join('')}`;
  paintBadges();
  document.querySelectorAll('.area').forEach((el) => { const st = ROUTE.find((x) => x.area === el.dataset.area); el.classList.toggle('done', !!st && r.done.includes(st.id)); });
}
function routeDone(id) {
  if (!routeDay()) return;
  const r = route();
  if (r.done.includes(id)) return;
  r.done.push(id); save(); paintRoute();
  if (r.bonus || !ROUTE.every((x) => r.done.includes(x.id))) return;
  r.bonus = true; state.fish += 3; save(); updateFish();
  setTimeout(() => {
    sfx.chime(); sfx.buzz([20, 60, 20, 60, 40]);
    say('今日巡禮<b>圓滿</b>！先敬天公，再拜媽祖、財神、月老、土地公，最後化金紙，順序跟真的進廟一樣。虎爺叼來開運小魚乾 ×3。下次初一、十五再來走一趟吧。', 'cat');
    if (!$('#sceneWrap').hidden) burst('spark', 182, 300, REDUCED_MOTION ? 6 : 30);
  }, 1600);
}
function openStep(id) {
  const st = ROUTE.find((x) => x.id === id);
  if (SHOW[id]) SHOW[id](); else openJoss();
  return st;
}

function showMap() {
  festMod.stop(true); // 節慶小遊戲還開著就離開：先收掉，免得之後關掉時把殿裡的按鈕列放回攤位
  if (tool.kind) unequip(); endOffer(0); camera(FULL, 0); markScene(); SUB[hall]?.leave?.();
  $('#sceneWrap').hidden = true; $('#bar').hidden = true; $('#caiBar').hidden = true; $('#yueBar').hidden = true; $('#tudiBar').hidden = true; $('#wenBar').hidden = true; $('#jiBar').hidden = true; $('#sanBar').hidden = true; $('#gyBar').hidden = true; $('#ggBar').hidden = true; $('#zsBar').hidden = true; $('#tsBar').hidden = true; $('#muBar').hidden = true; $('#mlBar').hidden = true; leaveStall(); $('#jgHost').hidden = true; jg.reset(); $('#tgBar').hidden = true; $('#mapView').hidden = false;
  $('#btnMap').hidden = true; $('#routeBar').hidden = !routeDay(); paintRoute(); paintRite(); sfx.setAmbience('yard');
  const r = route(), next = ROUTE.find((x) => !r.done.includes(x.id));
  const fn = fahuiNews(state, dayKey()); document.querySelector('.area[data-area="fahui"]')?.classList.toggle('due', fn.due);
  if (!$('#mapNews')) { // 今日動態：點了才玩，地圖逛起來有目的
    const b = document.createElement('button'); b.type = 'button'; b.id = 'mapNews'; b.className = 'chip map-news'; b.textContent = '今日動態';
    b.addEventListener('click', () => { $('#sceneWrap').hidden = false; runMini('mapnews', { doneLabel: '回地圖' }, () => { $('#sceneWrap').hidden = true; }); });
    ($('.map-bar') || $('#mapView')).appendChild(b);
  }
  if (!routeDay()) { say(fn.line || '點<b>紅色標籤</b>就能進去逛。初一、十五和節日有<b>全廟巡禮</b>。'); return; }
  say(!r.done.length ? '今天有<b>全廟巡禮</b>！很多廟的習慣是先在廟口<b>天公爐</b>敬天公，再拜正殿主神和其他神明，最後化金紙。照下面的路線走，走完有加碼。'
    : next ? `已拜 ${r.done.length} 站，下一站：<b>${next.name}</b>（${next.how}）。`
    : '今天的巡禮都走完了，圓滿！');
}

// 12-22 開門儀式：上香天數到了的那一天，辦一個小儀式，神明出場
function openRitual(ids, n = 0) {
  if (!ids.length) return;
  if (!$('#sheet').hidden || $('#sceneWrap').classList.contains('festing') || !$('#mapView').hidden) { if (n < 8) setTimeout(() => openRitual(ids, n + 1), 4000); return; }
  sfx.chime?.();
  const body = openSheet('廟門打開了', `<div class="jr-open">${ids.map((id) => `<button type="button" data-id="${id}"><img src="${thumb(id)}" alt=""><b>${HALLS[id].god}</b><small>${HALLS[id].name}開門了</small></button>`).join('')}</div><p class="hint">你拜了 ${journey.prayed()} 天，${ids.map((id) => HALLS[id].god).join('、')}準備好見你了。點祂進殿，或之後從神明列去。</p><div class="row"><button type="button" class="btn ghost" id="rtLater">晚點再去</button></div>`);
  stats.track('journey_open', { ids: ids.join(','), prayed: journey.prayed() });
  body.querySelector('.jr-open').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; closeSheet(); go('door', () => SHOW[b.dataset.id]()); });
  body.querySelector('#rtLater').addEventListener('click', closeSheet);
  paintGods();
}
// 請神入殿：第一次進新開的殿，花 20 福氣幣請祂入座，得 1 片擺飾碎片；先看看也可以（今天不再問）
const inviteAsked = {};
function inviteGod(h) {
  if (!journey?.needInvite(h) || inviteAsked[h]) return;
  inviteAsked[h] = 1;
  const body = openSheet(`請${HALLS[h].god}入殿`, `<p class="hb-say">${HALLS[h].god}第一次來到你的廟裡。真實的廟裡，新神像要先「請神入座」。要不要請祂？</p><p class="hint">花 20 福氣幣，換 1 片擺飾碎片。不請也可以進殿、上香，之後想請再來。</p><div class="row"><button type="button" class="btn gold" id="ivYes">請神入殿（福氣幣 20）</button><button type="button" class="btn ghost" id="ivNo">我先看看</button></div>`);
  body.querySelector('#ivYes').addEventListener('click', () => {
    if (!wallet.spend(20, '請神入殿')) { daily?.showToast('福氣幣不夠，先看看也可以'); closeSheet(); return; }
    journey.invite(h); shardAdd?.(1); sfx.chime?.(); burst('heart', 182, 360, 8); stats.track('journey_invite', { hall: h }); closeSheet();
    daily?.showToast(`<b>${HALLS[h].god}入殿了</b><br>擺飾碎片 +1。之後每天上香，結緣等級會慢慢升。`);
  });
  body.querySelector('#ivNo').addEventListener('click', closeSheet);
}
let donateMod = null; // 香油錢箱（donate.js）：還願／里程碑請求、正殿小木箱
function switchHall(h) {
  donateMod?.showBox(h === 'main');
  setTimeout(() => { if (hall === h) inviteGod(h); }, 1200);
  if (tool.kind) unequip(); endOffer(0); camera(FULL, 0); markScene(); SUB[hall]?.leave?.();
  hall = h;
  const r = rite(h); // 今天這殿點過的蠟燭、上過的香（有存檔，重新整理也還在）
  const st = { lit: { L: r.L, R: r.R }, sLit: r.L && r.R, until: r.until };
  lit = st.lit; session.lit = st.sLit; session.incenseUntil = st.until;
  const H = HALLS[h], dy = H.base - 536;
  layoutIncense(h);
  $('#hallBg').setAttribute('href', hallImg());
  $('#hallBg').setAttribute('transform', bgTransform(H));
  for (const id of ['#halo', '#deity']) document.querySelector(id)?.setAttribute('transform', bgTransform(H));
  // 正殿新背景的媽祖放大了：光圈與點擊範圍跟著放大、上移（其他殿維持原本座標）
  { const hl = $('#halo'), dt = $('#deity'), M = h === 'main';
    if (hl) { hl.setAttribute('cy', M ? 285 : 300); hl.setAttribute('r', M ? 68 : 58); }
    if (dt) { dt.setAttribute('x', M ? 142 : 150); dt.setAttribute('y', M ? 198 : 255); dt.setAttribute('width', M ? 76 : 65); dt.setAttribute('height', M ? 170 : 100); } }
  paintBlink();
  for (const id of ['mainOnlyA', 'mainOnlyB', 'mainOnlyC']) S(id).style.display = h === 'main' ? '' : 'none';
  S('avatarG').setAttribute('transform', `translate(0 ${dy})`); decor.paint(); paintTiger(); paintSeason(dy); paintTripAway(); parade?.enter();
  if (daily && lineFor(h) && daily.xh(h).lv >= 5 && state.lineDay?.[h] !== dayKey()) { (state.lineDay ||= {})[h] = dayKey(); setTimeout(() => say(`<b>${HALLS[h].god}</b>輕聲對你說：「${lineFor(h)}」`, 'god'), 1200); }
  S('burnerG').setAttribute('transform', `translate(0 ${H.burnerDy})`);
  // 蠟燭：預設在供桌兩端；背景兩旁有神像擋住的殿（正殿千里眼、順風耳）往內挪到香爐兩側
  ['L', 'R'].forEach((k, i) => {
    const [cx, cy] = H.candles?.[i] || [0, 0];
    S('candle' + k).setAttribute('transform', `translate(${cx} ${cy})`);
    WICK[k] = [WICK0[k][0] + cx, WICK0[k][1] + cy]; FIRE[k] = [FIRE0[k][0] + cx, FIRE0[k][1] + cy];
    S('wickRing' + k).setAttribute('cx', WICK[k][0]); S('wickRing' + k).setAttribute('cy', WICK[k][1]);
  });
  paintShrine(); $('#basketBtn').hidden = false;
  for (const k of ['L', 'R']) { S('flame' + k).setAttribute('opacity', lit[k] ? '1' : '0'); if (!lit[k]) S('glow' + k).setAttribute('opacity', '0'); }
  if (lit.L || lit.R) startFlicker();
  if (session.incenseUntil > Date.now()) runIncense(); else { incenseRun++; S('incense').style.display = 'none'; }
  paintStubs(true);
  $('#mapView').hidden = true; $('#sceneWrap').hidden = false; $('#btnMap').hidden = false; $('#routeBar').hidden = true;
  $('#bar').hidden = h !== 'main';
  for (const k of ['A', 'B']) S('jiao' + k).setAttribute('opacity', '0');
  for (const k of ['cai', 'yue', 'tudi', 'wen', 'ji', 'san', 'gy', 'gg', 'zs', 'ts', 'mu', 'ml', 'tg']) { $(`#${k}Host`).hidden = k !== h; $(`#${k}Bar`).hidden = k !== h; }
  leaveStall(); $('#sceneHost').hidden = false; $('#jgHost').hidden = h !== 'ts'; jg.reset();
  $('#sceneWrap').classList.add('wide'); fitHallSvgs(); applyView(view);
  sfx.bowl(); sfx.setAmbience('hall');
  state.home = h; state.recentHalls = [h, ...(state.recentHalls || []).filter((x) => x !== h)].slice(0, 6); save();
  $('#godBar').hidden = false; paintGods();
  markNext();
  npc?.paint(h);
  stats.scene(h);
  if (daily) {
    if (h === 'main' && state.offer?.date === dayKey() && state.offer.items.length && daily.chance(0.1)) daily.qiyu('tigersnack', catHappy);
    else if (switchHall.n++ && daily.chance(0.03)) daily.qiyu('kitten', kittenRun);
  }
}
switchHall.n = 0;
function kittenRun() {
  const k = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  k.setAttribute('href', S('catEyesOpen').getAttribute('href'));
  k.setAttribute('width', 46); k.setAttribute('height', 56); k.setAttribute('x', -23); k.setAttribute('y', 560 + Math.min(26, HALLS[hall].base - 536));
  k.setAttribute('class', 'kitten-run');
  svg.appendChild(k); setTimeout(() => k.remove(), 3000);
}
// 神明列：可以左右滑。已開放的殿在前面，其他是「籌備中」
const SOON = [
];
// 神明列：預設只放「今日三尊」（現在這殿、今天過生日的神明、最近拜過的），右邊「全部神明」展開 14 位；展開過就記住
const FEST_GOD = [['媽祖', 'main'], ['土地公', 'tudi'], ['濟公', 'ji'], ['文昌', 'wen'], ['三太子', 'san'], ['觀音', 'gy'], ['註生', 'zs'], ['關聖', 'gg'], ['瑤池', 'mu'], ['趙公明', 'cai'], ['財神', 'cai']];
function todayGods() {
  const fg = fest ? FEST_GOD.filter(([k]) => fest[3].includes(k)).map(([, id]) => id) : [];
  const ids = [hall, ...fg, ...(state.recentHalls || []), 'main', 'cai', 'yue'].filter((id) => HALLS[id]);
  const keep = new Set([...new Set(ids)].slice(0, 3));
  return Object.keys(HALLS).filter((id) => keep.has(id)); // 照固定順序排，換殿時頭像不會跳來跳去
}
function paintGods() {
  const bar = $('#godBar');
  // 手機收成一顆膠囊、點開就是全部神明；電腦上預設只放「今日三尊」＋「全部神明」
  const phone = matchMedia('(max-width: 600px), (pointer: coarse)').matches, open = !!state.godsOpen;
  const pick = open ? Object.keys(HALLS) : todayGods();
  const n = Object.keys(HALLS).length;
  bar.classList.toggle('compact', !open);
  // 手機：神明列平常收成左上角一顆「目前的神明 ▾」，點開才整排展開（不擋神像頭頂）；電腦上這顆按鈕不顯示
  const cur = HALLS[hall];
  bar.innerHTML = `<button type="button" class="god-cur" data-fold aria-expanded="${bar.classList.contains('open')}" aria-label="換神明（目前：${stall ? '廟埕' : cur.god}）"><img src="${thumb(hall)}" alt=""><b>${stall ? '換神明' : cur.god}</b><i aria-hidden="true"></i></button>`
    + pick.map((id) => { const H = HALLS[id], x = daily?.xh(id); return `<button type="button" class="god${id === hall && !stall ? ' on' : ''}${ret.isDayGod(id) ? ' daygod' : ''}${journey?.lockDay(id) ? ' locked' : ''}" data-god="${id}" role="tab" aria-selected="${id === hall}" style="--xh:${x ? x.pct.toFixed(3) : 0}">${x?.lv ? `<i class="xh-lv">${x.lv}</i>` : ''}<img src="${thumb(id)}" alt=""><span>${journey?.lockDay(id) ? `還${journey.daysLeft(id)}天` : H.god}</span></button>`; }).join('')
    + SOON.map(([name, face], i) => `<button type="button" class="god soon" data-soon="${i}" aria-label="${name}（籌備中）"><img src="${face}" alt=""><span>${name}</span></button>`).join('')
    + (`<button type="button" class="god more" data-more="1" aria-expanded="${open}" aria-label="${open ? '收起，只看今日三尊' : `全部神明（${n} 位）`}"><i aria-hidden="true">${open ? '‹' : n}</i><span>${open ? '收起' : '全部神明'}</span></button>`);
  // 廟埕攤位（辦桌、收驚、打小人）不放神明列，從地圖走過去
  const on = bar.querySelector('.god.on');
  if (on && open) bar.scrollLeft = Math.max(0, on.offsetLeft - 12);
}
function foldGods(open) {
  const bar = $('#godBar'); bar.classList.toggle('open', open);
  bar.querySelector('.god-cur')?.setAttribute('aria-expanded', open);
  if (open) { const on = bar.querySelector('.god.on'); bar.scrollLeft = on ? Math.max(0, on.offsetLeft - 60) : 0; }
}
$('#godBar').addEventListener('click', (e) => {
  if (e.target.closest('[data-fold]')) { sfx.knock?.(); foldGods(!$('#godBar').classList.contains('open')); return; }
  if (e.target.closest('[data-more]')) { state.godsOpen = !state.godsOpen; save(); sfx.knock(); paintGods(); if (!state.godsOpen) $('#godBar').scrollLeft = 0; return; }
  if (e.target.closest('.god')) foldGods(false);
  const s = e.target.closest('[data-soon]');
  if (s) { const [name, , text] = SOON[+s.dataset.soon]; sfx.knock(); say(`${text}。${name}的殿正在準備中，敬請期待。`); return; }
  const st = e.target.closest('[data-stall]'); if (st) { showStall(st.dataset.stall); return; }
  const b = e.target.closest('[data-god]'); if (!b) return;
  if (b.dataset.god === hall && !stall) return;
  const id = b.dataset.god; if (lockedHall(id)) return; go('smoke', () => SHOW[id]());
});
// 展開時點畫面其他地方就收起來
document.addEventListener('pointerdown', (e) => { if ($('#godBar').classList.contains('open') && !e.target.closest('#godBar')) foldGods(false); }, true);
// 電腦上用滑鼠滾輪也能左右捲
$('#godBar').addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault(); $('#godBar').scrollLeft += e.deltaY;
}, { passive: false });
function showHall() { switchHall('main'); greet(); }
function showYue() { switchHall('yue'); yue.enter(charById(state.char)); }
function showCai() { switchHall('cai'); cai.enter(charById(state.char)); }
function showTudi() { switchHall('tudi'); tudi.enter(); }
function showWen() { switchHall('wen'); wen.enter(); }
function showJi() { switchHall('ji'); ji.enter(); }
function showSan() { switchHall('san'); san.enter(); }
function showGy() { switchHall('gy'); gy.enter(); }
function showGg() { switchHall('gg'); gg.enter(); }
function showZs() { switchHall('zs'); zs.enter(); }
function showTs() { switchHall('ts'); ts.enter(); }
function showMu() { switchHall('mu'); mu.enter(); }
function showMl() { switchHall('ml'); ml.enter(); }
function showTg() { switchHall('tg'); tg.enter(); }
const SHOW = { main: showHall, cai: showCai, yue: showYue, tudi: showTudi, wen: showWen, ji: showJi, san: showSan, gy: showGy, gg: showGg, zs: showZs, ts: showTs, mu: showMu, ml: showMl, tg: showTg };
$('#btnMap').addEventListener('click', () => go('fade', showMap));
$('#routeBar').addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (b) openStep(b.dataset.step); });
const cai = initCaishen({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam, lunar: () => L });
const yue = initYuelao({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam, chars: CHARS, me: () => charById(state.char) });
initMini({ $, state, save, say, sfx, esc, track: stats.track, giftDecor: (why) => decor.gift(why), chars: { byId: charById, me: () => charById(state.char) } });
const tudi = initTudigong({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const wen = initWenchang({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const ji = initJigong({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const san = initSantaizi({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const gy = initGuanyin({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const gg = initGuangong({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const zs = initZhusheng({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const ts = initTaisui({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const mu = initMuniang({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const ml = initMile({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam });
const addFish = (n) => { state.fish += n; save(); updateFish(); };
const me = () => charById(state.char);
const xapi = { $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam, addFish, me, chars: CHARS, lunar, halls: HALLS };
const amulet = initAmulet({ ...xapi, svg });
const jg = initJigai(xapi);
// 廟埕攤位：不是神明殿，是一整張自己的場景，蓋在正殿上面（神明列最後面、地圖上都進得去）
const ICON = {
  bz: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15" rx="10" ry="4.5" fill="#E8402A"/><path d="M2 15v3c0 2 4.5 4 10 4s10-2 10-4v-3" fill="#B82A1E"/><path d="M6 13c0-4 2.6-6 6-6s6 2 6 6z" fill="#F7F4EE"/><path d="M9 7l1-4M14 7l1-4" stroke="#C8783E" stroke-width="1.4" stroke-linecap="round"/></svg>',
  xr: '<svg viewBox="0 0 24 24"><ellipse cx="9" cy="12" rx="5" ry="9" fill="#3E6FD8" transform="rotate(-30 9 12)"/><path d="M5 9c3 2 6 1 8-1" stroke="#FFF" stroke-width="2.4" fill="none" transform="rotate(-30 9 12)"/><rect x="13" y="13" width="9" height="9" rx="1" fill="#FFF6E2" stroke="#C8302A"/><circle cx="17.5" cy="16" r="1.4" fill="none" stroke="#3B1F17"/><path d="M17.5 17.4v3M16 18.5h3" stroke="#3B1F17"/></svg>',
  sj: '<svg viewBox="0 0 24 24"><path d="M8 21l-1-12M12 21V8M16 21l1-12" stroke="#B0603A" stroke-width="1.6"/><circle cx="7" cy="8.6" r="1.4" fill="#FF7A3A"/><circle cx="12" cy="7.6" r="1.4" fill="#FF7A3A"/><circle cx="17" cy="8.6" r="1.4" fill="#FF7A3A"/><path d="M5 6c2-3 4-1 6-3M12 5c2-2 5 0 7-3" stroke="#BFE6FF" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
};
const STALLS = {
  bz: { name: '流水席辦桌', short: '辦桌', icon: ICON.bz, mod: initBanquet(xapi) },
  sj: { name: '青衣阿嬤收驚', short: '收驚', icon: ICON.sj, mod: initShoujing(xapi) },
  xr: { name: '鵝頸橋打小人', short: '打小人', icon: ICON.xr, mod: initXiaoren(xapi) },
  fh: { name: '法會壇', short: '法會', icon: '', mod: initFahui(xapi) },
  jx: { name: '後院靜心閣', short: '靜心閣', mod: initJingxin(xapi) },
  jq: { name: '廟公解籤處', short: '解籤', mod: initJieqian({ ...xapi, halls: HALLS, goDraw: (h) => { SHOW[h](); setTimeout(openDraw, 500); } }) },
  fs: { name: '許願放生池', short: '放生池', mod: initPond(xapi) },
  xi: { name: '酬神戲台', short: '戲台', mod: initXitai(xapi) },
  ys: { name: '廟口夜市', short: '夜市', icon: '', mod: initNightMarket({ ...xapi, godName: (h) => HALLS[h]?.god, tixMul: () => weekend?.tixMul() || 1, onEnter: () => weekend?.market() }) },
  zx: { name: '伴讀自習室', short: '自習室', mod: initStudy(xapi) },
  xd: { name: '睡前熄燈室', short: '熄燈室', mod: initSleep(xapi) },
  rj: { name: '媽祖遶境看板', short: '遶境看板', mod: initBoard(xapi) },
  sm: { name: '朱紅牌樓山門', short: '山門', mod: initGate({ ...xapi, goHall: () => { SHOW.main(); const w = $('#sceneWrap'); w.classList.remove('scene-in'); void w.offsetWidth; w.classList.add('scene-in'); setTimeout(() => w.classList.remove('scene-in'), 600); }, daily: () => daily }) },
  wa: { name: '淨身石槽', short: '淨身', mod: initWash(xapi) },
};
// 圖片載不到時，iPhone 會畫一個藍色問號方塊。最常見的原因：切到別的 App（例如 Claude）時，iOS 把正在下載的圖砍掉，
// 而且 Safari 會記住「這個網址失敗過」，同一頁之後再用到同一張圖都直接畫問號。
// 所以：先藏起來不畫問號 → 換個網址（加 ?r=）重抓，最多 4 次、越等越久 → 回到這個 App 或網路恢復時，把還沒好的再抓一次。
const failedImgs = new Set();
const baseUrl = (u) => (u || '').replace(/[?&]r=\d+$/, '');
const imgAttr = (el) => (el.tagName.toLowerCase() === 'img' ? 'src' : 'href');
function retryImg(el) {
  // 先在畫面外用 new Image() 把圖抓回來，成功了才換上去：SVG 的 <image> 失敗過一次以後，換網址也不一定會再發 load 事件
  const attr = imgAttr(el), url = baseUrl(el.getAttribute(attr)); if (!url) return;
  const next = url + (url.includes('?') ? '&' : '?') + 'r=' + Date.now(), probe = new Image();
  probe.onload = () => {
    if (!el.isConnected || baseUrl(el.getAttribute(attr)) !== url) return;
    el.setAttribute(attr, next); el.style.visibility = ''; delete el.dataset.retry; failedImgs.delete(el);
  };
  probe.onerror = () => imgFailed(el, url);
  probe.src = next;
}
function imgFailed(el, url) {
  const n = +(el.dataset.retry || 0) + 1; el.dataset.retry = n;
  if (n <= 4) setTimeout(() => el.isConnected && baseUrl(el.getAttribute(imgAttr(el))) === url && retryImg(el), [300, 1000, 2500, 6000][n - 1]);
  else failedImgs.add(el);
}
document.addEventListener('error', (e) => {
  const el = e.target; if (!(el instanceof Element) || !/^(img|image)$/i.test(el.tagName)) return;
  if (el.dataset.lz) return; // 還沒打開的殿，下載被 lazyhost.js 暫停，不是破圖
  el.style.visibility = 'hidden';
  const url = el.getAttribute(imgAttr(el));
  if (!url || url.startsWith('data:')) return;
  imgFailed(el, baseUrl(url));
}, true);
document.addEventListener('load', (e) => {
  const el = e.target; if (!(el instanceof Element) || !el.dataset?.retry) return;
  el.style.visibility = ''; delete el.dataset.retry; failedImgs.delete(el);
}, true);
const retryFailed = () => { for (const el of failedImgs) { failedImgs.delete(el); if (el.isConnected) { el.dataset.retry = 0; retryImg(el); } } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(retryFailed, 300); });
// 跨午夜：農曆、節慶、做牙都是開機時算一次。App 放過夜後換日了，等沒在玩的時候重整一次（存檔都在 localStorage，不會丟）
const BOOT_DAY = dayKey();
const dayRolled = () => {
  if (dayKey() === BOOT_DAY) return;
  if ($('#sceneWrap')?.classList.contains('festing') || document.querySelector('.jt:not([hidden])') || document.querySelector('#sheet:not([hidden])')) return; // 正在玩或開著面板，下次再查
  location.reload();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) dayRolled(); });
setInterval(dayRolled, 60000);
addEventListener('online', retryFailed);
addEventListener('pageshow', (e) => { if (e.persisted) retryFailed(); });
if (import.meta.env.DEV) window.__go = { hall: (h) => SHOW[h](), stall: (k) => showStall(k), map: () => showMap(), fest: (id, o) => festMod.start(id, o || {}), fortune: () => showFortune(), lit: () => lightCandlesNow(), offer: () => ['flowers', 'fruit', 'tea', 'cakes'].forEach((id) => placeOffer(id)), incense: () => incenseNow() }; // 測試用
let stall = null;
function leaveStall() {
  if (stall) STALLS[stall].mod.leave();
  stall = null;
  for (const k of Object.keys(STALLS)) { $(`#${k}Host`).hidden = true; $(`#${k}Bar`).hidden = true; }
}
function showStall(k) {
  festMod.stop(true); donateMod?.showBox(false); // 香油小木箱只放正殿，攤位不要蓋到東西
  if (tool.kind) unequip(); endOffer(0); camera(FULL, 0); markScene();
  if (stall && stall !== k) STALLS[stall].mod.leave();
  stall = k;
  $('#bar').hidden = true;
  for (const h of ['cai', 'yue', 'tudi', 'wen', 'ji', 'san', 'gy', 'gg', 'zs', 'ts', 'mu', 'ml', 'tg']) { $(`#${h}Host`).hidden = true; $(`#${h}Bar`).hidden = true; }
  $('#jgHost').hidden = true; jg.reset();
  for (const s of Object.keys(STALLS)) { $(`#${s}Host`).hidden = s !== k; $(`#${s}Bar`).hidden = s !== k; }
  $('#sceneHost').hidden = true; $('#basketBtn').hidden = true;
  // 攤位和殿一樣滿版（以前是左右留白的圓角卡片，切來切去像兩種遊戲）；多出來的比例裁掉一點上緣
  $('#sceneWrap').classList.add('wide'); $(`#${k}Host > svg`)?.setAttribute('preserveAspectRatio', 'xMidYMax slice'); applyView(view);
  $('#mapView').hidden = true; $('#sceneWrap').hidden = false; $('#btnMap').hidden = false; $('#routeBar').hidden = true;
  sfx.bowl(); sfx.setAmbience('yard'); paintGods();
  STALLS[k].mod.enter();
  paintRite(); // 攤位裡不顯示參拜進度
  daily?.hit('stall', k);
  stats.scene(k);
}
document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => go('fade', showMap))); // 攤位從地圖進來，也回地圖
const shop = initShop({ state, save, openSheet, closeSheet, say, sfx, esc, hall: () => hall, godName: (h) => HALLS[h]?.god, onChange: () => { paintBasket(); if (offerUI) renderTray(); } });
paintBasket();
$('#btnFu').addEventListener('click', () => { if (offerUI) endOffer(0); shop.openShop(); });
$('#basketBtn').insertAdjacentHTML('beforeend', '<em class="chip-cap">供品</em>');
$('#basketBtn').addEventListener('click', () => act('offer'));
const tg = initTiangong({ $, state, save, say, sfx, burst, emit, openSheet, closeSheet, dayKey, esc, cam, onJing: () => routeDone('tg') });
const festMod = initFest({ $, state, save, say, sfx, openSheet, closeSheet, esc, dayKey, updateFish, chars: { byId: charById, me: () => charById(state.char) }, goHall: (h) => (SHOW[h] || showHall)(),
  onYearDone: (yr) => setTimeout(() => daily?.showToast(`<b>${yr} 年節慶印章冊集滿了</b><br>擺飾：${decor.gift('年度印章冊')}`, 4000), 1500),
  shareBook: async (c) => { const body = openSheet('節慶印章冊分享圖', ''); showShareImage(body, c, { alt: '節慶印章冊', filename: 'temple-festbook.png', title: `${GAME}・節慶印章冊`, text: `我在${GAME}集了今年的節慶印章。` }); } });
SUB.cai = cai; SUB.yue = yue; SUB.tudi = tudi; SUB.wen = wen; SUB.ji = ji; SUB.san = san; SUB.gy = gy; SUB.gg = gg; SUB.zs = zs; SUB.ts = ts; SUB.mu = mu; SUB.ml = ml; SUB.tg = tg;
buildMap();
// 神明生日：地圖上的戲台標籤改成「今日開演」
{ const bd = STALLS.xi.mod.birthdayToday(); const el = document.querySelector('[data-area="xitai"]'); if (bd.length && el) { el.textContent = '酬神戲台・今日開演'; el.classList.add('live'); } }

// 每天回來的理由：每日輕任務、奇遇、香火（daily.js）；殿裡的其他香客（npc.js）
guide = initGuide({ wrap: $('#sceneWrap'), state, save, sfx });
daily = initDaily({ $, state, save, sfx, wallet, halls: HALLS, stalls: STALLS, qianName: (h) => (h === 'main' ? '心安籤' : SUB[h].qianName), openSheet, dayKey, esc, burst, lunar,
  shareQiyu: async (q) => { const body = openSheet('分享奇遇', '<p class="hint">奇遇圖製作中……</p>'); const c = await ret.renderQiyu(q, me().face); showShareImage(body, c, { alt: `奇遇：${q.name}`, filename: 'temple-qiyu.png', title: `${GAME}・奇遇`, text: `我在${GAME}遇到奇遇「${q.name}」：${q.text}` }); } });
{ // 舊玩家：已經到的香火等級補發獎勵
  const back = HALLS_IDS_REWARD().flatMap((h) => giveLevels(h, daily.xh(h).lv));
  if (back.length) setTimeout(() => daily.showToast('<b>香火等級獎勵補發了</b><br>' + back.slice(0, 3).join('、') + (back.length > 3 ? '…' : '')), 2500);
  decor.paint(); tigerGifts();
}
daily.chip.addEventListener('click', () => {
  daily.open((name) => { // 任務卡的「前往」：直接帶到那個動作
    closeSheet();
    if (name === 'gate') { showStall('sm'); return; } // 摸石獅要去山門
    if (stall || (name === 'tiger' && hall !== 'main')) (name === 'tiger' ? showHall : SHOW[hall])();
    setTimeout(() => {
      // 問安：在哪一殿就跟那一殿的神明問安（不用特地跑回正殿）
      const god = name === 'deity' && hall !== 'main' && document.querySelector(`#${hall}Host [data-${hall}="deity"]`);
      if (god) god.dispatchEvent(new MouseEvent('click', { bubbles: true })); else act(name);
    }, stall ? 400 : 60);
  });
  // 收起來的參拜流程提示，可以在這裡再打開
  if (state.guide?.off) {
    $('#sheetBody').insertAdjacentHTML('beforeend', '<button type="button" class="btn ghost" id="riteOn">重新顯示參拜流程提示</button>');
    $('#riteOn').addEventListener('click', () => { guide.reset(); closeSheet(); paintRite(); say('參拜流程提示打開了：點燭 → 上香 → 抽籤 → 擲筊確認，畫面上方會告訴你在第幾步。'); });
  }
});
ret.visit(); ret.festHeadsUp();
const comeback = initComeback({ state, save, dayKey, openSheet, closeSheet, sheetOpen: () => !$('#sheet').hidden, toast: (h) => daily.showToast(h), burst, sfx, esc, pantry, items: () => SHOP_ITEMS, track: (n, d) => stats.track(n, d) });
if (!TEST) comeback.boot();
donateMod = createDonate({ state, save, dayKey, openSheet, closeSheet, sfx, esc, track: (n, d) => stats.track(n, d), busy: () => !$('#sheet').hidden || $('#sceneWrap').classList.contains('festing') || !$('#mapView').hidden, renderThanks: (m) => renderThanksImage({ ...m, face: me().face }), shareCanvas, wrapEl: $('#sceneWrap') });
vows = createVows({ state, save, dayKey, HALLS, openSheet, closeSheet, donateAsk: (id, body) => donateMod.vowAsk(id, body), sheetOpen: () => !$('#sheet').hidden, toast: (h) => daily.showToast(h), sfx, esc, burst, track: (n, d) => stats.track(n, d), curHall: () => hall });
vows.open.onYear = async () => {
  const body = openSheet('心願回顧卡', '<p class="hint">回顧卡製作中……</p>');
  const top = HALLS_IDS_REWARD().map((h) => [h, daily.xh(h)?.days || 0]).sort((a, b) => b[1] - a[1])[0];
  const c = await vows.renderYear(me().face, top && top[1] ? HALLS[top[0]].god : '', state.bestStreak);
  showShareImage(body, c, { alt: '心願回顧卡', filename: 'temple-year.png', title: `${GAME}・心願回顧`, text: `這一年我在${GAME}許了 ${vows.list().filter((v) => v.date.startsWith(String(new Date().getFullYear()))).length} 個願。` });
};
if (!TEST) vows.boot();
rhythm = createRhythm({ state, save, dayKey, toast: (h) => daily.showToast(h), sfx, burst, wrap: $('#sceneWrap'), say });
{ const hit0 = daily.hit; daily.hit = (k, ...a) => { rhythm.hit(k); return hit0(k, ...a); }; }
if (!TEST) rhythm.boot();
social = initSocial({ state, save, cloud, openSheet, closeSheet, esc, toast: (h) => daily.showToast(h), sfx, track: (n, d) => stats.track(n, d), dayKey, shareUrl: (q) => shareLink(q), fest: () => bigFestName() });
if (!TEST) setTimeout(() => social.boot(), 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !TEST) setTimeout(() => social.inbox(), 2000); });
const atlas = createAtlas({ state, save, openSheet, closeSheet, esc, toast: (h) => daily.showToast(h), decor: () => decor, cats: [
  { id: 'qian', name: '籤詩', have: () => qbook.sum(), total: () => qbook.all(), open: () => qbook.open(hall), month: 6, hint: '各殿抽籤' },
  { id: 'regs', name: '香客', have: () => CHARS.filter((c) => state.regs?.[c.id]).length, total: () => CHARS.length, open: () => regs.open(), month: 3, hint: '點香客聊天' },
  { id: 'xh', name: '香火等級', have: () => Object.keys(HALLS).reduce((n, h) => n + (daily.xh(h).lv || 0), 0), total: () => Object.keys(HALLS).length * 8, open: () => daily.chip.click(), month: 3, hint: '每殿上香會升級' },
  { id: 'decor', name: '廟宇擺飾', have: () => state.decor?.own?.length || 0, total: () => DECOR.length, open: () => decor.open(), month: 1, hint: '擺飾店、升級獎勵' },
  { id: 'fest', name: '節慶印章', have: () => Object.keys(state.festStamps || {}).length, total: () => new Set(FESTIVALS.map((f) => f.id)).size, open: () => $('#festBtn')?.click(), month: 1, hint: '節慶當天玩' },
  { id: 'qiyu', name: '隱藏奇遇', have: () => QIYU.filter((e) => state.qiyu?.[e.id]).length, total: () => QIYU.length, open: () => daily.chip.click(), month: 1, hint: '沒遇過的是？？？' },
] });
setTimeout(() => atlas.check(), 15000);
const keep = createKeep({ state, save, esc, toast: (h) => daily.showToast(h) });
const season = createSeason({ state, save, dayKey, esc, openSheet, toast: (h) => daily.showToast(h), decor: () => decor, keep, badge: keepImg('season-badge'),
  shard: (n) => { state.shard = (state.shard || 0) + n; while (state.shard >= 10) { state.shard -= 10; decor.gift('擺飾碎片集滿'); } save(); } });
onTrack((name, d) => {
  if (name === 'checkin') season.add('checkin');
  else if (name === 'mini' && d.r === 'done' && d.stars >= 2) season.add('mini');
  else if (name === 'vow_answer') season.add('vow');
  else if (name === 'social_wish' || name === 'social_lamp' || name === 'social_topic') season.add('social', name);
  else if (name === 'fest_stamp') { season.add('fest'); keep.grant(d.id, dayKey()); }
  else if (name === 'share') season.add('share');
});
{ const hit1 = daily.hit; daily.hit = (k, ...a) => { season.add('quest', k); return hit1(k, ...a); }; }
// 12-22 回訪新點子第 1 批：新手 30 天旅程、21 天小修行、24 節氣小任務、週末廟會
const shardAdd = (n) => { state.shard = (state.shard || 0) + n; while (state.shard >= 10) { state.shard -= 10; decor.gift('擺飾碎片集滿'); } save(); };
journey = createJourney({ state, save, dayKey, halls: HALLS, toast: (h) => daily.showToast(h), esc, decor: () => decor, shard: shardAdd, onDay: (d) => { if (d === 30) donateMod?.milestone('day30'); } });
habit = createHabit({ state, save, dayKey, openSheet, closeSheet, esc, toast: (h) => daily.showToast(h), halls: HALLS, thumb, social, sfx, burst, decor: () => decor, shard: shardAdd });
jieqi = createJieqi({ state, save, dayKey, openSheet, esc, toast: (h) => daily.showToast(h) });
const remind = createRemind({ state, save, openSheet, toast: (h) => daily.showToast(h), track: (n, d) => stats.track(n, d), siteUrl: () => siteUrl(), name: GAME });
trip = createTrip({ state, save, dayKey, openSheet, closeSheet, esc, toast: (h) => daily.showToast(h), sfx, burst, track: (n, d) => stats.track(n, d), onChange: () => paintTripAway() });
parade = createParade({ state, save, dayKey, wrap: $('#sceneWrap'), toast: (h) => daily.showToast(h), sfx, burst, track: (n, d) => stats.track(n, d) });
if (!TEST) trip.boot();
paintTripAway(); paintSeason(); if (!$('#sceneWrap').hidden) parade.enter();
const story = createStory({ state, save, dayKey, openSheet, closeSheet, esc, toast: (h) => daily.showToast(h), chars: CHARS, fest: () => bigFestName(), sfx, track: (n, d) => stats.track(n, d) });
weekend = createWeekend({ state, save, dayKey, toast: (h) => daily.showToast(h), decor: () => decor });
{ const hit2 = daily.hit; daily.hit = (k, ...a) => { jieqi.hit(k); return hit2(k, ...a); }; }
if (!TEST) { setTimeout(() => { // H3：離開 3 天以上回來
    const gap = state.lastCheckin ? Math.round((new Date(dayKey()) - new Date(state.lastCheckin)) / 864e5) : 0;
    if (gap >= 3 && state.wbDay !== dayKey()) { state.wbDay = dayKey(); save(); const nu = nextUpLine(); daily.showToast(`<b>歡迎回來，${gap} 天不見了</b><br>虎爺一直在供桌下等你。漏的天數超過補香券能補的，這次連續天數從 1 重新算，今天上一炷香就開始。${nu ? `<br>接下來：${esc(nu)}` : ''}`); }
  }, 1600); setTimeout(() => daily.collect(5200, '<b>今天的小消息</b>', '', true), 1200); setTimeout(() => donateMod?.flush(), 9000); { const w = infoFromUrl(); if (w !== null) setTimeout(() => openInfo(openSheet, w), 800); } journey.visit(); setTimeout(() => openRitual(journey.newlyOpened()), 5200); jieqi.boot(journey.active() ? 9000 : 4200); }
paintGods();
const ROW_SVG = {
  journey: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c4-1 4-6 8-7s5-6 8-9" fill="none" stroke="#C2372B" stroke-width="1.8" stroke-dasharray="2 2.4" stroke-linecap="round"/><circle cx="4" cy="20" r="2" fill="#8A5A32"/><path d="M18 2l3 1-1 3z" fill="#FFB43A" stroke="#8A5A32"/></svg>',
  habit: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><g fill="#C2372B"><circle cx="8" cy="9" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="16" cy="9" r="1.6"/><circle cx="8" cy="14" r="1.6"/></g><g fill="none" stroke="#C9B48A"><circle cx="12" cy="14" r="1.6"/><circle cx="16" cy="14" r="1.6"/></g></svg>',
  jieqi: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#7FB069"/><circle cx="12" cy="12" r="2.4" fill="#C2372B"/></svg>',
  gx: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16" stroke="#8A5A32" stroke-width="1.6"/><g fill="#FFB43A" stroke="#C2372B" stroke-width="1"><path d="M6 20v-5a1.5 1.5 0 0 1 3 0v5z"/><path d="M10.5 20v-8a1.5 1.5 0 0 1 3 0v8z"/><path d="M15 20v-5a1.5 1.5 0 0 1 3 0v5z"/></g><path d="M12 9c-1.4-1.4-.5-3 0-4.5.5 1.5 1.4 3.1 0 4.5z" fill="#E0443E"/></svg>',
  trip: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="1.5" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M3 7l9 6 9-6" fill="none" stroke="#C2372B" stroke-width="1.3"/><rect x="15" y="8.5" width="4" height="4" fill="#E0443E"/></svg>',
  parade: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6-5 6 5z" fill="#FFB43A" stroke="#8A5A32"/><rect x="7" y="9" width="10" height="9" fill="#C2372B" stroke="#7A2A10"/><path d="M2 13h20" stroke="#8A5A32" stroke-width="1.6"/><circle cx="12" cy="13" r="2" fill="#FFE08A"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z" fill="#FFE08A" stroke="#8A5A32" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 21a2 2 0 0 0 4 0" fill="none" stroke="#8A5A32" stroke-width="1.3"/></svg>',
  weekend: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14l-1 11H6z" fill="#E0443E" stroke="#7A2A10" stroke-width="1.2"/><path d="M8 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="#8A5A32" stroke-width="1.5"/><path d="M9 14h6" stroke="#FFE08A" stroke-width="1.6"/></svg>',
};
// 12-22「接下來有什麼」：把殿以外的期待也串起來（下一殿、海外下一站、下一個神明生日）
function nextBirthday() {
  for (let i = 0; i <= 400; i++) {
    const d = new Date(); d.setDate(d.getDate() + i); const l = lunar(d); if (!l || l.leap) continue;
    const b = BIRTHDAYS.find(([m, dd, id]) => m === l.mon && dd === l.day && HALLS[id]);
    if (b) return { days: i, name: b[3] };
  }
  return null;
}
function nextUpParts() {
  const out = [];
  const nx = journey.active() && journey.nextOpen();
  if (nx && HALLS[nx[0]]) out.push({ k: '下一殿', t: `再拜 ${Math.max(1, nx[1] - journey.ud())} 天，${HALLS[nx[0]].god}開門` });
  const v = state.overseas?.visits || 0, ns = OVERSEAS_STATIONS.find((s) => s.unlock > v);
  if (ns) out.push({ k: '海外', t: `再飛 ${ns.unlock - v} 次，${ns.city}開航` });
  const bd = nextBirthday();
  if (bd) out.push({ k: '戲台', t: bd.days === 0 ? `今天是${bd.name}，酬神戲台開演` : `${bd.days} 天後${bd.name}，酬神戲台開演` });
  return out;
}
// H2：第一次完成參拜時，問一次要不要明天提醒
function askRemind() {
  if (state.remindAsked || remind?.set?.() || (state.streak || 0) > 2) return '';
  state.remindAsked = 1; save();
  return '</span><button type="button" class="dc-ask" data-dcact="remind">明天提醒我來拜</button><span>';
}
addEventListener('temple:dcact', (e) => { if (e.detail === 'remind') remind?.open?.(); });
// H1：主畫面下方常駐「明天會有什麼」小條（今天已上香才出現）
const tmStrip = document.createElement('div'); tmStrip.className = 'tm-strip'; tmStrip.hidden = true; $('#sceneWrap').appendChild(tmStrip);
function paintTomorrow() {
  const done = state.lastCheckin === dayKey();
  tmStrip.hidden = !done; if (done) tmStrip.textContent = tomorrowLine();
}
setTimeout(paintTomorrow, 1500); setInterval(paintTomorrow, 60000);
function tomorrowLine() {
  if (journey?.active()) { const nx = journey.nextOpen(); if (nx && HALLS[nx[0]]) { const left = nx[1] - journey.ud(); return `${left <= 1 ? '明天' : `再拜 ${left} 天`}：${HALLS[nx[0]].god}開門`; } }
  const p = nextUpParts()[0]; return p ? `${p.k}：${p.t}` : `明天再來，連續 ${(state.streak || 0) + 1} 天`;
}
const nextUpLine = () => nextUpParts().map((p) => p.t).slice(0, 2).join('・');
function nextUpOpen() {
  openSheet('接下來有什麼', `<p class="hint">這些都是已經做好的，只是以前沒有串在一起給你看。</p><ul class="jr-next">${nextUpParts().map((p) => `<li><b>${p.k}</b>${esc(p.t)}</li>`).join('')}</ul>`);
}
const extraRows = () => [
  ...(!remind.set() && (state.streak || 0) >= 2 ? [{ b: '提醒我回來', small: '自己選時間，或只在初一十五節慶提醒；也可以加到手機行事曆', hot: true, svg: ROW_SVG.bell, go: () => remind.open() }] : []),
  ...(journey.active() ? [{ b: `新手旅程・拜過 ${journey.prayed()} 天`, small: journey.line(), svg: ROW_SVG.journey, go: () => journeyOpen() }] : []),
  ...(nextUpLine() ? [{ b: '接下來有什麼', small: nextUpLine(), svg: ROW_SVG.journey, go: () => nextUpOpen() }] : []),
  { b: '香客連載', small: story.line(), hot: story.hot(), img: story.face(), go: () => story.open() },
  { b: '虎爺去旅行', small: trip.line(), hot: trip.hot(), svg: ROW_SVG.trip, go: () => trip.open() },
  ...(parade.on() ? [{ b: '週末神明出巡', small: parade.line(), hot: true, svg: ROW_SVG.parade, go: () => { if ($('#sceneWrap').hidden) SHOW[hall](); setTimeout(() => parade.run(), 500); } }] : []),
  { b: '21 天小修行', small: habit.line(), hot: habit.has() && !habit.doneToday(), svg: ROW_SVG.habit, go: () => habit.open() },
  { b: '節氣冊', small: jieqi.line(), hot: !jieqi.done(), svg: ROW_SVG.jieqi, go: () => jieqi.open() },
  ...(social.avail ? [{ b: '全體共修', small: social.gxLine() || '每週全廟點燈、祈福牆話題', svg: ROW_SVG.gx, go: () => social.open() }] : []),
  { b: '週末廟會', small: weekend.line(), hot: weekend.on(), svg: ROW_SVG.weekend, go: () => { if (weekend.on()) { showStall('ys'); return; } const left = (6 - new Date().getDay() + 7) % 7 || 7; const wb = openSheet('週末廟會', `<p class="hint">每個週六、週日：<br>・夜市彩券加倍<br>・當天第一次上香，福氣幣多送一份<br>・逛夜市蓋「週末章」，集滿 4 個送擺飾</p><p class="hb-say">下一個週末還有 <b>${left}</b> 天（已集 ${state.wkend?.stamps?.length || 0} 章）。平常日也可以逛夜市，只是沒有加倍。</p><div class="row"><button type="button" class="btn ghost" id="wkSkip">先不用</button><button type="button" class="btn gold" id="wkGo">還是去夜市逛逛</button></div>`); wb.querySelector('#wkGo').addEventListener('click', () => { closeSheet(); setTimeout(() => showStall('ys'), 60); }); wb.querySelector('#wkSkip').addEventListener('click', () => closeSheet()); } },
  ...(donateOn() ? [{ b: '香油錢箱', small: '隨喜添一點香油，幫忙付主機和畫神明的費用；不添也完全沒關係', svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="2" fill="#C2372B" stroke="#7A1A10" stroke-width="1.2"/><rect x="3" y="6" width="18" height="4" rx="1.5" fill="#E0B050" stroke="#7A4A14"/><rect x="9" y="7.2" width="6" height="1.6" rx=".8" fill="#3A140C"/></svg>', go: () => donateMod?.open('today') }] : []),
];
function journeyOpen() {
  const d = journey.ud();
  const list = Object.entries(JOURNEY_OPEN).filter(([id]) => HALLS[id]).sort((a, b) => a[1] - b[1]);
  const body = openSheet('新手 30 天旅程', `<p class="hint">你已經拜過 ${journey.prayed()} 天。每上香一天開一點（不用連續），30 天把整座廟走熟。前 30 天每天第一次來都有見面禮，前 7 天廟公帶路。</p>
    <div class="hall-pick">${list.map(([id, n]) => `<button type="button" data-j="${id}" class="${n > d ? 'locked' : ''}"><img src="${thumb(id)}" alt=""><span>${HALLS[id].god}</span><small>${n > d ? `再拜 ${n - d} 天` : '已開門'}</small></button>`).join('')}</div>
    <div class="row"><button type="button" class="btn ghost" id="jSkipAll">我想先看全部</button></div>`);
  body.querySelector('.hall-pick').addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (!b) return; const id = b.dataset.j; if (lockedHall(id)) return; closeSheet(); go('smoke', () => SHOW[id]()); });
  body.querySelector('#jSkipAll').addEventListener('click', () => { journey.skipAll(); stats.track('journey_skip', { day: d }); closeSheet(); paintGods(); });
}
initToday({ $, rows: extraRows, season: () => season.open(), seasonLine: () => season.line(), social: () => social.open(), socialOn: () => social.avail, socialN: () => social.count(), atlas: () => atlas.open(), atlasPct: () => atlas.pct(), unlocked: () => (state.streak || 0) >= 2 || !!state.qbookDone, wrap: $('#sceneWrap'), openSheet, closeSheet, sfx, qianBook: () => qbook.open(hall), decorShop: () => decor.open(), regulars: () => regs.open(),
  extras: () => { const c = ret.challenge(), g = HALLS[ret.godOfDay()]; return { rule: rhythm?.ruleLine(), challenge: `${c.text}${c.done ? '（完成）' : `・福氣幣 +${c.reward}`}`, challengeDone: c.done, god: `今天${g.god}值日：在那一殿上香福氣加碼`, growth: ret.growth() }; },
  vows: () => vows.open(), vowCount: () => vows.openCount(),
  report: async () => { const body = openSheet('香火成績單', '<p class="hint">成績單製作中……</p>'); const c = await ret.renderReport(me().face); showShareImage(body, c, { alt: '香火成績單', filename: 'temple-report.png', title: `${GAME}・香火成績單`, text: `我在${GAME}連續參拜 ${state.streak || 0} 天，收集了 ${qbook.sum()}／${qbook.all()} 支籤。` }); } });
// 每日小任務「問安」：任何一殿點神像都算（一天問候一位就好，不用每位都問）
const GREET_HIT = '[role="button"][aria-label^="向"][aria-label$="問安"]';
$('#sceneWrap').addEventListener('click', (e) => { if (e.target.closest?.(GREET_HIT)) daily?.hit('greet'); }, true);
$('#sceneWrap').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.(GREET_HIT)) daily?.hit('greet'); }, true);
npc = initNpc({ svg, chars: CHARS, me: () => charById(state.char), halls: HALLS, dayKey, sfx, emit, onTalk: (c) => regs.talk(c), walk: () => state.fxWalk !== false, hit: () => {
  daily.hit('npc');
  state.npcTalk = (state.npcTalk || 0) + 1; save();
  if (state.npcTalk === 10) daily.qiyu('friend');
} });
if (TEST) initTestPanel({ openSheet, closeSheet, festivals: FESTIVALS, lunarOf, lunarText: (d) => lunar(d)?.text, deityFests: FESTS, festMod, saveKey: KEY, realKey: REAL_KEY });
// 打開就直接進上次拜的那位神明；地圖是「逛逛全廟」
SHOW[HALLS[state.home] ? state.home : 'main']();
// 靜態首屏（index.html 的 #boot）淡出，換成真的殿
{ const boot = document.getElementById('boot'); if (boot) { requestAnimationFrame(() => boot.classList.add('gone')); setTimeout(() => boot.remove(), 600); } }

// PWA：只在正式網站（非內嵌預覽）註冊離線快取
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self) {
  // 等第一個畫面都下載完、再空幾秒才裝 SW：SW 安裝時要預存道具圖，不要跟首屏搶 4G 頻寬
  const reg = () => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), navigator.serviceWorker.controller ? 0 : 5000);
  if (document.readyState === 'complete') reg(); else addEventListener('load', reg, { once: true });
}

// 全部按鈕建好之後，換上統一風格的圖示（icons.js）
applyIcons();

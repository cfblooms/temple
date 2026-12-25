// 殿裡的其他香客：用現成的角色圖，每天每殿隨機 0～2 位跪在神桌前面（比玩家遠一點、小一點）。
// 點一下會冒一句話；進殿後也會自己說一句。每天、每殿固定是同樣的人（用日期當種子）。
// 畫在正殿 SVG 的人偶前面一層（#npcG），各殿的道具圖層蓋在上面，所以不會擋到道具。

import { lang as curLang, t as tr } from './i18n.js';

const NS = 'http://www.w3.org/2000/svg';
// 站著拿香的圖（之後生了放 assets/chars/<id>-stand.webp 就會自動用在「走進來／離開」那段；沒有就用跪姿圖淡入淡出）
const STANDS = import.meta.glob('./assets/chars/*-stand.webp', { eager: true, import: 'default' });
const standOf = (id) => STANDS[`./assets/chars/${id}-stand.webp`];
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// 香客走動時會做的事
const JIAO = ['聖筊！', '笑筊，再一次', '陰筊…換個問法', '聖筊，謝謝神明'];
const BYE = ['拜好了，走囉', '心安了', '下次再來', '謝謝神明'];

// 各殿香客常說的話（{god} 換成神明名字）
const WISH = {
  main: ['來跟媽祖說說最近的事', '求全家出入平安', '下禮拜要出遠門，來拜一下', '媽祖保佑我媽開刀順利', '來還願的，上次真的有靈'],
  cai: ['這個月業績拜託了', '來摸元寶，沾沾財氣', '想開一間小店，來問問', '求年終多一點', '樂透只差一個號碼…'],
  yue: ['求一個對的人', '想問他是不是正緣', '單身好久了，來報到', '來替好朋友求紅線', '我們下個月結婚，來謝月老'],
  tudi: ['求家裡平平安安', '新家入厝前來拜拜', '土地公保佑生意興隆', '帶了麻糬來給土地公', '每天上班前都會來'],
  wen: ['下禮拜段考，拜託了', '準考證影本放這裡', '求國考上榜', '幫孩子求考運', '論文快寫不完了…'],
  ji: ['來把煩惱搧走', '最近好累，來坐一下', '濟公笑一笑我就好多了', '帶了一壺酒來', '心裡卡卡的'],
  san: ['帶孩子來拜三太子', '明天比賽，求衝勁', '帶了養樂多來', '孩子最近很皮…', '求開車平安'],
  gy: ['心裡好亂，來靜一靜', '求家人身體健康', '來點一盞蓮花燈', '觀音媽，謝謝祢', '想放下一些事'],
  gg: ['來發誓戒菸', '求工作順利、不遇小人', '答應的事一定做到', '來斬斷壞習慣', '關老爺保佑我堅持下去'],
  zs: ['求寶寶健康', '來還願，孩子滿月了', '帶虎頭鞋來', '求一家和樂', '幫女兒求好孕'],
  ts: ['今年犯太歲，來安一下', '來點光明燈', '查查今年要注意什麼', '求今年平平順順', '帶全家的名字來'],
  tg: ['來敬天公', '寫了一張疏文', '天公伯仔保佑', '求今年風調雨順', '初九要來拜'],
  mu: ['來跟母娘說心事', '想家了', '好久沒回來了', '帶了蟠桃', '今天只想被抱一下'],
  ml: ['來摸彌勒的肚子', '笑一笑就沒事了', '把煩惱丟進布袋', '最近要多笑', '彌勒佛好可愛'],
};
// 角色自己的口頭禪（有的話會跟上面混著說）
const SELF = {
  kid: ['阿嬤帶我來的', '我要考一百分！'], junior: ['段考快到了啦'], senior: ['學測拜託拜託'], student: ['期末報告救我'],
  driver: ['跑車前先來拜一下', '今天載到好客人'], worker: ['工地平安最重要'], farmer: ['求今年收成好'],
  engineer: ['專案不要再改需求了…'], finance: ['股市拜託綠轉紅'], lawyer: ['明天開庭'], boss: ['公司尾牙要辦大一點'],
  councilor: ['來跟鄉親打招呼'], mama: ['寶寶在踢我'], ama: ['阿嬤來替孫子求平安'], agong: ['阿公每天都來走走'],
  pilgrim: ['進香團剛到'], pilgrim2: ['走路來的，腳好痠'], bajiu: ['兄弟一起來拜'], taimei: ['來拜一下比較安心啦'],
  miaokou: ['今天要出陣頭'], dad: ['老婆叫我來拜的'], mom: ['買完菜順路來拜'], hoodie: ['滑板摔了，來收驚'],
};

// 只在對的殿裡說的口頭禪（例如「來收驚」不會在太歲殿、母娘殿冒出來；考試的話只在文昌閣、正殿說）
const ONLY = {
  '滑板摔了，來收驚': ['main'], '我要考一百分！': ['wen', 'main'], '段考快到了啦': ['wen', 'main'], '學測拜託拜託': ['wen', 'main'], '期末報告救我': ['wen', 'main', 'ji'],
  '求今年收成好': ['main', 'tudi', 'tg'], '股市拜託綠轉紅': ['cai', 'main', 'tudi'], '公司尾牙要辦大一點': ['cai', 'tudi', 'main'], '寶寶在踢我': ['zs', 'main', 'gy'],
  '明天開庭': ['main', 'gg', 'gy', 'ts'], '專案不要再改需求了…': ['main', 'gg', 'ji', 'wen'], '跑車前先來拜一下': ['main', 'san', 'tudi'], '工地平安最重要': ['main', 'tudi', 'san'],
  '阿嬤來替孫子求平安': ['main', 'gy', 'tudi', 'zs'], '進香團剛到': ['main'], '今天要出陣頭': ['main', 'san'],
};
const fits = (t, hall) => !ONLY[t] || ONLY[t].includes(hall);

// 年齡層：許願句不是每個人都能說（國小生不會求國考、阿公不會說論文）
const GROUP = { kid: 'child', junior: 'child', senior: 'teen', student: 'teen', agong: 'elder', ama: 'elder', pilgrim2: 'elder', mama: 'mom' };
const groupOf = (id) => GROUP[id] || 'adult';
const A = ['teen', 'adult', 'elder', 'mom'], AD = ['adult', 'elder', 'mom'], STU = ['child', 'teen'];
const WHO = {
  '求家人身體健康': A, '媽祖保佑我媽開刀順利': A, '這個月業績拜託了': AD, '想開一間小店，來問問': AD, '求年終多一點': AD, '樂透只差一個號碼…': AD,
  '求一個對的人': ['teen', 'adult', 'mom'], '想問他是不是正緣': ['teen', 'adult', 'mom'], '單身好久了，來報到': ['adult', 'mom'], '來替好朋友求紅線': ['teen', 'adult', 'mom'], '我們下個月結婚，來謝月老': ['adult', 'mom'],
  '求國考上榜': ['adult', 'teen'], '幫孩子求考運': ['adult', 'elder', 'mom'], '論文快寫不完了…': ['teen', 'adult'], '下禮拜段考，拜託了': STU,
  '來發誓戒菸': AD, '求工作順利、不遇小人': ['teen', 'adult', 'elder', 'mom'], '求寶寶健康': ['adult', 'elder', 'mom'], '來還願，孩子滿月了': ['adult', 'mom'], '帶虎頭鞋來': ['adult', 'elder', 'mom'], '幫女兒求好孕': ['adult', 'elder'],
  '帶孩子來拜三太子': AD, '孩子最近很皮…': AD, '求開車平安': ['teen', 'adult', 'elder', 'mom'], '明天比賽，求衝勁': ['child', 'teen', 'adult'],
  '今年犯太歲，來安一下': ['teen', 'adult', 'elder', 'mom'], '每天上班前都會來': AD, '新家入厝前來拜拜': AD, '想家了': ['teen', 'adult', 'elder', 'mom'],
};
// 小孩專屬的話（每殿幾句）
const KID = {
  main: ['媽祖婆保佑我平安長大', '我有乖乖喔'], cai: ['我想要新玩具', '這個元寶好大'], yue: ['這條紅線好漂亮', '爸爸媽媽要永遠在一起'], tudi: ['土地公公好像爺爺', '我有帶糖果'],
  wen: ['我要考一百分！', '考試不要寫錯字'], ji: ['濟公好好笑', '我也想要那把扇子'], san: ['我也想要風火輪', '三太子跟我一樣大'], gy: ['觀音媽媽好漂亮', '希望阿嬤不要生病'],
  gg: ['關公叔叔好高', '我不會說謊'], zs: ['我要當哥哥姐姐了', '弟弟妹妹快出來'], ts: ['這些燈好漂亮', '我屬什麼啊'], tg: ['天公伯仔好大', '我有跟著拜'],
  mu: ['母娘好溫柔', '我想要抱抱'], ml: ['彌勒佛的肚子好大', '我也想摸摸看'],
};
const okFor = (t, id) => !WHO[t] || WHO[t].includes(groupOf(id));

function seedRand(str) {
  let h = 2166136261;
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

export function initNpc({ svg, chars, me, halls, dayKey, sfx, hit, emit, onTalk, walk = () => true }) {
  const avatar = svg.querySelector('#avatarG');
  const g = document.createElementNS(NS, 'g');
  g.id = 'npcG';
  avatar.parentNode.insertBefore(g, avatar);
  let hall = 'main', people = [], timer = 0, cycle = 0;

  function lineFor(p) {
    const r = Math.random(), own = (SELF[p.c.id] || []).filter((t) => fits(t, hall));
    if (own.length && r < 0.4) return own[Math.floor(Math.random() * own.length)];
    let list = (WISH[hall] || WISH.main).filter((t) => okFor(t, p.c.id));
    if (groupOf(p.c.id) === 'child') list = [...(KID[hall] || KID.main), ...(KID[hall] || KID.main), ...list];
    if (!list.length) list = WISH.main.filter((t) => okFor(t, p.c.id));
    return list[Math.floor(Math.random() * list.length)];
  }
  function bubble(p, text) {
    p.el.querySelector('.npc-say')?.remove();
    const b = document.createElementNS(NS, 'g');
    b.setAttribute('class', 'npc-say');
    let rows = [text], fs = 10.5, cw = 10.5, maxW = 150;
    if (curLang === 'en') { // 英文：先翻、再依單字換成多行，寬度依字數算（不然泡泡太長，左右被切掉）
      fs = 9.5; cw = 5.3; maxW = 176; rows = []; let cur = '';
      for (const wd of tr(text).split(' ')) { if (cur && (cur + ' ' + wd).length > 30) { rows.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; }
      rows.push(cur);
    }
    const mx = Math.max(...rows.map((r) => r.length)), w = Math.min(maxW, 14 + mx * cw), x = Math.max(4, Math.min(356 - w, p.x - w / 2)), hh = 10 + rows.length * 12, y = p.top - 8 - hh;
    b.innerHTML = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="11" fill="#FFF8EC" stroke="#C89A5A" stroke-width="1"/>
      <path d="M${p.x - 5} ${y + hh - 1} l5 7 l5 -7z" fill="#FFF8EC"/>
      ${rows.map((r, k) => `<text x="${x + w / 2}" y="${y + 14 + k * 12}" text-anchor="middle" font-size="${fs}" fill="#5A3A1A">${r}</text>`).join('')}`;
    p.el.appendChild(b);
    clearTimeout(p.t); p.t = setTimeout(() => b.remove(), 2400);
  }
  const base = () => halls[hall].base - 56; // 跪在地板上：神桌前面、比玩家後面一點
  // 放一位香客到左（left=true）或右邊；walkIn 時從畫面外走進來
  function place(c, left, walkIn = false) {
    const s = 0.74 * (c.scale || 1), w = 130 * s, ht = 142 * s, b = base();
    const x = left ? 62 : 298;
    const el = document.createElementNS(NS, 'g');
    el.setAttribute('class', walkIn ? 'npc walker' : 'npc');
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', `香客：${c.name}`);
    const flip = left ? ` transform="translate(${2 * x} 0) scale(-1 1)"` : '';
    const st = walkIn && standOf(c.id), sw = w * 0.82, sh = ht * 1.35;
    // 翻轉放在外層 <g>：圖片本身有「跪著呼吸」的 CSS 動畫，transform 寫在 <image> 上會被動畫蓋掉
    el.innerHTML = `<g class="npc-move"><ellipse cx="${x}" cy="${b - 2}" rx="${w * 0.42}" ry="6" fill="#1A0A04" opacity=".26"/>
      <ellipse cx="${x}" cy="${b - 2}" rx="${w * 0.26}" ry="3" fill="#1A0A04" opacity=".3"/>
      <g class="npc-bob"><g${flip}>${st ? `<image class="npc-stand" href="${st}" x="${x - sw / 2}" y="${b - sh}" width="${sw}" height="${sh}" preserveAspectRatio="xMidYMax meet" filter="url(#lit)"/>` : ''}<image class="npc-kneel" href="${c.kneel}" x="${x - w / 2}" y="${b - ht}" width="${w}" height="${ht}" preserveAspectRatio="xMidYMax meet" filter="url(#lit)" style="opacity:${st ? 0 : .96}"/></g></g></g>`;
    g.appendChild(el);
    const p = { c, x, left, top: b - ht, ht, el, t: 0, walker: walkIn, busy: walkIn };
    people.push(p);
    const talk = () => { if (p.busy) return; bubble(p, lineFor(p)); sfx?.pop?.(); hit?.('npc', hall); onTalk?.(p.c); };
    el.addEventListener('click', (e) => { e.stopPropagation(); talk(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); talk(); } });
    if (walkIn) enter(p, st);
    return p;
  }
  const off = (p) => (p.left ? -120 : 120);
  const anim = (el, frames, opt) => (el.animate ? el.animate(frames, { fill: 'forwards', ...opt }).finished.catch(() => {}) : Promise.resolve());
  function bob(p, ms) { if (!REDUCED) p.el.querySelector('.npc-bob').animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 420, iterations: Math.ceil(ms / 420) }); }
  // 走進來（沒有站姿圖：跪姿圖一路淡入滑進來；有站姿圖：站著走進來，到了再換跪姿）
  async function enter(p, st) {
    const mv = p.el.querySelector('.npc-move'), D = REDUCED ? 700 : 2800;
    const from = REDUCED ? 'translateX(0)' : `translateX(${off(p)}px)`;
    bob(p, D);
    await anim(mv, [{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'translateX(0)', opacity: 1 }], { duration: D, easing: 'cubic-bezier(.25,.6,.35,1)' });
    if (!p.el.isConnected) return;
    if (st) {
      const k = p.el.querySelector('.npc-kneel'), s2 = p.el.querySelector('.npc-stand');
      anim(s2, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }); await anim(k, [{ opacity: 0 }, { opacity: 0.96 }], { duration: 500 });
    }
    p.el.classList.add('settled'); p.busy = false;
    setTimeout(() => doSomething(p), 1200 + Math.random() * 1500);
  }
  // 到了之後：上香（手上冒煙）或擲筊
  function doSomething(p) {
    if (!p.el.isConnected || g.style.display === 'none') return;
    const hx = p.x + (p.left ? 14 : -14), hy = p.top + p.ht * 0.36;
    if (Math.random() < 0.6) {
      bubble(p, '上個香');
      let n = 0; const iv = setInterval(() => { if (!p.el.isConnected || ++n > 14) { clearInterval(iv); return; } emit?.('smoke', hx + (Math.random() - 0.5) * 4, hy, { alpha: 0.22, size: 1.8 }); }, 380);
    } else {
      sfx?.knock?.(0, 0.22); sfx?.knock?.(0.1, 0.16);
      setTimeout(() => p.el.isConnected && bubble(p, JIAO[Math.floor(Math.random() * JIAO.length)]), 700);
    }
  }
  async function leave(p) {
    p.busy = true; p.el.classList.remove('settled');
    if (Math.random() < 0.5) { bubble(p, BYE[Math.floor(Math.random() * BYE.length)]); await new Promise((r) => setTimeout(r, 1500)); }
    p.el.querySelector('.npc-say')?.remove();
    const mv = p.el.querySelector('.npc-move'), D = REDUCED ? 600 : 2600;
    bob(p, D);
    await anim(mv, [{ transform: 'translateX(0)', opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: REDUCED ? 'translateX(0)' : `translateX(${off(p)}px)`, opacity: 0 }], { duration: D, easing: 'cubic-bezier(.55,0,.75,.4)' });
    clearTimeout(p.t); p.el.remove(); people = people.filter((x) => x !== p);
  }
  // 每隔一陣子：有空位就有人走進來，或有人拜完離開
  function tick() {
    cycle = setTimeout(tick, (14 + Math.random() * 16) * 1000);
    const H = halls[hall];
    if (!walk() || !H || document.hidden || g.style.display === 'none' || !g.isConnected || svg.closest('[hidden]')) return;
    if (document.querySelector('#sceneWrap.tooling, #sceneWrap.touching')) return; // 玩家正在操作時不打擾
    const free = (H.npcLeftOnly ? [true] : [true, false]).filter((l) => !people.some((p) => p.left === l));
    const idle = people.filter((p) => !p.busy);
    if (free.length && (Math.random() < 0.6 || !idle.length)) {
      const used = new Set(people.map((p) => p.c.id));
      const left = free[Math.floor(Math.random() * free.length)];
      const pool = chars.filter((c) => c.id !== me().id && c.kneel && !used.has(c.id) && (!left || c.flip !== false));
      const c = pool[Math.floor(Math.random() * pool.length)]; if (c) place(c, left, true);
    } else if (idle.length) leave(idle[Math.floor(Math.random() * idle.length)]);
  }
  function paint(h) {
    hall = h; clearTimeout(timer); clearTimeout(cycle);
    for (const p of people) clearTimeout(p.t);
    g.innerHTML = ''; people = [];
    const H = halls[h]; if (!H) return;
    const rnd = seedRand(`${dayKey()}|${h}`);
    let n = rnd() < 0.15 ? 0 : rnd() < 0.55 ? 1 : 2; // 大部分時候有 1～2 位
    if (H.npcLeftOnly) n = Math.min(n, 1); // 右邊有東西（太歲殿的光明燈櫃），只坐左邊
    const pool = chars.filter((c) => c.id !== me().id && c.kneel);
    const sides = H.npcLeftOnly ? [0] : rnd() < 0.5 ? [0, 1] : [1, 0];
    for (let i = 0; i < n; i++) {
      const left = sides[i] === 0;
      // 人物原圖都側身朝左：左邊那位要翻過來朝右，才會面向神桌；翻了會穿幫的角色（衣服有字等）只排右邊
      const ok = left ? pool.filter((c) => c.flip !== false) : pool;
      const c = ok[Math.floor(rnd() * ok.length)]; if (!c) break;
      pool.splice(pool.indexOf(c), 1);
      place(c, left);
    }
    if (people.length) timer = setTimeout(() => { const p = people[Math.floor(Math.random() * people.length)]; bubble(p, lineFor(p)); }, 2200);
    cycle = setTimeout(tick, (8 + Math.random() * 10) * 1000); // 進殿後不久就可能有人進出
  }
  function hide(on) { g.style.display = on ? 'none' : ''; }
  return { paint, hide };
}

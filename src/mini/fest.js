// 節慶的 16 個玩法。A 固定、B/C 隨機（沒有 A 的是原本節慶遊戲裡已經直接改好 A，這裡只剩 B/C 當加碼）。
import { art, hasArt, backdrop } from '../fest/core.js';
import { emo } from './factory.js';
import { BRUSH_SVG, BG_FILL, miniUrl, clamp, rand, pick, place, sample, shuffle, book, mi, ai, head, faceOf, blob, bubble, lines, esc, sign, setText, draggable, D, STAR, sayShort } from './kit.js';
import { order, pour, circle, holdMeter, trace, catcher, tapRush, choose, sorter, matchPairs, snap, tapSeq, shake, wobbleTap, shells, guard, chain } from './recipes.js';
const LAMP = `<g transform="translate(0 -12)">${mi('pw-red', 26, 52, '')}</g><g transform="translate(0 22)">${mi('oil-lamp', 46, 35, '<circle r="12" fill="#FFE29A"/>')}</g>`; // 牌位前點一盞小油燈

const say2 = (st, t, who = 'god') => sayShort(st, t, who);
const bg = (id, o = {}) => (st) => st.set(backdrop(id, { over: BG_FILL[id] || '', ...o }));
const faceH = (o, id, r = 30) => head(faceOf(o, id), r);
const FA = (key, w, h, fb) => art(key, w, h, fb);
const kneelOf = (o) => o.me?.kneel || o.me?.face;
const meImg = (o, w = 110, h = 130) => { const k = kneelOf(o); return k ? `<image href="${k}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>` : `<circle cy="-50" r="40" fill="#FFE0B8"/>`; };
const tip = (t, y = 612) => lines(t, 180, y);

/* ====== 初一・插頭香（原遊戲加人潮，這裡是加碼） ====== */
export const touxiang = {
  id: 'touxiang', scene: bg('chunjie', { wall: ['#F2C9A0', '#D8986A'], table: 430, tableColor: ['#B8302A', '#8A2420'] }),
  B(st, o, next) { // 子時鐘聲
    say2(st, '<b>等第一聲鐘響</b>那一瞬間才插！太早會被廟公擋下來。', 'god'); let t0 = 0, fin = false, early = 0;
    st.add(`<g id="bell" transform="translate(180 300)">${mi('bell', 130, 150, `<path d="M-40 20 q0 -60 40 -60 q40 0 40 60z" fill="#E8B84A" stroke="#7A5418" stroke-width="4"/><circle cy="30" r="9" fill="#7A5418"/>`)}</g>${tip('聽到「噹」（鐘擺動）才點一下畫面')}`);
    const go = () => { if (fin) return; t0 = 0; st.later(rand(1400, 3200), () => { if (fin || !st.$('#bell')) return; t0 = performance.now(); st.sfx.bowl?.(); st.$('#bell').setAttribute('transform', 'translate(180 300) rotate(12)'); st.floatText('噹——', 180, 220, STAR); st.later(900, () => { if (!fin && t0 && st.$('#bell')) { st.$('#bell').setAttribute('transform', 'translate(180 300)'); st.floatText('慢了一拍', 180, 250, '#FFD0B0'); go(); } }); }); };
    go();
    const off = st.touch({ down() { if (fin) return; if (!t0) { early++; st.floatText('太早了，廟公把你拉住', 180, 250, '#FFD0B0'); st.sfx.pop(); return; } fin = true; off(); st.burst('star', 180, 300, 20); st.later(500, () => next(`鐘一響就插上香了${early ? `（太早被擋 ${early} 次）` : ''}，廟公：「好時辰！」`)); } });
  },
  C(st, o, next) { // 跟對手搶
    say2(st, '對手也伸手過來了，<b>比誰先把香插進香爐</b>！', 'god'); let fin = false; const spot = [180, 380];
    st.add(`<g transform="translate(${spot[0]} ${spot[1] + 20})"><ellipse rx="60" ry="22" fill="#5A3A20"/></g><g id="rv" transform="translate(30 250)">${faceH(o, pick(['pilgrim', 'ama', 'bajiu']), 28)}<path d="M20 20 l30 20" stroke="#8A5A2B" stroke-width="5"/></g>`);
    const rv = st.$('#rv'); st.tween(3600, (k, e) => { if (!fin) place(rv, 30 + (spot[0] - 60) * e, 250 + (spot[1] - 250 - 40) * e); }, () => { if (!fin) { fin = true; next('對手搶先一步，你排第二，頭香輪不到也沒關係。'); } });
    snap(st, o, { items: [{ svg: `<path d="M-5 0 L-9 -70 M0 0 L0 -74 M5 0 L9 -70" stroke="#9A4A2E" stroke-width="3" stroke-linecap="round"/>`, from: [290, 540], to: spot, r: 36 }], label: '把香拖到香爐，比對手快' }, () => { if (!fin) { fin = true; st.burst('star', 180, 380, 14); next('你比對手快一步，搶到頭香！'); } });
  },
};

/* ====== 初四・冰箱（原遊戲已加指定與隔板，這裡是加碼） ====== */
const DISHES = [['魚', '#E8B05A', 'R'], ['佛跳牆', '#C89AD8', 'R'], ['炒青菜', '#8AB86A', 'L'], ['白切雞', '#E07A5A', 'R'], ['炸年糕', '#E8D05A', 'L'], ['滷肉', '#A8683A', 'R']];
// 剩菜隨機組：新鮮的（留）和吃剩的（丟）混著抽 4 道，至少各一，不跟上次一樣
const FRIDGE_POOL = [
  ['新蒸的魚', 'R', '才放一天，還很新鮮', 'left-fish'], ['剛煮的湯', 'R', '還是熱的、沒酸', 'left-soup'], ['新炒青菜', 'R', '剛炒好的', 'left-veg'], ['滷肉', 'R', '冰一下加熱還能吃', 'left-pork'],
  ['只剩魚骨', 'L', '已經被吃光了', 'leftold-fish'], ['剩一點湯渣', 'L', '放了好幾天', 'leftold-soup'], ['剩幾根菜', 'L', '菜都軟爛了', 'leftold-veg'], ['剩醬汁的滷肉盤', 'L', '肉被吃完了', 'leftold-pork'],
  ['長毛的年糕', 'L', '長出綠色的毛', 'left-cake'], ['吃剩的年糕', 'L', '只剩碎渣', 'leftold-cake'],
];
function fridgeCards() {
  for (let i = 0; i < 20; i++) { const a = sample(FRIDGE_POOL, 4, 'fridge'); if (a.some((x) => x[1] === 'R') && a.some((x) => x[1] === 'L')) return a; }
  return FRIDGE_POOL.slice(0, 4);
}
export const fridge = {
  id: 'fridge', scene: bg('chunjie-home', { wall: ['#F8E1C4', '#EFC9A2'], table: 520 }),
  B(st, o, next) { // 丟還是留
    say2(st, '媽媽和阿嬤意見不一：<b>吃得完的留（右）、放太久的丟（左）</b>。', 'god');
    const cards = fridgeCards().map(([t, d, h, k]) => ({ label: t, dir: d, svg: `<circle r="46" fill="#FFF3D6" stroke="#8A5A2B" stroke-width="3"/><g transform="translate(0 2)">${mi(k, 84, 66, '')}</g>`, hint: h }));
    sorter(st, o, { cards, left: '丟', right: '留' }, (r) => next(r.miss ? `判斷錯了 ${r.miss} 次，媽媽碎念：「放久的別留。」` : '全部判斷對，媽媽和阿嬤都點頭。'));
  },
  C(st, o, next) { say2(st, '每個盒子要配<b>對的蓋子</b>，翻開找一樣顏色的。', 'god'); matchPairs(st, o, { pairs: ['#E8B05A', '#E07A5A', '#8AB86A'].map((c) => `<rect x="-30" y="-20" width="60" height="40" rx="8" fill="${c}" stroke="#4A2A10" stroke-width="3"/>`), label: '翻兩張一樣顏色的盒蓋' }, () => next('盒子都配上蓋子了，剩菜保存得好好的。')); },
};

/* ====== 初五・點鞭炮（原遊戲加啞炮與跑開，這裡是加碼） ====== */
export const bianpao = {
  id: 'bianpao', scene: bg('chunjie-kaigong', { wall: ['#F6D2A4', '#E8AC72'], table: 520 }),
  B(st, o, next) { say2(st, '鞭炮響的時候，<b>用手指按住旁邊黃色的「按住」框不放</b>，就是在摀耳朵。聲音停了才能放開。', 'god'); guard(st, o, { x: 150, y: 380, svg: `<g transform="scale(1.4)">${faceH(o, o.me?.id || 'shades', 36)}</g>`, gusts: 3, dur: 1800, label: '爆竹聲來了，手指按住黃色框不放' }, (r) => next(r.hurt < .5 ? '耳朵保護得好好的。' : '有點被嚇到，耳朵嗡嗡響。')); },
  C(st, o, next) { say2(st, '放完要<b>撿地上沒炸開的好運紅紙</b>。', 'god'); tapRush(st, o, { n: 9, need: 6, life: 2000, gap: 480, area: [40, 300, 320, 520], svg: () => `<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#E0443E" stroke="#8A1A10" stroke-width="2" transform="rotate(${rand(-30, 30)})"/>`, label: '點紅紙把它撿起來' }, (r) => next(r.hit >= 6 ? `撿了 ${r.hit} 張好運紅紙，收進口袋討個吉利。` : `撿了 ${r.hit} 張紅紙。`)); },
};

/* ====== 天公生・擺頂桌（原遊戲家人輪流遞東西，這裡是加碼） ====== */
export const dingzhuo = {
  id: 'dingzhuo', scene: bg('tiangong', { wall: ['#3A2A50', '#6A3A40'], table: 470, tableColor: ['#8A3020', '#5A2014'] }),
  B(st, o, next) { say2(st, '天公點名檢查：<b>五果六齋少了哪一樣</b>？補上。', 'god'); const all = [['橘子', '🍊'], ['蘋果', '🍎'], ['香蕉', '🍌'], ['鳳梨', '🍍'], ['香菇', '🍄']]; const miss = pick(all); const others = shuffle(all.filter((x) => x !== miss)).slice(0, 2); choose(st, o, { q: `供桌上有：${all.filter((x) => x !== miss).map((x) => x[0]).join('、')}\n少了哪一樣？`, qy: 150, opts: shuffle([miss, ...others]).map((x) => ({ k: x[0], label: x[0], svg: emo(x[1], 40), ok: x === miss, hint: '這個已經有了' })) }, () => next('補齊了，天公滿意地點名：「五果六齋，一樣不少。」')); },
  C(st, o, next) { say2(st, '甘蔗要用<b>紅線在中間繞圈綁緊</b>。', 'god'); circle(st, o, { cx: 180, cy: 360, turns: 2, hint: 60, svg: art('tg-cane', 70, 230, '<rect x="-8" y="-110" width="16" height="220" rx="5" fill="#7A3A5A"/>'), grow: .02 }, () => next('紅線繞好了，甘蔗穩穩立在桌腳。')); },
};

/* ====== 元宵・蜂炮穿護具（原遊戲加拖鞋短褲陷阱，這裡是加碼） ====== */
export const hujv = {
  id: 'hujv', scene: bg('fengpao', { wall: ['#0E0E2A', '#3A1A30'], table: 600 }),
  B(st, o, next) { say2(st, '幫朋友檢查：他哪裡<b>沒穿好</b>？點出來。', 'god'); const miss = pick([['安全帽', '頭'], ['毛巾', '脖子'], ['手套', '手']]); choose(st, o, { q: `朋友戴好安全帽、穿厚外套……\n但是${miss[1]}好像少了東西？`, qy: 150, opts: [['安全帽', '頭', 'fp-helmet'], ['毛巾', '脖子', 'fp-towel'], ['手套', '手', 'fp-gloves']].map((x) => ({ k: x[0], label: x[1], svg: art(x[2], 46, 46, ''), ok: x[0] === miss[0], hint: '這裡他有穿好' })) }, () => next(`${miss[0]}沒戴好，補上去了，朋友拍拍你的肩。`)); },
  C(st, o, next) { say2(st, '毛巾要<b>左右交叉綁在脖子上</b>：在脖子旁邊畫圈。', 'god'); circle(st, o, { cx: 180, cy: 360, turns: 1.5, hint: 92, label: '手指在黃色虛線圈上畫圈圈', svg: `<g transform="scale(1.1)">${faceH(o, o.me?.id || 'shades', 36)}</g>`, grow: .02 }, () => next('毛巾交叉綁好，脖子包得緊緊。')); },
};

/* ====== 媽祖生・擺香案：跟鄰居比香案 ====== */
const THEMES = [{ t: '媽祖今天想喝茶', k: 'tea' }, { t: '媽祖今天想賞花', k: 'flowers' }, { t: '媽祖今天想吃水果', k: 'fruit' }, { t: '媽祖今天想吃糕餅', k: 'cakes' }];
const NAMEOF = { tea: '清茶', flowers: '鮮花', fruit: '水果', cakes: '糕餅' };
export const xiangan = {
  id: 'xiangan', scene: bg('mazu', { wall: ['#F6D8B0', '#E8B880'], table: 480 }),
  A(st, o, next) {
    const th = pick(THEMES), nb = shuffle(Object.keys(NAMEOF));
    st.add([[70, 330], [290, 330]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g transform="translate(0 6)">${mi('stand-wood', 130, 110, '<rect x="-50" y="0" width="100" height="40" rx="6" fill="#B5703A" stroke="#6B3A18" stroke-width="3"/>')}</g><g transform="translate(0 -14)">${ai(`offer/${nb[i] === 'tea' ? 'tea' : nb[i]}`, 50, 50, blob('#C9822C', ''))}</g>${lines(i ? '右鄰' : '左鄰', 0, 62, { cls: 'fest-tip' })}</g>`).join(''));
    say2(st, `廟公提示：<b>${th.t}</b>。把對的東西擺到中間的香案，神轎經過時擺得越對，媽祖停駕的機會越高。`, 'temple');
    order(st, o, { targets: [{ id: 0, x: 180, y: 420, r: 90, svg: `<g transform="translate(0 28)">${mi('altar-red', 190, 150, '<rect x="-70" y="-28" width="140" height="50" rx="8" fill="#C8462E" stroke="#6B3A18" stroke-width="3"/>')}</g>` }], asks: [{ t: 0, text: th.t, ok: [th.k], bx: 180, by: 150, w: 190, thanks: '擺對了！' }], pool: Object.keys(NAMEOF).map((k) => ({ k, name: NAMEOF[k], svg: ai(`offer/${k}`, 62, 62, blob('#C9822C', '')), w: 62 })), trayY: 570, hint: '把神明想要的供品，拖到紅桌上', wrong: (it) => `廟公搖頭：「${th.t}，不是${NAMEOF[it.k]}。」` }, () => { book(o, 'xiangan', th.k); next(`你的香案擺得最對，神轎經過時，媽祖點頭停了一下。`); });
  },
  B(st, o, next) { say2(st, '神轎走到你家門口那一刻，<b>點香、放鞭炮</b>！', 'god'); wobbleTap(st, o, { svg: art('mz-sedan', 150, 120, blob('#C8462E', '轎')), oy: 380, arc: 50, grow: .35, amp: 120, speed: 1, top: 320, bottom: 500, label: '神轎走到中間（你家門口）時點一下' }, (r) => next(r.avg > .55 ? '剛好在門口點香，鞭炮一響，媽祖笑了。' : '慢了半拍，不過心意到了。')); },
  C(st, o, next) { say2(st, '鄰居的小孩來偷拿水果，<b>輕點他的手</b>。', 'god'); tapRush(st, o, { n: 6, need: 5, life: 1300, gap: 800, area: [60, 300, 300, 440], svg: () => `<g>${mi('kid-hand-' + (1 + Math.floor(Math.random() * 3)), 46, 48, '<path d="M18 18 l26 12" stroke="#E8B88A" stroke-width="8" stroke-linecap="round"/>').replace('x="-23" y="-24"', 'x="12" y="2"')}${faceH(o, 'kid', 22)}</g>`, label: '點小孩的手' }, (r) => next(r.hit >= 5 ? '水果都守住了，小孩吐吐舌頭。' : '被偷走一顆，媽祖笑說：「小孩子嘛。」')); },
};

/* ====== 普渡・好兄弟點單 ====== */
export const pudu = {
  id: 'pudu', scene: bg('zhongyuan', { wall: ['#D8D4CC', '#B8B0A4'], table: 400, tableColor: ['#B8A07A', '#8A7650'] }),
  A(st, o, next) {
    const FOOD = { 'pudu-noodle': ['泡麵', '#E8B05A'], 'pudu-beer': ['啤酒', '#F3C64A'], 'pudu-cookie': ['餅乾', '#C89A5A'] }, gk = Object.keys(FOOD), xs = [64, 180, 296], gh = ['a', 'b', 'c'];
    const want = shuffle(gk), far = Math.floor(Math.random() * 3);
    say2(st, '三位可愛的好兄弟飄來了，頭上泡泡是想吃的。<b>拖到他面前</b>。遠道來的那位還要準備<b>臉盆毛巾</b>。', 'temple');
    const asks = [];
    xs.forEach((x, i) => { asks.push({ t: i, text: `我要${FOOD[want[i]][0]}`, ok: [want[i]], bx: x, by: 190, w: 104, thanks: '謝謝！' }); if (i === far) asks.push({ t: i, text: '遠道來，要洗臉', ok: ['basin'], bx: x, by: 245, w: 112, thanks: '舒服！' }); });
    order(st, o, { targets: xs.map((x, i) => ({ id: i, x, y: 340, r: 62, svg: art(`zy-ghost-${gh[i]}`, 80, 80, '<circle r="30" fill="#E8E4FF" opacity=".8"/>') })), asks, pool: [...gk.map((k) => ({ k, name: FOOD[k][0], svg: mi(k, 54, 54, blob(FOOD[k][1], FOOD[k][0][0])), w: 54 })), { k: 'basin', name: '臉盆', svg: art('zy-basin', 62, 50, blob('#7FB8D8', '盆')), w: 60 }], trayY: 570, wrong: () => '不是我想要的啦～' }, () => {
      say2(st, '每份供品都要<b>插一炷香</b>：點一下供品。', 'temple');
      tapSeq(st, o, { items: [{ label: '插香①' }, { label: '插香②' }, { label: '插香③' }], pos: [[70, 470], [180, 470], [290, 470]], label: '依序點每份供品插香', hint: '照順序，從左到右' }, () => { book(o, 'pudu', want.join('+')); next('供品擺好、香也插了，好兄弟們鞠躬飄走，笑得很開心。'); });
    });
  },
  B(st, o, next) { say2(st, '好兄弟靠近時，<b>不能叫他的名字</b>。', 'god'); choose(st, o, { q: '好兄弟飄過來，你要怎麼稱呼他？', qy: 150, opts: [{ k: 1, label: '好兄弟', ok: true, say: '禮貌又安全。' }, { k: 2, label: '喊他的名字', hint: '不能叫名字！' }, { k: 3, label: '小鬼！', hint: '這樣不禮貌' }] }, () => next('稱呼「好兄弟」，他點點頭飄走了。')); },
  C(st, o, next) { say2(st, '每份供品<b>插一炷香</b>，數對再拜。', 'god'); const n = 3 + Math.floor(Math.random() * 2); choose(st, o, { q: `桌上有 ${n} 份供品，\n要準備幾炷香？`, qy: 150, opts: [n - 1, n, n + 1].map((v) => ({ k: v, label: `${v} 炷`, ok: v === n, hint: '每份供品一炷，再數一次' })) }, () => next(`${n} 份供品、${n} 炷香，剛剛好。`)); },
};

/* ====== 端午・打午時水 ====== */
export const wushui = {
  id: 'wushui', scene: bg('duanwu', { wall: ['#CFE8F0', '#F4E2B8'], table: 440, tableColor: ['#C9A06A', '#9C744A'] }),
  A(st, o, next) {
    let phase = 'wait', sx = 40, t0 = performance.now(), pulls = 0, water = 1, lastT = 0, last = '', fin = false; const NEED = 10;
    st.add(`<path d="M40 300 Q180 80 320 300" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="4 8" opacity=".6"/><line x1="180" y1="70" x2="180" y2="110" stroke="#E0443E" stroke-width="4"/><text x="180" y="62" text-anchor="middle" class="fest-tip" fill="#E0443E">正午</text><circle id="sun" r="20" fill="#FFD84A" stroke="#E8A020" stroke-width="4"/>
      <g transform="translate(180 455)">${mi('well', 190, 210, '<ellipse rx="70" ry="18" fill="#6A6A6A"/><path d="M-60 0 v-50 h120 v50" fill="#8A8A8A" stroke="#4A4A4A" stroke-width="4"/>')}</g><g id="rope"><line id="rp" x1="180" y1="330" x2="180" y2="420" stroke="#8A6A3A" stroke-width="4"/><g id="bk" transform="translate(180 440)">${art('dw-bucket', 54, 54, '<rect x="-20" y="-20" width="40" height="40" fill="#8A5A2B" stroke="#4A2A10" stroke-width="3"/>')}</g></g>${sign('wc', '等正午…', 150)}${tip('太陽走到「正午」紅線時，點一下放下水桶')}`);
    say2(st, '午時水要在<b>正午那一刻</b>才打。看著太陽走到頭頂的紅線，<b>點一下</b>放下水桶；再<b>左右兩邊輪流點</b>把水桶拉上來，拉太快水會灑。', 'temple');
    const sun = st.$('#sun'); const lp = (t) => { if (!st.alive || fin) return; if (phase === 'wait') { const k = ((t - t0) / 6500) % 1; const x = 40 + 280 * k, y = 300 - Math.sin(k * Math.PI) * 220 + 0; sx = x; place(sun, x, y); } requestAnimationFrame(lp); }; requestAnimationFrame(lp);
    const off = st.touch({ down(p) { if (fin) return;
      if (phase === 'wait') { if (Math.abs(sx - 180) < 34) { phase = 'drop'; st.sfx.pop(); setText(st, 'wc', '拉！左右輪流點'); st.tween(500, (k, e) => place(st.$('#bk'), 180, 440 + e * 60), () => { phase = 'pull'; }); } else { st.floatText(sx < 180 ? '太陽還沒到頭頂' : '過了正午，再等下一輪', 180, 250, '#FFD0B0'); } return; }
      if (phase === 'pull') { const side = p.x < 180 ? 'L' : 'R', now = performance.now(); if (side === last) { st.floatText('左右輪流點！', 180, 250, '#FFD0B0'); return; } if (now - lastT < 260) { water = Math.max(.4, water - .1); st.floatText('灑出來了', 180, 280, '#FFD0B0'); } last = side; lastT = now; pulls++; st.sfx.pop(); place(st.$('#bk'), 180, 500 - pulls / NEED * 150); setText(st, 'wc', `${pulls} / ${NEED}`); if (pulls >= NEED) { fin = true; off(); st.burst('star', 180, 330, 16); st.later(600, () => next(water > .8 ? '午時水打滿了，夠洗臉、還能裝瓶，據說整年平安。' : '午時水打上來了，灑了一些，洗臉還夠。')); } } } });
    st.buttons([{ label: '放桶', on: () => { if (phase === 'wait' && Math.abs(sx - 180) < 34) { phase = 'drop'; setText(st, 'wc', '拉！左右輪流點'); st.tween(500, (k, e) => place(st.$('#bk'), 180, 440 + e * 60), () => { phase = 'pull'; }); } else if (phase === 'wait') st.floatText('還沒到正午', 180, 250, '#FFD0B0'); } }]);
  },
  B(st, o, next) { say2(st, '打上來的午時水要<b>潑臉、擦門口</b>，兩步驟。', 'god'); tapSeq(st, o, { items: [{ label: '潑臉' }, { label: '擦門口' }], pos: [[110, 450], [250, 450]], label: '先潑臉，再擦門口' }, () => next('洗了臉、擦了門口，一整年都清清爽爽。')); },
  C(st, o, next) { say2(st, '倒進小瓶<b>分給家人</b>，倒到剛好。', 'god'); pour(st, o, { x: 180, y: 470, cupW: 44, cupH: 62, target: .8, tol: .12, rate: .4, color: '#8AC8E8', goal: '剛好', itemSvg: art('dw-bucket', 64, 64, blob('#8A5A2B', '桶')), itemHome: [290, 560] }, () => next('一瓶一瓶分給家人，大家都有午時水。')); },
};

/* ====== 端午・立蛋掛香包（原遊戲已有扶蛋，這裡是加碼） ====== */
export const lidan = {
  id: 'lidan', scene: bg('duanwu', { wall: ['#CFE8F0', '#F4E2B8'], table: 440 }),
  B(st, o, next) { const FAM = [['爸爸', '艾草味', 'dad'], ['媽媽', '花香', 'mom'], ['阿嬤', '薄荷味', 'ama']]; const f = pick(FAM); say2(st, `${f[0]}說：「我喜歡<b>${f[1]}</b>的香包」。挑對的給${f[0]}。`, 'god'); choose(st, o, { q: `${f[0]}喜歡${f[1]}，選哪個？`, qy: 150, opts: FAM.map((x) => ({ k: x[1], label: x[1], svg: art('dw-sachet', 36, 54, '<rect x="-16" y="-20" width="32" height="40" fill="#E0443E"/>'), ok: x[1] === f[1], hint: `${f[0]}不是喜歡這個` })) }, () => next(`${f[0]}收到喜歡的香包，開心地掛在腰上。`)); },
  C(st, o, next) { say2(st, '全家比賽！<b>你立一顆、爸爸立一顆</b>，看誰先立好。', 'god'); st.add(`<g transform="translate(60 330)">${faceH(o, 'dad', 26)}<text y="48" text-anchor="middle" class="fest-tip">爸爸</text></g>`); wobbleTap(st, o, { svg: `<g transform="translate(0 400)">${art('dw-egg', 54, 72, blob('#FFF8EE', ''))}</g>`, rounds: 2, speed: 1.4, amp: 100, top: 340, bottom: 470, label: '蛋走到正中間時點一下，立起來！' }, (r) => next(r.avg > .6 ? '你比爸爸先立好，全家鼓掌。' : '爸爸先立好了，你下次加油。')); },
};

/* ====== 送神・燒甲馬：先餵馬再送 ====== */
export const jiama = {
  id: 'jiama', scene: bg('songshen', { wall: ['#EFD8B8', '#D9B48A'], table: 420 }),
  A(st, o, next) {
    const n = 1 + Math.floor(Math.random() * 3), xs = n === 1 ? [180] : n === 2 ? [110, 250] : [60, 180, 300];
    say2(st, `灶君要騎紙馬上天。先給<b>${n} 匹馬</b>準備<b>草料和清水</b>，馬吃飽才送進金爐。`, 'temple');
    const asks = []; xs.forEach((x, i) => { asks.push({ t: i, text: '草料', ok: ['hay'], bx: x - 36, by: 190, w: 70, thanks: '好吃' }); asks.push({ t: i, text: '清水', ok: ['water'], bx: x + 36, by: 190, w: 70, thanks: '好渴' }); });
    order(st, o, { targets: xs.map((x, i) => ({ id: i, x, y: 330, r: 56, svg: art('ss-horse', 100, 88, '<ellipse rx="40" ry="26" fill="#C8A060"/>') })), asks, pool: [{ k: 'hay', name: '草料', svg: mi('hay', 60, 60, blob('#C8B050', '草')), w: 60 }, { k: 'water', name: '清水', svg: mi('water-bowl', 60, 50, blob('#7FB8D8', '水')), w: 60 }, { k: 'rock', name: '石頭', svg: mi('rock', 60, 60, blob('#8A8A8A', '石')), w: 60 }, { k: 'tire', name: '輪胎', svg: mi('tire', 60, 60, blob('#3A3A3A', '胎')), w: 60 }], trayY: 570, wrong: (it) => it.k === 'rock' ? '馬不吃石頭啦' : '這個不能給馬吃' }, () => {
      say2(st, '馬吃飽了。把<b>金爐的火搧到剛好</b>：按住搧，太大紙灰亂飛、太小燒不完。', 'temple');
      st.add(`<g id="fireG" transform="translate(180 500)"><path d="M-50 0h100l-12 34h-76z" fill="#B8892E" stroke="#7A5418" stroke-width="3"/><ellipse rx="50" ry="12" fill="#3A2A1A"/><path id="flm" d="M-20 -6 q10 -50 20 -64 q10 14 20 64z" fill="#FF9A2A" opacity=".9" transform="scale(.4)"/></g>`);
      holdMeter(st, o, { zone: [.45, .7], speed: .4, y: 570, label: '按住搧火，到綠色放手', onTick: (v) => st.$('#flm')?.setAttribute('transform', `scale(${.4 + v * 1.4})`), onMiss: (v, _L, z) => say2(st, z.early ? '火太小，紙還沒燒完。' : '火太大，紙灰亂飛！', 'god') }, () => { book(o, 'jiama', String(n)); st.burst('spark', 180, 470, 18, { color: '#FF8A2A' }); next(`${n} 匹馬都吃飽喝足，燒成煙騰雲上天，灶君騎著馬走了。`); });
    });
  },
  B(st, o, next) { say2(st, '紙馬要<b>馬頭朝上</b>擺好再燒。', 'god'); const hs = (c) => art('ss-jiama', 70, 100, `<rect x="-30" y="-44" width="60" height="88" fill="${c}"/>`); snap(st, o, { items: [[70, '#E8B84A'], [180, '#E07A5A'], [290, '#8AB86A']].map(([x, c], i) => ({ svg: hs(c), from: [x, 540], to: [x, 380], r: 36 })), label: '把紙馬拖到虛線框，馬頭朝上' }, () => next('三匹紙馬頭朝上，排得整整齊齊。')); },
  C(st, o, next) { const C = [['紅色的馬', '#E0443E'], ['黃色的馬', '#F3C64A'], ['綠色的馬', '#6BCB77']], c = pick(C); say2(st, `灶君說：「我要<b>${c[0]}</b>騎。」`, 'god'); choose(st, o, { q: `灶君點馬：${c[0]}`, qy: 150, opts: C.map((x) => ({ k: x[0], label: x[0], svg: `<ellipse rx="26" ry="18" fill="${x[1]}" stroke="#4A2A10" stroke-width="3"/>`, ok: x === c, hint: '灶君搖搖頭：不是這匹' })) }, () => next(`${c[0]}送到，灶君滿意地翻身上馬。`)); },
};

/* ====== 送神・大掃除：移開家具找霉運蟲 ====== */
const FURK = { 椅子: 'furn-chair', 桌布: 'furn-cloth', 箱子: 'furn-box', 盆栽: 'furn-plant' };
export const bugs = {
  id: 'bugs', scene: bg('songshen', { wall: ['#EFD8B8', '#D9B48A'], table: 420 }),
  A(st, o, next) {
    const FUR = shuffle([['椅子', '#A8683A', 60, 70], ['桌布', '#E8D8B0', 90, 50], ['箱子', '#8A6A3A', 70, 60], ['盆栽', '#6BAA55', 56, 76]]).slice(0, 3 + Math.floor(Math.random() * 2));
    const XS = [60, 140, 220, 290], YS = 400; const bugsL = []; let swept = 0, fin = false;
    say2(st, '霉運蟲躲在家具後面！先<b>把家具拖開</b>找到牠，再拿<b>掃把</b>把牠掃出門（直接點蟲也可以）。', 'temple');
    st.add(`${sign('bc', `0 / ${FUR.length}`, 120)}<rect x="300" y="330" width="52" height="190" rx="4" fill="#6B3A18" opacity=".6"/><text x="326" y="320" text-anchor="middle" class="fest-tip">門口</text>${tip('拖開家具，再用掃把掃蟲到門口')}`);
    const sweepOne = (b) => {
      if (b.gone || !b.shown) return; b.gone = true; swept++; st.sfx.pop(); setText(st, 'bc', `${swept} / ${FUR.length}`); st.burst('smoke', b.x, b.y, 6); b.el.style.pointerEvents = 'none';
      st.tween(500, (k) => place(b.el, b.x + (326 - b.x) * k, b.y + 30 * k, 1 - k * .5), () => b.el.remove());
      if (swept >= FUR.length && !fin) { fin = true; st.buttons([]); st.later(700, () => next('房間掃得乾乾淨淨，霉運蟲全被趕出門。')); }
    };
    // 先放家具，再放蟲：蟲一定畫在家具上面，家具被拖到哪裡都不會把已經找到的蟲蓋住
    FUR.forEach(([nm, c, w, h], i) => {
      const x = XS[i];
      draggable(st, { id: `f${i}`, x, y: YS, svg: miniUrl(FURK[nm]) ? `<image href="${miniUrl(FURK[nm])}" x="${-w * .75}" y="${-h * 1.5}" width="${w * 1.5}" height="${h * 1.5}" preserveAspectRatio="xMidYMax meet"/>` : `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="#4A2A10" stroke-width="3"/><text y="${-h / 2 + 6}" text-anchor="middle" font-size="14" font-weight="800" fill="#4A2A10">${nm}</text>`, hit: 34 }, { onDrop(it, px, py, el) { const b = bugsL[i]; if (D([px, py], [x, YS]) > 30) { place(el, px, py, 1); if (!b.shown) { b.shown = true; b.el.setAttribute('opacity', '1'); b.el.style.pointerEvents = 'auto'; st.sfx.pop(); st.floatText('有蟲！', x, YS - 70, '#FFD0B0'); } return true; } return false; } });
    });
    FUR.forEach((_, i) => {
      const x = XS[i];
      const bug = st.add(`<g class="fest-hit" data-nograb transform="translate(${x} ${YS - 10})" opacity="0" style="pointer-events:none"><circle r="30" fill="#fff" opacity=".001"/>${art(`ss-bug-${pick(['a', 'b', 'c'])}`, 50, 50, '<circle r="20" fill="#777"/>')}</g>`);
      const b = { el: bug, x, y: YS - 10, shown: false, gone: false }; bugsL.push(b);
      bug.addEventListener('pointerdown', (e) => { e.stopPropagation(); sweepOne(b); });
    });
    const brm = draggable(st, { id: 'brm', x: 300, y: 560, svg: art('ss-duster', 60, 90, '<rect x="-4" y="-60" width="8" height="90" fill="#8A5A2B"/><path d="M-26 30 h52 l-6 28 h-40z" fill="#D8B070" stroke="#6B3A18" stroke-width="3"/>'), hit: 56 }, {
      onMove(_, x, y) { place(brm, x, y, 1.05); for (const b of bugsL) if (b.shown && !b.gone && D([x, y + 24], [b.x, b.y]) < 52) sweepOne(b); }, onDrop() { return true; } });
    st.buttons([{ label: '全部掃出去', on: () => { if (fin) return; fin = true; next('房間掃得乾乾淨淨，霉運蟲全被趕出門。'); } }]);
  },
  B(st, o, next) { say2(st, '每隻蟲代表一個壞習慣，<b>找出來掃掉</b>。', 'god'); const hb = shuffle(['拖延', '熬夜', '亂花錢', '愛生氣', '滑手機']).slice(0, 4); let got = 0; st.add(`${sign('bc2', `0 / ${hb.length}`, 130)}`); hb.forEach((t, i) => { const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${70 + (i % 2) * 220} ${260 + Math.floor(i / 2) * 130})"><circle r="40" fill="#FFF3D6" stroke="#8A5A2B" stroke-width="3"/>${art('ss-bug-a', 44, 44, '<circle r="16" fill="#777"/>')}<text y="62" text-anchor="middle" class="fest-tip">${t}</text></g>`); el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (el.dataset.d) return; el.dataset.d = 1; got++; el.setAttribute('opacity', '.3'); st.burst('smoke', 70 + (i % 2) * 220, 260 + Math.floor(i / 2) * 130, 6); st.sfx.pop(); setText(st, 'bc2', `${got} / ${hb.length}`); if (got >= hb.length) st.later(500, () => next(`${hb.join('、')}，這些壞習慣都掃掉了。`)); }); }); },
  // 分開 add：st.add 只回最後一個元素，以前點擊綁到分數字上，蟲點不到
  C(st, o, next) { say2(st, '最大的一隻<b>要連掃三下</b>才掃得走！', 'god'); let n = 0; const big = st.add(`<g class="fest-hit" data-nograb transform="translate(180 380)">${art('ss-bug-b', 140, 140, '<circle r="56" fill="#777"/>')}</g>`); st.add(sign('bc3', '0 / 3', 150));  big.addEventListener('pointerdown', (e) => { e.stopPropagation(); n++; st.sfx.pop(); st.burst('smoke', 180, 380, 8); setText(st, 'bc3', `${n} / 3`); big.setAttribute('transform', `translate(${180 + (n % 2 ? 12 : -12)} 380) scale(${1 - n * .1})`); if (n >= 3) { big.remove(); st.later(400, () => next('最大的霉運蟲被連掃三下掃走了。')); } }); },
};

/* ====== 天公生・三跪九叩（跟著阿公做） ====== */
export const kowtow = {
  id: 'kowtow', scene: bg('tiangong', { wall: ['#3A2A50', '#6A3A40'], table: 470, tableColor: ['#8A3020', '#5A2014'] }),
  A(st, o, next) {
    const SEQ = []; for (let r = 0; r < 3; r++) SEQ.push('k', 'b', 'b', 'b', 'u'); // 跪、叩、起
    const NAME = { k: '跪（往下滑）', b: '叩（點一下）', u: '起（往上滑）' }; let i = 0, wrong = 0, retried = false, win = false, want = null, fake = false, resolved = true, t0 = 0, dead = false;
    st.add(`<g id="elder" transform="translate(78 592)">${(() => { const k = o.chars?.byId?.('agong')?.kneel; return k ? `<image href="${k}" x="-60" y="-140" width="120" height="140" preserveAspectRatio="xMidYMax meet"/>` : faceH(o, 'agong', 40); })()}</g><g id="me" transform="translate(180 560)">${meImg(o, 120, 130)}</g><g id="cue">${bubble(180, 120, '', { w: 190 })}</g>${tip('阿公示範什麼，你就做什麼；聽到鼓聲但阿公沒動就不要動')}`);
    st.progress?.(0, SEQ.length);
    say2(st, '跟著阿公做三跪九叩：<b>往下滑＝跪、點一下＝叩頭、往上滑＝起身</b>。鼓聲忽快忽慢，還有<b>假拍</b>（阿公沒動就不要動）。', 'temple');
    const cue = (t) => { st.$('#cue').innerHTML = bubble(180, 120, t, { w: 200 }); }; const me = st.$('#me');
    const move = (k) => { if (k === 'k') place(me, 180, 590, 1, 0); else if (k === 'b') st.tween(250, (q) => place(me, 180, 590 + Math.sin(q * Math.PI) * 14)); else place(me, 180, 560); };
    const judge = (a) => { if (resolved) { if (fake || !want) { wrong++; st.floatText('阿公回頭看你', 180, 300, '#FFD0B0'); } return; } resolved = true; if (a === want) { move(a); st.sfx.pop(); st.floatText(want === 'b' ? '叩！' : want === 'k' ? '跪' : '起身', 180, 300, STAR); st.burst('spark', 180, 520, 5); i++; st.progress?.(i, SEQ.length); st.later(rand(380, 600), step); } else { wrong++; st.floatText('阿公回頭看你一眼', 180, 300, '#FFD0B0'); resolved = true; st.later(500, step); } };
    function step() {
      if (dead) return; if (i >= SEQ.length && wrong > 5 && !retried) { retried = true; i = 0; wrong = 0; st.progress?.(0, SEQ.length); st.floatText('做太亂了，阿公叫你重來一次', 180, 300, '#FFD0B0'); say2(st, '阿公搖搖頭：「再來一次，<b>跟著鼓聲</b>。」', 'temple'); st.later(1200, step); return; }
      if (dead) return; if (i >= SEQ.length) { dead = true; st.buttons([]); st.burst('star', 180, 250, 26); return next(wrong <= 1 ? '九叩做完，整整齊齊，天空亮起來了，天公笑了。' : `九叩做完（${wrong} 次跟錯），天空亮了一下，天公說：「誠心最重要。」`); }
      if (!fake && Math.random() < .2 && i > 1) { fake = true; want = null; resolved = false; cue('咚咚咚（假拍）'); st.sfx.knock?.(); st.later(1100, () => { fake = false; resolved = true; step(); }); return; }
      fake = false; want = SEQ[i]; resolved = false; cue(NAME[want]); st.sfx.knock?.(); const tm = rand(1500, 2300); const my = i; st.later(tm, () => { if (!resolved && i === my) { resolved = true; wrong++; st.floatText('慢了', 180, 300, '#FFD0B0'); i++; st.progress?.(i, SEQ.length); step(); } });
    }
    let sy = 0, sx = 0, mt = 0; st.touch({ down(p) { sy = p.y; sx = p.x; mt = performance.now(); }, up(p) { const dy = p.y - sy; judge(dy > 40 ? 'k' : dy < -40 ? 'u' : 'b'); } });
    st.buttons([{ label: '跪', on: () => judge('k') }, { label: '叩', primary: true, on: () => judge('b') }, { label: '起', on: () => judge('u') }]);
    st.later(1400, step);
  },
  B(st, o, next) { say2(st, '手上捧著香，叩頭時<b>香不能倒</b>：按住不放，到綠色才放手。', 'god'); holdMeter(st, o, { zone: [.82, 1], speed: .22, svg: `<path d="M-6 0 L-9 -70 M0 0 L0 -74 M6 0 L9 -70" stroke="#9A4A2E" stroke-width="4" stroke-linecap="round"/>`, oy: 440, label: '捧好香，按住不放，到綠色才放手', onTick: (v) => st.$('#hmobj')?.setAttribute('transform', `translate(${180 + Math.sin(v * 60) * (3 + v * 2)} 440)`) }, () => next('香捧得穩穩的，一點都沒倒。')); },
  C(st, o, next) { say2(st, '<b>子時鐘聲快響完了</b>，在時間內快點叩完！', 'god'); tapRush(st, o, { n: 9, need: 7, life: 1500, gap: 520, area: [60, 300, 300, 480], svg: () => `<circle r="22" fill="#E8B84A" stroke="#7A5418" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#7A3A10">叩</text>`, label: '快點叩！' }, (r) => next(r.hit >= 7 ? '子時鐘聲內，九叩都完成了。' : `鐘聲響完時叩了 ${r.hit} 下，心意到了。`)); },
};

/* ====== 七夕・做十六歲：配合大人抬亭 ====== */
// 衣服剪影：長袍（長、立領）、襯衫（領子＋釦子）、洋裝（腰身＋裙擺）
const CLOTH = (k, c) => ({
  長袍: `<path d="M-9 -26 L9 -26 L12 -20 L24 -12 L20 4 L14 0 L16 28 L-16 28 L-14 0 L-20 4 L-24 -12 L-12 -20z" fill="${c}" stroke="#4A2A10" stroke-width="3" stroke-linejoin="round"/><path d="M0 -26 V28" stroke="#4A2A10" stroke-width="2" opacity=".5"/><circle cx="0" cy="-8" r="2.4" fill="#F3C64A"/><circle cx="0" cy="4" r="2.4" fill="#F3C64A"/>`,
  襯衫: `<path d="M-8 -24 L-3 -18 L0 -22 L3 -18 L8 -24 L22 -14 L18 -2 L12 -6 L12 22 L-12 22 L-12 -6 L-18 -2 L-22 -14z" fill="${c}" stroke="#4A2A10" stroke-width="3" stroke-linejoin="round"/><path d="M0 -20 V22" stroke="#4A2A10" stroke-width="1.6" opacity=".5"/><circle cx="0" cy="-8" r="1.8" fill="#4A2A10"/><circle cx="0" cy="2" r="1.8" fill="#4A2A10"/><circle cx="0" cy="12" r="1.8" fill="#4A2A10"/>`,
  洋裝: `<path d="M-7 -26 L-3 -20 H3 L7 -26 L12 -22 L10 -8 L22 28 H-22 L-10 -8 L-12 -22z" fill="${c}" stroke="#4A2A10" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -8 H10" stroke="#C8382E" stroke-width="3"/><circle cx="0" cy="-8" r="3" fill="#C8382E"/>`,
})[k];
export const zuoshiliu = {
  id: 'zuoshiliu', scene: bg('qixi', { wall: ['#14143A', '#3A2A5A'], table: 645 }),
  A(st, o, next) {
    let passes = 0, x = 40, dir = 1, pressed = false, bump = 0, lowT = 0, last = 0, fin = false, sp = rand(2.2, 3.2); const Y = 520;
    st.add(`<g id="ting" transform="translate(180 360)"><g>${art('qx-ting', 300, 267, '<rect x="-120" y="-100" width="240" height="200" fill="#D8483A"/>')}</g></g><g id="pav" transform="translate(0 0)"></g>
      <g id="me" transform="translate(40 ${Y})">${meImg(o, 80, 100)}</g>${sign('zc', '鑽 0 / 3 次', 130)}<g id="ztip">${tip('亭子抬高（綠色）時按住畫面鑽過去，放開就停下', 168)}</g>`);
    say2(st, '七娘媽亭由兩位大人抬著，會<b>忽高忽低</b>。亭子抬高時<b>按住鑽過去</b>，放開就停；太早會撞到頭。三次鑽完，爸媽給紅包。', 'temple');
    const me = st.$('#me'), pav = st.$('#pav'); st.add(`<g id="bar"><rect id="hbar" x="60" y="440" width="240" height="8" rx="4" fill="#FFE29A" opacity=".8"/></g>`);
    const lp = (t) => { if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; const h = Math.sin(t / 1000 * sp), clear = h < -.1; st.$('#hbar').setAttribute('y', 400 + h * 40); st.$('#ting').setAttribute('transform', `translate(180 ${360 + h * 40})`); st.$('#hbar').setAttribute('fill', clear ? '#6BCB77' : '#E0443E');
      if (pressed) { x += dir * 120 * dt; place(me, x, Y); const inT = x > 130 && x < 230; lowT = pressed && inT && !clear ? lowT + dt : 0; if (lowT > .3) { lowT = 0; bump++; st.floatText('撞到頭！', x, Y - 100, '#FFD0B0'); st.sfx.pop(); x = dir > 0 ? 40 : 320; place(me, x, Y); pressed = false; }
        if ((dir > 0 && x >= 320) || (dir < 0 && x <= 40)) { passes++; pressed = false; dir = -dir; setText(st, 'zc', `鑽 ${passes} / 3 次`); st.burst('star', x, Y - 60, 10); st.sfx.chime?.(); if (passes >= 3) { fin = true; st.buttons([]); for (const q of ['#ting', '#me', '#hbar', '#ztip']) st.$(q)?.remove(); const hb = [600, 1000, 1600, 3000][Math.floor(Math.random() * 4)]; st.later(600, () => next(`三次都鑽過了！爸媽給你一個 ${hb} 元的大紅包，十六歲成年了。${bump ? `（撞到頭 ${bump} 次）` : ''}`)); return; } } }
      requestAnimationFrame(lp); }; requestAnimationFrame(lp);
    st.touch({ down() { pressed = true; }, up() { pressed = false; } });
    st.buttons([{ label: '鑽（按住）', on: () => { /* 按鈕用觸控，這裡只給提示 */ st.floatText('用手指在畫面上按住不放', 180, 210, '#FFF4D0'); } }]);
  },
  B(st, o, next) { say2(st, '成年禮要先<b>選一件衣服</b>換上。', 'god'); choose(st, o, { q: '十六歲成年禮，穿哪一件？', qy: 150, opts: [['長袍', '#C8382E'], ['襯衫', '#F4EDE0'], ['洋裝', '#F7A2B4']].map((x) => ({ k: x[0], label: x[0], svg: CLOTH(x[0], x[1]), ok: true, say: `穿上${x[0]}，像個大人了。` })) }, () => next('換上新衣服，神采奕奕。')); },
  C(st, o, next) { say2(st, '對爸媽說一句話，他們會有不同的反應。', 'god'); choose(st, o, { q: '要跟爸媽說什麼？', qy: 150, opts: [['謝謝你們養我', '媽媽眼眶紅了：「長大了呢。」'], ['我會好好努力', '爸爸點點頭：「我們相信你。」'], ['紅包可以多給一點嗎', '爸媽大笑：「這孩子！」']].map((x) => ({ k: x[0], label: x[0].slice(0, 6), ok: true, say: x[1] })) }, () => next('爸媽聽了你的話，都笑得很開心。')); },
};

/* ====== 七夕・鵲橋：風吹橋缺口、拖喜鵲補 ====== */
export const bridge = {
  id: 'bridge', keep: true,
  A(st, o, next) { // 橋搭滿以後起風：兩隻喜鵲被吹歪，點一下扶正
    const birds = [...st.world.querySelectorAll('[data-caught="1"]')]; const tilt = sample(birds.map((_, i) => i), Math.min(2, birds.length)); let up = 0;
    if (!tilt.length) return next('');
    st.floatText('起風了！', 180, 240, '#CFE6FF'); st.add(tip('點虛線圈起來歪掉的喜鵲，把牠扶正', 572)); say2(st, '夜風吹來，把橋上的兩隻喜鵲吹歪了，<b>點一下扶正</b>。', 'temple');
    tilt.forEach((i) => { const el = birds[i], t0 = el.getAttribute('transform'); el.setAttribute('transform', `${t0} rotate(40)`); el.style.pointerEvents = 'auto'; el.classList.add('fest-hit'); el.insertAdjacentHTML('beforeend', '<circle r="34" fill="#fff" opacity=".001"/><circle r="30" fill="none" stroke="#FFE29A" stroke-width="3" stroke-dasharray="5 4"/>'); const fix = (e) => { e.stopPropagation(); e.preventDefault(); el.removeEventListener('pointerdown', fix); el.setAttribute('transform', t0); el.querySelector('circle[stroke]')?.remove(); st.sfx.pop(); if (++up >= tilt.length) st.later(500, () => next('橋被風吹歪的地方都扶正了，橋穩穩的。')); }; el.addEventListener('pointerdown', fix); });
  },
  B(st, o, next) { const S = [['牛郎', '妳今天好嗎？', '織女'], ['織女', '一年只有今天能見你', '牛郎']]; const m = pick(S); say2(st, `${m[0]}想對${m[2]}說一句話，<b>選對的傳過去</b>。`, 'god'); choose(st, o, { q: `${m[0]}要說：「${m[1].slice(0, 8)}…」`, qy: 150, opts: [{ k: 1, label: '傳這句', ok: true }, { k: 2, label: '傳別句', hint: '這不是他想說的' }] }, () => next('話傳到了，牛郎織女隔著銀河笑了。')); },
  C(st, o, next) { say2(st, '夜空好多星星，<b>找出最亮的織女星</b>。', 'god'); const sx = Array.from({ length: 6 }, () => [rand(50, 310), rand(240, 460)]); const bright = Math.floor(Math.random() * 6); let done = false; sx.forEach(([x, y], i) => { const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${x} ${y})"><circle r="26" fill="#fff" opacity=".001"/><circle r="${i === bright ? 9 : 5}" fill="${i === bright ? '#FFF08A' : '#DDE'}"/></g>`); el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (done) return; if (i === bright) { done = true; st.burst('star', x, y, 14); st.later(500, () => next('找到織女星了，最亮的那一顆。')); } else st.floatText('不是最亮的', x, y - 20, '#FFD0B0'); }); }); },
};

/* ====== 搶孤・爬孤柱：選路線／喘氣（原遊戲改成左右手輪流，這裡是加碼） ====== */
export const climb = {
  id: 'climb', scene: (st) => st.set(`<g transform="translate(180 322.5)">${art('qgu-bg', 360, 645, '<rect x="-180" y="-322.5" width="360" height="645" fill="#0E0E2A"/>')}</g>`),
  B(st, o, next) { say2(st, '孤柱有三面，<b>選油比較少的一面</b>爬。', 'god'); const L = shuffle(['pole-thin', 'pole-mid', 'pole-thick']); const face = (k) => `<image href="${miniUrl(k)}" x="-34" y="-50" width="68" height="100" preserveAspectRatio="xMidYMid slice"/>`; choose(st, o, { q: '三面孤柱，牛油厚薄不一樣\n選油最少的那一面？', qy: 150, opts: L.map((k, i) => ({ k: i, label: ['左面', '正面', '右面'][i], svg: miniUrl(k) ? face(k) : '<rect x="-12" y="-30" width="24" height="60" fill="#8A5A2B"/>', ok: k === 'pole-thin', hint: '這面油比較厚，會滑下去' })) }, () => next('選了油最少的一面，爬起來穩多了。')); },
  C(st, o, next) { say2(st, '體力快見底了，<b>按住抱緊孤柱休息</b>，到綠色放手。', 'god'); holdMeter(st, o, { zone: [.55, .85], speed: .35, svg: `<rect x="-14" y="-110" width="28" height="220" fill="#8A5A2B" stroke="#4A2A10" stroke-width="3"/>`, oy: 380, label: '按住抱緊休息，到綠色放手', onMiss: (v, _L, z) => say2(st, z.early ? '再休息一下。' : '休息太久，被對手追上了！', 'god') }, () => next('喘過氣來，繼續往上爬。')); },
};

/* ====== 中元・寫牌位：貼上牌位牆、擲筊問祖先到了沒 ====== */
export const paiwei = {
  id: 'paiwei', scene: bg('zhongyuan', { wall: ['#D8D4CC', '#B8B0A4'], table: 640 }),
  A(st, o, next) {
    const name = o.tabName || '祖先'; const COLS = 5, ROWS = 3, SX = 62, SY = 110, X0 = 56, Y0 = 170; const sl = Array.from({ length: COLS * ROWS }, (_, i) => [X0 + (i % COLS) * SX, Y0 + Math.floor(i / COLS) * SY]);
    const empty = sample([...Array(COLS * ROWS).keys()], 3); const S = ['陳', '林', '黃', '張', '李', '王', '吳', '劉'];
    st.add(sl.map(([x, y], i) => empty.includes(i) ? `<rect x="${x - 20}" y="${y - 40}" width="40" height="80" rx="4" fill="none" stroke="#FFF" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/>` : `<g transform="translate(${x} ${y})">${mi(pick(['pw-red', 'pw-old']), 40, 80, '<rect x="-20" y="-40" width="40" height="80" rx="4" fill="#C8382E" stroke="#6B1A10" stroke-width="2"/>')}<text y="-2" text-anchor="middle" font-size="16" font-weight="900" fill="#FFE29A" stroke="#4A1008" stroke-width="2.5" paint-order="stroke">${pick(S)}</text></g>`).join('') + `${tip('把你寫好的牌位，拖到牆上的空位')}`);
    say2(st, '牌位牆上別家的牌位每次排法不同，<b>自己找空位貼</b>。貼好還要<b>擲筊</b>問祖先有沒有來。', 'temple');
    let placed = false;
    const g = draggable(st, { id: 'tb', x: 180, y: 528, svg: `<rect x="-24" y="-48" width="48" height="96" rx="5" fill="#FFF3D6" stroke="#8A1A10" stroke-width="3"/><text y="6" text-anchor="middle" font-size="14" font-weight="900" fill="#8A1A10">${esc([...name].slice(0, 3).join(''))}</text>`, hit: 50 }, { onDrop(it, x, y, el) { const k = empty.find((e) => D([x, y], sl[e]) < 40); if (k == null || placed) return false; placed = true; place(el, sl[k][0], sl[k][1], .85); st.sfx.pop(); st.burst('star', sl[k][0], sl[k][1], 10); st.later(500, toss); return true; } });
    function toss() {
      st.buttons([]); say2(st, '擲筊問：<b>祖先有來嗎</b>？按下「擲筊」。', 'temple'); let tries = 0;
      const res = () => { tries++; const r = Math.random(); const kind = r < .5 ? 's' : r < .75 ? 'x' : 'y'; st.sfx.knock?.(); const T = { s: ['聖筊！祖先來了，牌位前的香火亮了。', true], x: ['笑筊……祖先笑而不答，再問一次。', false], y: ['陰筊，祖先好像在忙，再請一次。', false] }[kind]; st.floatText(kind === 's' ? '聖筊' : kind === 'x' ? '笑筊' : '陰筊', 180, 300, kind === 's' ? STAR : '#FFD0B0'); say2(st, T[0], 'god'); if (T[1] || tries >= 3) { st.buttons([]); st.later(900, () => next(T[1] ? `牌位貼好了，三次內就擲到聖筊，祖先有來。名字已經記住，明年不用再填。` : '擲了三次沒有聖筊，祖先說：心意到了，改天再來。')); } };
      st.buttons([{ label: '擲筊', primary: true, on: res }]);
    }
  },
  B(st, o, next) { say2(st, '名字用<b>毛筆描</b>一遍。', 'god'); trace(st, o, { pts: [[130, 260], [230, 260], [180, 260], [180, 330], [140, 400], [230, 400], [180, 330], [180, 470]], brushSvg: BRUSH_SVG, color: '#C8382E', guide: '#FFFFFF', width: 7, tol: 26 }, () => next('名字描好了，工工整整。')); },
  C(st, o, next) { say2(st, '每位祖先前<b>點一盞小燈</b>。', 'god'); tapSeq(st, o, { items: [{ label: '燈一', svg: LAMP }, { label: '燈二', svg: LAMP }, { label: '燈三', svg: LAMP }], pos: [[70, 440], [180, 440], [290, 440]], label: '依序點亮每盞燈' }, () => next('三盞小燈亮了，照亮了祖先回家的路。')); },
};

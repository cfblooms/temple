// 春節初二、初四、初五：每天串 3 關（照 2026-12-08 Sheara 選的 A+B+C）。
//  初二 回娘家：塞紅包給外婆 → 包吉利紅包 → 親戚連環問
//  初四 接神：燈籠接眾神 → 猜神明最愛的供品 → 灶君的天庭成績單（刮刮卡）
//  初五 開工：掃窮氣出門 → 點鞭炮（games-1 的 kaigong）→ 接金幣 → 推開鐵捲門
// 美術全用程式畫＋現有圖；之後有新圖可放 src/assets/fest/ 自動換（見檔案最下面 ART 清單）。
import { playItem } from '../mini/index.js';
import { hasArt, artUrl, sitImg, clamp, rand, pick, place } from './core.js';
import { pickX, day1, day3, hideSeek, POOL2, POOL4, checkpoint, day5 as day5New } from './chunjie3.js';
import mazuUrl from '../assets/gods/mazu.webp';
import caishenUrl from '../assets/gods/caishen.webp';
import tudiUrl from '../assets/gods/tudigong.webp';
import coinUrl from '../assets/cai/coin.webp';
import ingotUrl from '../assets/cai/ingot.webp';
import bowlUrl from '../assets/cai/bowl.webp';
import fagaoUrl from '../assets/cai/fagao.webp';
import fruitUrl from '../assets/offer/fruit.webp';
import flowersUrl from '../assets/offer/flowers.webp';

const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const flyTo = (st, el, from, to, ms, s0 = 1, s1 = 1, done) => st.tween(ms, (k, e) => place(el, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(k * Math.PI) * 24, s0 + (s1 - s0) * e), done);

/* ---------- 小零件 ---------- */
export const bg = (name, a = '#FBE2C8', b = '#F1C49A', dim = .1) => `<defs><linearGradient id="cj2g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="360" height="645" fill="url(#cj2g)"/>${hasArt('bg-' + name) ? `<image href="${artUrl('bg-' + name)}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="360" height="645" fill="#2A140C" opacity="${dim}"/>${name === 'chunjie-home' && hasArt('bg-chunjie-home') ? '<text x="180" y="107" text-anchor="middle" class="fest-fu">春</text>' : ''}`; // 背景牆上的紅菱形本來是空白的，補上「春」字
export const T = (x, y, t, fs = 13, fill = '#FFF4E0', stroke = '#5A2A14', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="fest-small" style="font-size:${fs}px;font-weight:900;paint-order:stroke;stroke-linejoin:round" fill="${fill}" stroke="${stroke}" stroke-width="${stroke === 'none' ? 0 : 3.5}" ${extra}>${t}</text>`;
export const pill = (id, x, y, w, t, fill = '#FFD23A', fc = '#8E140F') => `<g id="${id}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="15" fill="${fill}" stroke="#8E140F" stroke-width="2.4"/><text y="5" text-anchor="middle" class="fest-small" style="font-size:14px;font-weight:900" fill="${fc}">${t}</text></g>`;
export const setPill = (st, id, t, fill, fc) => { const g = st.$('#' + id); if (!g) return; const tx = g.querySelector('text'); tx.textContent = t; if (fill) g.querySelector('rect').setAttribute('fill', fill); if (fc) tx.setAttribute('fill', fc); };
export const bubble = (id, x, y, w, h, lines, size = 14) => `<g id="${id}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="#FFFBF2" stroke="#C0392B" stroke-width="2.4"/>
  <g class="bt">${lines.map((t, i, a) => `<text y="${(i - (a.length - 1) / 2) * (size + 5) + size * .36}" text-anchor="middle" class="fest-small" style="font-size:${size}px;font-weight:900" fill="#3A2418">${t}</text>`).join('')}</g></g>`;
export const setBubble = (st, id, lines, size = 14) => { const g = st.$('#' + id); if (!g) return; g.querySelector('.bt').innerHTML = lines.map((t, i, a) => `<text y="${(i - (a.length - 1) / 2) * (size + 5) + size * .36}" text-anchor="middle" class="fest-small" style="font-size:${size}px;font-weight:900" fill="#3A2418">${t}</text>`).join(''); g.setAttribute('opacity', 1); };
export const env = (s = 1) => `<g transform="scale(${s})"><rect x="-24" y="-34" width="48" height="68" rx="5" fill="#D7261E" stroke="#8E140F" stroke-width="2"/><path d="M-24 -28 Q0 -4 24 -28 L24 -34 L-24 -34Z" fill="#B81A14"/><circle cy="6" r="13" fill="none" stroke="#F3C64A" stroke-width="2.2"/><text y="12" text-anchor="middle" style="font-size:17px;font-weight:900;font-family:var(--font-serif)" fill="#F3C64A">福</text></g>`;
export const circ = (c, x, y, r, name, sub) => `<g transform="translate(${x} ${y})"><circle r="${r + 3}" fill="#FFF4E0" stroke="#E0A440" stroke-width="3"/><clipPath id="cc-${c.id}-${x}"><circle r="${r}"/></clipPath><image href="${c.face}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#cc-${c.id}-${x})" preserveAspectRatio="xMidYMid slice"/>${name ? T(0, r + 18, name, 12, '#3A2418', '#FFF4E0') : ''}${sub ? T(0, r + 32, sub, 10, '#8A3A20', '#FFF4E0') : ''}</g>`;
// 初五的窮氣（帳單、卡費…）：有圖用圖，字一律程式寫在下面的小牌子上（AI 生的字常常是錯字）
const JUNK_ART = ['bill', 'lazy', 'moon', 'hangover', 'scale', 'card'];
const junkArt = (i, s = 1) => hasArt('cj-junk-' + JUNK_ART[i]) ? `<image href="${artUrl('cj-junk-' + JUNK_ART[i])}" x="${-34 * s}" y="${-46 * s}" width="${68 * s}" height="${68 * s}"/>` : '';
export const cloud = (w) => `<g opacity=".95">${[[-w * .32, 6, w * .26], [0, 0, w * .34], [w * .32, 6, w * .26], [-w * .12, 12, w * .3], [w * .14, 12, w * .3]].map(([x, y, r]) => `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${r.toFixed(1)}" ry="${(r * .42).toFixed(1)}" fill="#FFF8E6"/>`).join('')}<ellipse cy="14" rx="${(w * .55).toFixed(1)}" ry="6" fill="#F3D9A0" opacity=".6"/></g>`;

// 固定一關當骨架，其他關每次隨機抽 1～2 個（照原本順序排）。每個「其他關」出現機率 75%，兩個都出現 50%。
const extras = (list) => { const k = Math.random() < .5 ? 1 : 2; return list.map((r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).slice(0, k).map((x) => x[1]).sort((a, b) => list.indexOf(a) - list.indexOf(b)); };

// 一關接一關。每一關拿到 c（這一關的工具：touch / loop / go），結束呼叫 c.go()
export function chain(st, o, rounds, finish) {
  let i = 0, cur = null;
  const next = () => {
    if (cur) { cur.on = false; cur.offs.forEach((f) => f()); }
    if (i >= rounds.length) return finish();
    const c = cur = {
      on: true, offs: [], go: next,
      touch(h) { const off = st.touch(h); this.offs.push(off); return off; },
      // 每 ms 毫秒跑一次 fn(dt 秒)；這一關結束（或 fn 回傳 false）就停
      loop(ms, fn) { let last = performance.now(); const run = () => { if (!c.on || !st.alive) return; const t = performance.now(), dt = Math.min(.08, (t - last) / 1000); last = t; if (fn(dt) !== false) st.later(ms, run); }; st.later(ms, run); },
    };
    st.progress(i, rounds.length); st.reset(0); st.buttons([]);
    const rd = rounds[i++];
    if (rd.xid) c.go = () => playItem(rd.xid, st, o, next); // 「普通」關卡的加碼：這關結束先玩加碼
    rd(st, o, c);
  };
  next();
}

/* =================== 初二：回娘家 =================== */
// 第 1 關：把紅包塞進外婆的口袋（外婆會推回來，要趁她轉頭）
function slip(st, o, c) {
  const ama = o.chars.byId('ama'), WP = hasArt('cj-waipo-look') && hasArt('cj-waipo-tv'), POCKET = WP ? [228, 508] : [92, 470], REST = WP ? [86, 584] : [236, 570];
  let away = false, until = 0, tries = 0, pos = [...REST], done = false, chats = 0;
  st.set(`${bg('chunjie-home')}
    ${WP ? `<g id="gr" transform="translate(180 140)"><image id="wpl" href="${artUrl('cj-waipo-look')}" x="-125" width="250" height="431"/><image id="wpt" href="${artUrl('cj-waipo-tv')}" x="-125" width="250" height="431" opacity="0"/></g><g id="grh"></g>` : `<g id="gr" transform="translate(180 330)"><g id="grh"><image href="${ama.head}" x="-105" y="-140" width="210" height="250"/></g></g>`}
    ${WP ? '' : `<g transform="translate(${POCKET[0]} ${POCKET[1]})"><path d="M-32 -20 h64 v36 q0 15 -15 15 h-34 q-15 0 -15 -15z" fill="#7E3E8E" stroke="#4A1F55" stroke-width="2.5"/><path d="M-32 -20 h64" stroke="#F3C64A" stroke-width="3.5"/>${T(0, 50, '外婆的口袋', 12)}</g>`}
    ${pill('pl', 180, 150, 230, '外婆盯著你…快別被發現')}
    ${bubble('bub', 270, 232, 140, 56, ['不用啦～', '不用啦！'], 15)}
    <g id="ev" class="fest-hit" filter="url(#fToy)">${env(1)}</g>`);
  st.$('#bub').setAttribute('opacity', 0);
  const ev = st.$('#ev'), grh = st.$('#grh'); place(ev, ...REST);
  st.say('大年初二回娘家！外婆一直說「不用啦」，<b>趁她轉頭看電視</b>，把紅包塞進她口袋。', 'temple');
  const turn = (a, ms) => {
    away = a; until = performance.now() + ms;
    if (WP) { st.$('#wpl').setAttribute('opacity', a ? 0 : 1); st.$('#wpt').setAttribute('opacity', a ? 1 : 0); } else grh.setAttribute('transform', a ? 'translate(34 6) rotate(12 0 100)' : '');
    setPill(st, 'pl', a ? '外婆轉頭看電視了！快塞！' : '外婆盯著你…快別被發現', a ? '#FFD23A' : '#F5E6D6', a ? '#8E140F' : '#7A5A4A');
  };
  turn(false, 1800);
  c.loop(100, () => { if (done) return false; if (performance.now() > until) turn(!away, away ? rand(1500, 2100) : rand(1700, 2500) + (tries >= 3 ? 0 : 0)); });
  const chatBtn = () => st.buttons(chats < 3 ? [{ label: '陪外婆聊兩句', on: () => { chats++; st.sfx.pop(); turn(true, 3200); st.say('「外婆今天氣色真好！」外婆笑著轉過去看電視了。', 'temple'); chatBtn(); } }] : []);
  chatBtn();
  st.hold(ev, {
    magnet: () => (done ? null : [...POCKET, 54]),
    onStart() { st.zoom(150, 480, 280); },
    onMove(x, y) { pos = [x, y]; place(ev, x, y, .95); },
    onUp() {
      if (done) return; st.reset(300);
      if (D(pos, POCKET) < 52) {
        if (away) { done = true; place(ev, ...POCKET, .5); ev.style.opacity = 0; st.sfx.chime(); st.burst('heart', ...POCKET, 12); st.floatText('塞進去了！', 180, 240, '#FFE08A'); setPill(st, 'pl', '外婆：「哎唷，這孩子！」', '#FFE08A', '#8E140F'); setBubble(st, 'bub', ['外婆：「乖孫，', '新年快樂！」'], 14); st.buttons([]); st.later(1900, c.go); return; }
        tries++; st.sfx.knock(); setBubble(st, 'bub', [pick(['不用啦～', '拿回去拿回去！', '你自己留著啦！']), '（推回來）'], 14);
        flyTo(st, ev, pos, REST, 360, .95, 1); st.say(tries >= 2 ? '外婆在看你！等她<b>轉頭</b>再塞，或按「陪外婆聊兩句」讓她分心。' : '被推回來了！等外婆轉頭看電視再塞。', 'temple');
      } else flyTo(st, ev, pos, REST, 260, .95, 1);
    },
  });
}

// 第 2 關：包紅包，數字要吉利（避開 4，外公要 600，小姪子要 800）
function pack(st, o, c) {
  const P = [
    { id: 'ama', name: '外婆', want: '外婆：平安就好，\n數字別有 4 喔', ok: (t) => t >= 200, line: '外婆：好好好，平安！', hint: '至少放 200 元，而且別出現 4。' },
    { id: 'agong', name: '外公', want: '外公：六六大順，\n最吉利啦～', ok: (t) => t === 600, line: '外公：六六大順，大吉！', hint: '外公要「六六大順」＝剛好 600 元。' },
    { id: 'kid', name: '小姪子', want: '小姪子：我要發發發，\n八百塊！', ok: (t) => t === 800, line: '小姪子：發發發！謝謝！', hint: '小姪子要「發發發」＝剛好 800 元。' },
  ].map((p) => ({ ...p, c: o.chars.byId(p.id) }));
  let n = 0, total = 0, busy = false;
  st.set(`${bg('chunjie-home')}<rect width="360" height="645" fill="#2A140C" opacity=".12"/>
    <g id="who"></g><g id="pbub"></g>
    <g transform="translate(180 372)"><g id="bills"></g>
      <rect x="-62" y="-14" width="124" height="120" rx="8" fill="#D7261E" stroke="#8E140F" stroke-width="2.5"/><path d="M-62 -14 Q0 26 62 -14" fill="#B81A14" stroke="#8E140F" stroke-width="2"/>
      <circle cy="62" r="24" fill="none" stroke="#F3C64A" stroke-width="3"/><text y="72" text-anchor="middle" style="font-size:28px;font-weight:900;font-family:var(--font-serif)" fill="#F3C64A">福</text></g>
    <g transform="translate(180 512)"><rect x="-96" y="-22" width="192" height="44" rx="22" fill="#FFF4E0" stroke="#4E9A51" stroke-width="3"/><text id="tot" y="9" text-anchor="middle" style="font-size:24px;font-weight:900" fill="#3A2418">0 元</text></g>
    <g transform="translate(0 574)"><rect x="14" y="-32" width="332" height="72" rx="14" fill="#5A2E1A" opacity=".88"/>
      ${[[100, '#E0443E', 75], [500, '#B5804A', 180], [1000, '#4F8BC9', 285]].map(([v, col, x]) => `<g class="fest-hit bill" data-v="${v}" transform="translate(${x} 4)">${hasArt('cj-bill-' + v) ? `<image href="${artUrl('cj-bill-' + v)}" x="-46" y="-24" width="92" height="48" preserveAspectRatio="xMidYMid meet"/>` : `<rect x="-44" y="-22" width="88" height="44" rx="5" fill="${col}" stroke="#2A140C" stroke-width="2"/><rect x="-38" y="-16" width="76" height="32" rx="3" fill="none" stroke="#FFF4E0" stroke-opacity=".6"/><text y="8" text-anchor="middle" style="font-size:20px;font-weight:900" fill="#FFF4E0">${v}</text>`}</g>`).join('')}</g>`);
  const show = () => {
    const p = P[n];
    st.$('#who').innerHTML = `<g transform="translate(70 100)"><circle r="46" fill="#FFF4E0" stroke="#E0A440" stroke-width="3"/><clipPath id="pk"><circle r="43"/></clipPath><image href="${p.c.face}" x="-43" y="-43" width="86" height="86" clip-path="url(#pk)" preserveAspectRatio="xMidYMid slice"/>${T(0, 66, p.name, 13, '#3A2418', '#FFF4E0')}</g>`;
    st.$('#pbub').innerHTML = bubble('pb', 232, 100, 190, 62, p.want.split('\n'), 14);
    total = 0; paint(); 
    st.say(`幫<b>${p.name}</b>包紅包：點下面的鈔票放進去，數字要吉利。`, 'temple');
  };
  const paint = () => { st.$('#tot').textContent = `${total} 元`; st.$('#bills').innerHTML = Array.from({ length: Math.min(8, Math.ceil(total / 150)) }, (_, i) => `<rect x="${-46 + i * 7}" y="${-30 - (i % 3) * 5}" width="76" height="32" rx="3" fill="${['#E8B04A', '#6FA8DC', '#C9894F'][i % 3]}" stroke="#4A3A20" transform="rotate(${(i - 3) * 4})"/>`).join(''); };
  show();
  st.svg.querySelectorAll('.bill').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || total >= 3000) return; const v = +b.dataset.v; total += v; st.sfx.pop(); st.floatText(`+${v}`, 180, 350, '#FFE08A'); paint(); }));
  const ok = () => {
    if (busy) return; const p = P[n];
    if (total === 0) { st.say('紅包還是空的，先點下面的鈔票放進去。', 'temple'); return; }
    if (/4/.test(String(total))) { st.sfx.knock(); st.floatText('有 4 不吉利！', 180, 320, '#FFB0A0'); st.say(`${total} 裡有「4」，長輩會唸的。按「重包」換個數字。`, 'temple'); return; }
    if (!p.ok(total)) { st.sfx.knock(); st.say(`${p.name}不太滿意… ${p.hint}`, 'temple'); return; }
    busy = true; st.sfx.chime(); st.burst('heart', 70, 100, 10); st.burst('star', 180, 380, 10); st.floatText(p.line, 180, 300, '#FFE08A'); st.$('#pb').querySelector('.bt').innerHTML = `<text y="5" text-anchor="middle" class="fest-small" style="font-size:14px;font-weight:900" fill="#3A2418">${p.line.split('：')[1]}</text>`;
    st.later(1600, () => { busy = false; n++; if (n >= P.length) c.go(); else show(); });
  };
  st.buttons([{ label: '重包', on: () => { total = 0; paint(); } }, { label: '包好了', primary: true, on: ok }]);
}

// 第 3 關：親戚連環問，左右滑選回答
const QS = [
  ['mama', '大阿姨', ['薪水多少？', '什麼時候結婚啊？'], ['交給媽祖安排啦', false], ['阿姨你今天好年輕喔！', true]],
  ['bajiu', '舅公', ['現在在哪裡高就？', '有沒有穩定啊？'], ['我在幫神明打工', true], ['還在努力中…', false]],
  ['mom', '嬸嬸', ['你怎麼又瘦了？', '要不要多吃一點？'], ['好啊再來一碗', true], ['沒有啦我很好', false]],
  ['finance', '表哥', ['今年買房了沒？', '頭期款存到沒？'], ['我買了一張祈福卡', true], ['還在存…', false]],
  ['senior', '叔公', ['考試考幾分？', '排第幾名？'], ['全校第一（在心裡）', true], ['普通普通', false]],
];
function relatives(st, o, c) {
  const qs = [...QS].sort(() => Math.random() - .5).slice(0, 3);
  let i = 0, wit = 0, combo = 0, locked = false, got = 0;
  st.set(`${bg('chunjie-home', '#FBE2C8', '#F1C49A', .2)}<g id="qwho"></g><g id="qb"></g><g id="envs"></g>
    <rect x="0" y="446" width="360" height="199" fill="#2A140C" opacity=".74"/><g id="cards"></g>${T(180, 632, '題目每年換，答不好只會被唸，不扣分', 12, '#FFE08A', 'none')}
    ${pill('cb', 180, 410, 150, '機智連擊 ×0', '#3A2418', '#FFE08A')}`);
  let sides = [0, 1];
  const ask = () => {
    const q = qs[i], ch = o.chars.byId(q[0]); sides = Math.random() < .5 ? [0, 1] : [1, 0];
    const opts = [q[3], q[4]]; // opts[sides[k]] 放在 k（0 左、1 右）
    const L = opts[sides[0]], R = opts[sides[1]];
    q.shown = [L, R];
    st.$('#qwho').innerHTML = `<image href="${ch.head}" x="${180 - 100}" y="170" width="200" height="238" />${T(180, 120, q[1], 13, '#3A2418', '#FFF4E0')}`;
    st.$('#qb').innerHTML = bubble('qbub', 180, 140, 250, 62, q[2], 16);
    st.$('#cards').innerHTML = [[95, L, '往左滑'], [265, R, '往右滑']].map(([x, [t], h]) => `<g transform="translate(${x} 534)"><rect x="-80" y="-58" width="160" height="116" rx="16" fill="#FFF4E0" stroke="#F3C64A" stroke-width="4"/><text y="-2" text-anchor="middle" class="fest-small" style="font-size:${t.length > 8 ? 16 : 18}px;font-weight:900" fill="#C0392B">${t.length > 8 ? `<tspan x="0" dy="-10">${t.slice(0, 8)}</tspan><tspan x="0" dy="22">${t.slice(8)}</tspan>` : t}</text><text y="44" text-anchor="middle" class="fest-small" style="font-size:12px;font-weight:700" fill="#8A6A50">${h}</text></g>`).join('');
    st.buttons([{ label: `◀ ${L[0].length > 8 ? L[0].slice(0, 7) + '…' : L[0]}`, on: () => pickSide(0) }, { label: `${R[0].length > 8 ? R[0].slice(0, 7) + '…' : R[0]} ▶`, on: () => pickSide(1) }]);
    locked = false;
    st.say(`<b>${q[1]}</b>：「${q[2].join('')}」往左或往右滑，選一個回答。`, 'temple');
  };
  const pickSide = (side) => {
    if (locked) return; locked = true; const [, isWit] = qs[i].shown[side]; st.buttons([]);
    if (isWit) { wit++; combo++; got++; st.sfx.chime(); st.burst('heart', 180, 300, 8); const e = st.add(`<g>${env(.8)}</g>`); place(e, 180, 330, .8); st.tween(900, (k, ez) => place(e, 180 + (side ? 120 : -120) * ez, 330 - 40 * ez + 120 * ez * ez, .8 - .2 * ez), () => e.remove()); st.floatText(pick(['機智！紅包飛來！', '答得妙！', '全場笑翻！']), 180, 270, '#FFE08A'); setPill(st, 'cb', `機智連擊 ×${combo}`); st.say(`${qs[i][1]}笑著說：「這孩子嘴真甜，紅包拿去！」`, 'temple'); }
    else { combo = 0; st.sfx.knock(); st.floatText(pick(['被唸了一下…', '阿姨嘆氣…']), 180, 270, '#FFD0B0'); setPill(st, 'cb', '機智連擊 ×0'); st.say(`${qs[i][1]}：「唉，你這孩子…」不過沒關係，不扣分，下一題！`, 'temple'); }
    st.later(1700, () => { i++; if (i >= qs.length) { st.later(300, c.go); o.wit = wit; o.relGot = got; } else ask(); });
  };
  ask();
  let sx = 0, sy = 0;
  c.touch({
    down: (p) => { sx = p.x; sy = p.y; },
    up: (p) => { const dx = p.x - sx; if (Math.abs(dx) > 40) pickSide(dx > 0 ? 1 : 0); else if (Math.abs(dx) < 14 && Math.abs(p.y - sy) < 14 && p.y > 470) pickSide(p.x > 180 ? 1 : 0); },
  });
}

export function day2(st, o) {
  const pool = pickX('d2', [['pack', pack], ['relatives', relatives], ...POOL2()]);
  chain(st, o, [...(import.meta.env.DEV && window.__cjForce?.skip ? [] : [slip]), ...(import.meta.env.DEV && window.__cjForce?.skip ? [] : [hideSeek]), ...pool.map((x) => x[1])], () => {
    const w = o.wit;
    st.burst('heart', 180, 300, 18); st.sfx.chime();
    o.done(`外婆收下紅包，外公小姪子都笑咪咪，${w != null ? `親戚連環問你還機智答了 ${w} 題。` : ''}回娘家最重要的是陪陪家人，新年快樂！`);
  });
}

/* =================== 初四：接神 =================== */
const HALLNAME = { main: '正殿', cai: '財神聚寶閣', yue: '月老閣', tudi: '福德祠', wen: '文昌閣', ji: '濟公堂', san: '三太子殿', gy: '觀音殿', gg: '關帝殿', zs: '註生娘娘殿', ts: '太歲殿', mu: '瑤池宮', ml: '歡喜堂', tg: '凌霄寶殿' };
const ALTAR = `<g transform="translate(0 0)"><rect x="40" y="395" width="280" height="14" rx="4" fill="#9A2A20"/><rect x="52" y="409" width="256" height="56" fill="#7A2018"/></g>`;
const GODS4 = [['tudi', tudiUrl, 70, 268, 108, '土地公', .74], ['cai', caishenUrl, 180, 250, 150, '財神爺', .72], ['mazu', mazuUrl, 290, 268, 108, '媽祖', .55]];

// 第 1 關：手指左右移動燈籠，接住坐雲回來的神明
function lantern(st, o, c) {
  let lx = 180, assist = false, caught = 0, t0 = performance.now();
  const gs = GODS4.map(([k, url, fx, fy, h, name, ra], i) => ({ k, url, fx, fy, h, name, ra, x: rand(60, 300), y: -40, ph: Math.random() * 6, state: i === 0 ? 'fall' : 'wait', at: i * 2200 }));
  st.set(`${bg('chunjie-jieshen', '#F4D2A8', '#E0A878', .08)}
    ${gs.map((g) => `<g id="gd-${g.k}" opacity="0"><ellipse cy="${-g.h * .5}" rx="${g.h * .55}" ry="${g.h * .62}" fill="url(#fGlow)" opacity=".8"/><image href="${g.url}" x="${-g.h * g.ra / 2}" y="${-g.h}" width="${g.h * g.ra}" height="${g.h}" preserveAspectRatio="xMidYMax meet"/><g transform="translate(0 2)">${cloud(g.h * .8)}</g>${T(0, 26, g.name, 13, '#7A2A18', '#FFF8E6')}</g>`).join('')}
    ${pill('cnt', 180, 134, 150, '接到 0 / 3 位', '#3A2418', '#FFE08A')}
    <g id="lt"><circle r="46" fill="url(#fGlow)" opacity=".8"/><line y1="-40" y2="-26" stroke="#5A3018" stroke-width="2"/><ellipse rx="24" ry="22" fill="#E0443E" stroke="#8E140F" stroke-width="2"/><rect x="-13" y="-26" width="26" height="6" rx="2" fill="#F3C64A"/><rect x="-13" y="20" width="26" height="6" rx="2" fill="#F3C64A"/><text y="8" text-anchor="middle" style="font-size:20px;font-weight:900;font-family:var(--font-serif)" fill="#FFE08A">迎</text><path d="M0 26 v14 M-5 40 h10" stroke="#F3C64A" stroke-width="2"/></g>`);
  const lt = st.$('#lt');
  st.say('眾神坐雲回來了！<b>手指左右滑</b>，用燈籠接住祂們，接到的神明會坐上供桌。', 'temple');
  c.touch({ down: (p) => { lx = clamp(p.x, 30, 330); assist = false; }, move: (p) => { lx = clamp(p.x, 30, 330); } });
  st.buttons([{ label: '幫我接', on: () => { assist = true; } }]);
  const settle = (g) => {
    g.state = 'seat'; caught++; st.sfx.chime(); st.burst('coin', g.x, 360, 10); st.floatText(pick(['接到了！', '歡迎回來！', '天庭伴手禮！']), g.x, 330, '#FFE08A');
    setPill(st, 'cnt', `接到 ${caught} / 3 位`);
    const el = st.$('#gd-' + g.k), fx = g.x, fy = g.y;
    st.tween(900, (k, e) => el.setAttribute('transform', `translate(${(fx + (g.fx - fx) * e).toFixed(1)} ${(fy + (g.fy - fy) * e).toFixed(1)})`));
    if (caught === 3) { st.buttons([]); st.later(1400, () => { st.sfx.bowl(); st.burst('star', 180, 200, 24); st.floatText('眾神回到人間！', 180, 110, '#FFE08A'); st.later(1300, c.go); }); }
  };
  c.loop(33, (dt) => {
    const now = performance.now() - t0;
    if (assist) { const f = gs.filter((g) => g.state === 'fall').sort((a, b) => b.y - a.y)[0]; if (f) lx += (f.x - lx) * Math.min(1, dt * 5); }
    place(lt, lx, 452, 1);
    for (const g of gs) {
      if (g.state === 'wait') { if (now > g.at) { g.state = 'fall'; g.x = rand(60, 300); g.y = -40; } else continue; }
      if (g.state !== 'fall') continue;
      g.y += (52 + caught * 6) * dt; g.ph += dt * 2.2; g.x = clamp(g.x + Math.sin(g.ph) * 36 * dt, 40, 320);
      const el = st.$('#gd-' + g.k); el.setAttribute('opacity', Math.min(1, (g.y + 40) / 80).toFixed(2)); el.setAttribute('transform', `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)})`);
      if (g.y > 392 && g.y < 470 && Math.abs(g.x - lx) < 52) settle(g);
      else if (g.y >= 470) { st.floatText('沒接到，祂又飛上去了', g.x, 440, '#FFD0B0'); g.y = -40; g.x = rand(60, 300); }
    }
    return caught < 3;
  });
}

// 第 2 關：看神明的泡泡，把祂最愛的供品拖給祂
function guess(st, o, c) {
  const ZJ = hasArt('ss-zaojun') ? artUrl('ss-zaojun') : null;
  const ITEMS = [['jar', hasArt('ss-jar') ? artUrl('ss-jar') : null, 58, 68, '麥芽糖', 50], ['fagao', fagaoUrl, 62, 66, '發粿', 130], ['flowers', flowersUrl, 38, 68, '鮮花', 214], ['fruit', fruitUrl, 58, 66, '水果', 296]];
  const REQ = [
    { name: '灶君', url: ZJ, say: ['想吃甜甜的…', '（嘴巴還黏黏的）'], want: 'jar', wrong: ['灶君：這個不黏嘴啦！'], ok: '灶君：嗯～甜到心裡，我會多說好話！' },
    { name: '土地公', url: tudiUrl, ra: .63, say: ['我家門口總是缺', '一個「發」字…'], want: 'fagao', wrong: ['土地公：呃，不是這個「發」。'], ok: '土地公：發啊！新的一年發發發！' },
    { name: '媽祖', url: mazuUrl, ra: .55, say: ['今天要出巡，', '想要香香的～'], want: 'flowers', wrong: ['媽祖：這個沒有香氣呢。'], ok: '媽祖：好香！出巡心情都好了。' },
    { name: '財神爺', url: caishenUrl, ra: .72, say: ['金燦燦的，', '一看就旺！'], want: 'fruit', wrong: ['財神爺：再金一點！'], ok: '財神爺：金黃旺旺來，收下了！' },
  ];
  const AT = [180, 270], REST = ITEMS.map(([, , , , , x]) => [x, 540]);
  let n = 0, wrongs = 0, pos = [0, 0]; const used = new Set();
  st.set(`${bg('chunjie-jieshen', '#F4D2A8', '#E0A878', .14)}
    <g id="god" transform="translate(${AT[0]} ${AT[1]})"></g><g id="tb"></g>
    <rect x="10" y="478" width="340" height="138" rx="16" fill="#5A2E1A" opacity=".86"/>
    <circle id="ring" r="0" fill="none"/>
    ${ITEMS.map(([k, url, w, h, name], i) => `<g id="it-${k}" class="fest-hit">${url ? sitImg(url, w, h) : `<g transform="translate(0 ${-h / 2})"><circle r="${w * .45}" fill="#B8742A" stroke="#6A3E10" stroke-width="2"/><rect x="-9" y="-8" width="18" height="10" fill="#7A2418"/></g>`}</g>`).join('')}
    ${ITEMS.map(([k, , , , name], i) => T(REST[i][0], 604, name, 12)).join('')}`);
  ITEMS.forEach(([k], i) => place(st.$('#it-' + k), REST[i][0], 586));
  const showReq = () => {
    const r = REQ[n];
    st.$('#god').innerHTML = r.url ? (r.ra ? `<ellipse cy="-70" rx="78" ry="90" fill="url(#fGlow)" opacity=".7"/><image href="${r.url}" x="${-150 * r.ra / 2}" y="-150" width="${150 * r.ra}" height="150"/><g transform="translate(0 4)">${cloud(120)}</g>` : `<rect x="-62" y="-150" width="124" height="164" rx="8" fill="#7A2418"/><image href="${r.url}" x="-56" y="-144" width="112" height="152" preserveAspectRatio="xMidYMid slice"/>`) : `<circle cy="-70" r="60" fill="#E0443E"/>${T(0, -62, '灶君', 22)}`;
    st.$('#tb').innerHTML = `<g transform="translate(272 138)"><ellipse rx="76" ry="42" fill="#FFFBF2" stroke="#C0392B" stroke-width="2.4"/><circle cx="-50" cy="46" r="8" fill="#FFFBF2" stroke="#C0392B" stroke-width="2.4"/><circle cx="-64" cy="64" r="5" fill="#FFFBF2" stroke="#C0392B" stroke-width="2"/>${r.say.map((t, i) => `<text y="${i * 20 - 4}" text-anchor="middle" class="fest-small" style="font-size:14px;font-weight:900" fill="#3A2418">${t}</text>`).join('')}</g>${T(180, AT[1] + 28, r.name, 14, '#FFF4E0', '#5A2A14')}`;
    wrongs = 0; st.$('#ring').setAttribute('r', 0);
    st.say(`<b>${r.name}</b>回來了，祂說：「${r.say.join('')}」把祂想要的供品拖給祂。`, 'temple');
  };
  showReq();
  const hint = () => { const k = REQ[n].want, i = ITEMS.findIndex((x) => x[0] === k), r = st.$('#ring'); r.setAttribute('cx', REST[i][0]); r.setAttribute('cy', 560); r.setAttribute('r', 42); r.setAttribute('stroke', '#FFE08A'); r.setAttribute('stroke-width', 3); r.setAttribute('stroke-dasharray', '6 5'); };
  ITEMS.forEach(([k], i) => {
    const el = st.$('#it-' + k);
    st.hold(el, {
      magnet: () => (used.has(k) ? null : [AT[0], AT[1] - 40, 64]),
      onStart() { if (!used.has(k)) st.zoom(180, 380, 300); },
      onMove(x, y) { if (used.has(k)) return; pos = [x, y]; place(el, x, y); },
      onUp() {
        if (used.has(k)) return; st.reset(300);
        if (D(pos, [AT[0], AT[1] - 40]) < 70) {
          const r = REQ[n];
          if (k === r.want) {
            used.add(k); st.sfx.chime(); st.burst('star', AT[0], AT[1] - 60, 12); st.burst('heart', AT[0], AT[1] - 80, 6); st.floatText(r.ok.split('：')[1], 180, 220, '#FFE08A'); place(el, AT[0], AT[1] + 20, .8); el.style.opacity = 0;
            st.say(r.ok, 'temple'); n++;
            st.later(1700, () => { if (n >= REQ.length) { c.go(); } else showReq(); });
            return;
          }
          wrongs++; st.sfx.knock(); st.say(`${r.wrong[0]}${wrongs >= 2 ? '（看看下面哪個有亮圈？）' : '再想想～'}`, 'temple'); if (wrongs >= 2) hint();
        }
        flyTo(st, el, pos, [REST[i][0], 586], 300);
      },
    });
  });
}

// 第 3 關：灶君帶回天庭成績單，刮刮卡看今年運勢
function report(st, o, c) {
  const S = o.state || {};
  const streak = S.streak || 0;
  const xh = Object.entries(S.xh || {}).sort((a, b) => (b[1].days || 0) - (a[1].days || 0))[0];
  const top = xh && xh[1].days ? `${HALLNAME[xh[0]] || xh[0]}（${xh[1].days} 天）` : '還沒去過（今年多逛逛）';
  const stamps = Object.keys(S.festStamps || {}).length;
  const seed = new Date().getFullYear() * 7 + (S.streak || 0);
  const pk = (arr, s) => arr[Math.abs(seed * 31 + s * 17) % arr.length];
  const FORT = [['財運', pk(['上上', '上', '中上', '大旺'], 1)], ['桃花', pk(['紅紅火火', '緣分在路上', '貴人出現', '遇到對的人'], 2)], ['健康', pk(['精神飽滿', '吃飽睡好', '平安順心', '百病不侵'], 3)]];
  const ZJ = hasArt('ss-zaojun') ? `<image href="${artUrl('ss-zaojun')}" x="-34" y="-46" width="68" height="92" preserveAspectRatio="xMidYMid slice"/>` : '';
  const TL = 20, TT = 392, TW = 320, TH = 130, COLS = 8, ROWS = 4;
  const tiles = [];
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) tiles.push({ r, q, x: TL + q * (TW / COLS) + TW / COLS / 2, y: TT + r * (TH / ROWS) + TH / ROWS / 2, on: true });
  st.set(`${bg('chunjie-jieshen', '#F4D2A8', '#E0A878', .34)}
    <g transform="translate(62 150)"><rect x="-40" y="-52" width="80" height="108" rx="6" fill="#7A2418"/>${ZJ}</g>
    ${bubble('zb', 226, 140, 200, 56, ['玉帝看過了，', '給你打了分數喔～'], 14)}
    <rect x="${TL - 12}" y="214" width="${TW + 24}" height="${TT + TH - 214 + 12}" rx="14" fill="#FFF8EA" stroke="#C0392B" stroke-width="3"/>
    ${T(180, 246, '天庭年度成績單', 20, '#C0392B', 'none')}<line x1="40" y1="258" x2="320" y2="258" stroke="#E0A440" stroke-width="1.5"/>
    ${[['連續上香', `${streak} 天`], ['最常去', top], ['節慶印章', `${stamps} 個`]].map(([a, b], i) => `${T(44, 288 + i * 32, a, 14, '#8A6A50', 'none', 'start')}${T(316, 288 + i * 32, b, 14, '#3A2418', 'none', 'end')}`).join('')}
    ${T(44, 382, '今年運勢（刮開看）', 13, '#8A6A50', 'none', 'start')}
    <rect x="${TL}" y="${TT}" width="${TW}" height="${TH}" rx="8" fill="#FFF4E0" stroke="#E0A440" stroke-width="1.5"/>
    ${FORT.map(([a, b], i) => `${T(40, TT + 32 + i * 34, a, 14, '#8A6A50', 'none', 'start')}${T(300, TT + 32 + i * 34, b, 18, '#C0392B', 'none', 'end')}`).join('')}
    <g id="foil">${tiles.map((t, i) => `<rect id="tl${i}" x="${t.x - TW / COLS / 2}" y="${t.y - TH / ROWS / 2}" width="${TW / COLS + .5}" height="${TH / ROWS + .5}" fill="${(t.r + t.q) % 2 ? '#A8A096' : '#B8B0A4'}"/>`).join('')}</g>
    <g id="coin" opacity="0"><circle r="14" fill="#F3C64A" stroke="#B8860B" stroke-width="2"/><rect x="-4" y="-4" width="8" height="8" fill="#B8860B"/></g>`);
  st.say('灶君回來了，帶著<b>天庭寄來的成績單</b>！用手指刮開下面的銀色，看看今年的運勢。', 'temple');
  let left = tiles.length, finished = false;
  const reveal = () => { if (finished) return; finished = true; tiles.forEach((t, i) => { if (t.on) { t.on = false; st.$('#tl' + i).setAttribute('opacity', 0); } }); st.sfx.chime(); st.burst('star', 180, 450, 18); st.buttons([{ label: '收好成績單', primary: true, on: () => { st.buttons([]); c.go(); } }]); st.say(`成績單：連續上香 ${streak} 天，${FORT[0][0]}${FORT[0][1]}、${FORT[1][0]}${FORT[1][1]}。灶君說這些都會跟玉帝報告！`, 'temple'); };
  const scratch = (p) => {
    const sx = p.x, sy = p.y - st.lift() * .9; // 刮的位置在手指上方，手指不會擋住
    const coin = st.$('#coin'); coin.setAttribute('opacity', 1); place(coin, sx, sy);
    tiles.forEach((t, i) => { if (t.on && Math.hypot(t.x - sx, t.y - sy) < 30) { t.on = false; left--; st.$('#tl' + i).setAttribute('opacity', 0); if (Math.random() < .3) st.emit('spark', t.x, t.y, { life: .4 }); } });
    if (left <= tiles.length * .25) reveal();
  };
  c.touch({ down: scratch, move: scratch, up: () => st.$('#coin')?.setAttribute('opacity', 0) });
  st.buttons([{ label: '直接打開', on: reveal }]);
}

export function day4(st, o) {
  const pool = pickX('d4', [['lantern', lantern], ['guess', guess], ...POOL4()]);
  chain(st, o, [...(import.meta.env.DEV && window.__cjForce?.skip ? [] : [checkpoint]), ...pool.map((x) => x[1]), report], () => {
    st.sfx.chime(); st.burst('coin', 180, 250, 20);
    o.done('眾神回到人間，灶君也帶回了天庭的成績單。新的一年，請神明繼續保佑，財源滾滾。');
  });
}

/* =================== 初五：開工 =================== */
// 第 1 關：把窮氣掃出門
function sweep(st, o, c) {
  const JUNK = ['帳單', '拖延症', '月光族', '宿醉', '胖三公斤', '卡費'];
  const REST = [262, 566];
  const QUIP = ['帳單：「我下個月還會回來！」', '拖延症：「明天再掃好不好……」', '月光族：「等等，我還有最後一杯奶茶！」', '宿醉：「頭好痛，別大力搖我……」', '胖三公斤：「我很頑固！」', '卡費：「我可以分三期……」'];
  const js = JUNK.map((t, i) => ({ t, hp: i === 4 || i === 1 ? 2 : 1, x: 70 + (i % 3) * 100 + rand(-12, 12), y: 360 + Math.floor(i / 3) * 78 + rand(-8, 8), r: rand(-9, 9), out: false }));
  let swept = 0, pos = [...REST], last = [...REST], ghost = false;
  const tag = (j, i) => `<g id="jk${i}" transform="translate(${j.x} ${j.y}) rotate(${j.r})">${junkArt(i)}${hasArt('cj-junk-' + JUNK_ART[i]) ? `<rect x="-30" y="12" width="60" height="20" rx="10" fill="#3A2418" opacity=".85"/><text y="27" text-anchor="middle" class="fest-small" style="font-size:12px;font-weight:900" fill="#FFF4E0">${j.t}</text>` : `<rect x="-38" y="-16" width="76" height="32" rx="6" fill="#8C8478" stroke="#4A443C" stroke-width="2"/><text y="5" text-anchor="middle" class="fest-small" style="font-size:14px;font-weight:900" fill="#FFF4E0">${j.t}</text>`}</g>`;
  const broom = hasArt('cj-broom') ? `<image href="${artUrl('cj-broom')}" x="-60" y="-150" width="120" height="200"/>` : `<rect x="-4" y="-112" width="8" height="112" rx="3" fill="#9A6A3A" transform="rotate(-8)"/><g transform="translate(-14 -6)"><path d="M-26 0 h52 l10 46 h-72z" fill="#D9B45A" stroke="#8A6A2A" stroke-width="2"/>${[...Array(7)].map((_, i) => `<line x1="${-30 + i * 10}" y1="8" x2="${-34 + i * 11}" y2="44" stroke="#8A6A2A" stroke-width="1.5"/>`).join('')}</g>`;
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .14)}${hasArt('cj-kaigong-sign') ? `<image href="${artUrl('cj-kaigong-sign')}" x="41" y="89" width="118" height="158"/>` : ''}
    ${pill('sc', 200, 64, 170, '窮氣掃掉 0 / 6', '#3A2418', '#FFE08A')}
    <g id="gh" opacity="0" transform="translate(290 270)">${hasArt('cj-poorghost') ? `<image href="${artUrl('cj-poorghost')}" x="-56" y="-98" width="112" height="146"/>${T(0, 62, '窮神', 12)}` : `<path d="M-26 30 Q-30 -30 0 -34 Q30 -30 26 30 l-8 -8 l-9 8 l-9 -8 l-9 8 l-9 -8z" fill="#B4B0C8" stroke="#5A5670" stroke-width="2"/><circle cx="-9" cy="-10" r="4" fill="#3A3650"/><circle cx="9" cy="-10" r="4" fill="#3A3650"/><path d="M-8 8 q8 -7 16 0" stroke="#3A3650" stroke-width="2.5" fill="none"/>${T(0, 52, '窮神', 12)}`}</g>
    ${js.map(tag).join('')}<g id="br" class="fest-hit" filter="url(#fToy)">${broom}</g>`);
  const br = st.$('#br'); place(br, ...REST);
  st.say('初五「破五送窮」！拿掃把把<b>帳單、拖延症…</b>這些窮氣掃出門外。有的很頑固，要掃兩次。', 'temple');
  const out = (j, i) => {
    if (j.out) return; j.out = true; swept++; st.sfx.pop(); st.sfx.buzz?.(12); st.floatText(pick(['掃出去！', '送走了！', '掰掰！']), clamp(j.x, 40, 320), clamp(j.y, 200, 560), '#FFE08A');
    st.burst('star', clamp(j.x, 40, 320), clamp(j.y, 200, 560), 8, { color: '#FFE08A' });
    st.say(QUIP[i], 'temple');
    { const el = st.$('#jk' + i), bx = j.x, by = j.y, br0 = j.r; st.tween(260, (k) => el.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${br0 + k * 180}) scale(${(1 - k).toFixed(2)})`), () => { el.style.display = 'none'; }); } setPill(st, 'sc', `窮氣掃掉 ${swept} / 6`);
    if (swept === 3 && !ghost) { ghost = true; st.$('#gh').setAttribute('opacity', 1); st.say('窮神出現了：「我不想走…」再掃掉剩下的，祂就待不住了。', 'temple'); }
    if (swept >= js.length) {
      st.buttons([]); st.sfx.chime(); st.$('#gh').setAttribute('opacity', 0); st.burst('star', 290, 270, 14); st.floatText('窮神被趕走了！', 180, 250, '#FFE08A');
      st.later(1500, c.go);
    }
  };
  st.hold(br, {
    onStart() { st.zoom(180, 440, 300); },
    onMove(x, y) {
      const dx = x - last[0], dy = y - last[1]; last = [x, y]; pos = [x, y]; place(br, x, y);
      js.forEach((j, i) => { if (j.out) return; if (D([x, y], [j.x, j.y]) < 54) { j.x += dx * 1.15; j.y += dy * .7 + (j.y < y ? 0 : 0); j.x = j.x + (j.x < x ? -1.2 : 1.2); st.$('#jk' + i).setAttribute('transform', `translate(${j.x.toFixed(1)} ${j.y.toFixed(1)}) rotate(${j.r + dx * .6})`); if (j.x < 26 || j.x > 334 || j.y > 600 || j.y < 150) { if (j.hp > 1) { j.hp--; j.x = 180; j.y = 380; st.$('#jk' + i).setAttribute('transform', `translate(180 380) rotate(${j.r})`); st.floatText('還黏著！再掃一次', 180, 330, '#FFB0A0'); } else out(j, i); } } });
    },
    onUp() { st.reset(300); last = [...pos]; },
  });
  st.buttons([{ label: '幫我掃', on: () => { const i = js.findIndex((j) => !j.out); if (i < 0) return; const j = js[i]; st.tween(500, (k) => { st.$('#jk' + i).setAttribute('transform', `translate(${(j.x - k * (j.x + 40)).toFixed(1)} ${j.y}) rotate(${j.r - k * 40})`); }, () => out(j, i)); } }]);
}

// 第 3 關：接鞭炮炸出來的金幣、元寶，避開帳單
function coins(st, o, c) {
  const TOTAL = 11; let t = 0, bx = 180, tx = 180, assist = false, got = 0, bills = 0, id = 0;
  const items = [];
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .1)}${hasArt('cj-kaigong-sign') ? `<image href="${artUrl('cj-kaigong-sign')}" x="41" y="89" width="118" height="158"/>` : ''}
    ${hasArt('cj-firecracker') ? `<defs><clipPath id="fcc"><rect x="190" y="0" width="120" height="62"/></clipPath></defs><image href="${artUrl('cj-firecracker')}" x="${250 - 36}" y="-300" width="72" height="443" clip-path="url(#fcc)" opacity=".9"/>` : ''}
    ${T(250, 78, '劈哩啪啦！', 20, '#FFE08A', '#8E140F')}
    <g id="its"></g>${pill('cn', 110, 64, 150, '接到 0 枚', '#3A2418', '#FFE08A')}
    <g id="bw"><image href="${bowlUrl}" x="-58" y="-104" width="116" height="111" preserveAspectRatio="xMidYMax meet"/></g>`);
  const bw = st.$('#bw'), its = st.$('#its');
  st.say('鞭炮一響，財神撒錢！<b>左右滑</b>聚寶盆去接金幣、元寶，別接到<b>帳單</b>。', 'temple');
  c.touch({ down: (p) => { tx = clamp(p.x, 62, 298); assist = false; }, move: (p) => { tx = clamp(p.x, 62, 298); } });
  st.buttons([{ label: '幫我接', on: () => { assist = true; } }]);
  const spawn = () => {
    const kind = Math.random() < .17 ? 'bill' : Math.random() < .22 ? 'ingot' : 'coin', i = id++;
    const g = st.add(`<g id="fl${i}">${kind === 'bill' ? (hasArt('cj-junk-bill') ? `<g transform="translate(0 12)">${junkArt(0, .7)}</g>` : `<rect x="-24" y="-12" width="48" height="24" rx="4" fill="#8C8478" stroke="#4A443C" stroke-width="2"/><text y="5" text-anchor="middle" class="fest-small" style="font-size:12px;font-weight:900" fill="#FFF4E0">帳單</text>`) : kind === 'ingot' ? `<image href="${ingotUrl}" x="-21" y="-17" width="42" height="33"/>` : `<image href="${coinUrl}" x="-14" y="-15" width="28" height="31"/>`}</g>`);
    its.appendChild(g);
    items.push({ g, kind, x: 250 + rand(-12, 12), y: 70, vx: rand(-90, 90), vy: rand(-40, 40), rot: rand(-3, 3) });
  };
  let acc = 0;
  c.loop(33, (dt) => {
    t += dt; acc += dt;
    const rate = t < 3 ? .14 : .3;
    while (acc > rate && t < TOTAL - 1.5) { acc -= rate; spawn(); }
    if (assist) { const f = items.filter((x) => x.kind !== 'bill').sort((a, b) => b.y - a.y)[0]; if (f) tx = clamp(f.x, 62, 298); }
    bx += (tx - bx) * Math.min(1, dt * 12); place(bw, bx, 566);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.vy += 260 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.vx *= .995;
      if (it.x < 14 || it.x > 346) it.vx *= -1;
      it.g.setAttribute('transform', `translate(${it.x.toFixed(1)} ${it.y.toFixed(1)}) rotate(${(t * it.rot * 50) % 360})`);
      if (it.y > 520 && it.y < 580 && Math.abs(it.x - bx) < 52) {
        if (it.kind === 'bill') { bills++; got = Math.max(0, got - 2); st.sfx.knock(); st.floatText('帳單 -2', it.x, 500, '#FFB0A0'); } else { got += it.kind === 'ingot' ? 3 : 1; st.sfx.pop(); if (it.kind === 'ingot') st.floatText('+3', it.x, 500, '#FFE08A'); }
        setPill(st, 'cn', `接到 ${got} 枚`); it.g.remove(); items.splice(i, 1); continue;
      }
      if (it.y > 660) { it.g.remove(); items.splice(i, 1); }
    }
    if (t >= TOTAL && !items.length) { c.on = false; st.buttons([]); st.sfx.chime(); st.burst('coin', bx, 520, 18); st.floatText(`共接到 ${got} 枚！`, 180, 260, '#FFE08A'); o.coinsGot = got; st.later(1800, c.go); return false; }
  });
}

// 第 4 關：推開鐵捲門，看今年第一位客人
const GUESTS = [
  ['boss', '老闆', '新年快樂！開工紅包拿去～'], ['finance', '金融菁英', '今年一定長紅！先買個吉祥話。'], ['mama', '孕媽咪', '開工大吉！幫肚子裡的寶寶買點好東西。'],
  ['student', '學生', '老師說開學前要先來拜拜！'], ['driver', '司機大哥', '新年第一單，載你去財神殿！'], ['kid', '小朋友', '我要買糖果、我要紅包！'], ['miaokou', '廟口少年', '開工大吉！我第一個來捧場！'],
];
// 有全身站姿圖（cj-guest-<角色>）才會出現的客人，越多人生好圖，第一位客人就越多變化
const GUESTS_MORE = [
  ['dad', '爸爸', '新年快樂！女兒說一定要來你這買。'], ['agong', '阿公', '恭喜發財！阿公來給你開市啦～'], ['engineer', '工程師', '開工大吉！今年 bug 少一點就好。'],
  ['lawyer', '律師', '恭喜！開市第一筆，合約我幫你看過了。'], ['shorthair', '皮衣女孩', '新年快樂！今年也要衝！'], ['bajiu', '8+9', '老闆！開工大吉，兄弟挺你！'],
  ['junior', '國中生', '耶～我是第一個嗎？新年快樂！'], ['senior', '高中生', '新年快樂！買完我要去 K 書了。'], ['guitar', '吉他女孩', '開工大吉～幫你唱首新年歌！'],
  ['glam', '辣妹', '新年快樂～第一個來的有沒有打折？'], ['hoodie', '帽T男孩', '新年快樂！我排第一欸！'], ['pilgrim', '進香團大叔', '進香順路！恭喜發財～'], ['pilgrim2', '進香阿伯', '拜完拜順路來捧場，生意興隆！'],
  ['farmer', '農夫阿伯', '剛下田回來，第一筆給你做！'], ['taimei', '小太妹', '新年快樂～姐來給你開市啦！'],
  ['worker', '工地大哥', '開工大吉！工地也要順順利利！'], ['councilor', '議員', '恭喜發財！選民服務第一站！'],
  ['shades', '墨鏡女孩', '新年快樂！開市第一單，我要拍照打卡！'],
];
export const guestPool = () => [...GUESTS, ...GUESTS_MORE.filter((x) => hasArt('cj-guest-' + x[0]))];
function shutter(st, o, c) {
  const pool = guestPool(), last = (() => { try { return localStorage.getItem('cj-guest-last'); } catch { return ''; } })();
  const g = pick(pool.filter((x) => x[0] !== last)), ch = o.chars.byId(g[0]);
  try { localStorage.setItem('cj-guest-last', g[0]); } catch { /* 無痕模式 */ }
  c.guest = g[0];
  // 鐵捲門對準背景圖裡的店門口（門框 x160～277，捲起來的鐵門下緣 y178，地面 y388）
  // 客人站在店裡櫃台後面：櫃台桌面 y311 以下用同一張背景圖再蓋一次，客人胸口以下就被櫃台和盆栽擋住，不會像半身漂浮
  const X0 = 160, X1 = 277, Y0 = 178, Y1 = 388, DESK = 311;
  // 有全身站姿圖（cj-guest-<角色>）就讓客人整個人站在店門口；沒有就站在櫃台後面
  const full = hasArt('cj-guest-' + g[0]);
  const kgBg = hasArt('bg-chunjie-kaigong') ? `<clipPath id="desk"><rect x="${X0 - 4}" y="${DESK}" width="${X1 - X0 + 8}" height="${Y1 - DESK + 4}"/></clipPath><g clip-path="url(#desk)"><image href="${artUrl('bg-chunjie-kaigong')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/><rect width="360" height="645" fill="#2A140C" opacity=".1"/></g>` : '';
  const shutterArt = hasArt('cj-shutter') ? `<image href="${artUrl('cj-shutter')}" x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" preserveAspectRatio="none"/>` : `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="#9AA0A8"/>${[...Array(13)].map((_, i) => `<line x1="${X0}" y1="${Y0 + 12 + i * 16}" x2="${X1}" y2="${Y0 + 12 + i * 16}" stroke="#6A7078" stroke-width="2"/>`).join('')}<rect x="${(X0 + X1) / 2 - 15}" y="${Y1 - 14}" width="30" height="10" rx="3" fill="#4A5058"/>`;
  let prog = 0, sy = 0, base = 0, opened = false;
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .1)}${hasArt('cj-kaigong-sign') ? `<image href="${artUrl('cj-kaigong-sign')}" x="41" y="89" width="118" height="158"/>` : ''}
    <defs><clipPath id="shop"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}"/></clipPath></defs>
    <g clip-path="url(#shop)">${full ? '' : `<g id="gst" opacity="0"><image href="${ch.head}" x="${(X0 + X1) / 2 - 50}" y="${DESK + 18 - 119}" width="100" height="119"/></g>${kgBg}`}
      <g id="sh">${shutterArt}</g></g>
    ${full ? `<g id="gst" opacity="0"><image href="${artUrl('cj-guest-' + g[0])}" x="${(X0 + X1) / 2 - 60}" y="${Y1 + 14 - 200}" width="120" height="200" preserveAspectRatio="xMidYMax meet"/></g>` : ''}
    ${pill('gp', 200, 64, 200, '第一位客人是誰？', '#3A2418', '#FFE08A')}
    <g id="arw" transform="translate(${(X0 + X1) / 2} 440)"><path d="M0 -26 L14 -6 H5 V20 H-5 V-6 H-14Z" fill="#FFE08A" stroke="#8E140F" stroke-width="2"/>${T(0, 44, '往上推', 14, '#FFE08A', '#8E140F')}</g>
    <g id="gb" opacity="0"></g>`);
  const sh = st.$('#sh');
  st.say('開工啦！手指<b>往上推鐵捲門</b>，看看今年第一位客人是誰。', 'temple');
  const apply = () => { sh.setAttribute('transform', `translate(0 ${(-prog * (Y1 - Y0)).toFixed(1)})`); st.$('#gst').setAttribute('opacity', full ? (prog > .9 ? 1 : 0) : Math.min(1, prog * 3).toFixed(2)); };
  const open = () => {
    if (opened) return; opened = true; prog = 1; apply(); st.buttons([]); st.$('#arw').setAttribute('opacity', 0); st.sfx.bowl(); st.burst('star', 218, 250, 16); st.burst('paper', 218, 200, 10, () => ({ vx: rand(-80, 80), vy: rand(-60, 0), g: 160, life: 1.6, color: '#E0443E' }));
    setPill(st, 'gp', `第一位客人：${g[1]}！`, '#FFE08A', '#8E140F');
    st.$('#gb').innerHTML = bubble('gbb', 200, 440, 230, 54, [`${g[1]}：`, g[2]], 14); st.$('#gb').setAttribute('opacity', 1);
    st.say(`${g[1]}：「${g[2]}」`, 'temple');
    st.later(2400, c.go);
  };
  c.touch({
    down: (p) => { sy = p.y; base = prog; },
    move: (p) => { if (opened) return; prog = clamp(base + (sy - p.y) / 150, 0, 1); apply(); if (prog > .96) open(); },
    up: () => { if (!opened && prog < .96) { st.tween(300, (k) => { prog = prog * (1 - k * .5); apply(); }); } },
  });
  st.buttons([{ label: '幫我開', on: () => st.tween(700, (k) => { prog = Math.max(prog, k); apply(); }, open) }]);
}

// kaigongLight：games-1 的「點鞭炮」那一關，由 games-1 傳進來（避免互相 import）
export function day5(st, o, light) { day5New(st, o, sweep, light, coins, shutter); }
export { day1, day3 };

// 之後想換成 Gemini 圖時可以放進 src/assets/fest/（目前都是程式畫，這份只是備忘）：
//   bg-chunjie-home / bg-chunjie-jieshen / bg-chunjie-kaigong（已有）、ss-zaojun / ss-jar（已有）
//   cj-bill（帳單，初五掉落物）、cj-broom（掃把）、cj-shutter（鐵捲門）、cj-pocket（外婆口袋）、cj-lantern（迎字燈籠）

// 加碼玩法標記（mini/morefest.js）
Object.assign(lantern, { xid: 'cjlantern' }); Object.assign(guess, { xid: 'cjguess' }); Object.assign(report, { xid: 'cjreport' }); Object.assign(sweep, { xid: 'cjsweep' }); Object.assign(coins, { xid: 'cjcoins' });

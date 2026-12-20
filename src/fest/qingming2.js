// 清明前半場：上山掃墓（固定）→ 隨機一關：潤餅搶手 或 擲筊問祖先吃飽沒 → 回 games-2 回家包一捲潤餅
import { art, hasArt, artUrl, clamp, rand, pick, place, surnameOf } from './core.js';
import { tossJiao } from '../jiaotoss.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const hill = () => (hasArt('bg-chongyang') ? `<image href="${artUrl('bg-chongyang')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : '<rect width="360" height="645" fill="#BFE0F0"/><rect y="330" width="360" height="315" fill="#7FB550"/>');
const tip = (t) => `<text id="tip" x="180" y="150" text-anchor="middle" class="fest-tip">${t}</text>`;
const sign = (t, id = 'cnt') => `<text id="${id}" x="180" y="112" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">${t}</text>`;
const nameOf = (o, id) => o.chars?.byId?.(id)?.name || '家人';
const faceOf = (o, id) => o.chars?.byId?.(id)?.face || '';

// 墓：土丘＋圈椅式墓圍＋墓碑（座標以 (0,0) 為墓底中心）
const tombOld = (txt) => `<path d="M-150-60Q-140-190 0-200Q140-190 150-60Z" fill="#6FA04A"/><path d="M-130-80Q-120-175 0-184Q120-175 130-80" fill="#86B85A"/>
  <path d="M-170 0V-70Q-170-150 0-150Q170-150 170-70V0H140V-66Q140-122 0-122Q-140-122-140-66V0Z" fill="#A9A49A" stroke="#6E6A62" stroke-width="2"/>
  <rect x="-180" y="-8" width="360" height="20" rx="4" fill="#BDB8AE" stroke="#6E6A62" stroke-width="2"/>
  <path d="M-52-4V-112Q0-140 52-112V-4Z" fill="#7E7A72" stroke="#4E4A44" stroke-width="2.5"/><path d="M-42-10V-104Q0-126 42-104V-10Z" fill="#8E8A80"/>
  ${[...txt].map((c, i) => `<text x="0" y="${-96 + i * 15}" text-anchor="middle" font-size="14" font-weight="900" fill="#FFE9A8" stroke="#5A3A10" stroke-width=".6">${c}</text>`).join('')}`;
let SUR = ''; // 這次掃墓的祖先姓氏（玩家設定，沒設就不寫姓）
const ancestor = () => (SUR ? `${SUR}氏歷代祖先` : '歷代祖先');
// 碑面在圖中約 x275–445、y200–370（720x600 → 340x283），文字置中排在碑面內
const stele = (txt) => { const n = [...txt].length, step = Math.min(13, 66 / n), y0 = -144 - ((n - 1) * step) / 2 + 4.5; return [...txt].map((c, i) => `<text x="0" y="${(y0 + i * step).toFixed(1)}" text-anchor="middle" font-size="${Math.min(13, step + 1).toFixed(1)}" font-weight="900" fill="#FFE9A8" stroke="#5A3A10" stroke-width=".5">${c}</text>`).join(''); };
const tomb = (txt = ancestor()) => (hasArt('qm-tomb')
  ? `<image href="${artUrl('qm-tomb')}" x="-170" y="-278" width="340" height="283"/>${stele(txt)}`
  : tombOld(txt));
const INCOLD = '<ellipse cx="0" cy="2" rx="22" ry="6" fill="#5A4A3A"/><rect x="-4" y="-30" width="8" height="30" fill="#A0742A"/>' + [-7, 0, 7].map((x) => `<path d="M${x} -30v-24" stroke="#C83A2A" stroke-width="2.5"/><circle cx="${x}" cy="-55" r="2.5" fill="#FFB84A"/>`).join('');
const FOODS = [['orange', -66, 26, 24], ['apple', -42, 26, 28], ['cake', -12, 30, 29], ['turtle', 24, 34, 26], ['tangyuan', 62, 36, 26]];
const OFFOLD = '<rect x="-96" y="0" width="192" height="26" rx="5" fill="#8A5A30" stroke="#5A3A1A" stroke-width="2"/><circle cx="-62" cy="-6" r="11" fill="#F59A1E"/><circle cx="-44" cy="-6" r="11" fill="#E85A3A"/><rect x="-24" y="-18" width="32" height="20" rx="4" fill="#F7E9CC" stroke="#D2B88A"/><ellipse cx="38" cy="-4" rx="22" ry="9" fill="#E0443E"/><path d="M62 0l6-14 6 14z" fill="#FFF"/>';
const INGOLD = '<path d="M-16 0Q-12-14 0-14T16 0L12 8H-12Z" fill="#F2C84A" stroke="#A8782A" stroke-width="2"/>';
const PCOL = ['#F2D24A', '#E85A3A', '#F4F0E8', '#5A8AD8', '#6BB84A'];
const PNAME = { '#F2D24A': ['yellow', 53, 56], '#E85A3A': ['red', 53, 49], '#F4F0E8': ['white', 53, 54], '#5A8AD8': ['blue', 53, 48], '#6BB84A': ['green', 53, 43] };
const paper = (c) => (PNAME[c] && hasArt('qm-paper-' + PNAME[c][0]) ? `<image href="${artUrl('qm-paper-' + PNAME[c][0])}" x="-26.5" y="${-PNAME[c][2] / 2}" width="53" height="${PNAME[c][2]}"/>` : paperOld(c));
const paperOld = (c) => `<rect x="-13" y="-17" width="26" height="34" fill="${c}" stroke="#8A6A3A" stroke-width="1.2"/><path d="M-8-9h16M-8-3h16M-8 3h16" stroke="#8A6A3A" stroke-width="1" opacity=".45"/>`;
const WSZ = [[46, 52], [64, 47], [57, 52]];
const weedImg = (i) => { const k = i % 3, [w, h] = WSZ[k]; return hasArt('qm-weed-' + (k + 1)) ? `<image href="${artUrl('qm-weed-' + (k + 1))}" x="${-w / 2}" y="${-h + 4}" width="${w}" height="${h}"/>` : weedSvg; };
const weedSvg = '<path d="M0 0l-9-26M0 0l2-32M0 0l12-24M0 0l-16-14M0 0l17-12" stroke="#2E7A22" stroke-width="5" stroke-linecap="round" fill="none"/>';

/* ---------- A：上山掃墓（固定）：拔草 → 壓墓紙（風來要按住）→ 上香拜 ---------- */
function sweep(st, o, next) {
  const TX = 180, OY = 64, TY = 452 + OY, TS = .95;
  const MW = [[120, 285], [160, 270], [200, 270], [240, 285], [100, 312], [260, 312], [75, 335], [285, 335]].map(([x, y]) => [x, y + OY]); // 雜草候選位置
  const SLOT = [[100, 312], [140, 276], [220, 276], [260, 312], [180, 262]].map(([x, y]) => [x, y + OY]); // 墓紙位置
  const weeds = shuffle(MW).slice(0, Math.floor(rand(5, 8))), cols = shuffle(PCOL);
  let pulled = 0, placed = 0, blown = 0, phase = 'weed', pressing = 0, bows = 0;
  const used = SLOT.map(() => null), P = cols.map((c, i) => ({ i, c, slot: -1, away: false, el: null }));
  const TRAY = P.map((_, i) => [46 + i * 67, 560]);
  st.progress(0, 4);
  st.set(`${hill()}
    <g transform="translate(${TX} ${TY}) scale(${TS})">${tomb()}</g>
    ${weeds.map(([x, y], i) => `<g id="wd${i}" class="fest-hit" data-nograb transform="translate(${x} ${y})"><circle cy="-14" r="30" fill="#000" opacity="0"/>${weedImg(i)}</g>`).join('')}
    <g id="pp"></g>
    <g id="wind" opacity="0" pointer-events="none"><path d="M0 0h70l-14-12M70 0l-14 12M10 22h54l-12-10" stroke="#FFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/></g>
    ${sign(`雜草 0 / ${weeds.length}`)}${tip('點雜草把牠拔掉')}`);
  st.say(`清明掃墓，第一件事是<b>清理墳頭</b>：把雜草一叢一叢<b>點掉</b>（共 ${weeds.length} 叢）。拔乾淨了，再壓墓紙。`, 'temple');
  const cnt = st.$('#cnt');
  // 手指是不是按著畫面（風來時要壓住墓紙）
  const dn = () => { pressing++; }, upf = () => { pressing = Math.max(0, pressing - 1); };
  st.svg.addEventListener('pointerdown', dn); addEventListener('pointerup', upf); addEventListener('pointercancel', upf);
  st.onCleanup(() => { st.svg.removeEventListener('pointerdown', dn); removeEventListener('pointerup', upf); removeEventListener('pointercancel', upf); });
  weeds.forEach((_, i) => {
    const el = st.$('#wd' + i), [x, y] = weeds[i];
    el.addEventListener('click', () => {
      if (phase !== 'weed' || el.dataset.gone) return; el.dataset.gone = '1'; pulled++;
      st.sfx.pop(); st.burst('spark', x, y - 10, 8, { color: '#6BB84A' }); st.floatText(pick(['拔掉！', '清乾淨', '連根拔起']), x, y - 40, '#E8FFC8');
      st.tween(300, (k, e) => { place(el, x, y - e * 40, 1 - e * .3); el.setAttribute('opacity', 1 - k); }, () => { el.style.display = 'none'; });
      cnt.textContent = `雜草 ${pulled} / ${weeds.length}`; st.progress(Math.round(pulled / weeds.length), 4);
      if (pulled >= weeds.length) st.later(500, startPaper);
    });
  });
  st.buttons([{ label: '幫我拔', on: () => { const e = weeds.findIndex((_, i) => !st.$('#wd' + i).dataset.gone); if (e >= 0) st.$('#wd' + e).dispatchEvent(new MouseEvent('click')); } }]);

  function startPaper() {
    phase = 'paper'; st.progress(1, 4); cnt.textContent = `墓紙 0 / ${P.length}`; st.$('#tip').textContent = '把墓紙拖到墳上，風來按住';
    st.say('接著<b>壓墓紙</b>（掛紙）：把五色墓紙<b>拖到墳上</b>，壓上小石頭。<b>風一來要用手指壓住畫面</b>，不然紙會被吹走，吹走的要<b>點一下追回來</b>。', 'temple');
    P.forEach((p) => {
      p.el = st.add(`<g class="fest-hit" data-nograb filter="url(#fToy)">${paper(p.c)}</g>`); st.$('#pp').appendChild(p.el); place(p.el, ...TRAY[p.i]);
      st.hold(p.el, {
        magnet: () => { const k = used.findIndex((u) => u === null); return phase === 'paper' && !p.away && p.slot < 0 && k >= 0 ? [...SLOT[nearestFree(p.pos || TRAY[p.i])], 48] : null; },
        onStart() { if (p.slot >= 0 || p.away) return; },
        onMove(x, y) { if (p.slot >= 0 || p.away) return; p.pos = [x, y]; place(p.el, x, y, 1.1); },
        onUp() {
          if (p.slot >= 0 || p.away || phase !== 'paper') return;
          const k = nearestFree(p.pos || TRAY[p.i]);
          if (k >= 0 && Math.hypot(p.pos[0] - SLOT[k][0], p.pos[1] - SLOT[k][1]) < 58) put(p, k); else st.tween(250, (t, e) => place(p.el, p.pos[0] + (TRAY[p.i][0] - p.pos[0]) * e, p.pos[1] + (TRAY[p.i][1] - p.pos[1]) * e));
        },
      });
    });
    st.buttons([]); st.later(rand(3000, 4200), gust);
  }
  const nearestFree = (pos) => { let k = -1, b = 1e9; SLOT.forEach((s, i) => { if (used[i] === null) { const d = Math.hypot(pos[0] - s[0], pos[1] - s[1]); if (d < b) { b = d; k = i; } } }); return k; };
  function put(p, k) {
    p.slot = k; used[k] = p; placed++; place(p.el, ...SLOT[k], 1, (k - 2) * 6);
    p.stone = st.add(`<g pointer-events="none" transform="translate(${SLOT[k][0] + 2} ${SLOT[k][1] - 6})">${hasArt('qm-stone') ? `<image href="${artUrl('qm-stone')}" x="-13" y="-9" width="26" height="19"/>` : '<ellipse rx="10" ry="7" fill="#8E8A80" stroke="#4E4A44" stroke-width="1.5"/><ellipse cx="-3" cy="-2" rx="4" ry="2" fill="#B8B4AA"/>'}</g>`);
    st.sfx.pop(); st.burst('spark', SLOT[k][0], SLOT[k][1], 6, { color: '#FFE29A' });
    cnt.textContent = `墓紙 ${placed} / ${P.length}`; st.progress(1 + (placed >= P.length ? 1 : 0), 4);
    if (placed >= P.length) { phase = 'bow0'; st.later(600, startBow); }
  }
  // 風：先出箭頭預告，要在風吹到時壓住畫面
  function gust() {
    if (phase !== 'paper' || !st.alive) return;
    if (placed < 1) { st.later(1500, gust); return; }
    const side = Math.random() < .5 ? -1 : 1, wd = st.$('#wind');
    place(wd, side < 0 ? 20 : 340, 330, side < 0 ? 1 : -1); wd.setAttribute('opacity', '1');
    st.floatText('風來了！按住！', 180, 220, '#FFE14A'); st.sfx.pop(); st.buttons([{ label: '按住壓紙！', primary: true, on: () => {} }]);
    const ab = st.svg.parentElement.querySelector('.fest-actions'); const bdn = () => { pressing++; }; ab.addEventListener('pointerdown', bdn);
    st.later(1500, () => {
      ab.removeEventListener('pointerdown', bdn); wd.setAttribute('opacity', '0'); st.buttons([]);
      if (phase === 'paper') {
        if (pressing > 0) { st.floatText('壓住了！', 180, 300, '#E8FFC8'); st.sfx.chime?.(); }
        else { const mine = P.filter((p) => p.slot >= 0); if (mine.length) blow(pick(mine), side); }
        st.later(rand(3200, 5200), gust);
      }
    });
  }
  function blow(p, side) {
    const k = p.slot; used[k] = null; p.slot = -1; p.away = true; placed--; blown++; p.stone?.remove(); p.stone = null;
    cnt.textContent = `墓紙 ${placed} / ${P.length}`;
    const tx = clamp(SLOT[k][0] - side * rand(110, 150), 30, 330), ty = rand(150, 230);
    st.sfx.pop(); st.floatText('咻～紙飛走了！', SLOT[k][0], SLOT[k][1] - 30, '#FFB0A0');
    st.tween(700, (t, e) => place(p.el, SLOT[k][0] + (tx - SLOT[k][0]) * e, SLOT[k][1] + (ty - SLOT[k][1]) * e - Math.sin(t * Math.PI) * 40, 1, t * 540));
    const back = () => { if (!p.away) return; p.away = false; st.tween(350, (t, e) => place(p.el, tx + (TRAY[p.i][0] - tx) * e, ty + (TRAY[p.i][1] - ty) * e, 1, 540 * (1 - e))); };
    const onTap = () => { if (!p.away) return; st.floatText('抓到了！', tx, ty - 30, '#E8FFC8'); st.sfx.chime?.(); p.el.removeEventListener('click', onTap); back(); };
    st.later(750, () => { p.el.addEventListener('click', onTap); st.later(3600, () => { p.el.removeEventListener('click', onTap); if (p.away) { st.floatText('自己飄回來了', tx, ty - 30, '#FFF4D0'); back(); } }); });
  }
  // 上香拜三拜
  function startBow() {
    phase = 'bow'; st.progress(3, 4); st.$('#tip').textContent = '向祖先鞠躬三次'; cnt.textContent = '鞠躬 0 / 3'; st.zoom(180, 380 + OY, 280);
    st.add(`<g pointer-events="none" transform="translate(180 ${TY + 44})">${hasArt('qm-incense') ? `<image href="${artUrl('qm-incense')}" x="-34" y="-76" width="68" height="76"/>` : INCOLD}</g>`);
    st.say(`墓紙都壓好了${blown ? `（風吹跑了 ${blown} 張都追回來了）` : ''}！最後<b>點「鞠躬」三次</b>，向祖先上香、拜三拜。`, 'temple');
    st.buttons([{ label: '鞠躬 0 / 3', primary: true, on: bow }]);
    const bowEl = st.svg.parentElement;
    function bow() {
      bows++; st.sfx.pop(); st.burst('smoke', 180, TY - 40, 3, { vy: -30 }); cnt.textContent = `鞠躬 ${bows} / 3`;
      const b = bowEl.querySelector('.fest-btn'); if (b) b.textContent = `鞠躬 ${bows} / 3`;
      if (bows >= 3) { phase = 'done'; st.buttons([]); st.reset(); st.progress(4, 4); st.burst('star', 180, 300, 18); st.sfx.chime?.(); st.later(900, () => next(`上山掃了墓：拔了 ${weeds.length} 叢雜草，壓好 ${P.length} 張墓紙${blown ? `（被風吹跑 ${blown} 次）` : ''}，上香拜了三拜。`)); }
    }
  }
}

/* ---------- B：潤餅搶手：全家同時喊單，第二輪只說「老樣子」 ---------- */
const ING = [
  { id: 'cabbage', name: '高麗菜', c: '#B8DC8A' }, { id: 'sprout', name: '豆芽菜', c: '#F4EFD8' }, { id: 'egg', name: '蛋絲', c: '#F7D64A' },
  { id: 'tofu', name: '豆干絲', c: '#B8885A' }, { id: 'peanut', name: '花生糖粉', c: '#D8A868' }, { id: 'cilantro', name: '香菜', c: '#4E9A3E' },
];
const byIng = (id) => ING.find((x) => x.id === id);
const icon = (f, s = 1) => `<g transform="scale(${s})">${art('rb-' + f.id, 56, 40, `<ellipse rx="26" ry="14" fill="#FFF" stroke="#D8C8B0"/><rect x="-14" y="-5" width="28" height="9" rx="4" fill="${f.c}"/>`)}</g>`;
const WHO = ['agong', 'ama', 'kid', 'dad', 'mom'];
function orders(st, o, next) {
  const pool = WHO.filter((id) => id !== o.me?.id), fam = shuffle(pool).slice(0, 3);
  const mk = () => { const w = shuffle(ING).slice(0, Math.floor(rand(2, 4))), rest = ING.filter((x) => !w.includes(x)); return { want: w.map((x) => x.id), no: Math.random() < .6 ? pick(rest).id : '' }; };
  const od = fam.map((id) => ({ id, ...mk(), done: false }));
  const SEAT = [[60, 164], [180, 164], [300, 164]], TRAYP = ING.map((_, i) => [62 + (i % 3) * 118, i < 3 ? 488 : 548]), PLATE = [180, 372];
  let round = 1, plate = [], timeLeft = 55, over = false, score = 0, wrong = 0; const blocked = {};
  st.progress(0, 4);
  st.set(`<rect width="360" height="645" fill="#CFE6C0"/><rect y="330" width="360" height="315" fill="#C9A06A"/>
    ${hasArt('qm-plate') ? `<image href="${artUrl('qm-plate')}" x="${PLATE[0] - 134}" y="${PLATE[1] + 6 - 82}" width="268" height="164"/>` : `<ellipse cx="${PLATE[0]}" cy="${PLATE[1] + 6}" rx="122" ry="56" fill="#F4F0E8" stroke="#5A7AB8" stroke-width="2.5"/><ellipse cx="${PLATE[0]}" cy="${PLATE[1] + 6}" rx="100" ry="44" fill="#F7E9CC" stroke="#E2CDA4"/>`}<g id="lay"></g>
    ${od.map((m, i) => `<g id="m${i}" class="fest-hit" data-nograb transform="translate(${SEAT[i][0]} ${SEAT[i][1]})"><circle r="30" fill="#FFF4E0" stroke="#7BB35A" stroke-width="3"/><clipPath id="qf${i}"><circle r="28"/></clipPath><image href="${faceOf(o, m.id)}" x="-28" y="-28" width="56" height="56" clip-path="url(#qf${i})" preserveAspectRatio="xMidYMid slice"/><text y="46" text-anchor="middle" class="fest-small" fill="#3A5A2A" stroke="#fff" stroke-width="3" paint-order="stroke">${nameOf(o, m.id)}</text><g id="mk${i}"></g></g><g id="bb${i}" pointer-events="none"></g>`).join('')}
    ${ING.map((f, i) => `<g id="ig${f.id}" class="fest-hit" data-nograb transform="translate(${TRAYP[i][0]} ${TRAYP[i][1]})">${icon(f)}<text y="30" text-anchor="middle" class="fest-small" fill="#5A3A20" stroke="#fff" stroke-width="3" paint-order="stroke">${f.name}</text></g>`).join('')}
    <g id="kidwrap"></g>
    <rect x="70" y="100" width="220" height="12" rx="6" fill="#3A2A1A" opacity=".7"/><rect id="tb" x="72" y="102" width="216" height="8" rx="4" fill="#7BB35A"/>`);
  const tb = st.$('#tb');
  const say = () => st.say(round === 1
    ? '全家<b>同時喊單</b>！看泡泡裡要什麼料（打叉的不要）：<b>點料</b>放進餅皮，再<b>點那位家人</b>把潤餅給他。小姪子會偷料，<b>點他</b>趕走。'
    : '<b>第二輪！</b>大家只喊「<b>老樣子</b>」，還記得剛剛每個人要什麼嗎？記不得就看他們的反應。限時內包完。', 'temple');
  function bubbles() {
    od.forEach((m, i) => {
      const [sx, sy] = SEAT[i], g = st.$('#bb' + i);
      if (m.done) { g.innerHTML = ''; return; }
      g.innerHTML = round === 1
        ? `<g transform="translate(${sx} ${sy + 84})"><rect x="-54" y="-16" width="108" height="${m.no ? 62 : 38}" rx="12" fill="#FFFDF4" stroke="#7BB35A" stroke-width="2"/>${m.want.map((id, k) => `<g transform="translate(${-34 + k * 34} 2) scale(.5)">${icon(byIng(id), 1)}</g>`).join('')}${m.no ? `<g transform="translate(0 32) scale(.5)">${icon(byIng(m.no), 1)}<path d="M-20-14L20 14M20-14L-20 14" stroke="#E0443E" stroke-width="7" stroke-linecap="round"/></g>` : ''}</g>`
        : `<g transform="translate(${sx} ${sy + 84})"><rect x="-44" y="-14" width="88" height="30" rx="12" fill="#FFFDF4" stroke="#E0A040" stroke-width="2"/><text y="7" text-anchor="middle" class="fest-small" fill="#7A3A1A">老樣子！</text></g>`;
    });
  }
  const FH = { cabbage: .412, sprout: .405, egg: .381, tofu: .368, peanut: .359, cilantro: .395 };
  const drawPlate = () => { st.$('#lay').innerHTML = plate.map((id, k) => (hasArt('qm-fill-' + id) ? `<image href="${artUrl('qm-fill-' + id)}" x="${PLATE[0] - 70}" y="${PLATE[1] - 28 + k * 9}" width="140" height="${(140 * FH[id]).toFixed(1)}"/>` : `<path d="M${PLATE[0] - 66} ${PLATE[1] - 22 + k * 11} q33-9 66 0 t66 0" stroke="${byIng(id).c}" stroke-width="7" stroke-linecap="round" fill="none"/>`)).join(''); };
  ING.forEach((f) => st.$('#ig' + f.id).addEventListener('click', () => {
    if (over || blocked[f.id] || plate.includes(f.id) || plate.length >= 5) return; plate.push(f.id); st.sfx.pop(); st.burst('spark', PLATE[0], PLATE[1], 4, { color: f.c }); drawPlate();
  }));
  od.forEach((m, i) => st.$('#m' + i).addEventListener('click', () => {
    if (over || m.done) return; if (!plate.length) { st.floatText('餅皮上還沒有料', SEAT[i][0], SEAT[i][1] - 40, '#9A5A2A'); return; }
    const miss = m.want.filter((id) => !plate.includes(id)), bad = m.no && plate.includes(m.no);
    if (!miss.length && !bad) {
      m.done = true; score++; st.sfx.chime?.(); st.burst('heart', SEAT[i][0], SEAT[i][1], 10);
      st.$('#mk' + i).innerHTML = '<circle cx="22" cy="-22" r="11" fill="#7BB35A"/><path d="M16-22l4 4 8-8" stroke="#FFF" stroke-width="3" fill="none"/>'; st.floatText(pick(['好吃！', '對味！', '謝謝～']), SEAT[i][0], SEAT[i][1] - 40, '#3A7A2A');
    } else { wrong++; timeLeft = Math.max(0, timeLeft - 3); st.sfx.knock?.(); st.floatText(bad ? `${byIng(m.no).name}不要啦！` : (round === 1 ? '少了料～' : '不對，不是老樣子'), clamp(SEAT[i][0], 80, 280), SEAT[i][1] - 40, '#9A3A2A'); }
    plate = []; drawPlate(); bubbles();
    if (od.every((x) => x.done)) { if (round === 1) { round = 2; od.forEach((x) => { x.done = false; }); od.forEach((_, k) => { st.$('#mk' + k).innerHTML = ''; }); st.progress(2, 4); say(); st.floatText('第二輪！', 180, 280, '#FFE14A'); bubbles(); } else finish(true); }
  }));
  st.buttons([{ label: '重來', on: () => { plate = []; drawPlate(); } }]);
  // 小姪子偷料
  function thief() {
    if (over) return; const free = ING.filter((f) => !blocked[f.id]); if (!free.length) return;
    const f = pick(free); blocked[f.id] = true; plate = plate.filter((x) => x !== f.id); drawPlate();
    const el = st.$('#ig' + f.id), [x, y] = TRAYP[ING.indexOf(f)]; el.setAttribute('opacity', '.25');
    const kid = st.add(`<g class="fest-hit" data-nograb transform="translate(${x + 24} ${y - 10})"><circle r="22" fill="#FFF4E0" stroke="#E0443E" stroke-width="3"/><image href="${faceOf(o, 'kid')}" x="-20" y="-20" width="40" height="40" preserveAspectRatio="xMidYMid slice"/><text y="-28" text-anchor="middle" class="fest-small" fill="#9A2A1A" stroke="#fff" stroke-width="3" paint-order="stroke">偷吃！</text></g>`); st.$('#kidwrap').appendChild(kid);
    let gone = false; const back = (ok) => { if (gone) return; gone = true; kid.remove(); el.setAttribute('opacity', '1'); if (ok) { st.sfx.pop(); st.floatText('趕走小偷！', x, y - 40, '#E8FFC8'); } blocked[f.id] = false; };
    kid.addEventListener('click', () => back(true)); st.later(3200, () => { if (!gone) { st.floatText('被偷吃光了…', x, y - 40, '#FFB0A0'); back(false); } });
    st.later(rand(5500, 8500), thief);
  }
  st.later(rand(5000, 7000), thief);
  let last = performance.now();
  const loop = (now) => {
    if (!st.alive || over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; timeLeft -= dt;
    tb.setAttribute('width', (clamp(timeLeft / 55, 0, 1) * 216).toFixed(1)); tb.setAttribute('fill', timeLeft > 15 ? '#7BB35A' : '#E0443E');
    if (timeLeft <= 0) { finish(false); return; } requestAnimationFrame(loop);
  };
  function finish(win) {
    if (over) return; over = true; st.buttons([]); st.progress(4, 4);
    if (win) { st.burst('star', 180, 260, 22); st.sfx.chime?.(); }
    st.say(win ? `全家的單都包好了！錯了 ${wrong} 次。` : '時間到了，家人說吃飽了，剩下的留著明天吃。', 'temple');
    st.later(1500, () => next(win ? `全家喊單，兩輪都包對了（失誤 ${wrong} 次）！` : `全家喊單搶潤餅，包對了 ${score} 捲，時間先到了。`));
  }
  bubbles(); say(); requestAnimationFrame(loop);
}

/* ---------- C：擲筊問祖先吃飽沒：不是聖筊就邊等邊摺元寶，聽家人講祖先的故事 ---------- */
const STORIES = [
  ['agong', '你們阿祖啊，以前最愛吃紅龜粿，每年清明都要我多帶一盒上山。'],
  ['ama', '阿祖種田很辛苦，可是只要有人來，他都先把最好的留給客人。'],
  ['dad', '我小時候阿祖會偷塞零用錢給我，還說不要跟你阿嬤講。'],
  ['mom', '聽說阿祖當年是用扁擔一路挑著全家搬到這裡來的。'],
  ['kid', '阿祖是不是也跟我一樣愛吃糖啊？那我今天多放一顆給他。'],
  ['agong', '以前掃墓都要走一個鐘頭的山路，現在有車子，阿祖一定也很高興。'],
];
function ask(st, o, next) {
  const need = Math.floor(rand(2, 5)), say0 = shuffle(STORIES), ALT = [180, 500];
  let tries = 0, ingots = 0, over = false, busy = false;
  st.progress(0, 4);
  st.set(`${hill()}
    <g transform="translate(${ALT[0]} ${ALT[1]}) scale(.9)">${tomb()}</g>
    <g id="offer" transform="translate(${ALT[0]} ${ALT[1] + 22})">${hasArt('qm-table') ? `<image href="${artUrl('qm-table')}" x="-95" y="-26" width="190" height="93"/>${FOODS.map(([k, x, w, h]) => `<image href="${artUrl('qm-food-' + k)}" x="${x - w / 2}" y="${-4 - h}" width="${w}" height="${h}"/>`).join('')}` : OFFOLD}</g>
    <g id="ing"></g><g id="spk"></g><g id="fold" transform="translate(290 214)" pointer-events="none"></g>
    ${sign('問了 0 次')}${tip('聖筊＝祖先吃飽了')}`);
  const cnt = st.$('#cnt');
  const showFold = (n) => { const k = n <= 0 ? 'flat' : n >= 3 ? 'done' : 'half'; st.$('#fold').innerHTML = hasArt('qm-yb-' + k) ? `<image href="${artUrl('qm-yb-' + k)}" x="-34" y="-24" width="68" height="48"/>` : ''; };
  const drawIng = () => { st.$('#ing').innerHTML = Array.from({ length: ingots }, (_, i) => `<g transform="translate(${46 + (i % 8) * 38} ${600 - Math.floor(i / 8) * 20})">${hasArt('qm-yb-done') ? `<image href="${artUrl('qm-yb-done')}" x="-17" y="-20" width="34" height="20"/>` : INGOLD}</g>`).join(''); };
  function story() {
    if (over) return; const [who, txt] = say0[tries % say0.length], need3 = 3; let n = 0; showFold(0);
    st.$('#spk').innerHTML = `<g transform="translate(70 214)"><circle r="30" fill="#FFF4E0" stroke="#7BB35A" stroke-width="3"/><clipPath id="qs"><circle r="28"/></clipPath><image href="${faceOf(o, who)}" x="-28" y="-28" width="56" height="56" clip-path="url(#qs)" preserveAspectRatio="xMidYMid slice"/></g>`;
    st.say(`${tries === 0 ? '擲筊前先<b>摺幾個元寶</b>給祖先。' : '笑筊，祖先還沒吃飽，再等一等。'}一邊摺元寶，一邊聽${nameOf(o, who)}說：「${txt}」`, 'temple');
    st.buttons([{ label: `摺元寶 0 / ${need3}`, primary: true, on: () => {
      n++; ingots++; st.sfx.pop(); drawIng(); showFold(n); st.burst('star', 180, 600, 4, { color: '#F2C84A' });
      const b = st.svg.parentElement.querySelector('.fest-btn'); if (b) b.textContent = `摺元寶 ${n} / ${need3}`;
      if (n >= need3) { st.later(350, toss); }
    } }]);
  }
  async function toss() {
    if (busy || over) return; busy = true; st.buttons([]);
    const last = tries + 1 >= need, key = last ? 'sheng' : (Math.random() < .5 ? 'xiao' : 'yin');
    const faces = key === 'sheng' ? ['flat', 'round'] : key === 'xiao' ? ['flat', 'flat'] : ['round', 'round'];
    if (Math.random() < .5) faces.reverse();
    const ok = await tossJiao({ tip: '跟祖先說：吃飽了嗎？聖筊我們就收供品', faces, key });
    busy = false; if (!st.alive) return;
    if (!ok) { st.buttons([{ label: '擲筊問祖先', primary: true, on: toss }]); return; }
    tries++; cnt.textContent = `問了 ${tries} 次`; st.progress(Math.min(3, tries), 4);
    if (key === 'sheng') { over = true; st.sfx.chime?.(); st.burst('star', 180, 360, 22); st.$('#offer').style.transition = 'opacity .6s'; st.$('#offer').style.opacity = '0'; st.say('<b>聖筊！</b>祖先吃飽了，可以收供品了。把元寶燒給祖先，大家再一起拜三拜。', 'temple'); st.progress(4, 4); st.later(1700, () => next(`擲筊問祖先吃飽沒，擲了 ${tries} 次才聖筊，邊等邊摺了 ${ingots} 個元寶，聽家人講了祖先的故事。`)); }
    else { st.floatText(key === 'xiao' ? '笑筊…' : '陰筊…', 180, 300, '#FFB0A0'); st.sfx.knock?.(); st.later(600, story); }
  }
  st.later(200, story);
}

// 第一次掃墓先問祖先姓氏（可不填），存起來之後都沿用；也能在「選我的人偶」改
function askSurname(st, o, go) {
  SUR = surnameOf(o.state);
  if (o.state.surname != null || SUR) { go(); return; }
  // 12/20：不再一進來先填表。先當作「歷代祖先」玩，想寫姓氏可到「選我的人偶 › 稱呼資料」
  o.state.surname = ''; SUR = ''; o.save?.(); go(); return;
  st.set(hill());
  const form = document.createElement('div'); form.className = 'fest-form';
  form.innerHTML = '<b class="fest-form-h">墓碑上寫哪個姓？</b><label class="field"><span>祖先的姓氏（可不填）</span><input type="text" id="qSur" maxlength="2" placeholder="例如：王" autocomplete="off"></label><p class="fest-form-pv">碑上會寫：<b id="qPv">歷代祖先</b></p><button type="button" class="fest-btn primary" id="qOk">寫好了</button><button type="button" class="fest-btn" id="qSkip">先不寫姓</button>';
  st.svg.parentNode.appendChild(form); st.onCleanup(() => form.remove());
  const inp = form.querySelector('#qSur'), pv = form.querySelector('#qPv');
  inp.addEventListener('input', () => { const v = inp.value.trim().slice(0, 2); pv.textContent = v ? `${v}氏歷代祖先` : '歷代祖先'; });
  const done = (v) => { o.state.surname = v; SUR = v; o.save?.(); form.remove(); go(); };
  form.querySelector('#qOk').addEventListener('click', () => done(inp.value.trim().slice(0, 2)));
  form.querySelector('#qSkip').addEventListener('click', () => done(''));
}

export function qingmingBefore(st, o, finish) {
  askSurname(st, o, () => sweep(st, o, (t1) => {
    const which = nextPick('fest-qingming-extra', ['orders', 'ask']);
    (which === 'orders' ? orders : ask)(st, o, (t2) => finish(`${t1}${t2}`));
  }));
}

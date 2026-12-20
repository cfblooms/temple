// 中秋前半場：烤肉（固定）→ 博狀元餅 或 切月餅分全家（每次隨機一個，避開上一次）→ 回 games-3 剝柚子、拜月
import { xr } from '../mini/index.js';
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const room = () => (hasArt('zq-yard') ? `<image href="${artUrl('zq-yard')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : roomOld());
const roomOld = () => backdrop('zhongqiu', { wall: ['#1E2440', '#3A3050'], table: 430, tableColor: ['#8A6A4A', '#5A4430'], extra: '<circle cx="280" cy="100" r="46" fill="#FFF0B8" opacity=".75"/><circle cx="280" cy="100" r="70" fill="#FFF0B8" opacity=".12"/>' });
const tip = (t) => `<text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">${t}</text>`;

/* ---------- A：烤肉（固定）：兩面都要烤熟，又不能烤焦 ---------- */
const SK = [['rice', '米血糕', '🍢'], ['sausage', '香腸', '🌭'], ['corn', '玉米', '🌽']];
function grill(st, o, next) {
  const kinds = shuffle(SK), SLOT = [[112, 356], [180, 366], [248, 356]], TRAY = [[52, 520], [118, 528], [184, 520]];
  const sk = kinds.map(([id, name], i) => ({ id, name, i, on: false, side: [0, 0], down: 0, taken: false, score: 0 }));
  let fan = 0, lx = null, served = 0, good = 0;
  // 分步教學：第一次玩只有一種食材、兩個動作（放上烤架、金黃時盛起來），完成後才解鎖「翻面」和「搧風」＋另外兩種食材。玩過一次就一次全開。
  let learned = false; try { learned = localStorage.getItem('zq-grill-learned') === '1'; } catch { /* 無痕模式 */ }
  let unlocked = learned;
  st.progress(0, 4);
  const img = (k, s) => art(`zq-sk-${k}-${s}`, 40, 100, `<rect x="-14" y="-40" width="28" height="80" rx="8" fill="${s === 'raw' ? '#E8B0B0' : s === 'done' ? '#B8602A' : '#2A1A14'}"/>`);
  st.set(`${room()}
    <g transform="translate(180 410)">${art('zq-grill', 320, 223, '<rect x="-140" y="-50" width="280" height="110" rx="14" fill="#2E2A30"/>')}</g>
    <g id="flames" pointer-events="none"></g>
    ${sk.map((s) => `<g id="sk${s.i}" class="fest-hit" data-nograb transform="translate(${TRAY[s.i][0]} ${TRAY[s.i][1]})"><circle r="46" cy="-4" fill="#fff" opacity=".001"/><g id="ski${s.i}" pointer-events="none">${img(s.id, 'raw')}</g><text id="skl${s.i}" y="56" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#3A1A08" stroke-width="3" paint-order="stroke">${s.name}</text></g>`).join('')}
    ${sk.map((s) => `<g id="skb${s.i}" style="display:none" transform="translate(${SLOT[s.i][0]} ${SLOT[s.i][1] - 62})"><rect x="-18" y="-4" width="36" height="4" fill="#4A2A1A"/><rect id="skb${s.i}a" x="-18" y="-4" width="0" height="4" fill="#FFB84A"/><rect x="-18" y="2" width="36" height="4" fill="#4A2A1A"/><rect id="skb${s.i}b" x="-18" y="2" width="0" height="4" fill="#FFB84A"/></g>`).join('')}
    <text id="tip" x="180" y="318" text-anchor="middle" class="fest-sign" fill="#FFF4D8" stroke="#3A1A08" stroke-width="4" paint-order="stroke" style="font-size:15px">點下面的食材，放上烤架</text>
    <g id="fanHit" class="fest-hit" data-nograb transform="translate(276 462)"><circle r="62" fill="#fff" opacity=".001"/><text y="76" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#3A1A08" stroke-width="3" paint-order="stroke">搧子：點一下搧火</text></g>`);
  const fanEl = st.$('#fanHit'); let fanCool = 0;
  if (!unlocked) { [1, 2].forEach((i) => { st.$('#sk' + i).style.display = 'none'; }); fanEl.style.display = 'none'; st.$('#tip').textContent = `第 1／2 步：點「${sk[0].name}」放上烤架`; st.goal(`第 1／2 步：點${sk[0].name}放上烤架`); }
  else st.goal('烤 3 串：翻面、搧風，金黃時盛起來');
  fanEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); fan = 1.4; st.sfx.pop?.(); st.tween(260, (k) => fanEl.setAttribute('transform', `translate(276 462) rotate(${(Math.sin(k * Math.PI * 4) * 14).toFixed(1)} 0 50)`)); for (let n = 0; n < 5; n++) st.emit('spark', rand(110, 250), 410, { vy: -60, vx: rand(-15, 15), color: '#FF8A2A', life: .8, g: -20 }); });
  st.say(unlocked ? '中秋烤肉！點食材放上烤架，<b>點一下翻面</b>，<b>左右搖手指搧風</b>讓火變旺。兩面都烤熟會冒金光，這時再點它盛起來，烤太久會焦。' : `中秋烤肉，先學最簡單的：<b>點${sk[0].name}</b>放上烤架，烤到金黃冒金光，再點它盛起來。就這兩步！`, 'temple');
  const el = (s) => st.$('#sk' + s.i);
  const stage = (s) => { const mx = Math.max(...s.side), mn = Math.min(...s.side); return mx >= 1 ? 'burnt' : mn >= .45 ? 'done' : 'raw'; };
  const act = (s) => {
    if (s.taken) return;
    if (!s.on) { s.on = true; const [x, y] = SLOT[s.i]; st.sfx.pop(); st.tween(400, (k, e) => place(el(s), TRAY[s.i][0] + (x - TRAY[s.i][0]) * e, TRAY[s.i][1] + (y - TRAY[s.i][1]) * e - Math.sin(k * Math.PI) * 30, .9, 80 * e)); st.$(`#skb${s.i}`).style.display = ''; st.$(`#skl${s.i}`).style.display = 'none'; st.$('#tip').textContent = unlocked ? '點食材翻面，金黃了再點盛起來' : '烤到金黃冒金光，再點它盛起來'; if (!unlocked) { st.goal('第 2／2 步：金黃冒金光時點它盛起來'); st.say('烤架上冒煙了，等它變<b>金黃</b>、冒金光，再點它盛起來。', 'temple'); } return; }
    const g = stage(s);
    if (g === 'raw' && !unlocked) { st.floatText('還沒熟，再等一下', SLOT[s.i][0], SLOT[s.i][1] - 70, '#FFE29A'); return; }
    if (g === 'raw') { s.down = 1 - s.down; st.sfx.pop(); st.tween(300, (k) => place(el(s), SLOT[s.i][0], SLOT[s.i][1] - Math.sin(k * Math.PI) * 24, .9, 80 + k * 360 * 0)); st.floatText('翻面！', SLOT[s.i][0], SLOT[s.i][1] - 70, '#FFE29A'); return; }
    take(s, g);
  };
  sk.forEach((s) => el(s).addEventListener('pointerdown', (e) => { e.stopPropagation(); act(s); }));
  function take(s, g) {
    s.taken = true; served++; if (g === 'done') good++; s.score = g;
    st.sfx.chime?.(); st.floatText(g === 'done' ? '剛剛好！' : '焦掉了…', SLOT[s.i][0], SLOT[s.i][1] - 80, g === 'done' ? '#FFE29A' : '#FFB0A0');
    st.burst(g === 'done' ? 'star' : 'smoke', SLOT[s.i][0], SLOT[s.i][1], 10);
    st.tween(500, (k, e) => place(el(s), SLOT[s.i][0], SLOT[s.i][1] + (560 - SLOT[s.i][1]) * e, .9 - .2 * e, 80 - 80 * e));
    st.progress(Math.min(3, served), 4); st.$(`#skb${s.i}`).style.display = 'none';
    if (!unlocked) { // 教學完成：解鎖翻面、搧風和另外兩種食材
      unlocked = true; try { localStorage.setItem('zq-grill-learned', '1'); } catch { /* 無痕模式 */ }
      st.later(700, () => {
        [1, 2].forEach((i) => { const e = st.$('#sk' + i); e.style.display = ''; e.setAttribute('opacity', '0'); st.tween(400, (k) => e.setAttribute('opacity', k)); }); fanEl.style.display = '';
        st.goal('再烤 2 串：翻面、搧風，金黃時盛起來'); st.$('#tip').textContent = '點食材放上烤架';
        st.floatText('解鎖：翻面＋搧風', 180, 250, '#FFE29A'); st.sfx.chime?.();
        st.say('學會了！現在<b>解鎖兩個新動作</b>：烤的時候<b>點一下翻面</b>（兩面都要烤熟），<b>左右搖手指搧風</b>讓火變旺。再烤 2 串！', 'temple');
      });
      return;
    }
    if (served >= 3) st.later(900, () => { st.progress(4, 4); next(good === 3 ? '三串烤得剛剛好，全家搶著吃！' : good === 0 ? '烤焦了一堆，不過烤肉最重要的是氣氛！' : `烤出 ${good} 串剛剛好的，其他有點焦，還是很好吃。`); });
  }
  let last = performance.now();
  const loop = (now) => {
    if (!st.alive || served >= 3) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; fan = Math.max(0, fan - dt * 1.5);
    const mul = 1 + clamp(fan, 0, 1.4);
    sk.forEach((s) => {
      if (!s.on || s.taken) return;
      if (unlocked) { s.side[s.down] += dt * .11 * mul; s.side[1 - s.down] += dt * .015; } else { s.side[0] += dt * .075; s.side[1] += dt * .075; } // 教學：兩面一起慢慢熟，不用翻面
      const g = stage(s), A = clamp((s.side[0] + s.side[1]) / .9, 0, 1), Bn = clamp((Math.max(...s.side) - .75) / .25, 0, 1), key = `${Math.round(A * 20)}-${Math.round(Bn * 20)}`;
      if (s.key !== key) { s.key = key; st.$(`#ski${s.i}`).innerHTML = `${img(s.id, 'raw')}<g opacity="${A.toFixed(2)}">${img(s.id, 'done')}</g><g opacity="${Bn.toFixed(2)}">${img(s.id, 'burnt')}</g>`; }
      st.$(`#skb${s.i}a`).setAttribute('width', (clamp(s.side[0] / .85, 0, 1) * 36).toFixed(1));
      st.$(`#skb${s.i}b`).setAttribute('width', (clamp(s.side[1] / .85, 0, 1) * 36).toFixed(1));
      if (g === 'done' && Math.random() < .08) st.emit('spark', SLOT[s.i][0] + rand(-20, 20), SLOT[s.i][1] - 30, { vy: -40, color: '#FFE08A', life: .7 });
      if (g === 'burnt' && Math.random() < .1) st.emit('smoke', SLOT[s.i][0] + rand(-15, 15), SLOT[s.i][1] - 20, { vy: -30, life: 1.2, fade: true });
    });
    if (Math.random() < .1 + fan * .3) st.emit('spark', rand(90, 270), 400, { vy: -50, vx: rand(-10, 10), color: '#FF8A2A', life: .8, g: -20 });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  st.touch({
    down(p) { lx = p.x; }, up() { lx = null; },
    move(p) { if (lx === null || !unlocked) return; if (p.y > 330 && p.y < 520) { fan = Math.min(1.4, fan + Math.abs(p.x - lx) / 140); } lx = p.x; },
  });
  st.buttons([{ label: '幫我烤熟', on: () => {
    sk.filter((s) => !s.taken).forEach((s) => { if (!s.on) act(s); });
    st.later(900, () => sk.forEach((s) => { if (!s.taken) { s.side = [.6, .6]; } }));
  } }]);
}

/* ---------- B：博狀元餅：六顆骰子，四點越多獎越大 ---------- */
const PIP = { 1: [[0, 0]], 2: [[-9, -9], [9, 9]], 3: [[-9, -9], [0, 0], [9, 9]], 4: [[-9, -9], [9, -9], [-9, 9], [9, 9]], 5: [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]], 6: [[-9, -9], [9, -9], [-9, 0], [9, 0], [-9, 9], [9, 9]] };
const die = (n) => `<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#FFF8EC" stroke="#B89A70" stroke-width="2"/>${PIP[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n === 4 || n === 1 ? 4.4 : 3.6}" fill="${n === 4 || n === 1 ? '#D8352E' : '#2A1A14'}"/>`).join('')}`;
const RANK = [['一秀', '一個小月餅'], ['二舉', '兩個小月餅'], ['三紅', '三個月餅'], ['對堂', '大月餅一個'], ['四進', '大月餅'], ['狀元', '狀元餅！']];
function bobing(st, o, next) {
  let round = 0, best = 0, busy = false;
  st.progress(3, 4);
  const POS = [[130, 400], [180, 380], [230, 400], [150, 440], [200, 440], [250, 440]];
  st.set(`${room()}
    <g transform="translate(180 440)"><ellipse cy="14" rx="120" ry="40" fill="#6A4A30"/><ellipse rx="120" ry="40" fill="#F4EBDC" stroke="#C9B48A" stroke-width="4"/><ellipse rx="96" ry="28" fill="#E8DAC0"/></g>
    <g id="dice">${POS.map(([x, y], i) => `<g id="d${i}" transform="translate(${x - 20 + (i % 3) * 20} ${y})">${die(i % 6 + 1)}</g>`).join('')}</g>
    <g transform="translate(180 220)">${art('zq-mooncake', 120, 110, '<circle r="50" fill="#D8A050"/>')}</g>
    <text id="res" x="180" y="170" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#4A2A10" stroke-width="4" paint-order="stroke"></text>
    ${tip('點碗擲骰子，三次機會')}`);
  st.say('中秋<b>博狀元餅</b>！六顆骰子丟進碗裡，<b>四點（紅色）越多</b>獎越大：四個四是狀元。你有三次機會，點碗或按「擲骰」。', 'temple');
  const roll = () => {
    if (busy || round >= 3) return; busy = true; round++; st.sfx.knock?.();
    const fin = POS.map(() => 1 + Math.floor(Math.random() * 6)), t0 = performance.now();
    st.tween(900, (k) => POS.forEach(([x, y], i) => { const d = st.$('#d' + i), n = k < .85 ? 1 + Math.floor(Math.random() * 6) : fin[i]; d.innerHTML = die(n); place(d, x + Math.sin(k * 18 + i) * (1 - k) * 10, y - Math.abs(Math.sin(k * 12 + i)) * 24 * (1 - k), 1, Math.sin(k * 14 + i) * 25 * (1 - k)); }), () => {
      const c = fin.filter((n) => n === 4).length;
      const lvl = c >= 4 ? 5 : c === 3 ? 4 : c === 2 ? 2 : c === 1 ? 1 : 0, nm = RANK[lvl];
      best = Math.max(best, lvl);
      st.$('#res').textContent = nm[0]; st.floatText(`${c} 個四點：${nm[1]}`, 180, 130, '#FFE29A');
      if (lvl >= 4) { st.burst('star', 180, 260, 24); st.sfx.chime(); } else st.sfx.pop();
      busy = false;
      if (round >= 3) { st.buttons([]); st.later(1500, () => { st.progress(4, 4); next(best >= 5 ? '博到狀元！今年運氣太好了！' : `最好博到「${RANK[best][0]}」，分到${RANK[best][1]}。`); }); }
      else st.say(`第 ${round} 次：${nm[0]}。還有 ${3 - round} 次機會。`, 'temple');
    });
  };
  st.world.addEventListener('click', (e) => { if (e.target.closest('#dice') || e.target.closest('ellipse')) roll(); });
  st.buttons([{ label: '擲骰', primary: true, on: roll }]);
}

/* ---------- C：切月餅分全家：自己下刀，大小不一，各人要的不同 ---------- */
function qie(st, o, next) {
  const W = 220, H = 203, HW = W / 2, HH = H / 2, CEN = [180, 270];
  let cut = null, phase = 'cut', placed = 0, ok = 0;
  const FAM = shuffle([['阿嬤', '👵'], ['小孩', '👶'], ['阿公', '👴'], ['媽媽', '👩'], ['爸爸', '👨']]).slice(0, 4);
  st.progress(3, 4);
  st.set(`${room()}
    <g id="moon" transform="translate(${CEN[0]} ${CEN[1]})">${art('zq-mooncake', W, H, '<circle r="90" fill="#D8A050"/>')}<g id="cutL" pointer-events="none"></g></g>
    <g id="pcs"></g><g id="fam"></g>
    ${tip('在月餅上劃兩刀：先上下，再左右')}`);
  st.say('分月餅！先在月餅上<b>由上往下劃一刀</b>，再<b>由左往右劃一刀</b>，下刀的位置會決定每塊的大小。', 'temple');
  let a = null, vx = null, vy = null;
  const doCut = (cx, cy) => { cut = [clamp(cx, -48, 48), clamp(cy, -42, 42)]; split(); };
  st.touch({
    down(p) { a = [p.x, p.y]; },
    move() {},
    up(p) {
      if (phase !== 'cut' || !a) return; const dx = p.x - a[0], dy = p.y - a[1]; const mx = (p.x + a[0]) / 2 - CEN[0], my = (p.y + a[1]) / 2 - CEN[1]; a = null;
      if (Math.hypot(dx, dy) < 50) return;
      if (Math.abs(dy) > Math.abs(dx) && vx === null) { vx = mx; st.$('#cutL').insertAdjacentHTML('beforeend', `<path d="M${clamp(mx, -48, 48)} ${-HH}V${HH}" stroke="#4A2A10" stroke-width="3"/>`); st.sfx.pop(); st.say('再由左往右劃一刀。', 'temple'); }
      else if (Math.abs(dx) >= Math.abs(dy) && vy === null) { vy = my; st.$('#cutL').insertAdjacentHTML('beforeend', `<path d="M${-HW} ${clamp(my, -42, 42)}H${HW}" stroke="#4A2A10" stroke-width="3"/>`); st.sfx.pop(); st.say('再由上往下劃一刀。', 'temple'); }
      if (vx !== null && vy !== null) doCut(vx, vy);
    },
  });
  st.buttons([{ label: '隨便切', on: () => doCut(rand(-40, 40), rand(-34, 34)) }]);
  function split() {
    if (phase !== 'cut') return; phase = 'give'; st.buttons([]); st.sfx.chime?.();
    const [cx, cy] = cut;
    const R = [[-HW, -HH, cx, cy], [cx, -HH, HW, cy], [-HW, cy, cx, HH], [cx, cy, HW, HH]].map(([x0, y0, x1, y1], i) => ({ i, x0, y0, x1, y1, area: (x1 - x0) * (y1 - y0), mx: (x0 + x1) / 2, my: (y0 + y1) / 2 }));
    const order = [...R].sort((p, q) => q.area - p.area).map((r) => r.i);
    st.$('#moon').style.display = 'none';
    const asks = shuffle([0, 1, 2, 3]), NAME = ['最大塊', '第二大', '第三大', '最小塊'];
    st.$('#fam').innerHTML = FAM.map(([n, e], k) => `<g transform="translate(${50 + k * 87} 535)"><circle r="30" fill="#FFE0B8" stroke="#8A5430" stroke-width="3"/><text y="12" text-anchor="middle" font-size="34">${e}</text><text y="52" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#3A1A08" stroke-width="3" paint-order="stroke">${n}</text><text y="-40" text-anchor="middle" class="fest-small" fill="#FFE29A" stroke="#3A1A08" stroke-width="3" paint-order="stroke">要${NAME[asks[k]]}</text></g>`).join('');
    st.$('#pcs').innerHTML = R.map((r) => `<g id="pc${r.i}" class="fest-hit" data-nograb><g transform="translate(${-r.mx} ${-r.my})"><clipPath id="cq${r.i}"><rect x="${r.x0}" y="${r.y0}" width="${r.x1 - r.x0}" height="${r.y1 - r.y0}"/></clipPath><g clip-path="url(#cq${r.i})">${art('zq-mooncake', W, H, '<circle r="90" fill="#D8A050"/>')}</g></g></g>`).join('');
    const home = R.map((r) => [CEN[0] + r.mx + (r.mx < 0 ? -8 : 8), CEN[1] + r.my + (r.my < 0 ? -8 : 8)]);
    R.forEach((r) => place(st.$('#pc' + r.i), ...home[r.i]));
    st.say('切好了！按住一塊，拖給家人。大小看得出來，要照他們要的給喔。', 'temple');
    st.$('#tip').textContent = '拖月餅給家人';
    R.forEach((r) => {
      const el = st.$('#pc' + r.i); let pos = [...home[r.i]]; let given = false;
      st.hold(el, {
        magnet: () => null,
        onMove(x, y) { if (given) return; pos = [x, y]; place(el, x, y, .75); },
        onUp() {
          if (given) return;
          const k = FAM.findIndex((_, k) => Math.hypot(pos[0] - (50 + k * 87), pos[1] - 520) < 52 && !st.$('#fam').children[k].dataset.got);
          if (k < 0) { place(el, ...home[r.i]); return; }
          given = true; st.$('#fam').children[k].dataset.got = '1';
          const want = asks[k], have = order.indexOf(r.i); placed++;
          place(el, 50 + k * 87, 500, .5); el.classList.remove('fest-hit');
          if (want === have) { ok++; st.sfx.chime?.(); st.floatText('剛剛好！', 50 + k * 87, 470, '#FFE29A'); } else { st.sfx.pop(); st.floatText('嗯…不是這塊', 50 + k * 87, 470, '#FFB0A0'); }
          if (placed >= 4) st.later(1200, () => { st.progress(4, 4); next(ok === 4 ? '四塊月餅分得剛剛好，每個人都滿意！' : `分好月餅，有 ${ok} 個人拿到想要的大小，團圓最重要。`); });
        },
      });
    });
  }
}

export function zhongqiuBefore(st, o, finish) {
  grill(st, o, (t1) => {
    const which = nextPick('fest-zhongqiu-extra', ['bobing', 'qie']);
    (which === 'bobing' ? bobing : qie)(st, o, (t2) => finish(`${t1}${t2}`));
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
qie = xr('zqqie', qie);

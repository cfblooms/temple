// 冬至後半場：全家點湯圓（固定）→ 湯圓黏門窗 或 薑母鴨進補控火（每次隨機一個，避開上一次）
import { art, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const room = () => backdrop('dongzhi', { table: 250, extra: '<g transform="translate(180 120)"><rect x="-58" y="-34" width="116" height="68" rx="6" fill="#E0443E"/></g>', over: '<text x="180" y="132" text-anchor="middle" class="fest-sign">冬至</text>' });
const tip = (t) => `<text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">${t}</text>`;

/* ---------- A：全家點湯圓（固定）：每個人點不一樣的造型和顏色 ---------- */
const SHAPE = [['pig', '小豬', '🐷'], ['rabbit', '小兔', '🐰'], ['ingot', '元寶', '🪙']];
const COLOR = [['w', '白的'], ['p', '粉紅的']];
function diandang(st, o, next) {
  const WHO = shuffle([['阿嬤', '👵', '我牙齒不好，要'], ['小孩', '👶', '我要'], ['阿公', '👴', '給我'], ['媽媽', '👩', '我想吃'], ['爸爸', '👨', '幫我拿']]).slice(0, 3);
  const grid = SHAPE.flatMap(([s]) => COLOR.map(([c]) => [s, c]));
  let i = 0, ok = 0;
  st.progress(0, 5);
  const round = () => {
    const [who, face, pre] = WHO[i], [s, c] = pick(grid), sn = SHAPE.find((x) => x[0] === s)[1], cn = COLOR.find((x) => x[0] === c)[1];
    const cells = shuffle(grid);
    st.set(`${room()}
      <g transform="translate(180 150)"><circle r="46" fill="#FFE0B8" stroke="#8A5430" stroke-width="3"/><text y="16" text-anchor="middle" font-size="48">${face}</text>
        <g transform="translate(0 78)"><rect x="-110" y="-22" width="220" height="40" rx="12" fill="#FFF8E8" stroke="#8A5430" stroke-width="2"/><text y="5" text-anchor="middle" class="fest-small" fill="#5A2A10">${who}：「${pre}${cn}${sn}湯圓」</text></g></g>
      ${cells.map(([sh, co], k) => `<g class="fest-hit" data-s="${sh}" data-c="${co}" transform="translate(${70 + (k % 3) * 110} ${340 + Math.floor(k / 3) * 120})">${art(`dz-s-${sh}-${co}`, 92, 92, `<circle r="34" fill="${co === 'w' ? '#FFF8EC' : '#F7B6C0'}" stroke="#C9A98A" stroke-width="2"/><text y="10" text-anchor="middle" font-size="30">${SHAPE.find((x) => x[0] === sh)[2]}</text>`)}</g>`).join('')}
      ${tip(`第 ${i + 1} 位 / 共 3 位`)}`);
    st.say(`冬至全家一起搓湯圓，每個人的口味不一樣。<b>${who}</b>要「${cn}${sn}」，幫他挑出來。`, 'temple');
    st.buttons([]);
    st.world.querySelectorAll('[data-s]').forEach((g) => g.addEventListener('click', () => {
      if (st.world.dataset.lock) return; st.world.dataset.lock = '1';
      const right = g.dataset.s === s && g.dataset.c === c;
      if (right) { ok++; st.sfx.chime(); st.burst('heart', 180, 170, 8); st.floatText('剛剛好！', 180, 100, '#FFE29A'); st.say(`${who}笑得好開心：「就是這個！」`, 'temple'); }
      else { st.sfx.pop(); st.floatText('不是這個～', 180, 100, '#FFB0A0'); st.say(`${who}歪著頭：「我要的是${cn}${sn}啦。」不過還是吃掉了。`, 'temple'); }
      st.later(1400, () => { delete st.world.dataset.lock; if (++i < 3) round(); else next(ok === 3 ? '三個人的湯圓全部點對，大家都誇你貼心！' : `全家的湯圓都分好了，點對 ${ok} 位。`); });
    }));
  };
  round();
}

/* ---------- B：湯圓黏門窗（驅邪）：點發亮的地方把湯圓黏上去 ---------- */
function sticky(st, o, next) {
  const SPOTS = [[70, 300, '窗戶'], [290, 300, '大門'], [180, 250, '米缸'], [70, 470, '灶'], [290, 470, '門閂'], [180, 420, '窗花']];
  const seq = shuffle(SPOTS).slice(0, 4); let i = 0, hit = 0;
  st.progress(3, 5);
  st.set(`${room()}<g id="spots">${SPOTS.map(([x, y, n]) => `<g transform="translate(${x} ${y})"><rect x="-44" y="-30" width="88" height="60" rx="8" fill="#7A3A20" opacity=".45" stroke="#FFE29A" stroke-width="2" stroke-dasharray="6 5"/><text y="6" text-anchor="middle" class="fest-small" fill="#FFF4D8">${n}</text></g>`).join('')}</g>
    <g id="mark" style="display:none"><circle r="46" fill="url(#fGlow)"/></g><g id="stuck"></g>${tip('點發亮的地方，把湯圓黏上去')}`);
  st.say('冬至有個老習俗：用<b>湯圓黏在門窗和米缸上</b>，驅邪保平安。點發亮的地方，要快，過一下它就不亮了！', 'temple');
  const mark = st.$('#mark');
  const next1 = () => {
    if (i >= seq.length) { st.progress(4, 5); st.later(700, () => next(hit >= 3 ? '門窗米缸都黏滿湯圓，邪氣全擋在外面！' : `黏上去 ${hit} 個地方，邪氣少了一大半。`)); return; }
    const [x, y, n] = seq[i], my = i; place(mark, x, y); mark.style.display = ''; let done = false;
    const stop = (ok) => { if (done) return; done = true; mark.style.display = 'none'; if (ok) { hit++; st.sfx.pop(); st.burst('star', x, y, 10); st.$('#stuck').insertAdjacentHTML('beforeend', `<g transform="translate(${x + rand(-24, 24)} ${y + rand(-12, 12)})"><circle r="10" fill="${Math.random() < .5 ? '#FFF8EC' : '#F7A2B4'}" stroke="#C9A98A" stroke-width="1.5"/></g>`); st.floatText('黏住了！', x, y - 40, '#FFE29A'); } else { st.floatText('慢了一步', x, y - 40, '#FFB0A0'); } i++; st.later(450, next1); };
    mark.onpointerdown = (e) => { e.stopPropagation(); stop(true); };
    mark.style.cursor = 'pointer';
    st.buttons([{ label: `黏${n}`, on: () => stop(true) }]);
    st.later(2400, () => { if (!done && my === i) stop(false); });
  };
  next1();
}

/* ---------- C：薑母鴨進補：下料，再把火候顧在綠色區 ---------- */
function jiangmuya(st, o, next) {
  const ITEMS = [['ginger', '薑片', [70, 520]], ['oil', '麻油', [150, 540]], ['wine', '米酒', [230, 540]], ['meat', '鴨肉', [300, 520]]];
  const POT = [180, 380]; let added = 0, heat = .3, hold = false, t = 0, inZone = 0, phase = 'add';
  st.progress(3, 5);
  st.set(`${room()}
    <g transform="translate(${POT[0]} ${POT[1]})">${art('dz-jmy-pot', 250, 200, '<ellipse rx="100" ry="50" fill="#5A3A28"/>')}</g>
    ${ITEMS.map(([id, n, [x, y]]) => `<g class="fest-hit" data-i="${id}" transform="translate(${x} ${y})">${art('dz-jmy-' + id, 62, 62, '')}<text y="46" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#5A2A10" stroke-width="3" paint-order="stroke">${n}</text></g>`).join('')}
    <g id="gauge" style="display:none" transform="translate(180 540)"><rect x="-110" y="-10" width="220" height="20" rx="10" fill="#4A2A1A"/><rect x="-26" y="-10" width="52" height="20" fill="#5AB04A" opacity=".85"/><circle id="ndl" r="11" fill="#FFE29A" stroke="#7A3A20" stroke-width="3"/></g>
    ${tip('點一下食材放進鍋子')}`);
  st.say('冬天進補吃<b>薑母鴨</b>！先把<b>薑片、麻油、米酒、鴨肉</b>都放進鍋子，點一下就會下鍋。', 'temple');
  const clicks = new Set();
  st.world.querySelectorAll('[data-i]').forEach((g) => g.addEventListener('click', () => {
    if (phase !== 'add' || clicks.has(g.dataset.i)) return; clicks.add(g.dataset.i); added++; st.sfx.pop();
    st.tween(400, (k, e) => { const [x, y] = ITEMS.find((a) => a[0] === g.dataset.i)[2]; place(g, x + (POT[0] - x) * e, y + (POT[1] - 40 - y) * e - Math.sin(k * Math.PI) * 40, 1 - e * .4); g.setAttribute('opacity', 1 - e * .6); }, () => { g.style.display = 'none'; });
    st.burst('spark', POT[0], POT[1] - 20, 6, { color: '#FFD08A' });
    if (added >= 4) st.later(600, fire);
  }));
  st.buttons([{ label: '通通放進去', on: () => st.world.querySelectorAll('[data-i]').forEach((g) => g.dispatchEvent(new Event('click'))) }]);
  function fire() {
    phase = 'fire'; st.$('#gauge').style.display = ''; st.$('#tip').textContent = '按住加火，放開降火，把火維持在綠色';
    st.say('下料完成！<b>按住畫面加火</b>、放開火就變小。把火候維持在<b>綠色區</b>，累積 6 秒鴨肉就燉得剛剛好。', 'temple');
    st.buttons([]);
    st.touch({ down() { hold = true; }, up() { hold = false; } });
    const ndl = st.$('#ndl'); let last = performance.now();
    const loop = (now) => {
      if (!st.alive || phase !== 'fire') return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      heat = clamp(heat + (hold ? .55 : -.4) * dt + (Math.random() - .5) * .02, 0, 1);
      ndl.setAttribute('cx', (-110 + heat * 220).toFixed(1));
      const g = heat > .39 && heat < .61; // 綠色區 -26..26
      if (g) inZone += dt;
      if (heat > .95) { st.emit('smoke', POT[0] + rand(-40, 40), POT[1] - 40, { vy: -30, life: 1.2, fade: true }); inZone = Math.max(0, inZone - dt * 1.5); }
      if (Math.random() < .12) st.emit('steam', POT[0] + rand(-50, 50), POT[1] - 50, { vy: -26 - heat * 30, life: 1.3, s0: .5, s1: 1.4, fade: true });
      st.progress(3 + (inZone > 3), 5);
      if (inZone >= 6) { phase = 'end'; st.sfx.chime(); st.burst('star', POT[0], POT[1] - 30, 20); st.floatText('香噴噴！', 180, 280, '#FFE29A'); st.say('鴨肉燉得又香又嫩，一家人喝了暖呼呼。', 'temple'); st.later(1600, () => { st.progress(4, 5); next('薑母鴨火候剛剛好，全家吃得暖呼呼！'); }); return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    st.buttons([{ label: '幫我顧火', on: () => { phase = 'end'; st.later(500, () => next('薑母鴨燉好了，全家吃得暖呼呼！')); } }]);
  }
}

export function dongzhiAfter(st, o, finish) {
  diandang(st, o, (t1) => {
    const which = nextPick('fest-dongzhi-extra', ['sticky', 'jmy']);
    (which === 'sticky' ? sticky : jiangmuya)(st, o, (t2) => { st.progress(5, 5); finish(`${t1}${t2}`); });
  });
}

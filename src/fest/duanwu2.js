// 端午前半場：划龍舟（固定）→ 隨機一關：午時水 或 驅五毒 → 回 games-3 包粽子、立蛋、掛香包
import { art, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const room = (extra = '') => backdrop('duanwu', { wall: ['#CFE8F0', '#F4E2B8'], table: 440, tableColor: ['#C9A06A', '#9C744A'], extra: `<circle cx="70" cy="90" r="34" fill="#FFE07A"/><circle cx="70" cy="90" r="50" fill="#FFE07A" opacity=".25"/>${extra}` });
const RIVER = import.meta.glob('../assets/fest/dw-river-*.webp', { eager: true, import: 'default' });
function riverBg() {
  const q = new URLSearchParams(location.search).get('hour'), h = q !== null && q !== '' ? +q : new Date().getHours();
  const k = h >= 6 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'sunset' : 'night', u = RIVER[`../assets/fest/dw-river-${k}.webp`];
  return u ? `<image href="${u}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : room();
}
const tip = (t) => `<text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">${t}</text>`;
const boatFb = '<path d="M-150 0Q0 40 150 0L130-20H-130Z" fill="#C8302A"/>';

/* ---------- A：划龍舟（固定）：跟著鼓聲的圈圈點，越準船越快 ---------- */
function boat(st, o, next) {
  const LANES = [200, 300, 400], BEAT = 700, TOTAL = 22; let beat = 0, prog = 0, tapped = false, t0 = performance.now(), done = false, perfect = 0;
  const rivals = [{ p: 0, v: rand(.0105, .0125) }, { p: 0, v: rand(.0095, .0135) }];
  st.progress(0, 7);
  st.set(`${riverBg()}
    <path d="M70 250H290" stroke="#FFE29A" stroke-width="4" stroke-dasharray="8 6"/><text x="180" y="240" text-anchor="middle" class="fest-small" fill="#fff" stroke="#3A1A08" stroke-width="3" paint-order="stroke">終點</text>
    <g id="r0" style="filter:hue-rotate(120deg)">${art('dw-boat', 150, 38, boatFb)}</g><g id="r1" style="filter:hue-rotate(220deg)">${art('dw-boat', 150, 38, boatFb)}</g>
    <g id="me">${art('dw-boat', 160, 40, boatFb)}</g>
    <g transform="translate(180 590)"><circle id="ring" r="50" fill="none" stroke="#FFE29A" stroke-width="5" opacity=".9"/><circle r="26" fill="#C8302A" stroke="#F3C64A" stroke-width="4"/><text y="7" text-anchor="middle" class="fest-small" fill="#FFF">咚</text></g>
    ${tip('圈圈縮到紅鼓時，點一下划槳')}`);
  const me = st.$('#me'), ring = st.$('#ring'), R = [st.$('#r0'), st.$('#r1')];
  const LX = [110, 180, 250], Yp = (p) => 500 - clamp(p, 0, 1.1) * 240, Sc = (p) => 1 - clamp(p, 0, 1.1) * .45;
  const draw = () => { place(me, LX[1], Yp(prog), Sc(prog), -90); R.forEach((e, i) => place(e, LX[i === 0 ? 0 : 2], Yp(rivals[i].p), Sc(rivals[i].p), -90)); };
  draw();
  st.say('端午<b>划龍舟</b>！鼓聲「咚」一響，船槳一起下水。<b>圈圈縮到紅鼓上時點一下</b>（或點畫面），越準船越快，要比兩艘對手先衝過終點線。', 'temple');
  const tapNow = () => {
    if (done || tapped) return; tapped = true;
    const ph = ((performance.now() - t0) % BEAT) / BEAT, d = Math.min(ph, 1 - ph) * BEAT; // 離鼓點的毫秒數
    if (d < 140) { prog += .052; perfect++; st.floatText('好！', LX[1], Yp(prog) - 30, '#FFE29A'); st.sfx.pop(); } else if (d < 260) { prog += .03; } else { prog += .008; st.floatText('亂了', LX[1], Yp(prog) - 30, '#FFB0A0'); }
    st.burst('spark', LX[1], Yp(prog) + 30, 6, { color: '#FFFFFF' });
  };
  st.world.addEventListener('pointerdown', tapNow);
  st.buttons([{ label: '划！', primary: true, on: tapNow }]);
  let last = performance.now(), lastBeat = -1;
  const loop = (now) => {
    if (!st.alive || done) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const ph = ((now - t0) % BEAT) / BEAT, bn = Math.floor((now - t0) / BEAT);
    if (bn !== lastBeat) { lastBeat = bn; tapped = false; beat++; st.sfx.knock?.(); rivals.forEach((r) => { r.p += r.v * rand(.8, 1.2) * 3.2; }); }
    ring.setAttribute('r', (30 + (1 - ph) * 40).toFixed(1)); ring.setAttribute('opacity', (.4 + .6 * ph).toFixed(2));
    prog = clamp(prog - dt * .004, 0, 1.2); draw();
    if (prog >= 1 || rivals.some((r) => r.p >= 1) || beat > TOTAL + 12) {
      done = true; st.buttons([]); const rank = 1 + rivals.filter((r) => r.p > prog).length; st.progress(3, 7);
      st.sfx.chime?.(); st.floatText(['第一名！', '第二名', '第三名'][rank - 1], 180, 250, '#FFE29A'); if (rank === 1) st.burst('star', 180, 300, 24);
      st.say(rank === 1 ? '衝過終點，<b>第一名</b>！鼓聲震天，大家都在歡呼。' : `衝線了，拿到<b>第 ${rank} 名</b>，下次再拚！`, 'temple');
      st.later(1800, () => next(rank === 1 ? '划龍舟拿下第一名！' : `划龍舟拿到第 ${rank} 名，大家一起划才有意思。`)); return;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- B：午時水：打一桶正午的井水 ---------- */
function water(st, o, next) {
  const h = new Date().getHours(), noon = h >= 11 && h < 13; let n = 0, phase = 'down', py = null, busy = false;
  st.progress(3, 7);
  st.set(`${room('<rect x="110" y="240" width="140" height="240" rx="70" fill="#6A5A4A"/><ellipse cx="180" cy="380" rx="48" ry="14" fill="#2A3A4A"/>')}
    <path d="M180 100V270" stroke="#B89A60" stroke-width="5"/>
    <g id="bk" class="fest-hit" data-nograb transform="translate(180 340)">${art('dw-bucket', 90, 118, '<ellipse rx="40" ry="46" fill="#8A5A30"/>')}</g>
    <text id="cnt" x="180" y="150" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">0 / 3</text>${tip('把水桶往下放，再往上拉')}`);
  st.say(`民間說端午<b>正午（午時）打的井水</b>能避邪、治病，叫「午時水」。${noon ? '現在剛好是午時，水特別靈！' : '（現在不是午時，就當是先練習。）'}<br>在畫面上<b>由上往下滑</b>放水桶，再<b>由下往上滑</b>拉起來，共 3 桶。`, 'temple');
  const bk = st.$('#bk');
  st.touch({
    down(p) { py = p.y; },
    move(p) {
      if (py === null || busy) return; const dy = p.y - py;
      if (phase === 'down' && dy > 60) { phase = 'up'; py = p.y; busy = true; st.sfx.pop(); st.tween(500, (k, e) => place(bk, 180, 340 + e * 90), () => { busy = false; st.burst('spark', 180, 440, 8, { color: '#BFE6FF' }); st.say('桶子裝滿了，往上拉！', 'temple'); }); }
      else if (phase === 'up' && dy < -60 && !busy) { phase = 'down'; py = p.y; busy = true; st.tween(500, (k, e) => place(bk, 180, 430 - e * 90), () => { busy = false; n++; st.$('#cnt').textContent = `${n} / 3`; st.progress(3 + n, 7); st.sfx.chime?.(); st.burst('star', 180, 330, 8); if (n >= 3) end(); else st.say(`拉上來了！再來第 ${n + 1} 桶。`, 'temple'); }); }
    },
    up() { py = null; },
  });
  st.buttons([{ label: '幫我打水', on: () => { if (busy || n >= 3) return; busy = true; st.tween(500, (k, e) => place(bk, 180, 340 + e * 90), () => st.tween(500, (k, e) => place(bk, 180, 430 - e * 90), () => { busy = false; phase = 'down'; n++; st.$('#cnt').textContent = `${n} / 3`; st.progress(3 + n, 7); st.burst('star', 180, 330, 8); if (n >= 3) end(); })); } }]);
  function end() { st.buttons([]); st.say('三桶午時水打好了，拿來洗臉、擦門窗，據說這一年都平安。', 'temple'); st.later(1500, () => next(noon ? '正午打了三桶午時水，今年一定平安。' : '打了三桶午時水，等明年正午再來打更靈。')); }
}

/* ---------- C：驅五毒：蛇、蠍、蜈蚣、壁虎、蟾蜍探頭，點牠趕走 ---------- */
const PESTS = [['snake', '蛇'], ['scorpion', '蠍子'], ['centipede', '蜈蚣'], ['gecko', '壁虎'], ['toad', '蟾蜍']];
function wudu(st, o, next) {
  const HOLES = [[70, 280], [180, 260], [290, 280], [100, 400], [260, 400]]; let seen = 0, hit = 0, cur = -1, done = false; const TOTAL = 12;
  st.progress(3, 7);
  st.set(`${room()}${HOLES.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 10}" rx="42" ry="12" fill="#3A2A1A" opacity=".7"/>`).join('')}<g id="pp"></g>
    <g transform="translate(40 560)">${art('dw-wine', 40, 70, '<rect x="-14" y="-30" width="28" height="60" fill="#E8D8B0"/>')}</g>
    <text id="cnt" x="180" y="150" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">0 / ${TOTAL}</text>${tip('點探頭的毒蟲，把牠趕走')}`);
  st.say('端午是「惡月」，民間說這時候毒蟲都冒出來。<b>蛇、蠍、蜈蚣、壁虎、蟾蜍</b>探出頭了，<b>快點牠</b>，用雄黃酒把牠們趕走！', 'temple');
  const spawn = () => {
    if (done) return;
    if (seen >= TOTAL) { done = true; st.buttons([]); st.progress(6, 7); st.say(`趕走了 <b>${hit}</b> 隻毒蟲！`, 'temple'); st.later(1500, () => next(hit >= 10 ? '五毒全被趕跑，今年夏天不怕蟲咬！' : `趕走了 ${hit} 隻毒蟲，記得掛艾草、喝雄黃酒（其實是擦）。`)); return; }
    let i = Math.floor(Math.random() * HOLES.length); if (i === cur) i = (i + 1) % HOLES.length; cur = i; seen++;
    const [x, y] = HOLES[i], [id] = pick(PESTS); let gone = false;
    const el = st.add(`<g class="fest-hit" data-nograb>${art('dw-pest-' + id, 84, 84, '<circle r="30" fill="#6A9A3A"/>')}</g>`); st.$('#pp').appendChild(el);
    st.tween(240, (k, e) => place(el, x, y + 10 - e * 46, .6 + e * .4));
    const leave = (ok) => { if (gone) return; gone = true; if (ok) { hit++; st.$('#cnt').textContent = `${hit} / ${TOTAL}`; st.sfx.pop(); st.burst('star', x, y - 30, 8, { color: '#FFE29A' }); st.floatText('趕走！', x, y - 80, '#FFE29A'); } st.tween(180, (k) => el.setAttribute('opacity', 1 - k), () => el.remove()); st.progress(3 + Math.floor(seen / 4), 7); st.later(rand(250, 500), spawn); };
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); leave(true); });
    st.later(rand(900, 1400), () => leave(false));
  };
  st.later(600, spawn);
  st.buttons([{ label: '全部趕走', on: () => { hit = TOTAL; seen = TOTAL; } }]);
}

export function duanwuBefore(st, o, finish) {
  boat(st, o, (t1) => {
    const which = nextPick('fest-duanwu-extra', ['water', 'wudu']);
    (which === 'water' ? water : wudu)(st, o, (t2) => finish(`${t1}${t2}`));
  });
}

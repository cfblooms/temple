// 元宵前半場：隨機一關（偷挾菜 或 提燈籠遊街）→ 回 games-2 猜燈謎擂台、放天燈
import { xr } from '../mini/index.js';
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';
import farmerFace from '../assets/chars/farmer-head.webp';
import farmerBack from '../assets/chars/farmer-back.webp';

function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const bg = () => (hasArt('yx-garden') ? `<image href="${artUrl('yx-garden')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : '<rect width="360" height="645" fill="#2A2050"/><rect y="400" width="360" height="245" fill="#5A4030"/>');
const tip = (t, y = 624) => `<text id="tip" x="180" y="${y}" text-anchor="middle" class="fest-tip">${t}</text>`;
const cnt = (t) => `<text id="cnt" x="180" y="110" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">${t}</text>`;

/* ---------- B：偷挾菜：阿伯背對時快偷，他回頭就要停手 ---------- */
function steal(st, o, next) {
  const SPOTS = [[70, 470], [160, 520], [250, 470], [110, 400], [230, 400]]; let got = 0, caught = 0, looking = false, over = false, rounds = 0;
  st.progress(0, 4);
  // 阿伯用農夫大頭：背對 = 帽子後面（安全），回頭 = 正臉（不要動）；下半身淡出像站在菜園後面
  const HW = 104, HH = HW * 620 / 520;
  st.set(`${bg()}<defs><linearGradient id="fmFade" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="#fff"/><stop offset=".95" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="fmMask" maskContentUnits="userSpaceOnUse"><rect x="${-HW / 2}" y="${-HH}" width="${HW}" height="${HH}" fill="url(#fmFade)"/></mask></defs>
    <g id="farmer" transform="translate(180 372)"><g id="fmFlip"><g mask="url(#fmMask)"><image id="fmImg" href="${farmerBack}" x="${-HW / 2}" y="${-HH}" width="${HW}" height="${HH}"/></g></g>
    <text id="fe" y="${-HH + 14}" x="34" text-anchor="middle" font-size="28" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="3" paint-order="stroke"></text></g>
    ${SPOTS.map(([x, y], i) => `<g id="on${i}" class="fest-hit" data-nograb transform="translate(${x} ${y})" style="touch-action:none"><circle r="54" cy="-8" fill="#fff" fill-opacity="0.001"/>${art('yx-onion', 56, 80, '<text y="10" text-anchor="middle" font-size="40">🧅</text>')}</g>`).join('')}
    ${cnt('0 / 5')}${tip('阿伯背對你時快點蔥，他一回頭就不要動', 150)}`);
  st.say('元宵<b>偷挾菜</b>（偷到蔥會嫁到好人家）：阿伯<b>背對</b>你時快點蔥，他<b>轉過來</b>就千萬別動！', 'temple');
  const fe = st.$('#fe'), img = st.$('#fmImg'), flip = st.$('#fmFlip');
  // 轉頭：先壓扁成一條，換圖，再撐開
  const turn = (face) => st.tween(260, (k) => {
    if (k >= .5 && img.dataset.face !== String(face)) { img.dataset.face = String(face); img.setAttribute('href', face ? farmerFace : farmerBack); }
    flip.setAttribute('transform', `scale(${Math.max(.08, Math.abs(1 - 2 * k))} 1)`);
  }, () => flip.setAttribute('transform', ''));
  const cycle = () => {
    if (over) return;
    if (looking) turn(false);
    looking = false; fe.textContent = '';
    st.later(rand(1400, 2600), () => { if (over) return; fe.textContent = '❗'; st.sfx.pop(); st.later(500, () => { if (over) return; looking = true; fe.textContent = ''; turn(true); st.later(rand(900, 1500), () => { rounds++; if (rounds >= 7 || got >= 5) { finish(); } else cycle(); }); }); });
  };
  const finish = () => { if (over) return; over = true; looking = false; st.buttons([]); st.progress(4, 4); st.later(500, () => next(got >= 5 ? '偷挾菜成功，蔥偷了一大把，傳說會嫁好人家。' : `只偷到 ${got} 根蔥${caught ? '，還被阿伯抓到' : ''}，明年再來。`)); };
  SPOTS.forEach((_, i) => st.$('#on' + i).addEventListener('pointerdown', (ev) => { ev.preventDefault();
    const el = st.$('#on' + i); if (over || el.dataset.gone) return;
    if (looking) { caught++; st.sfx.pop(); st.floatText('阿伯：「做什麼！」', 180, 250, '#FFB0A0'); got = Math.max(0, got - 1); st.$('#cnt').textContent = `${got} / 5`; return; }
    el.dataset.gone = '1'; got++; st.$('#cnt').textContent = `${got} / 5`; st.sfx.chime?.(); st.progress(Math.min(3, Math.floor(got / 2)), 4); st.burst('star', SPOTS[i][0], SPOTS[i][1], 8); st.tween(300, (k) => el.setAttribute('opacity', 1 - k), () => { el.style.display = 'none'; });
    if (got >= 5) finish();
  }));
  st.buttons([{ label: '幫我偷', on: () => { const i = [0, 1, 2, 3, 4].find((k) => !st.$('#on' + k).dataset.gone); if (i !== undefined && !looking) st.$('#on' + i).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } }]);
  cycle();
}

/* ---------- C：提燈籠遊街：風從左或右吹來，點那一側擋風，護住燈火 ---------- */
function stroll(st, o, next) {
  let flame = 100, t = 0, over = false, gust = null, shield = 0; const DUR = 22, GUSTS = [];
  for (let k = 3; k < DUR - 2; k += rand(3, 4.5)) GUSTS.push({ at: k, side: Math.random() < .5 ? -1 : 1, done: false, hit: false });
  st.progress(0, 4);
  st.set(`${bg()}<g id="ln" transform="translate(180 420)">${art('yx-handlantern', 120, 150, '<circle r="40" fill="#E0443E"/>')}<circle id="fl" cx="-8" cy="22" r="34" fill="url(#fGlow)" opacity=".9"/></g>
    <g id="wind" opacity="0"><path d="M0 0h60l-14-12M60 0l-14 12" stroke="#FFF" stroke-width="6" fill="none" stroke-linecap="round"/></g>
    <path d="M180 200V620" stroke="#FFF3C0" stroke-width="2" stroke-dasharray="6 10" opacity=".45"/><text x="90" y="600" text-anchor="middle" class="fest-small" style="font-size:13px;fill:#FFF3C0;opacity:.7">左邊</text><text x="270" y="600" text-anchor="middle" class="fest-small" style="font-size:13px;fill:#FFF3C0;opacity:.7">右邊</text>
    <rect id="sh" width="150" height="400" y="220" rx="30" fill="#8AD0FF" opacity="0"/><text id="wt" x="180" y="262" text-anchor="middle" opacity="0" class="fest-small" style="font-size:24px;font-weight:900;fill:#FFF3C0;stroke:#5A2A14;stroke-width:6px;paint-order:stroke"></text>
    <rect x="70" y="140" width="220" height="12" rx="6" fill="#3A2A1A" opacity=".7"/><rect id="fb" x="72" y="142" width="216" height="8" rx="4" fill="#FFD84A"/>${cnt('燈火')}${tip('風從哪邊來，就用手按住那半邊畫面擋風', 178)}`);
  st.say('元宵<b>提燈籠遊街</b>！風會從左邊或右邊吹來，<b>風從哪邊吹來，就用手按住那半邊畫面</b>，像用手掌護住燈籠，別讓燈籠熄了。走完這段街就算成功。', 'temple');
  const ln = st.$('#ln'), wt = st.$('#wt'), wind = st.$('#wind'), fl = st.$('#fl'), fb = st.$('#fb');
  const block = (side) => { if (over) return; shield = .4; st.sfx.pop(); if (gust && !gust.done && gust.side === side) { gust.hit = true; st.floatText('擋住了！', 180, 300, '#FFE29A'); } };
  let held = 0, streak = 0; const sh = st.$('#sh');
  const sideOf = (e) => (st.pt(e).x < 180 ? -1 : 1);
  const showSh = (side) => { sh.setAttribute('x', side < 0 ? 0 : 210); sh.setAttribute('opacity', side ? '.35' : '0'); };
  st.world.addEventListener('pointerdown', (e) => { held = sideOf(e); showSh(held); block(held); });
  st.world.addEventListener('pointermove', (e) => { if (held) { held = sideOf(e); showSh(held); } });
  const rel = () => { held = 0; showSh(0); };
  st.world.addEventListener('pointerup', rel); st.world.addEventListener('pointercancel', rel);
  let last = performance.now();
  const loop = (now) => {
    if (!st.alive || over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; shield = Math.max(0, shield - dt);
    const g = GUSTS.find((x) => !x.done && t >= x.at - 1.2 && t < x.at + 1.2);
    if (g) { gust = g; wind.setAttribute('opacity', '1'); wt.setAttribute('opacity', '1'); wt.textContent = g.side < 0 ? '← 風來了，按住左邊' : '風來了，按住右邊 →'; place(wind, g.side < 0 ? 30 : 330, 400, g.side < 0 ? 1 : -1, 0); ln.setAttribute('transform', `translate(${180 - g.side * (t >= g.at ? 22 : 8)} 420) rotate(${-g.side * 12})`); if (t >= g.at) { g.done = true; if (held === g.side) g.hit = true; if (g.hit) { if (++streak % 3 === 0) { st.floatText(`連續擋住 ${streak} 次！燈火亮了一圈`, 180, 260, '#FFE29A'); st.burst('star', 180, 400, 14); flame = Math.min(100, flame + 15); st.sfx.chime?.(); } } else { streak = 0; } if (!g.hit) { flame = Math.max(0, flame - 30); st.floatText('燈火搖晃…', 180, 300, '#FFB0A0'); st.sfx.pop(); } } }
    else { wind.setAttribute('opacity', '0'); wt.setAttribute('opacity', '0'); gust = null; place(ln, 180 + Math.sin(t * 2) * 4, 420, 1, Math.sin(t * 2) * 2); flame = Math.min(100, flame + dt * 3); }
    fl.setAttribute('opacity', (.3 + flame / 160).toFixed(2)); fb.setAttribute('width', (flame * 2.16).toFixed(1)); fb.setAttribute('fill', flame > 50 ? '#FFD84A' : '#E0443E');
    st.progress(Math.min(3, Math.floor(t / DUR * 4)), 4);
    if (flame <= 0) { over = true; st.buttons([]); st.say('燈火熄了…別擔心，重新點起來就好。', 'temple'); st.later(1500, () => next('提燈籠遊街時燈火被風吹熄了，不過心意到了就好。')); return; }
    if (t >= DUR) { over = true; st.buttons([]); st.progress(4, 4); st.sfx.chime?.(); st.burst('star', 180, 400, 20); st.say('燈籠亮亮地走完了整條街！', 'temple'); st.later(1500, () => next(flame > 60 ? '提燈籠走完遊街，燈火亮了一路！' : '提燈籠走完遊街，燈火差點被吹熄。')); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

export function yuanxiaoBefore(st, o, finish) {
  const which = nextPick('fest-yuanxiao-extra', ['steal', 'stroll']);
  (which === 'steal' ? steal : stroll)(st, o, (t) => finish(t));
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
stroll = xr('yxstroll', stroll);

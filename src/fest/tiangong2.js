// 天公生擺頂桌：疊柑塔（固定）→ 擺供品（原本的玩法）→ 子時三跪九叩 或 甘蔗園躲海盜（每次隨機一個，避開上一次）
import { art, hasArt, artUrl, sitArt, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';
import agongHead from '../assets/chars/agong-head.webp';
import amaHead from '../assets/chars/ama-head.webp';
import kidHead from '../assets/chars/kid-head.webp';
import dadHead from '../assets/chars/dad-head.webp';
import momHead from '../assets/chars/mom-head.webp';
import mamaHead from '../assets/chars/mama-head.webp';
import shadesKneel from '../assets/chars/shades-kneel.webp';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// 記住上一次抽到哪一關，這次盡量換另一個
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const left = pool.filter((p) => p !== last), ch = pick(left.length ? left : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const store = {
  get(k) { try { return +localStorage.getItem(k) || 0; } catch { return 0; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 無痕模式 */ } },
};

const stage = (extra = '') => `${backdrop('tiangong', { wall: ['#3A2A50', '#6A3A40'], table: 470, tableColor: ['#8A3020', '#5A2014'] })}
  ${hasArt('tg-seat') ? `<g pointer-events="none" transform="translate(180 293)">${sitArt('tg-seat', 78, 124, '', .3)}</g>` : ''}${extra}`;

/* ---------- A：疊柑塔（固定） ---------- */
const R = 11, BASE = 296;
const ROWS = [3, 2, 1];
const ORANGE = (x, y, rot = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><circle r="${R}" fill="url(#tgOr)" stroke="#B85A0A" stroke-width="1"/><circle cx="-4" cy="-4.5" r="2.6" fill="#FFF3C8" opacity=".7"/><path d="M0 -${R - 1} q4 -4 7 -2" stroke="#3E7A2A" stroke-width="1.6" fill="none"/></g>`;
const DEFS = `<defs><radialGradient id="tgOr" cx=".35" cy=".3"><stop offset="0" stop-color="#FFD27A"/><stop offset=".6" stop-color="#F59A1E"/><stop offset="1" stop-color="#C8640A"/></radialGradient></defs>`;
const slotsOf = () => { const s = []; ROWS.forEach((n, r) => { for (let j = 0; j < n; j++) s.push([180 + (j - (n - 1) / 2) * 2 * R, BASE - R - r * R * 1.72, r]); }); return s; };

export function tgTower(st, o, next) {
  const SL = slotsOf(), N = SL.length, ANCHOR = [180, 52];
  // 每次玩都不一樣：吊繩長度、擺幅、速度、起始方向、阿嬤的叮嚀
  const L = rand(130, 170), amp = rand(.38, .62), w = rand(1.7, 2.5), dir = Math.random() < .5 ? 1 : -1, t0 = rand(0, 6);
  const placed = []; let idx = 0, tries = 0, perfect = 0, miss = 0, dropping = false, time = 0, running = true;
  const hint = pick(['疊越高，天公越歡喜。', '橘子（桔）諧音「吉」，疊起來就是大吉大利。', '阿嬤說：手穩一點，不要抖。', '放在虛線圈圈上，才會疊得直。']);
  st.set(`${stage(DEFS)}
    <g id="tw"></g>
    <g id="mk"></g>
    <path id="str" stroke="#C8302A" stroke-width="2.4" fill="none"/>
    <g id="sw" filter="url(#fToy)"></g>
    <text id="tip" x="180" y="575" text-anchor="middle" class="fest-tip">看準時機，點一下放橘子</text>`);
  const sw = st.$('#sw'), str = st.$('#str'), tw = st.$('#tw'), mk = st.$('#mk');
  const mark = () => { const [x, y] = SL[idx]; mk.innerHTML = `<ellipse cx="${x}" cy="${y + R * .75}" rx="${R + 4}" ry="5" fill="none" stroke="#FFF4D8" stroke-width="2" stroke-dasharray="4 3"/>`; };
  const swingPos = () => { const th = dir * amp * Math.sin(t0 + time * w); return [ANCHOR[0] + L * Math.sin(th), ANCHOR[1] + L * Math.cos(th)]; };
  const draw = () => { const [x, y] = swingPos(); str.setAttribute('d', `M${ANCHOR[0]} ${ANCHOR[1] - 8}L${x.toFixed(1)} ${(y - R).toFixed(1)}`); sw.innerHTML = ORANGE(x, y); return [x, y]; };
  const wobble = () => { const k = Math.min(1, miss * .25 + placed.reduce((s, p) => s + Math.abs(p.off), 0) / 60); return k; };
  mark(); draw(); st.progress(0, 7);
  st.say(`天公生，要在頂桌正中擺一座<b>柑塔</b>。橘子盪過來時<b>點一下</b>，讓它掉在<b>虛線圈圈</b>上。${hint}`, 'temple');
  // 動畫迴圈
  let last = performance.now();
  const loop = (t) => { if (!st.alive || !running) return; time += Math.min(.05, (t - last) / 1000); last = t; if (!dropping) draw(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const drop = () => {
    if (dropping || !running) return; dropping = true; tries++;
    const [x0, y0] = swingPos(), [tx, ty] = SL[idx], dx = x0 - tx;
    sw.innerHTML = ''; str.setAttribute('d', ''); st.sfx.pop();
    const ball = st.add('<g id="fall"></g>');
    if (Math.abs(dx) > R * 1.9 && tries < 9) {
      // 沒對準：掉到桌面滾走
      miss++;
      const lx = x0 + Math.sign(dx || 1) * 40;
      st.tween(520, (k, e) => place(ball, x0 + (lx - x0) * e, y0 + (BASE + 60 - y0) * e * e, 1, e * 300 * Math.sign(dx || 1)), () => { ball.remove(); st.floatText('掉了！', x0, 250, '#FFB0A0'); st.say('橘子滾走了，再來一次！對準<b>虛線圈圈</b>。', 'temple'); dropping = false; });
      ball.innerHTML = ORANGE(0, 0); return;
    }
    const off = Math.abs(dx) > R * 1.9 ? 0 : dx * .45; // 太多次還是歪就放過你，直接放正
    ball.innerHTML = ORANGE(0, 0);
    st.tween(380, (k, e) => place(ball, x0 + (tx + off - x0) * e, y0 + (ty - y0) * e * e), () => {
      ball.remove(); placed.push({ x: tx + off, y: ty, off: Math.abs(dx) > R * 1.9 ? 0 : off });
      const perf = Math.abs(dx) < 5; if (perf) { perfect++; st.floatText('完美！', tx, ty - 24, '#FFE29A'); st.burst('star', tx, ty, 8); } else st.floatText(Math.abs(dx) < 11 ? '很穩' : '歪了…', tx, ty - 24, Math.abs(dx) < 11 ? '#FFF4D0' : '#FFD0A0');
      st.sfx.knock?.();
      tw.innerHTML = placed.map((p) => ORANGE(p.x, p.y, p.off * 3)).join('');
      idx++; st.progress(idx, 7);
      if (idx >= N) return end();
      mark(); dropping = false;
      st.say(idx === 3 ? '第二層！橘子要放在下面兩顆<b>中間</b>。' : idx === 5 ? '最後一顆放在<b>塔頂</b>，慢慢來。' : '很好，繼續疊。', 'temple');
    });
  };
  st.touch({ down() { drop(); } });
  st.buttons([{ label: '放！', primary: true, on: drop }]);
  function end() {
    running = false; st.buttons([]); st.sfx.chime(); st.burst('star', 180, 250, 20);
    const bestKey = 'fest-tg-tower-best', best = store.get(bestKey), rec = perfect > best; if (rec) store.set(bestKey, perfect);
    const txt = perfect === N ? '六顆全部完美，柑塔直挺挺！' : perfect >= 3 ? `疊出 ${perfect} 顆完美，柑塔很穩。` : '柑塔有點歪，但心意最重要。';
    st.say(`柑塔完成！${txt}${rec && best ? '<b>新紀錄！</b>' : best ? `（最佳 ${best} 顆完美）` : ''}`, 'temple');
    // 歪的程度跟著擺進主場景：塔還是你疊的那一座
    const towerSvg = `${DEFS}<g>${placed.map((p) => ORANGE(p.x, p.y, p.off * 3)).join('')}</g>`;
    st.later(1300, () => next(towerSvg, `柑塔${perfect === N ? '疊得一點不歪' : '疊好了'}。`, wobble()));
  }
}

/* ---------- B：子時三跪九叩（隨機） ---------- */
export function tgKowtow(st, o, next) {
  const BEATS = 9, FIRE = 40; // 光圈縮到 FIRE 半徑時按
  const D0 = rand(1000, 1300), gap = rand(250, 500); // 每次鼓速不同
  const miss = []; let i = 0, ok = 0, perfect = 0, ring = null, t0 = 0, D = D0, waiting = false, done = false;
  const names = ['第一回', '第二回', '第三回'];
  st.set(`${stage()}
    <defs><radialGradient id="tkg"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFC94A" stop-opacity="0"/></radialGradient></defs>
    <circle cx="180" cy="250" r="150" fill="url(#tkg)" opacity=".35"/>
    <circle cx="180" cy="250" r="${FIRE}" fill="none" stroke="#FFE14A" stroke-width="5"/>
    <circle id="rg" cx="180" cy="250" r="110" fill="none" stroke="#FFF" stroke-width="4" opacity="0"/>
    <g id="kw" transform="translate(180 540)"><image href="${shadesKneel}" x="-60" y="-110" width="120" height="120" preserveAspectRatio="xMidYMax meet"/></g>
    <g id="dots"></g><text id="tip" x="180" y="590" text-anchor="middle" class="fest-tip">光圈縮到金框時點一下</text>`);
  const rg = st.$('#rg'), kw = st.$('#kw'), dots = st.$('#dots');
  const drawDots = () => { dots.innerHTML = Array.from({ length: BEATS }, (_, k) => `<circle cx="${180 + (k - 4) * 22}" cy="60" r="7" fill="${k < i ? (miss[k] ? '#8A6A4A' : '#FFE14A') : 'none'}" stroke="#FFE14A" stroke-width="2.5"/>`).join(''); };
  st.progress(0, BEATS);
  st.say(`天公生要拜得整齊：<b>三跪九叩</b>。光圈會縮小，縮到<b>金框</b>時點一下就叩一下，一共九下。`, 'temple');
  const bow = () => { st.tween(260, (k) => kw.setAttribute('transform', `translate(180 ${540 + Math.sin(k * Math.PI) * 22}) scale(1 ${1 - Math.sin(k * Math.PI) * .12})`)); };
  const spawn = () => {
    if (done) return;
    if (i >= BEATS) return end();
    drawDots(); waiting = true; D = Math.max(620, D0 - i * 45); t0 = performance.now();
    const r0 = 110;
    st.say(i % 3 === 0 ? `<b>${names[i / 3]}</b>：跪！` : '叩！', 'temple');
    const tick = (t) => {
      if (!waiting || done || !st.alive) return;
      const k = (t - t0) / D; if (k >= 1.15) return judge(null);
      ring = r0 - (r0 - FIRE) * k; rg.setAttribute('r', ring.toFixed(1)); rg.setAttribute('opacity', '.95'); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const judge = (r) => {
    if (!waiting) return; waiting = false; rg.setAttribute('opacity', '0');
    const d = r == null ? 99 : Math.abs(r - FIRE);
    miss[i] = d > 20; if (d <= 8) { perfect++; ok++; st.floatText('整齊！', 180, 200, '#FFE29A'); st.burst('star', 180, 250, 10); st.sfx.chime(); } else if (d <= 20) { ok++; st.floatText('叩！', 180, 200, '#FFF4D0'); st.sfx.knock?.(); } else { st.floatText(r == null ? '慢了…' : '太急了', 180, 200, '#FFB0A0'); st.sfx.pop(); }
    bow(); i++; st.progress(i, BEATS); drawDots();
    st.later(gap + (i % 3 === 0 ? 450 : 0), spawn);
  };
  st.touch({ down() { if (waiting && ring != null && ring < 105) judge(ring); } });
  st.buttons([{ label: '叩！', primary: true, on: () => { if (waiting && ring != null && ring < 105) judge(ring); } }]);
  st.later(1600, spawn);
  function end() {
    done = true; st.buttons([]); st.sfx.bowl(); st.burst('star', 180, 250, 24);
    next(perfect >= 7 ? `九叩九下都很整齊（${perfect} 下完美），天上金光大亮！` : ok >= 6 ? `三跪九叩叩得有模有樣（${ok} / ${BEATS}）。` : `三跪九叩叩完了（${ok} / ${BEATS}），心誠最重要。`);
  }
}

/* ---------- C：甘蔗園躲海盜（隨機） ---------- */
const FAM = [['阿公', agongHead], ['阿嬤', amaHead], ['小孫', kidHead], ['爸爸', dadHead], ['媽媽', momHead], ['阿姨', mamaHead]];
export function tgHide(st, o, next) {
  const HB = hasArt('tg-hide-bg');
  const who = shuffle(FAM).slice(0, 3), XS = shuffle([70, 180, 290]);
  const side = Math.random() < .5 ? -1 : 1, spd = rand(.9, 1.35), ph = rand(0, 6), DAWN = 24000;
  const crouch = [0, 0, 0], cool = [0, 0, 0]; let caught = 0, hit = 0, t = 0, done = false, lastHit = [-9, -9, -9];
  const cane = (x, y, h, sh) => art('tg-cane', 66, h, `<rect x="-5" y="${-h / 2}" width="10" height="${h}" rx="4" fill="#5A2A44"/><path d="M0 ${-h / 2} q-14-18-24-14 M0 ${-h / 2} q12-20 24-18" stroke="#4E8A3E" stroke-width="4" fill="none" stroke-linecap="round"/>`).replace('<image', `<image style="filter:brightness(${sh})"`);
  const stalks = (ys, bright, n) => Array.from({ length: n }, (_, k) => { const x = (k + .5) * 360 / n + rand(-8, 8); return `<g transform="translate(${x.toFixed(0)} ${ys})">${cane(0, 0, 215, bright)}</g>`; }).join('');
  st.set(`<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150E2E"/><stop offset="1" stop-color="#3A2448"/></linearGradient><linearGradient id="hbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".8"/><stop offset="1" stop-color="#FFE9A0" stop-opacity=".12"/></linearGradient></defs>
    ${HB ? `<image href="${artUrl('tg-hide-bg')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : '<rect width="360" height="645" fill="url(#hsky)"/>'}<rect id="dawn" width="360" height="645" fill="#FFB86A" opacity="0"/>
    ${HB ? '' : `<ellipse cx="180" cy="610" rx="260" ry="90" fill="#1E2A18"/>${stalks(350, .5, 6)}`}
    <g id="fam">${who.map(([n, u], k) => `<g id="hf${k}" class="fest-hit" transform="translate(${XS[k]} 480)"><circle cy="-14" r="46" fill="#000" opacity="0"/><image href="${u}" x="-30" y="-60" width="60" height="60" style="border-radius:50%"/><text y="14" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#3A1A10" stroke-width="3" paint-order="stroke">${n}</text></g>`).join('')}</g>
    ${HB ? '' : stalks(645, .78, 5)}
    <polygon id="bm" points="0,0 0,0 0,0" fill="url(#hbeam)"/>
    <g id="lamp" transform="translate(${side > 0 ? 330 : 30} 118)">${hasArt('tg-pirate') ? `<g transform="scale(${side > 0 ? 1 : -1} 1)"><image href="${artUrl('tg-pirate')}" x="-48" y="-6" width="96" height="146"/></g>` : `<circle cx="${side > 0 ? -24 : 24}" cy="40" r="14" fill="#FFB84A"/><path d="M-24 90 q0 -34 24 -34 q24 0 24 34z" fill="#0E0A18"/><circle cy="40" r="15" fill="#1A1220"/><path d="M-26 34 q26 -34 52 0z" fill="#0E0A18"/><circle cx="0" cy="24" r="3.5" fill="#E8E0D0"/>`}</g>
    <rect x="30" y="20" width="300" height="16" rx="8" fill="#2A1A3A" stroke="#FFE0A0" stroke-width="2"/><rect id="bar" x="32" y="22" width="0" height="12" rx="6" fill="#FFB84A"/>
    <text x="180" y="52" text-anchor="middle" class="fest-small" fill="#FFE29A">天亮倒數（正月初九）</text>
    <text id="tip" x="180" y="590" text-anchor="middle" class="fest-tip">燈照過來時，點家人把他藏起來</text>`);
  st.progress(0, 7);
  st.say('傳說海盜來時，祖先<b>躲進甘蔗園</b>，熬到初九天亮才保住性命。海盜的燈掃過來時，<b>點一下家人</b>讓他蹲下躲好，撐到天亮！', 'temple');
  const hide = (k) => { if (done || crouch[k] > 0 || cool[k] > 0) return; crouch[k] = 1.3; cool[k] = 1.9; st.sfx.pop(); };
  who.forEach((_, k) => { const el = st.$('#hf' + k); el.addEventListener('pointerdown', (e) => { e.preventDefault(); hide(k); }); });
  st.buttons([{ label: '全家蹲下', on: () => { who.forEach((_, k) => hide(k)); } }]);
  const bm = st.$('#bm'), bar = st.$('#bar'), dawn = st.$('#dawn');
  const lampX = side > 0 ? 330 : 30; let last = performance.now(), el0 = last;
  const loop = (now) => {
    if (done || !st.alive) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const k = Math.max(0, Math.min(1, (now - el0) / DAWN));
    const bx = 180 + 175 * Math.sin(ph + t * spd * 1.1 + Math.sin(t * .7) * .8);
    bm.setAttribute('points', `${hasArt('tg-pirate') ? lampX + (side < 0 ? 38 : -38) : lampX},${hasArt('tg-pirate') ? 168 : 130} ${bx - 52},640 ${bx + 52},640`);
    who.forEach((_, i) => {
      if (crouch[i] > 0) crouch[i] -= dt; if (cool[i] > 0) cool[i] -= dt;
      const g = st.$('#hf' + i), low = crouch[i] > 0;
      g.setAttribute('transform', `translate(${XS[i]} ${low ? 538 : 480}) scale(${low ? .7 : 1})`); g.setAttribute('opacity', low ? '.3' : '1');
      if (!low && Math.abs(bx - XS[i]) < 56 && t - lastHit[i] > 2.2) {
        lastHit[i] = t; caught++; st.sfx.buzz?.([40]); st.floatText('被看到了！', XS[i], 420, '#FFB0A0'); st.burst('spark', XS[i], 470, 8, { color: '#FF8A5A' });
        st.say(pick(['海盜：「那邊好像有人？」', '海盜：「咦，有影子！」', '糟糕，快蹲下！']), 'temple');
      }
    });
    bar.setAttribute('width', (296 * k).toFixed(1)); dawn.setAttribute('opacity', (k * k * .55).toFixed(2)); st.progress(Math.floor(k * 6), 7);
    if (k >= 1) return end();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  function end() {
    done = true; st.buttons([]); bm.setAttribute('points', '0,0 0,0 0,0'); st.sfx.chime(); st.burst('star', 180, 200, 24);
    next(caught === 0 ? '海盜連影子都沒看到，全家平安熬到天亮！' : caught <= 3 ? `被燈照到 ${caught} 次，還好都有躲好，天亮了，全家平安。` : `被燈掃到 ${caught} 次，驚險萬分，但天亮了，全家平安。`);
  }
}

// 擺完供品之後：B 或 C 隨機抽一個
export function tgExtra(st, o, next) {
  (nextPick('fest-tg-extra', ['kowtow', 'hide']) === 'kowtow' ? tgKowtow : tgHide)(st, o, (t) => { st.progress(7, 7); next(t); });
}

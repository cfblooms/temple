// 搶孤前半場：疊人梯（固定）→ 隨機一關：撒供品 或 搶旗拔河 → 回 games-4 爬孤棧
import { miniUrl } from '../mini/kit.js';
import { xr } from '../mini/index.js';
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';

function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const bg = () => (hasArt('qgu-bg') ? `<rect width="360" height="645" fill="#0E1230"/><image href="${artUrl('qgu-bg')}" x="-40" y="-40" width="440" height="780" preserveAspectRatio="xMidYMid slice"/>` : '<rect width="360" height="645" fill="#1A1A40"/>');
const tip = (t) => `<text id="tip" x="180" y="624" text-anchor="middle" class="fest-tip">${t}</text>`;
const cnt = (t) => `<text id="cnt" x="180" y="120" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">${t}</text>`;

/* ---------- A：疊人梯（固定）：塔搖到正中間時點一下，再疊一個人 ---------- */
function ladder(st, o, next) {
  const BASE = [180, 560], H = 440, W = 440 * 370 / 1920 * (1920 / 1920); const IW = Math.round(H * 92 / 560 * 1.0);
  let lv = 0, t0 = performance.now(), busy = false;
  const CUT = [1, .67, .39, 0]; // 各層露出來的上緣（占整張圖的比例，由上往下）
  st.progress(0, 6);
  st.set(`${bg()}
    <g id="tw" transform="translate(${BASE[0]} ${BASE[1]})"><clipPath id="twc"><rect id="twr" x="-120" y="-${H}" width="240" height="${H}"/></clipPath>
      <g clip-path="url(#twc)"><g transform="translate(0 ${-H / 2})">${art('qgu-stack', IW, H, '<rect x="-20" y="-150" width="40" height="300" fill="#C8302A"/>')}</g></g></g>
    <ellipse cx="${BASE[0]}" cy="${BASE[1] + 4}" rx="50" ry="9" fill="#000" opacity=".4"/>
    <circle id="ok" cx="180" cy="${BASE[1] - H - 20}" r="0" fill="#9AE06A" opacity=".5"/>
    ${cnt('疊 0 / 3')}${tip('塔搖到正中間時點一下，再疊一個人')}`);
  st.say('搶孤要先<b>疊人梯</b>：一個踩一個的肩膀往上疊。塔會左右搖，<b>搖到最正中間的時候點一下</b>疊上去，疊三層才夠高！', 'temple');
  const tw = st.$('#tw'), rect = st.$('#twr');
  const show = () => { const top = H * (1 - (lv === 0 ? 0 : 1)); const y0 = lv === 0 ? 0 : CUT[lv]; const vis = H * (1 - y0); rect.setAttribute('y', -(lv === 0 ? 0 : vis)); rect.setAttribute('height', lv === 0 ? 0 : vis); void top; };
  show();
  const ang = (now) => Math.sin((now - t0) / (520 - lv * 40)) * (6 + lv * 5);
  const tap = () => {
    if (busy || lv >= 3) return; const a = ang(performance.now());
    if (Math.abs(a) < 3 + (lv === 0 ? 3 : 0) + 2.5) { lv++; show(); st.sfx.chime?.(); st.burst('star', BASE[0], BASE[1] - H * (1 - CUT[lv]) , 12); st.floatText(['底下的人站穩！', '第二個爬上去！', '最上面的人站好！'][lv - 1], 180, 170, '#FFE29A'); st.$('#cnt').textContent = `疊 ${lv} / 3`; st.progress(lv, 6); if (lv >= 3) { st.buttons([]); st.later(1500, () => { st.say('人梯疊好了！大家一起往孤棧衝！', 'temple'); st.later(900, () => next('人梯疊三層，一個踩一個的肩膀，團隊合作才搶得到孤。')); }); } }
    else { busy = true; st.sfx.pop(); st.floatText('晃太多啦！', 180, 170, '#FFB0A0'); st.tween(400, (k) => place(tw, BASE[0] + Math.sin(k * 30) * 6 * (1 - k), BASE[1]), () => { busy = false; }); }
  };
  st.world.addEventListener('pointerdown', tap);
  st.buttons([{ label: '疊上去', primary: true, on: tap }]);
  const loop = (now) => { if (!st.alive || lv >= 3) { if (st.alive) place(tw, BASE[0], BASE[1], 1, 0); return; } if (!busy) place(tw, BASE[0], BASE[1], 1, ang(now)); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

/* ---------- B：撒供品：高處撒下供品，點到就接住 ---------- */
const FOOD = [['🍎', '#E0443E'], ['🍞', '#E8B060'], ['🍬', '#F2627A'], ['🍊', '#F5A030'], ['🍚', '#FFF4D8']];
function sprinkle(st, o, next) {
  let n = 0, got = 0, done = false; const TOTAL = 14;
  st.progress(3, 6);
  st.set(`${bg()}<g id="fd"></g>${cnt(`0 / ${TOTAL}`)}${tip('點掉下來的供品，在落地前接住')}`);
  st.say('搶孤開始前，要先把<b>供品撒向人群</b>，讓好兄弟和大家一起沾福氣。供品從高處掉下來，<b>點牠接住</b>，掉到地上就沒了！', 'temple');
  const drop = () => {
    if (done) return; if (n >= TOTAL) { done = true; st.progress(5, 6); st.buttons([]); st.later(900, () => next(got >= 10 ? '供品幾乎都接住了，人人有福氣！' : `接住 ${got} 份供品，剩下的讓好兄弟去搶吧。`)); return; }
    n++; const fi = Math.floor(Math.random() * FOOD.length), [em] = FOOD[fi], x = rand(40, 320), FW = [186, 222, 149, 206, 159][fi] * 56 / 192, fa = hasArt('qg-food-' + (fi + 1)), el = st.add(`<g class="fest-hit" data-nograb>${fa ? `<rect x="-34" y="-34" width="68" height="68" fill="transparent"/>${art('qg-food-' + (fi + 1), FW, 56, '')}` : `<circle r="26" fill="#FFF8E8" opacity=".85"/><text y="11" text-anchor="middle" font-size="32">${em}</text>`}</g>`);
    let gone = false; const dur = rand(1500, 2300);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (gone) return; gone = true; got++; st.$('#cnt').textContent = `${got} / ${TOTAL}`; st.sfx.pop(); st.burst('star', x, 300, 6); el.remove(); });
    st.tween(dur, (k) => { if (!gone) place(el, x + Math.sin(k * 8) * 12, 130 + k * 440); }, () => { if (!gone) { gone = true; el.remove(); } });
    st.later(rand(350, 700), drop);
  };
  drop();
  st.buttons([{ label: '全部接住', on: () => { got = TOTAL; n = TOTAL; st.$('#cnt').textContent = `${got} / ${TOTAL}`; } }]);
}

/* ---------- C：搶旗拔河：狂點畫面把旗子拉到自己這邊 ---------- */
function tug(st, o, next) {
  let pos = .5, done = false; const t0 = performance.now(), DUR = 9000;
  st.progress(3, 6);
  st.set(`${bg()}<path d="M30 400H330" stroke="#C8A060" stroke-width="12" stroke-linecap="round"/>${miniUrl('qg-team-new') ? `<g transform="translate(98 396)"><image href="${miniUrl('qg-team-new')}" x="-84" y="-78" width="168" height="78"/></g><g transform="translate(262 396) scale(-1 1)" style="filter:hue-rotate(150deg)"><image href="${miniUrl('qg-team-new')}" x="-84" y="-78" width="168" height="78"/></g>` : ''}<g id="fl" transform="translate(180 400)"><path d="M0 0V-60" stroke="#6A3A18" stroke-width="4"/><path d="M0 -60l40 14-40 14z" fill="#E0443E"/></g>
    <rect x="24" y="380" width="2" height="50" fill="#9AE06A"/><rect x="334" y="380" width="2" height="50" fill="#FF8A7A"/>
    <text x="40" y="450" class="fest-small" fill="#FFF" stroke="#3A1A08" stroke-width="3" paint-order="stroke">我們</text><text x="320" y="450" text-anchor="end" class="fest-small" fill="#FFF" stroke="#3A1A08" stroke-width="3" paint-order="stroke">隔壁隊</text>
    ${cnt('')}${tip('狂點畫面，把旗子拉到我們這邊')}`);
  st.say('孤棧頂的<b>順風旗</b>還要先搶一輪：兩隊拉住繩子拔河，<b>狂點畫面</b>把旗子拉到自己這邊，9 秒內要贏！', 'temple');
  const fl = st.$('#fl'), X = (p) => 30 + p * 300;
  const pull = () => { if (done) return; pos = clamp(pos - .035, 0, 1); st.sfx.pop?.(); };
  st.world.addEventListener('pointerdown', pull);
  st.buttons([{ label: '用力拉！', primary: true, on: pull }]);
  let last = performance.now();
  const loop = (now) => {
    if (!st.alive || done) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; pos = clamp(pos + dt * (.09 + .05 * Math.sin(now / 400)), 0, 1);
    place(fl, X(pos), 400, 1, (pos - .5) * 14);
    if (pos <= .02 || pos >= .98 || now - t0 > DUR) {
      done = true; st.buttons([]); const win = pos < .5; st.progress(5, 6); st.sfx.chime?.(); st.burst('star', X(pos), 380, 18);
      st.say(win ? '拉過來了！旗子是我們的！' : '輸了一輪，不過搶孤還沒結束。', 'temple');
      st.later(1500, () => next(win ? '拔河贏了，順風旗先拉過來！' : '拔河輸了一點點，等下爬孤棧再搶回來。')); return;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

export function qiangguBefore(st, o, finish) {
  ladder(st, o, (t1) => {
    const which = nextPick('fest-qianggu-extra', ['sprinkle', 'tug']);
    (which === 'sprinkle' ? sprinkle : tug)(st, o, (t2) => finish(`${t1}${t2}`));
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
ladder = xr('qgladder', ladder);
sprinkle = xr('qgsprinkle', sprinkle);
tug = xr('qgtug', tug);

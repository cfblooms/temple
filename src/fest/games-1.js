// 第一批節慶小遊戲：冬至（搓湯圓、下鍋、拜神明祖先）、送神、除夕、春節（初一～初五）
// 座標 360 × 645。道具有 Gemini 圖（src/assets/fest/<key>.webp）就用圖，沒有先用 SVG 手繪。
import { art, hasArt, artUrl, sitImg, sitArt, clamp, rand, pick, place, backdrop } from './core.js';
import { playItem, withExtras, withExtrasAny } from '../mini/index.js';
import { draggable as mDrag, mi as mMi, blob as mBlob } from '../mini/kit.js';
import { songshenBefore } from './songshen2.js';
import { dongzhiAfter } from './dongzhi2.js';
import { weilu } from './weilu.js';
import burnerUrl from '../assets/burner.webp';
import lighterUrl from '../assets/lighter.webp';
import tigerSleepUrl from '../assets/tiger-sleep.webp';
import { day1, day2, day3, day4, day5 } from './chunjie2.js';
import hongbaoUrl0 from '../assets/cai/hongbao.webp';
import { enArt } from '../enart.js';
const hongbaoUrl = enArt('cai/hongbao', hongbaoUrl0);
import fruitUrl from '../assets/offer/fruit.webp';
import flowersUrl from '../assets/offer/flowers.webp';
import cakesUrl from '../assets/offer/cakes.webp';
import teaUrl from '../assets/offer/tea.webp';
import mazuUrl from '../assets/gods/mazu.webp';
import caishenUrl from '../assets/gods/caishen.webp';
import bzFishUrl from '../assets/bz/fish.webp';
import bzChickenUrl from '../assets/bz/chicken.webp';
import bzFotiaoUrl from '../assets/bz/fotiao.webp';
import bzKongUrl from '../assets/bz/kong.webp';
import tudiUrl from '../assets/gods/tudigong.webp';

const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// 背景：有 bg-<id> 圖就用，沒有就畫一面暖色牆＋木桌
export { backdrop } from './core.js';
// 平滑的封閉曲線（湯圓、麵糰）
function blobPath(rs, cx = 0, cy = 0) {
  const n = rs.length, P = rs.map((r, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .92]; });
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
// 回到原位的小動畫
function flyTo(st, el, from, to, ms, s0 = 1, s1 = 1, done) {
  st.tween(ms, (k, e) => place(el, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(k * Math.PI) * 24, s0 + (s1 - s0) * e), done);
}

/* ================= 冬至：搓湯圓 → 下鍋 → 拜神明、拜祖先 → 吃湯圓 ================= */
const TY = { white: ['#FFFBF4', '#E6D3BF'], red: ['#F8A6B4', '#DE7488'] };
const dough = (c) => (w, h) => `<ellipse cy="${h * .3}" rx="${w * .55}" ry="${h * .18}" fill="#C28A5C" opacity=".5"/>
  <path d="M${-w * .45} ${h * .28}C${-w * .5} ${-h * .1} ${-w * .2} ${-h * .45} 0 ${-h * .42}C${w * .25} ${-h * .45} ${w * .5} ${-h * .05} ${w * .45} ${h * .28}Z" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>
  <ellipse cx="${-w * .12}" cy="${-h * .2}" rx="${w * .12}" ry="${h * .08}" fill="#FFF" opacity=".7"/>`;
const bowl = (w, h) => `<ellipse cy="${-h * .18}" rx="${w * .5}" ry="${h * .16}" fill="#F3C9A8"/>
  <path d="M${-w * .5} ${-h * .18}C${-w * .45} ${h * .38} ${w * .45} ${h * .38} ${w * .5} ${-h * .18}Z" fill="#FFFFFF" stroke="#D9C2AA" stroke-width="2"/>
  <path d="M${-w * .34} ${h * .02}h${w * .68}" stroke="#4A8ACB" stroke-width="3" stroke-dasharray="6 5"/>
  <rect x="${-w * .18}" y="${h * .3}" width="${w * .36}" height="${h * .1}" rx="3" fill="#E9DCCB"/>`;
const ty = (c, r = 11) => `<circle r="${r}" fill="${TY[c][0]}" stroke="${TY[c][1]}" stroke-width="1.6"/><ellipse cx="${-r * .32}" cy="${-r * .36}" rx="${r * .3}" ry="${r * .19}" fill="#FFF" opacity=".8"/>`;
// 竹篩（放搓好的生湯圓）
const sieve = (w, h) => `<ellipse cy="${h * .12}" rx="${w * .5}" ry="${h * .36}" fill="#B98543"/>
  <ellipse rx="${w * .5}" ry="${h * .36}" fill="#E7C27E" stroke="#A8732F" stroke-width="3"/>
  <ellipse rx="${w * .42}" ry="${h * .28}" fill="none" stroke="#C99A55" stroke-width="1.5" stroke-dasharray="3 3"/>
  <path d="M${-w * .4} 0h${w * .8}M0 ${-h * .27}v${h * .54}" stroke="#C99A55" stroke-width="1" opacity=".6"/>`;
// 湯鍋＋瓦斯爐
// 揉湯圓的圓木板（斜看是橢圓）：邊框厚度、木紋、撒一點麵粉
const board = `<ellipse cy="9" rx="96" ry="31" fill="#8A5A2E"/><ellipse rx="96" ry="31" fill="#D9A866"/><ellipse rx="88" ry="27" fill="#E6BC7E"/>
  ${[18, 34, 52, 70].map((r) => `<ellipse rx="${r}" ry="${(r * .3).toFixed(1)}" fill="none" stroke="#C99A5C" stroke-width="1.2" opacity=".6"/>`).join('')}
  ${[[-46, -6, 16], [32, 8, 12], [-10, 12, 9], [54, -10, 8], [-62, 10, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * .35).toFixed(1)}" fill="#FFFDF6" opacity=".55"/>`).join('')}`;
const pot = (w, h) => `<rect x="${-w * .42}" y="${h * .28}" width="${w * .84}" height="${h * .2}" rx="8" fill="#3E3A38"/>
  <g class="dz-flame">${[-.22, 0, .22].map((k) => `<path d="M${w * k - 7} ${h * .3}Q${w * k} ${h * .12} ${w * k + 7} ${h * .3}Z" fill="#5AA8FF" opacity=".9"/>`).join('')}</g>
  <path d="M${-w * .46} ${-h * .12}L${-w * .4} ${h * .3}Q0 ${h * .4} ${w * .4} ${h * .3}L${w * .46} ${-h * .12}Z" fill="#8C8F96" stroke="#5E6168" stroke-width="2"/>
  <rect x="${-w * .58}" y="${-h * .06}" width="${w * .14}" height="${h * .07}" rx="4" fill="#3E3A38"/><rect x="${w * .44}" y="${-h * .06}" width="${w * .14}" height="${h * .07}" rx="4" fill="#3E3A38"/>
  <ellipse cy="${-h * .12}" rx="${w * .46}" ry="${h * .14}" fill="#B7BAC0" stroke="#5E6168" stroke-width="2"/>`;
// 祖先牌位
const tablet = (w, h) => `<rect x="${-w * .5}" y="${h * .36}" width="${w}" height="${h * .14}" rx="3" fill="#7A2E1A"/>
  <path d="M${-w * .4} ${h * .38}V${-h * .32}Q0 ${-h * .56} ${w * .4} ${-h * .32}V${h * .38}Z" fill="#9C3A20" stroke="#E2B04A" stroke-width="3"/>
  <rect x="${-w * .26}" y="${-h * .3}" width="${w * .52}" height="${h * .64}" rx="3" fill="#2A120A" stroke="#E2B04A" stroke-width="1.5"/>
  ${[...'歷代祖先'].map((c, i) => `<text y="${-h * .19 + i * h * .155}" text-anchor="middle" class="dz-tab">${c}</text>`).join('')}`;
// 小香爐＋三炷香
const censer = (lit) => `<g><path d="M-14 0h28l-4 14h-20z" fill="#B8892E" stroke="#7A5418" stroke-width="1.5"/><rect x="-16" y="-4" width="32" height="6" rx="3" fill="#D9A93F"/>
  ${lit ? [-5, 0, 5].map((x) => `<line x1="${x}" y1="-4" x2="${x * 1.6}" y2="-34" stroke="#8C3A1C" stroke-width="2"/><circle cx="${x * 1.6}" cy="-34" r="2" fill="#FF7A2E"/>`).join('') : ''}</g>`;

const dongzhi = {
  play(st, o) {
    o = withExtrasAny(['dzrub'], st, o);
    const N = 6, BOARD = [180, 318], PAD = [180, 452], SIEVE = [272, 566], POT = [180, 440];
    const SV2 = [278, 572]; // 下鍋那一步竹篩的位置（在最上層，不被爐子擋住）
    const WY = hasArt('dz-pot') ? -54 : -20; // 鍋裡水面的高度（對齊 dz-pot 圖裡的水）
    const DOUGH = { white: [64, 560], red: [146, 578] };
    // 後面才用到的圖（碗、供桌背景、神主牌、媽祖、跪姿）先在背景下載＋解碼，
    // 不然按「盛三碗」時湯圓先跳出來、碗的圖晚一拍才出現，還會卡一下。
    const pre = {};
    [artUrl('dz-bowl'), artUrl('bg-dongzhi-altar'), artUrl('dz-tablet'), mazuUrl, o.me?.kneel].filter(Boolean).forEach((u) => {
      const im = new Image(); im.decoding = 'async'; im.src = u; pre[u] = im.decode().catch(() => {});
    });
    const ready2 = (urls, ms = 900) => Promise.race([Promise.all(urls.filter(Boolean).map((u) => pre[u])), new Promise((r) => setTimeout(r, ms))]);
    let phase = 'pick', made = 0, color = 'white', acc = 0, need = 0, lastA = null, jit = [], ballPos = [...BOARD], balls = [], offerPlan = 'even';
    const sign = `<g transform="translate(180 120)"><rect x="-58" y="-34" width="116" height="68" rx="6" fill="#E0443E"/><text y="12" text-anchor="middle" class="fest-sign">冬至</text></g>`;
    st.set(`${backdrop('dongzhi', { table: 250, extra: sign, over: `<text x="180" y="132" text-anchor="middle" class="fest-sign">冬至</text>` })}
      <g id="kitchen">
        <g transform="translate(${BOARD[0]} ${BOARD[1] + 14})">${hasArt('dz-board') ? art('dz-board', 200, 90, '') : board}</g>
        <circle id="pad" cx="${PAD[0]}" cy="${PAD[1]}" r="54" fill="rgb(255 244 216 / .12)" stroke="#FFF4D8" stroke-width="3" stroke-dasharray="8 8" opacity="0"/>
        <circle id="padRing" cx="${PAD[0]}" cy="${PAD[1]}" r="62" fill="none" stroke="#FFD84A" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 390" transform="rotate(-90 ${PAD[0]} ${PAD[1]})" opacity="0"/>
        <path id="padArrow" d="M${PAD[0] + 54} ${PAD[1] - 6}l-7 10h14z" fill="#FFF4D8" opacity="0"/>
        <text id="padTxt" x="${PAD[0]}" y="${PAD[1] + 6}" text-anchor="middle" class="fest-tip" opacity="0">手指在這裡畫圈</text>
        <g id="sieve" transform="translate(${SIEVE[0]} ${SIEVE[1]})">${art('dz-sieve', 132, 80, sieve)}<g id="onSieve"></g></g>
        <g class="fest-hit" data-c="white" transform="translate(${DOUGH.white[0]} ${DOUGH.white[1]})">${art('dz-dough-white', 92, 66, dough(TY.white))}<text y="52" text-anchor="middle" class="fest-small" style="font-size:13px;font-weight:900;paint-order:stroke;stroke:#5A2A14;stroke-width:4px;fill:#FFF4D8">白湯圓</text></g>
        <g class="fest-hit" data-c="red" transform="translate(${DOUGH.red[0]} ${DOUGH.red[1]})">${art('dz-dough-red', 92, 66, dough(TY.red))}<text y="52" text-anchor="middle" class="fest-small" style="font-size:13px;font-weight:900;paint-order:stroke;stroke:#5A2A14;stroke-width:4px;fill:#FFD0C8">紅湯圓</text></g>
      </g>
      <g id="cook" style="display:none">
        <g transform="translate(${POT[0]} ${POT[1]})">${art('dz-pot', 300, 300, pot)}
          <clipPath id="dzWater"><ellipse cy="${WY}" rx="86" ry="27"/></clipPath>
          ${hasArt('dz-pot') ? '' : `<ellipse cy="${WY}" rx="86" ry="27" fill="#DCEAF0"/>`}
          <g clip-path="url(#dzWater)"><g id="inPot"></g>
            <ellipse cy="${WY + 4}" rx="86" ry="27" fill="#BFD8E2" opacity=".28"/>
            <g id="ripples" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity=".7"></g></g>
        </g>
        <g id="bowls"></g>
      </g>
      <g id="ball" style="display:none" filter="url(#fToy)"><path id="ballP"/><ellipse cx="-8" cy="-10" rx="7" ry="4.5" fill="#FFF" opacity=".75"/></g>`);
    const ball = st.$('#ball'), ballP = st.$('#ballP');
    st.progress(0, N);
    const shape = (p) => {
      const R = 26 - 4 * p;
      ballP.setAttribute('d', blobPath(jit.map((j) => R * (1 + j * (1 - p) * (1 - p)))));
      ballP.setAttribute('fill', TY[color][0]); ballP.setAttribute('stroke', TY[color][1]); ballP.setAttribute('stroke-width', '2');
    };
    const padOn = (v) => ['#pad', '#padTxt', '#padArrow', '#padRing'].forEach((s) => st.$(s).setAttribute('opacity', v ? '1' : '0'));
    const hint = () => {
      const w = balls.filter((c) => c === 'white').length, r = balls.length - w, left = N - made;
      const tip = made === 0 ? '冬至搓湯圓，吃了就長一歲。先點一團麵糰，白的或紅的都可以。'
        : (w === 0 && left <= 3) ? `還差 ${left} 顆，記得也搓幾顆<b>白的</b>，紅白都有才吉利。`
          : (r === 0 && left <= 3) ? `還差 ${left} 顆，記得也搓幾顆<b>紅的</b>，紅白都有才吉利。`
            : `第 ${made + 1} 顆（共 ${N} 顆），再點一團麵糰。`;
      st.say(tip, 'temple');
    };
    hint();
    st.buttons([]);

    /* ---------- 1. 搓湯圓 ---------- */
    st.world.addEventListener('pointerdown', (e) => { // pointerdown：電腦滑鼠按下去時舞台會抓住指標，click 會被改送到畫面，點麵糰沒反應
      const g = e.target.closest('[data-c]');
      if (!g || phase !== 'pick') return;
      color = g.dataset.c; jit = Array.from({ length: 10 }, () => rand(-.38, .38)); acc = 0; lastA = null;
      need = Math.PI * 2 * (made === 0 ? 2 : 1.5); // 第一顆搓兩圈，之後一圈半（判定放寬）
      st.$('#padRing').setAttribute('stroke-dasharray', '0 390');
      ballPos = [...BOARD]; ball.style.display = ''; shape(0);
      flyTo(st, ball, DOUGH[color], BOARD, 420, .5, 1);
      st.sfx.pop(); phase = 'rub'; padOn(true);
      st.zoom(180, 392, 250);
      st.say(`手指在湯圓<b>下面</b>的圈圈裡畫圈，麵糰就會被搓圓。${made === 0 ? '搓兩圈' : '一圈半'}就好，畫大畫小都可以，看圓圈會慢慢填滿。`, 'temple');
      st.buttons([{ label: '幫我搓圓', on: () => { acc = 99; rubbed(); } }]);
      st.goal(`第 ${made + 1}／${N} 顆：在圈圈裡畫圈搓圓`);
      if (made < 2) demoFinger(); // 前兩顆：手指示範怎麼畫圈，一開始畫就消失
    });
    // 手指示範：一根半透明的手指沿著圈圈繞，玩家一開始畫圈就收掉（有 ui-finger 圖用圖，沒有就用光點）
    function demoFinger() {
      st.$('#demoF')?.remove();
      const d = st.add(`<g id="demoF" pointer-events="none" opacity="0">${hasArt('ui-finger') ? `<g transform="translate(15.2 23.9)">${art('ui-finger', 42, 48, '')}</g>` : '<circle r="17" fill="#FFFFFF" opacity=".85" stroke="#7A3A1A" stroke-width="3"/><circle r="6" fill="#E0443E"/>'}</g>`);
      const R = 44, once = () => {
        if (!st.alive || phase !== 'rub' || acc > .8) { d.remove(); return; }
        st.tween(1700, (k) => { const a = -Math.PI / 2 + k * Math.PI * 2; place(d, PAD[0] + Math.cos(a) * R, PAD[1] + Math.sin(a) * R); d.setAttribute('opacity', (Math.min(1, k * 6, (1 - k) * 6) * .95).toFixed(2)); }, () => st.later(500, once));
      };
      once();
    }
    function rubbed() {
      if (phase !== 'rub') return;
      phase = 'carry'; shape(1); place(ball, ...BOARD); padOn(false);
      st.burst('star', BOARD[0], BOARD[1], 12, { color: '#FFF3B0' }); st.sfx.chime();
      st.reset();
      st.say('圓滾滾！按住湯圓，把它放到右下角的<b>竹篩</b>上。', 'temple');
      st.buttons([{ label: '放到竹篩', on: () => drop(true) }]);
    }
    // 畫圈：以圈圈中心算角度，轉多少累積多少（手指在湯圓下面，不會擋住）
    st.touch({
      down() { lastA = null; },
      move(p) {
        if (phase !== 'rub') return;
        const dx = p.x - PAD[0], dy = p.y - PAD[1], r = Math.hypot(dx, dy);
        if (r < 10 || r > 140) { lastA = null; return; }
        const a = Math.atan2(dy, dx);
        if (lastA !== null) { let d = a - lastA; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; acc += Math.abs(d); }
        lastA = a;
        const p01 = clamp(acc / need, 0, 1);
        shape(p01); st.$('#padRing').setAttribute('stroke-dasharray', `${(p01 * 390).toFixed(1)} 390`);
        place(ball, BOARD[0] + Math.cos(a) * 6 * (1 - p01 * .5), BOARD[1] + Math.sin(a) * 3, 1, Math.cos(a) * 10);
        if (Math.random() < .08) st.emit('spark', BOARD[0] + rand(-20, 20), BOARD[1] + rand(-10, 14), { color: '#FFFFFF', speed: 20, life: .5 });
        if (p01 >= 1) rubbed();
      },
    });
    const SLOTS = [[-36, -6], [-12, -12], [12, -12], [36, -6], [-22, 10], [2, 6], [26, 10]];
    st.hold(ball, {
      magnet: () => (phase === 'carry' ? [SIEVE[0], SIEVE[1] - 6, 64] : null),
      onStart() { if (phase === 'carry') st.zoom(232, 480, 270); },
      onMove(x, y) { if (phase !== 'carry') return; ballPos = [x, y]; place(ball, x, y, .85); },
      onUp() { if (phase === 'carry') drop(D(ballPos, [SIEVE[0], SIEVE[1] - 6]) < 44); },
    });
    function drop(ok) {
      if (phase !== 'carry') return;
      if (!ok) { flyTo(st, ball, ballPos, BOARD, 300, .85, 1); st.reset(); return; }
      phase = 'pick'; ball.style.display = 'none';
      const [sx, sy] = SLOTS[made]; made++; balls.push(color);
      st.$('#onSieve').insertAdjacentHTML('beforeend', `<g transform="translate(${sx} ${sy})">${ty(color, 11)}</g>`);
      st.sfx.pop(); st.burst('spark', SIEVE[0], SIEVE[1] - 10, 8);
      st.progress(made, N); st.reset();
      if (made < N) { st.buttons([]); hint(); return; }
      startCook();
    }

    /* ---------- 2. 下鍋：倒進滾水，浮起來就熟了 ---------- */
    let floatT = 0;
    function startCook() {
      phase = 'pour';
      ['[data-c="white"]', '[data-c="red"]'].forEach((s) => { const el = st.$(s); st.tween(300, (k) => el.setAttribute('opacity', 1 - k), () => { el.style.display = 'none'; }); });
      st.$('#kitchen > g:first-child').style.display = 'none';
      st.$('#cook').style.display = '';
      // 竹篩拉到最上層（不然會被鍋子和爐子蓋住），挪到爐子右前方、手指好按的地方
      const sv = st.$('#sieve'); sv.classList.add('fest-hit'); st.$('#cook').after(sv);
      flyTo(st, sv, SIEVE, SV2, 360, 1, 1.08);
      const steamy = () => { if (!st.alive || phase === 'offer' || phase === 'end') return; st.emit('steam', POT[0] + rand(-70, 70), POT[1] - 30, { vx: rand(-6, 6), vy: -28, life: 1.4, s0: .5, s1: 1.5, fade: true }); st.later(phase === 'boil' ? 160 : 420, steamy); };
      steamy();
      st.zoom(200, 470, 300);
      st.say('六顆都搓好了！水滾了，按住<b>竹篩</b>，倒進鍋子裡。', 'temple');
      st.buttons([{ label: '倒進鍋裡', on: () => pour(true) }]);
      let pos = [...SV2];
      st.hold(sv, {
        magnet: () => (phase === 'pour' ? [POT[0], POT[1] + WY - 10, 80] : null),
        onMove(x, y) { if (phase !== 'pour') return; pos = [x, y]; place(sv, x, y, .9, clamp((SV2[1] - y) / 6, 0, 30)); },
        onUp() { if (phase !== 'pour') return; if (D(pos, [POT[0], POT[1] + WY - 10]) < 60) pour(true); else flyTo(st, sv, pos, SV2, 300, .9, 1.08); },
      });
    }
    function pour() {
      if (phase !== 'pour') return;
      phase = 'boil';
      const sv = st.$('#sieve');
      st.tween(380, (k, e) => { place(sv, POT[0] + 40, POT[1] - 80, .9, 40 * e); sv.setAttribute('opacity', 1 - k * .2); }, () => {
        st.$('#onSieve').innerHTML = '';
        st.tween(300, (k) => sv.setAttribute('opacity', .8 * (1 - k)), () => { sv.style.display = 'none'; });
      });
      const inPot = st.$('#inPot');
      inPot.innerHTML = balls.map((c, i) => `<g data-k="${i}" opacity=".45">${ty(c, 12)}</g>`).join('');
      const kids = [...inPot.children], X = balls.map((_, i) => -55 + i * 22 + rand(-4, 4)), up = balls.map(() => false);
      // 水面的小漣漪：湯圓浮上來的地方一圈一圈散開
      const rip = st.$('#ripples'), ring = (x) => { rip.insertAdjacentHTML('beforeend', `<ellipse cx="${x}" cy="${WY}" rx="4" ry="1.5"/>`); const e = rip.lastElementChild; st.tween(900, (k) => { e.setAttribute('rx', (4 + k * 22).toFixed(1)); e.setAttribute('ry', (1.5 + k * 7).toFixed(1)); e.setAttribute('opacity', (1 - k).toFixed(2)); }, () => e.remove()); };
      st.sfx.bowl?.(); st.burst('spark', POT[0], POT[1] - 30, 14, { color: '#FFFFFF' });
      st.zoom(180, 420, 250);
      st.say('湯圓沉到鍋底了。等它們一顆一顆<b>浮起來</b>，就是煮熟了。', 'temple');
      st.buttons([]);
      // 沉在底下（看起來淡淡的）→ 一顆一顆浮上水面，在水面上輕輕晃
      const t0 = performance.now();
      const loop = (t) => {
        if (!st.alive || phase === 'offer' || phase === 'end') return;
        const s = (t - t0) / 1000;
        kids.forEach((k, i) => {
          const rise = clamp((s - .8 - i * .45) / .6, 0, 1);
          if (rise >= 1 && !up[i]) { up[i] = true; st.sfx.pop(); ring(X[i]); }
          k.setAttribute('opacity', (.45 + .55 * rise).toFixed(2));
          place(k, X[i] + Math.sin(s * 2 + i) * 3, WY + 14 - 14 * rise + Math.sin(s * 3 + i * 1.7) * 1.5 * rise, .85 + .15 * rise);
        });
        if (Math.random() < .06) ring(rand(-70, 70));
        if (up.every(Boolean) && phase === 'boil') ready();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    function ready() {
      phase = 'scoop';
      st.reset();
      st.say('全部浮起來，熟了！先想想今天要怎麼分三碗：<b>均分供奉</b>、敬神多一點，或敬祖多一點。選好後再把三碗端到供桌。', 'temple');
      st.buttons([
        { label: '均分供奉', primary: true, on: () => serve('even') },
        { label: '敬神多一點', on: () => serve('god') },
        { label: '敬祖多一點', on: () => serve('ancestor') },
      ]);
    }
    /* ---------- 3. 盛三碗，端去拜 ---------- */
    const BW = [[84, 560], [180, 574], [276, 560]];
    const bowlHtml = (cs) => `${art('dz-bowl', 96, 81, bowl)}<g transform="translate(0 -16)">${cs.map((c, i) => `<g transform="translate(${(i - (cs.length - 1) / 2) * 20} ${i % 2 ? -3 : 0})">${ty(c, 9.5)}</g>`).join('')}</g>`;
    function serve(plan) {
      if (phase !== 'scoop') return;
      offerPlan = plan;
      phase = 'serve';
      // 碗的圖解碼好才一起出現（湯圓和碗同一刻出來）；最多等 0.9 秒
      ready2([artUrl('dz-bowl')]).then(() => { if (st.alive) serve2(plan); });
    }
    function serve2(plan = 'even') {
      st.$('#inPot').innerHTML = '';
      // 紅白依玩家選的供奉心意分到三碗；只改呈現，不改祈福結果。
      const sorted = [...balls].sort(), per = [[], [], []];
      const counts = plan === 'god' ? [3, 2, 1] : plan === 'ancestor' ? [2, 3, 1] : [2, 2, 2];
      let at = 0; counts.forEach((n, i) => { per[i] = sorted.slice(at, at + n); at += n; });
      st.$('#bowls').innerHTML = per.map((cs, i) => `<g data-b="${i}" transform="translate(${BW[i][0]} ${BW[i][1]})">${bowlHtml(cs)}</g>`).join('');
      per.forEach((_, i) => { const b = st.$(`[data-b="${i}"]`); st.tween(360, (k, e) => place(b, BW[i][0], BW[i][1] + 30 * (1 - e), .6 + .4 * e)); });
      st.sfx.chime();
      // 供桌那一幕的圖也等解碼好再換場，換場不卡
      st.later(700, () => ready2([artUrl('bg-dongzhi-altar'), artUrl('dz-tablet'), mazuUrl, o.me?.kneel]).then(() => { if (st.alive) offer(); }));
      offer.per = per;
    }

    /* ---------- 4. 拜神明、拜祖先 ---------- */
    const GOD = [100, 352], ANC = [262, 352];
    function offer() {
      phase = 'offer';
      st.$('#kitchen').style.display = 'none';
      const pot = st.$('#cook > g'); pot.style.display = 'none';
      st.add(`<g id="altar">
        ${hasArt('bg-dongzhi-altar') ? `<g transform="translate(180 322.5)">${art('bg-dongzhi-altar', 360, 645, '')}</g><text x="180" y="120" text-anchor="middle" class="fest-sign" style="font-size:22px">冬至圓</text>` : `
        <rect width="360" height="645" fill="#8E3324"/>
        <rect width="360" height="300" fill="#B5432E"/><path d="M0 300h360" stroke="#E2B04A" stroke-width="4"/>
        <g transform="translate(180 54)"><rect x="-70" y="-24" width="140" height="44" rx="6" fill="#E0443E" stroke="#E2B04A" stroke-width="2"/><text y="8" text-anchor="middle" class="fest-sign" style="font-size:22px">冬至圓</text></g>
        <path d="M18 316h324l-10 30H28z" fill="#6E2A14"/><rect x="28" y="346" width="304" height="140" fill="#7E3418"/>
        <rect x="28" y="346" width="304" height="8" fill="#9C4A24"/>`}
        <g transform="translate(${GOD[0]} 214)"><ellipse cy="96" rx="58" ry="10" fill="#000" opacity=".2"/><image href="${mazuUrl}" x="-56" y="-104" width="112" height="204" preserveAspectRatio="xMidYMax meet"/></g>
        <g transform="translate(${ANC[0]} 236)">${art('dz-tablet', 92, 150, tablet)}</g>
        ${[[GOD[0], '拜神明'], [ANC[0], '拜祖先']].map(([x, t]) => `<g transform="translate(${x} 420)"><rect x="-38" y="-15" width="76" height="30" rx="5" fill="#E0443E" stroke="#E2B04A" stroke-width="2"/><text y="6" text-anchor="middle" class="fest-small" fill="#FFE29A">${t}</text></g>`).join('')}
        <g id="cenG" transform="translate(${GOD[0] + 44} 330)">${censer(false)}</g><g id="cenA" transform="translate(${ANC[0] - 44} 330)">${censer(false)}</g>
        <ellipse id="spotG" cx="${GOD[0]}" cy="${GOD[1] + 4}" rx="44" ry="12" fill="none" stroke="#FFE29A" stroke-width="3" stroke-dasharray="7 6"/>
        <ellipse id="spotA" cx="${ANC[0]}" cy="${ANC[1] + 4}" rx="44" ry="12" fill="none" stroke="#FFE29A" stroke-width="3" stroke-dasharray="7 6"/>
        ${hasArt('bg-dongzhi-altar') ? '' : '<rect y="486" width="360" height="160" fill="#C98A55"/><rect y="486" width="360" height="7" fill="#E8B07A"/>'}
        <g id="me" transform="translate(180 470)" opacity="0"><image href="${o.me.kneel}" x="-62" y="-136" width="124" height="136" preserveAspectRatio="xMidYMax meet"/></g>
      </g>`);
      // 碗搬到最上層（蓋在供桌上面）
      const bowlsG = st.$('#bowls'); st.world.appendChild(bowlsG);
      st.$('#cook').style.display = 'none'; bowlsG.style.display = '';
      st.say('端一碗給<b>神明</b>、一碗給<b>祖先</b>：按住碗，放到供桌上發亮的位置。冬至祭祖是台灣的老習俗，謝謝祖先保佑一整年。', 'temple');
      st.progress(0, 3);
      const placed = { G: null, A: null };
      [0, 1, 2].forEach((i) => {
        const b = st.$(`[data-b="${i}"]`); b.classList.add('fest-hit');
        let pos = [...BW[i]];
        const free = () => !Object.values(placed).includes(i);
        const near = () => { const g = D(pos, GOD), a = D(pos, ANC); return !placed.G && g < 60 && g <= a ? 'G' : !placed.A && a < 60 ? 'A' : null; };
        st.hold(b, {
          magnet: () => { if (phase !== 'offer' || !free()) return null; const g = D(pos, GOD), a = D(pos, ANC); return !placed.G && (g < a || placed.A) ? [...GOD, 70] : !placed.A ? [...ANC, 70] : null; },
          onStart() { if (phase === 'offer' && free()) st.zoom(180, 400, 330); },
          onMove(x, y) { if (phase !== 'offer' || !free()) return; pos = [x, y]; place(b, x, y, .8); },
          onUp() {
            if (phase !== 'offer' || !free()) return;
            const k = near();
            if (k) setDown(i, k); else { flyTo(st, b, pos, BW[i], 300, .8, 1); st.reset(); }
          },
        });
      });
      const setDown = (i, k) => {
        placed[k] = i;
        const b = st.$(`[data-b="${i}"]`), to0 = k === 'G' ? GOD : ANC, to = [to0[0], to0[1] - 26]; // 碗底對齊桌面（碗圖是置中的，往上提半個碗高）
        place(b, ...to, .8); b.classList.remove('fest-hit');
        st.$(k === 'G' ? '#spotG' : '#spotA').style.display = 'none';
        st.burst('star', to[0], to[1] - 20, 10, { color: '#FFE29A' }); st.sfx.chime();
        st.reset();
        const n = (placed.G !== null) + (placed.A !== null);
        st.progress(n, 3);
        if (n < 2) { st.say(k === 'G' ? '神明那碗擺好了，再端一碗給<b>祖先</b>。' : '祖先那碗擺好了，再端一碗給<b>神明</b>。', 'temple'); return; }
        pray();
      };
      // 不方便拖的人：一鍵擺好
      st.buttons([{ label: '幫我擺上供桌', on: () => {
        if (phase !== 'offer') return;
        const left = [0, 1, 2].filter((i) => !Object.values(placed).includes(i));
        if (placed.G === null) setDown(left.shift(), 'G');
        if (placed.A === null && phase === 'offer') setDown(left.shift(), 'A');
      } }]);
    }
    function pray() {
      phase = 'pray';
      ['#cenG', '#cenA'].forEach((s) => { st.$(s).innerHTML = censer(true); });
      const me = st.$('#me');
      st.tween(400, (k) => me.setAttribute('opacity', k));
      let bows = 0;
      st.say('點好香了。點你自己，或按「拜一拜」，<b>拜三拜</b>：謝謝神明照顧，也跟祖先說說這一年過得怎樣。', 'temple');
      const bow = () => {
        if (phase !== 'pray') return;
        bows++; st.sfx.knock();
        st.tween(520, (k) => { const d = Math.sin(k * Math.PI); me.setAttribute('transform', `translate(180 470) translate(0 ${d * 6}) scale(1 ${1 - d * .1})`); });
        st.floatText(`第${'一二三'[bows - 1]}拜`, 180, 320);
        [GOD, ANC].forEach(([x]) => st.emit('smoke', x + (x < 180 ? 44 : -44), 296, { vx: rand(-4, 4), vy: -20, life: 1.6, s0: .6, s1: 1.4, fade: true }));
        st.progress(2 + (bows >= 3), 3);
        if (bows >= 3) { phase = 'eat'; st.later(600, eatTime); }
      };
      me.classList.add('fest-hit'); me.addEventListener('click', bow);
      st.buttons([{ label: '拜一拜', primary: true, on: bow }]);
    }
    /* ---------- 5. 吃湯圓，長一歲 ---------- */
    function eatTime() {
      const left = [0, 1, 2].find((i) => st.$(`[data-b="${i}"]`).classList.contains('fest-hit'));
      const b = st.$(`[data-b="${left}"]`);
      st.zoom(BW[left][0], 520, 260);
      st.say('拜好了。剩下這碗是你的，點碗吃湯圓！吃了冬至圓，就長一歲。', 'temple');
      const eat = () => {
        if (phase !== 'eat') return;
        phase = 'end';
        const kids = [...b.querySelectorAll(':scope > g:last-child > g')];
        kids.forEach((k, i) => st.later(300 * i, () => { k.remove(); st.sfx.pop(); st.floatText(i === kids.length - 1 ? '+1 歲' : '好Q', BW[left][0], BW[left][1] - 60); }));
        st.later(300 * kids.length + 500, () => { st.reset(); dongzhiAfter(st, o, (extra) => { const planName = offerPlan === 'god' ? '敬神多一點' : offerPlan === 'ancestor' ? '敬祖多一點' : '均分供奉'; o.done(`冬至圓吃完，又長一歲囉。神明和祖先都收到你的心意了。冬天夜長，早點休息、手腳顧暖。${extra}`, { tag: `冬至供桌・${planName}`, text: `今年選擇「${planName}」，把冬至圓分給神明、祖先，也留一碗給自己。` }); }); });
      };
      b.addEventListener('click', eat, { once: true });
      st.buttons([{ label: '吃湯圓', primary: true, on: eat }]);
    }
  },
};

/* ================= 送神：麥芽糖黏灶君嘴、擦神桌 ================= */
const zaojun = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="#F7E7C6" stroke="#C8382E" stroke-width="6"/>
  <g id="zjFig">
    <path d="M-44 70 Q-46 20 0 14 Q46 20 44 70Z" fill="#D2483C"/><path d="M-10 18 L0 60 L10 18" fill="#F3C64A"/>
    <circle cy="-14" r="34" fill="#FFE0C4"/>
    <path d="M-40 -34 Q0 -70 40 -34 L36 -26 Q0 -50 -36 -26Z" fill="#2E2A3A"/><rect x="-46" y="-34" width="92" height="7" rx="3" fill="#2E2A3A"/>
    <circle cx="-12" cy="-18" r="3.6" fill="#3B1F17"/><circle cx="12" cy="-18" r="3.6" fill="#3B1F17"/>
    <ellipse cx="-20" cy="-6" rx="6" ry="3.5" fill="#F79B8E" opacity=".6"/><ellipse cx="20" cy="-6" rx="6" ry="3.5" fill="#F79B8E" opacity=".6"/>
    <path d="M-16 4 Q-22 34 0 40 Q22 34 16 4 Q0 12 -16 4Z" fill="#3B3B3B"/>
    <path id="zjMouth" d="M-7 4 Q0 2 7 4" stroke="#7A2A20" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>
  <text y="${h / 2 - 12}" text-anchor="middle" class="fest-small" fill="#C8382E">司命灶君</text>`;
const jar = (w, h) => `<ellipse cy="${h * .38}" rx="${w * .42}" ry="${h * .08}" fill="#7A4A24" opacity=".35"/>
  <path d="M${-w * .38} ${-h * .18}Q${-w * .5} ${h * .4} 0 ${h * .4}Q${w * .5} ${h * .4} ${w * .38} ${-h * .18}Z" fill="#C88A4A" stroke="#8A5A2E" stroke-width="2"/>
  <ellipse cy="${-h * .2}" rx="${w * .34}" ry="${h * .08}" fill="#E8A030" stroke="#8A5A2E" stroke-width="2"/>
  <rect x="${-w * .18}" y="${-h * .02}" width="${w * .36}" height="${h * .22}" fill="#E0443E"/><text y="${h * .16}" text-anchor="middle" class="fest-small" fill="#FFE29A">糖</text>`;
// 塗麥芽糖的小刷子：刷毛朝上，刷毛頂端 (0,0) 就是沾糖、塗嘴巴的那一點。
// 有 Gemini 圖 ss-brush 就用圖（直式，刷毛在上、竹柄在下），沒有就用手繪：竹柄＋紅線綁＋米白刷毛。
const brush = () => {
  const hit = `<rect x="-22" y="-14" width="44" height="112" fill="#000" opacity="0"/>`;
  const honey = `<g id="brushTip" opacity="0"><path d="M-8.5 -1 Q-9 -8 0 -9 Q9 -8 8.5 -1 Q8 9 5 13 Q4 19 2.6 22 Q1.6 25 .4 22 Q-.4 18 -2 14 Q-8 10 -8.5 -1Z" fill="#E89A28" opacity=".92"/><path d="M-4.5 -5 Q-1 -7.5 3 -6" stroke="#FFE7A8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="1.5" cy="24" r="1.8" fill="#E89A28"/></g>`;
  // Gemini 圖：ss-brush 是沾了糖的樣子（刷頭頂端 = 圖片最上緣 = 原點）。有 ss-brush-dry（沒沾糖）就平常顯示乾的、沾到糖才疊上濕的；沒有就一直顯示沾糖版。
  if (hasArt('ss-brush')) {
    const W = 19.5, H = 120, img = (k) => `<g transform="translate(0 ${H / 2 - 2})">${art(k, W, H, '')}</g>`;
    const hitA = `<rect x="-16" y="-8" width="32" height="${H + 6}" fill="#000" opacity="0"/>`;
    return hasArt('ss-brush-dry')
      ? `<g transform="scale(1.3)">${hitA}${img('ss-brush-dry')}<g id="brushTip" opacity="0">${img('ss-brush')}</g></g>`
      : `<g transform="scale(1.3)">${hitA}${img('ss-brush')}<g id="brushTip" opacity="0"/></g>`;
  }
  // 刷毛：一束米白細毛，往上收成圓頭
  const hairs = [-7, -5, -3, -1, 1, 3, 5, 7].map((x) => `<path d="M${x * .8} 22 Q${x * 1.15} 10 ${x * .55} ${-3 + Math.abs(x) * .55}" stroke="${Math.abs(x) % 4 === 1 ? '#D8BF92' : '#B89A6A'}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
  const nodes = [44, 66].map((y) => `<path d="M-4.4 ${y} Q0 ${y + 2.2} 4.4 ${y}" stroke="#7A5422" stroke-width="1.4" fill="none"/><path d="M-4.4 ${y + 1.6} Q0 ${y + 3.6} 4.4 ${y + 1.6}" stroke="#F3E2A8" stroke-width=".8" fill="none" opacity=".7"/>`).join('');
  return `<g transform="scale(1.3)">${hit}<ellipse cy="96" rx="9" ry="2.6" fill="#000" opacity=".14"/>
    <rect x="-4.4" y="22" width="8.8" height="72" rx="4.4" fill="url(#bsBamboo)" stroke="#6E4A1C" stroke-width="1"/>${nodes}
    <circle cy="88" r="1.5" fill="#5A3A14"/><path d="M0 92 Q-4 98 -2 104 M0 92 Q4 98 2 104" stroke="#C8382E" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M-10 22 Q-11.5 6 -7 -2 Q0 -9 7 -2 Q11.5 6 10 22Z" fill="url(#bsHair)" stroke="#9A7A4A" stroke-width="1"/>${hairs}
    <path d="M-5 1 Q-2 -4 3 -3" stroke="#FFF8E6" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8"/>
    <rect x="-10.5" y="20" width="21" height="7" rx="2.4" fill="#C8382E" stroke="#7A1E12" stroke-width="1"/><path d="M-10 23.5 H10" stroke="#F3C64A" stroke-width="1.2"/>
    ${honey}
    <defs><linearGradient id="bsBamboo" x1="0" x2="1"><stop offset="0" stop-color="#B88A3E"/><stop offset=".45" stop-color="#E8C878"/><stop offset="1" stop-color="#9A6A2A"/></linearGradient>
    <linearGradient id="bsHair" x1="0" x2="1"><stop offset="0" stop-color="#D9BE8C"/><stop offset=".45" stop-color="#FBF0D6"/><stop offset="1" stop-color="#C4A472"/></linearGradient></defs></g>`;
};
const duster = () => {
  if (hasArt('ss-duster')) return `<rect x="-26" y="-60" width="52" height="144" fill="#000" opacity="0"/><g transform="translate(0 -5)">${art('ss-duster', 57, 130, '')}</g>`;
  // 雞毛撢子：木柄＋一束放射狀的雞毛（橘、褐、米白），底部紅線綁紮，柄尾有紅穗
  const cols = ['#8A4A22', '#B8662E', '#D9893C', '#E8B46A', '#F3D9A8', '#C9772F'];
  const feather = (a, len, c, w) => `<g transform="rotate(${a} 0 8)"><path d="M0 8 C${-w} ${8 - len * .3} ${-w * 1.1} ${8 - len * .75} 0 ${8 - len} C${w * 1.1} ${8 - len * .75} ${w} ${8 - len * .3} 0 8Z" fill="${c}" stroke="#6A3A18" stroke-width=".9"/><path d="M0 8 L0 ${8 - len + 4}" stroke="#5A2E12" stroke-width="1.1" opacity=".7"/><path d="M0 ${8 - len * .3} L${-w * .8} ${8 - len * .45} M0 ${8 - len * .5} L${w * .85} ${8 - len * .64} M0 ${8 - len * .68} L${-w * .6} ${8 - len * .8}" stroke="#FFF2D0" stroke-width=".9" opacity=".55" fill="none"/></g>`;
  const back = [-58, -40, -22, -4, 14, 32, 50].map((a, k) => feather(a, 54 - Math.abs(a) * .18, cols[k % 3], 8)).join('');
  const front = [-48, -30, -12, 6, 24, 42].map((a, k) => feather(a, 44 - Math.abs(a) * .15, cols[3 + (k % 3)], 7)).join('');
  return `<rect x="-26" y="-60" width="52" height="144" fill="#000" opacity="0"/><ellipse cy="82" rx="10" ry="3" fill="#000" opacity=".15"/>${back}${front}<path d="M-6 8 L6 8 L5 20 L-5 20Z" fill="#B8301E" stroke="#7A1E12" stroke-width="1"/><path d="M-5 11 H5 M-5 15 H5" stroke="#F3C64A" stroke-width="1.2"/><rect x="-3.4" y="18" width="6.8" height="62" rx="3.4" fill="url(#dsHandle)" stroke="#6A3A18" stroke-width="1"/><path d="M-3.4 40 H3.4 M-3.4 60 H3.4" stroke="#6A3A18" stroke-width="1.2"/><circle cy="76" r="1.6" fill="#3A2010"/><path d="M0 78 Q-5 88 -2 96 M0 78 Q5 88 2 96" stroke="#C8382E" stroke-width="1.8" fill="none" stroke-linecap="round"/><defs><linearGradient id="dsHandle" x1="0" x2="1"><stop offset="0" stop-color="#B8844A"/><stop offset=".5" stop-color="#E0B070"/><stop offset="1" stop-color="#8A5A2E"/></linearGradient></defs>`;
};

const songshen = {
  play(st, o) {
    o = withExtrasAny(['sszao'], st, o); songshenBefore(st, o, (pre) => songshen.main(st, o, pre)); },
  main(st, o, pre = '') {
    const ZJ_DY = hasArt('ss-zaojun') ? -14 : 4; // Gemini 灶君圖的嘴巴比畫面中心高一點
    const PRINT = [180, 200], MOUTH = [180, 200 + ZJ_DY], JAR = [72, 430], JAR_MOUTH = [72, 378];
    const BR_REST = hasArt('ss-brush') ? [300, 280] : [300, 306], DU_REST = [296, 478];
    const DUST_W = [56, 50, 40, 54], DUST_H = [225 / 300 * 56, 227 / 300 * 50, 245 / 300 * 40, 217 / 300 * 54]; // ss-dust-1~4：大、中、小、帶蜘蛛網
    const DUST = [[44, 440], [128, 434], [204, 440], [268, 436], [326, 442], [116, 300], [246, 120]];
    let phase = 'paint', honey = 0, cov = 0, tip = [...BR_REST], dust = DUST.map(() => 1), last = null;
    st.set(`${backdrop('songshen', { wall: ['#EFD8B8', '#D9B48A'], table: 420, extra: `<rect x="0" y="380" width="360" height="44" fill="#A56A3E"/>` })}
      <path d="M112 92 L180 50 L248 92" stroke="#8A5A2E" stroke-width="1.6" fill="none"/><circle cx="180" cy="50" r="3.6" fill="#5A3A1E"/><g id="print" filter="url(#fToy)" transform="translate(${PRINT[0]} ${PRINT[1]})">${art('ss-zaojun', 170, 230, zaojun)}<ellipse id="zjSweet" cx="0" cy="${ZJ_DY}" rx="11" ry="5.5" fill="#E8A030" opacity="0"/></g>
      <g transform="translate(${JAR[0]} ${JAR[1]})">${sitArt('ss-jar', 70, 70, jar, .42)}</g>
      <g id="stove" transform="translate(180 530)"${hasArt('bg-songshen') ? ' style="display:none"' : ''}><rect x="-170" y="-90" width="340" height="200" fill="#B5643C"/><path d="M-170 -50h340M-170 -10h340M-170 30h340M-90 -90v40M40 -90v40M-20 -50v40M110 -50v40M-120 -10v40M60 -10v40" stroke="#8E4A2A" stroke-width="2"/><path d="M-50 110 v-70 a50 50 0 0 1 100 0 v70z" fill="#3A1E12"/><path d="M-26 108c-6-22 8-30 10-42 8 10 4 18 10 24 4-6 2-14 8-18 6 14 10 22 4 36z" fill="#FF8A3A"/></g>
      ${DUST.map(([x, y], i) => `<g id="dust${i}" transform="translate(${x} ${y})">${hasArt('ss-dust-1') ? `<image href="${artUrl('ss-dust-' + (i % 4 + 1))}" x="${-DUST_W[i % 4] / 2}" y="${-DUST_H[i % 4] / 2}" width="${DUST_W[i % 4]}" height="${DUST_H[i % 4]}" transform="rotate(${(i * 37) % 30 - 15}) scale(${i % 2 ? -1 : 1} 1)"/>` : '<ellipse rx="20" ry="9" fill="#9A8C80" opacity=".75"/><circle cx="-8" cy="-3" r="5" fill="#B5A79A" opacity=".8"/><circle cx="7" cy="2" r="4" fill="#857668" opacity=".7"/>'}</g>`).join('')}
      <g id="brush" class="fest-hit" transform="translate(${BR_REST[0]} ${BR_REST[1]})" filter="url(#fToy)">${brush()}</g>
      <g id="duster" class="fest-hit" transform="translate(${DU_REST[0]} ${DU_REST[1]})" filter="url(#fToy)" style="display:none">${duster()}</g>`);
    const brushEl = st.$('#brush'), dusterEl = st.$('#duster');
    st.progress(0, 3);
    st.say('臘月廿四送灶神回天庭報告。先拿<b>刷子</b>沾左邊罐子裡的麥芽糖，塗在灶君嘴上，讓祂上天只說好話。', 'temple');
    const paintMouth = (k) => { st.$('#zjSweet').setAttribute('opacity', (k * .9).toFixed(2)); };
    st.buttons([{ label: '幫我塗', on: () => { if (phase === 'paint') { cov = 170; paintMouth(1); sweet(); } } }]);
    st.hold(brushEl, {
      magnet: () => (phase === 'paint' && honey <= 0 ? [...JAR_MOUTH, 40] : null),
      onStart() { if (phase === 'paint') st.zoom(170, 300, 270); last = null; },
      onMove(x, y) {
        if (phase !== 'paint') return;
        tip = [x, y]; place(brushEl, x, y, 1, -18);
        if (D(tip, JAR_MOUTH) < 22 && honey < 1) { honey = 1; st.$('#brushTip').setAttribute('opacity', '1'); st.sfx.pop(); st.say('沾到了，黏黏的。現在塗在灶君的<b>嘴巴</b>上，來回刷幾下。', 'temple'); }
        if (honey > 0 && D(tip, MOUTH) < 24 && last) {
          const m = D(tip, last); cov += m; honey -= m / 240;
          paintMouth(clamp(cov / 170, 0, 1));
          if (Math.random() < .2) st.emit('spark', x, y, { color: '#F3B040', speed: 18, life: .5 });
          if (honey <= 0) { honey = 0; st.$('#brushTip').setAttribute('opacity', '0'); if (cov < 170) st.say('糖用完了，再去罐子沾一點。', 'temple'); }
          if (cov >= 170) sweet();
        }
        last = tip;
      },
      onUp() { if (phase === 'paint') { flyTo(st, brushEl, tip, BR_REST, 300); st.reset(); } },
    });
    function sweet() {
      phase = 'dust'; st.progress(1, 3);
      st.$('#zjMouth')?.setAttribute('d', 'M-9 2 Q0 12 9 2'); // 用 Gemini 灶君圖時沒有這條嘴巴線
      flyTo(st, brushEl, tip, BR_REST, 300); st.reset();
      st.burst('heart', MOUTH[0], MOUTH[1], 8, { color: '#F3B040' }); st.sfx.chime();
      st.floatText('甜甜嘴', MOUTH[0], MOUTH[1] - 60, '#C8382E');
      st.later(700, () => {
        brushEl.style.display = 'none'; dusterEl.style.display = '';
        st.say('灶君嘴甜了。順便大掃除：拿<b>雞毛撢子</b>把桌上和灶君身上的灰塵撢乾淨。', 'temple');
        st.buttons([{ label: '幫我撢', on: () => { dust = dust.map(() => 0); DUST.forEach((_, i) => st.$('#dust' + i).setAttribute('opacity', '0')); clean(); } }]);
      });
      st.buttons([]);
    }
    let dpos = [...DU_REST];
    st.hold(dusterEl, {
      onStart() { last = null; },
      onMove(x, y) {
        if (phase !== 'dust') return;
        dpos = [x, y]; place(dusterEl, x, y, 1, Math.sin(performance.now() / 60) * 10);
        if (last) {
          const m = D(dpos, last);
          DUST.forEach((p, i) => {
            if (dust[i] <= 0 || D(dpos, p) > 30) return;
            dust[i] = Math.max(0, dust[i] - m / 70);
            st.$('#dust' + i).setAttribute('opacity', dust[i].toFixed(2));
            if (Math.random() < .3) st.emit('smoke', p[0] + rand(-8, 8), p[1], { vx: rand(-20, 20), vy: -20, life: .8, s0: .5, s1: 1.2, fade: true });
          });
          if (dust.every((v) => v <= 0)) clean();
        }
        last = dpos;
      },
      onUp() { if (phase === 'dust') flyTo(st, dusterEl, dpos, DU_REST, 300); },
    });
    function clean() {
      if (phase !== 'dust') return;
      phase = 'send'; st.progress(2, 3);
      flyTo(st, dusterEl, dpos, DU_REST, 300);
      st.burst('star', 180, 440, 16); st.sfx.chime();
      st.say('亮晶晶！最後點灶君，或按「恭送灶君」，送祂上天。', 'temple');
      const go = () => {
        if (phase !== 'send') return; phase = 'end'; st.buttons([]);
        const fig = st.$('#zjFig') || st.$('#print'), base = fig.id === 'print' ? `translate(${PRINT[0]} ${PRINT[1]}) ` : '';
        st.sfx.bowl();
        st.tween(1800, (k, e) => {
          fig.setAttribute('transform', `${base}translate(0 ${(-e * 260).toFixed(1)}) scale(${(1 - e * .4).toFixed(3)})`);
          if (Math.random() < .5) st.emit('star', PRINT[0] + rand(-30, 30), PRINT[1] - e * 260 + 40, { vy: 30, vx: rand(-10, 10), life: .7 });
        }, () => {
          fig.setAttribute('opacity', '0');
          st.add(`<text x="${PRINT[0]}" y="${PRINT[1] - 10}" text-anchor="middle" class="fest-sign dark">上天言好事</text><text x="${PRINT[0]}" y="${PRINT[1] + 30}" text-anchor="middle" class="fest-sign dark">回宮降吉祥</text>`);
          st.progress(3, 3);
          o.done(`${pre}灶君帶著甜甜的嘴上天庭了，會幫你家說好話。除夕晚上記得接神回來。`);
        });
      };
      st.$('#print').classList.add('fest-hit'); st.$('#print').addEventListener('click', go);
      st.buttons([{ label: '恭送灶君', primary: true, on: go }]);
    }
  },
};

/* ================= 除夕：選春聯、貼春聯、拉長年菜 ================= */
// 春聯規矩：上聯最後一字仄聲（三、四聲），下聯最後一字平聲（一、二聲），字數一樣。搞笑版也照這個規矩。
const COUPLETS = {
  classic: [
    { up: '天增歲月人增壽', down: '春滿乾坤福滿門', top: '四季平安' },
    { up: '一帆風順年年好', down: '萬事如意步步高', top: '吉星高照' },
    { up: '春回大地千山秀', down: '日照神州百業興', top: '萬象更新' },
    { up: '和順一門有百福', down: '平安二字值千金', top: '家和萬事興' },
    { up: '爆竹聲中辭舊歲', down: '梅花香裡報新春', top: '新春大吉' },
    { up: '年年順景財源廣', down: '歲歲平安福壽多', top: '五福臨門' },
  ],
  // 依十二生肖排（鼠＝0）
  zodiac: [
    { up: '金鼠迎春添喜氣', down: '紅梅報福到家門', top: '鼠年大吉' },
    { up: '牛耕沃野千重綠', down: '春到人間萬戶新', top: '牛轉乾坤' },
    { up: '虎躍龍騰生紫氣', down: '風調雨順兆豐年', top: '虎虎生風' },
    { up: '玉兔迎春添喜氣', down: '金蟾送福到家門', top: '兔年大吉' },
    { up: '龍騰盛世千家樂', down: '春滿神州萬象新', top: '龍年行大運' },
    { up: '金蛇狂舞春光好', down: '紫燕銜泥喜氣盈', top: '蛇年納福' },
    { up: '駿馬奔騰迎旭日', down: '春風得意報佳音', top: '馬到成功' },
    { up: '三陽開泰家家樂', down: '喜氣洋洋處處春', top: '吉祥如意' },
    { up: '金猴獻瑞春常在', down: '福滿人間笑語多', top: '猴年吉祥' },
    { up: '金雞報曉春光早', down: '喜鵲登枝福滿門', top: '大吉大利' },
    { up: '旺犬守門添富貴', down: '春風入戶報平安', top: '狗年旺旺' },
    { up: '肥豬拱戶家家富', down: '瑞雪迎春歲歲豐', top: '諸事大吉' },
  ],
  funny: [
    { up: '一覺睡到自然醒', down: '數錢數到手抽筋', top: '躺著也贏', tag: '夢想版' },
    { up: '錢包鼓鼓不嫌重', down: '體重輕輕不用愁', top: '財富自由', tag: '減肥版' },
    { up: '上班摸魚沒人看', down: '下班準時就回家', top: '準時下班', tag: '社畜版' },
    { up: '年終獎金領到手', down: '爸媽不催我結婚', top: '耳根清淨', tag: '圍爐版' },
    { up: '親戚問薪我不怕', down: '紅包加碼我先收', top: '過年快樂', tag: '過年版' },
    { up: '天天吃飽不會胖', down: '月月領錢不用還', top: '吃貨萬歲', tag: '吃貨版' },
    { up: '發票張張中千萬', down: '股票檔檔漲不停', top: '一夜致富', tag: '發財版' },
    { up: '手機滿電網路快', down: '抽卡必出不用肝', top: '滿格人生', tag: '玩家版' },
    { up: '貓咪狗狗都健壯', down: '鏟屎人生也風光', top: '毛孩平安', tag: '毛孩版' },
  ],
};
const ZOD = '鼠牛虎兔龍蛇馬羊猴雞狗豬';
// 除夕迎接的是下一個農曆年
function newYearZ() {
  let y = new Date().getFullYear();
  try {
    const p = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { year: 'numeric' }).formatToParts(new Date());
    const ry = p.find((x) => x.type === 'relatedYear'); if (ry) y = +ry.value;
  } catch { /* 用西元年 */ }
  return { y: y + 1, z: (((y + 1 - 4) % 12) + 12) % 12 };
}
const vText = (s, x, y0, step, size) => [...s].map((c, i) => `<text x="${x}" y="${y0 + i * step}" text-anchor="middle" class="fest-cp"${size ? ` style="font-size:${size}px"` : ''}>${c}</text>`).join('');
const hText = (s, cx, y, step, size) => [...s].map((c, i, a) => `<text x="${cx + (i - (a.length - 1) / 2) * step}" y="${y}" text-anchor="middle" class="fest-cp"${size ? ` style="font-size:${size}px"` : ''}>${c}</text>`).join('');
// 紅紙：灑金、金邊、上下微微捲起的陰影（有圖就用圖）
let paperN = 0;
function redPaper(w, h, key) {
  if (hasArt(key)) return `<image href="${artUrl(key)}" x="${-w / 2 - 3}" y="${-h / 2 - 3}" width="${w + 6}" height="${h + 6}" preserveAspectRatio="none"/>`;
  const id = `rp${paperN++}`;
  const fl = Array.from({ length: Math.round(w * h / 260) }, (_, i) => {
    const a = Math.sin(i * 12.9898 + w) * 43758.5453, b = Math.sin(i * 78.233 + h) * 12345.678;
    return `<circle cx="${((a - Math.floor(a)) - .5) * (w - 6)}" cy="${((b - Math.floor(b)) - .5) * (h - 6)}" r="${.5 + (i % 3) * .35}" fill="#F7D36A" opacity="${.45 + (i % 4) * .12}"/>`;
  }).join('');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EE5248"/><stop offset=".55" stop-color="#D8352E"/><stop offset="1" stop-color="#B8261F"/></linearGradient></defs>
    <rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" fill="#3A0A06" opacity=".28"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="url(#${id})"/>
    ${fl}
    <rect x="${-w / 2 + 3}" y="${-h / 2 + 3}" width="${w - 6}" height="${h - 6}" fill="none" stroke="#F3C64A" stroke-width="1.3" opacity=".9"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${Math.min(5, h * .08)}" fill="#FFF" opacity=".16"/>`;
}

const chuxi = {
  play(st, o) {
    o = withExtrasAny(['cxcouplet', 'cxhotpot', 'cxveg'], st, o);
    const SLOT = {
      up: { at: [298, 350], w: 36, h: 236, name: '上聯' },   // 面對大門的右手邊
      down: { at: [62, 350], w: 36, h: 236, name: '下聯' },
      top: { at: [180, 104], w: 172, h: 40, name: '橫批' },
      fu: { at: [180, 320], w: 70, h: 70, name: '福' },
    };
    const REST = { top: [70, 528], up: [146, 520], down: [214, 520], fu: [292, 528] };
    const restScale = { top: .42, up: .36, down: .36, fu: .6 };
    const door = backdrop('chuxi', { wall: ['#D8CFC4', '#B9AFA4'], table: 645, extra: `
      <rect x="20" y="60" width="320" height="520" fill="#8A5A3A"/><rect x="40" y="80" width="280" height="500" fill="#6E4128"/>
      <rect x="96" y="150" width="84" height="410" fill="#B8302A" stroke="#7A1E1A" stroke-width="3"/><rect x="180" y="150" width="84" height="410" fill="#B8302A" stroke="#7A1E1A" stroke-width="3"/>
      ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<circle cx="${110 + c * 28}" cy="${200 + r * 70}" r="5" fill="#F3C64A"/><circle cx="${194 + c * 28}" cy="${200 + r * 70}" r="5" fill="#F3C64A"/>`).join('')).join('')}
      <circle cx="168" cy="370" r="9" fill="none" stroke="#F3C64A" stroke-width="3"/><circle cx="192" cy="370" r="9" fill="none" stroke="#F3C64A" stroke-width="3"/>
      <rect x="0" y="580" width="360" height="65" fill="#9C8C7A"/>` });
    let cp = null, placed = new Set(), held = null, pos = [0, 0], fuFlip = false, phase = 'pick';
    const FU_ART = hasArt('cx-fu'); // 福字圖是正的，倒貼時整張轉 180 度

    /* ---------- 選春聯：傳統／生肖／搞笑，每次看三副 ---------- */
    const NY = newYearZ(), myZ = o.state?.ts?.z ?? -1;
    const zodList = [...new Set([NY.z, myZ, ...Array.from({ length: 12 }, (_, i) => (NY.z + i) % 12)].filter((z) => z >= 0))]
      .map((z) => ({ ...COUPLETS.zodiac[z], tag: z === NY.z ? `${ZOD[z]}年（${NY.y}）` : z === myZ ? `你屬${ZOD[z]}` : `屬${ZOD[z]}` }));
    const LISTS = { classic: COUPLETS.classic.map((c) => ({ ...c, tag: '傳統' })), zodiac: zodList, funny: COUPLETS.funny };
    const CAT_NAME = { classic: '傳統', zodiac: '生肖', funny: '搞笑' };
    let cat = 'zodiac', page = 0;
    const card = (c, cx, i) => {
      const y0 = 214, W = 104, H = 214;
      return `<g id="card${i}" class="fest-hit" data-i="${i}" style="cursor:pointer">
        <rect x="${cx - W / 2 + 2}" y="${y0 + 4}" width="${W}" height="${H}" rx="10" fill="#000" opacity=".3"/>
        <rect x="${cx - W / 2}" y="${y0}" width="${W}" height="${H}" rx="10" fill="#FFF6E4" stroke="#F3C64A" stroke-width="2.5"/>
        <g transform="translate(${cx} ${y0 + 22})">${redPaper(84, 22, 'cx-hengpi')}${hText(c.top, 0, 5, c.top.length > 4 ? 15 : 18, 13)}</g>
        <g transform="translate(${cx + 28} ${y0 + 116})">${redPaper(22, 146, 'cx-couplet')}${vText(c.up, 0, -51, 19, 14)}</g>
        <g transform="translate(${cx - 28} ${y0 + 116})">${redPaper(22, 146, 'cx-couplet')}${vText(c.down, 0, -51, 19, 14)}</g>
        <g transform="translate(${cx} ${y0 + 112}) rotate(45)"><rect x="-11" y="-11" width="22" height="22" fill="#D8352E" stroke="#F3C64A" stroke-width="1"/></g>
        <text x="${cx}" y="${y0 + 117}" text-anchor="middle" class="fest-cp" style="font-size:13px">福</text>
        <text x="${cx}" y="${y0 + H + 22}" text-anchor="middle" class="fest-sign cx-tag">${c.tag || ''}</text>
      </g>`;
    };
    function showPick() {
      const L = LISTS[cat], n = Math.ceil(L.length / 3); page %= n;
      const three = L.slice(page * 3, page * 3 + 3);
      st.set(`${door}<rect width="360" height="645" fill="#1A0804" opacity=".62"/>
        <text x="180" y="190" text-anchor="middle" class="fest-sign cx-title">挑一副春聯</text>
        ${three.map((c, i) => card(c, 64 + i * 116, i)).join('')}`);
      three.forEach((c, i) => st.$('#card' + i).addEventListener('click', () => { st.sfx.pop(); paste(c); }));
      st.buttons([...Object.keys(CAT_NAME).map((k) => ({ label: CAT_NAME[k], primary: k === cat, on: () => { cat = k; page = 0; st.sfx.pop(); showPick(); } })),
        ...(n > 1 ? [{ label: '換一批', on: () => { page++; st.sfx.pop(); showPick(); } }] : [])]);
    }
    st.progress(0, 7);
    showPick();
    st.say(`除夕要貼春聯！先挑一副：<b>生肖</b>有新的一年${ZOD[NY.z]}年的${myZ >= 0 ? `、也有你屬${ZOD[myZ]}的` : ''}，還有傳統的和<b>搞笑</b>的。點一副就開始貼。`, 'temple');

    /* ---------- 貼春聯 ---------- */
    function paper(k) {
      const s = SLOT[k];
      if (k === 'fu') {
        if (FU_ART) return `<g id="fuTxt"><image href="${artUrl('cx-fu')}" x="-42" y="-42" width="84" height="84"/></g>`;
        return `<g transform="rotate(45)">${redPaper(60, 60, '')}</g><text id="fuTxt" y="12" text-anchor="middle" class="fest-fu">福</text>`;
      }
      if (k === 'top') return `${redPaper(s.w, s.h, 'cx-hengpi')}${hText(cp.top, 0, 9, cp.top.length > 4 ? 26 : 30, cp.top.length > 4 ? 20 : 22)}`;
      return `${redPaper(s.w, s.h, 'cx-couplet')}${vText(cp[k], 0, -s.h / 2 + 28, 31)}`;
    }
    function paste(chosen) {
      cp = chosen; phase = 'paste';
      st.set(`${door}
      ${Object.entries(SLOT).map(([k, s]) => `<rect id="slot-${k}" x="${s.at[0] - s.w / 2}" y="${s.at[1] - s.h / 2}" width="${s.w}" height="${s.h}" fill="none" stroke="#FFF4D8" stroke-width="2.5" stroke-dasharray="7 6" opacity=".75" ${k === 'fu' ? `transform="rotate(45 ${s.at[0]} ${s.at[1]})"` : ''}/>`).join('')}
      ${Object.keys(SLOT).map((k) => `<g id="p-${k}" class="fest-hit" data-k="${k}" filter="url(#fToy)">${paper(k)}</g>`).join('')}`);
      const els = Object.fromEntries(Object.keys(SLOT).map((k) => [k, st.$('#p-' + k)]));
      for (const k in els) place(els[k], ...REST[k], restScale[k]);
      st.say(`你選了「<b>${cp.top}</b>」。按住紅紙拖到門上虛線的位置。<b>上聯「${cp.up}」貼右邊</b>、下聯貼左邊（面對大門看），橫批在上面，福字貼門中間。`, 'temple');
      for (const k in els) {
        st.hold(els[k], {
          magnet: () => (phase === 'paste' && held === k ? [...SLOT[k].at, 60] : null),
          onStart() { if (phase !== 'paste' || placed.has(k)) return; held = k; st.zoom(SLOT[k].at[0], Math.max(SLOT[k].at[1], 260), 280); },
          onMove(x, y) { if (held !== k) return; pos = [x, y]; place(els[k], x, y, k === 'fu' ? .9 : .7); },
          onUp() {
            if (held !== k) { if (phase === 'fu' && k === 'fu') flip(); return; }
            held = null; st.reset();
            if (D(pos, SLOT[k].at) < 34) {
              placed.add(k); flyTo(st, els[k], pos, SLOT[k].at, 200, .8, 1);
              st.$('#slot-' + k).setAttribute('opacity', '0'); st.sfx.pop(); st.burst('star', ...SLOT[k].at, 8);
              st.progress(placed.size, 7);
              if (placed.size === 4) allUp();
              else st.say(`${SLOT[k].name}貼好了。還有 ${4 - placed.size} 張。`, 'temple');
            } else {
              const near = Object.entries(SLOT).find(([kk, s]) => kk !== k && D(pos, s.at) < 60);
              if (near && (k === 'up' || k === 'down')) st.say(`這張是<b>${SLOT[k].name}</b>，要貼${k === 'up' ? '右' : '左'}邊喔（面對大門看）。上聯最後一個字是仄聲，下聯最後一個字是平聲。`, 'temple');
              flyTo(st, els[k], pos, REST[k], 320, .7, restScale[k]);
            }
          },
        });
      }
      st.buttons([{ label: '幫我貼好', on: () => { for (const k in els) if (!placed.has(k)) { placed.add(k); place(els[k], ...SLOT[k].at); st.$('#slot-' + k).setAttribute('opacity', '0'); } st.progress(4, 7); allUp(); } },
        { label: '重選春聯', on: () => { placed = new Set(); phase = 'pick'; showPick(); } }]);
    }
    function flip() {
      fuFlip = !fuFlip; st.sfx.pop();
      const t = st.$('#fuTxt');
      if (FU_ART) t.setAttribute('transform', fuFlip ? 'rotate(180)' : '');
      else t.setAttribute('transform', fuFlip ? 'rotate(180 0 -2)' : '');
      st.say(fuFlip ? '福字倒過來，「福<b>到</b>了」！大門正門也有人習慣正貼，都可以。' : '換回正貼。', 'temple');
    }
    function allUp() {
      phase = 'fu';
      st.burst('paper', 180, 300, 30, () => ({ vy: rand(-140, -60), vx: rand(-80, 80), g: 160, life: 1.6, color: pick(['#E0443E', '#F3C64A']) })); st.sfx.chime();
      st.say(`「${cp.top}」貼好了，門口喜氣洋洋。<b>點福字</b>可以倒過來貼。好了就按「圍爐」。`, 'temple');
      st.buttons([{ label: '倒貼福字', on: flip }, { label: '圍爐', primary: true, on: weilu1 }]);
    }

    /* ---------- 圍爐：夾菜給全家 → 隨機一關（轉圓桌／火鍋）→ 拉長年菜（weilu.js） ---------- */
    const dinnerRoom = () => backdrop('chuxi-dinner', { wall: ['#5A2A20', '#3A1A14'], table: 330, tableColor: ['#B8302A', '#8A2420'], extra: '<ellipse cx="180" cy="470" rx="200" ry="120" fill="#C8463A"/><ellipse cx="180" cy="388" rx="98" ry="37" fill="#C98A55" stroke="#F3C64A" stroke-width="2"/>' });
    let reds = () => 0;
    function weilu1() {
      if (phase !== 'fu') return;
      phase = 'weilu'; st.buttons([]); st.reset(0);
      reds = weilu(st, o, { room: dinnerRoom(), next: dinner });
    }

    /* ---------- 圍爐：用筷子把一整根長年菜（芥菜）從湯裡夾起來，越拉越長壽 ---------- */
    function dinner() {
      if (phase !== 'weilu') return;
      phase = 'veg'; st.buttons([]); st.reset(0);
      // 背景圖的圓桌：桌面橢圓中心 (178, 418)，後緣 y≈385、前緣 y≈450。年菜擺在桌上，長年菜在正前方
      const hasBg = hasArt('bg-chuxi-dinner');
      const BOWL = hasBg ? [180, 452] : [180, 548];
      const B0 = [BOWL[0], BOWL[1] - 58]; // 湯面
      const TOP = 132; // 拉到這裡就算完成（招牌下面）
      let top = B0[1] - 34, tx = 180, vx = 0, lastX = 180;
      const DISHES = hasBg ? [[bzFishUrl, 100, 404, 96, 48, '年年有餘'], [bzChickenUrl, 262, 404, 90, 53, '全雞'], [bzFotiaoUrl, 56, 446, 78, 58, '佛跳牆'], [bzKongUrl, 304, 446, 84, 46, '控肉']] : [];
      // 湯面上捲成一圈的菜葉
      const coil = [[-20, -1, 18, -14], [0, 2, 20, 10], [20, -1, 17, 160], [-8, -4, 14, 200], [12, 3, 13, 30]].map(([dx, dy, s, r]) =>
        `<path d="M${-s} 0 q${s * .3} ${-s * .55} ${s} ${-s * .42} q${s * .7} ${s * .1} ${s} ${s * .42} q${-s * .45} ${s * .45} ${-s} ${s * .3} q${-s * .55} ${-s * .05} ${-s} ${-s * .3}z" transform="translate(${dx} ${dy}) rotate(${r}) scale(1 .42)" fill="${r % 20 ? '#3C7A2C' : '#2F6624'}" stroke="#24521C" stroke-width="1.6"/>`).join('');
      st.set(`${backdrop('chuxi-dinner', { wall: ['#5A2A20', '#3A1A14'], table: 330, tableColor: ['#B8302A', '#8A2420'], extra: `<ellipse cx="180" cy="470" rx="200" ry="120" fill="#C8463A"/>${[[60, 400, '#F3C64A'], [300, 400, '#E8A06A'], [70, 560, '#9AC46A'], [300, 560, '#F2E2C0']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><ellipse rx="42" ry="16" fill="#FFF"/><ellipse rx="32" ry="10" fill="${c}"/></g>`).join('')}` })}
        <defs>
          <linearGradient id="cxBlade" x1="0" x2="1"><stop offset="0" stop-color="#245A1E"/><stop offset=".45" stop-color="#3F8A30"/><stop offset=".6" stop-color="#4E9A3A"/><stop offset="1" stop-color="#25601F"/></linearGradient>
          <linearGradient id="cxRib" x1="0" x2="1"><stop offset="0" stop-color="#9FCB72"/><stop offset=".5" stop-color="#E2F3BE"/><stop offset="1" stop-color="#8CBE60"/></linearGradient>
          <linearGradient id="chopG" x1="0" x2="1"><stop offset="0" stop-color="#8A1A14"/><stop offset=".5" stop-color="#D8443A"/><stop offset="1" stop-color="#7A1410"/></linearGradient>
          <radialGradient id="cxSoup"><stop offset="0" stop-color="#F4D58A"/><stop offset=".8" stop-color="#D9A94E"/><stop offset="1" stop-color="#B9842E"/></radialGradient>
        </defs>
        ${DISHES.map(([url, x, y, w, h]) => `<g transform="translate(${x} ${y})">${sitImg(url, w, h, .4)}</g>`).join('')}
        <g transform="translate(${BOWL[0]} ${BOWL[1]})">${sitArt('dz-bowl', 104, 76, bowl, .42)}</g>
        <ellipse cx="${B0[0]}" cy="${B0[1]}" rx="37" ry="8.5" fill="url(#cxSoup)"/>
        <g transform="translate(${B0[0]} ${B0[1]})">${coil}</g>
        <ellipse cx="${B0[0] - 14}" cy="${B0[1] - 2}" rx="6" ry="1.6" fill="#FFF6D0" opacity=".7"/><ellipse cx="${B0[0] + 22}" cy="${B0[1] + 3}" rx="4" ry="1.2" fill="#FFF6D0" opacity=".6"/>
        <g id="steam" opacity=".55">${[-20, 0, 20].map((dx, i) => `<path d="M${B0[0] + dx} ${B0[1] - 6} q-8 -14 0 -26 q8 -12 0 -26" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0;.8;0" dur="2.6s" begin="${i * .8}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -18" dur="2.6s" begin="${i * .8}s" repeatCount="indefinite"/></path>`).join('')}</g>
        <ellipse id="ripple" cx="${B0[0]}" cy="${B0[1]}" rx="8" ry="2.2" fill="none" stroke="#FFF3C8" stroke-width="1.4" opacity=".8"/>
        <g id="vegG"></g>
        <g id="drops"></g>
        <g id="chop" filter="url(#fToy)"><path d="M-4 2 L-13 -96 M4 2 L13 -96" stroke="url(#chopG)" stroke-width="5.5" stroke-linecap="round"/><path d="M-11.9 -84 L-13 -96 M11.9 -84 L13 -96" stroke="#F3C64A" stroke-width="6" stroke-linecap="round"/></g>
        <g transform="translate(180 74)"><rect x="-70" y="-26" width="140" height="46" rx="8" fill="#B8302A" stroke="#F3C64A" stroke-width="2"/><text y="8" text-anchor="middle" class="fest-sign" style="font-size:24px">長年菜</text></g>
        <g transform="translate(180 116)"><rect x="-52" y="-14" width="104" height="24" rx="12" fill="#2A0E08" opacity=".55"/><text id="age" y="4" text-anchor="middle" class="fest-sign" style="font-size:14px;fill:#FFE08A">長命 0 歲</text></g>`);
      const vegG = st.$('#vegG'), chop = st.$('#chop'), ageEl = st.$('#age'), drops = st.$('#drops');
      const f1 = (v) => v.toFixed(1);
      // 封閉的平滑曲線（Catmull-Rom），葉子邊緣圓圓皺皺，不會尖尖的
      const smooth = (P) => {
        const n = P.length, g = (i) => P[(i + n) % n];
        let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
        for (let i = 0; i < n; i++) {
          const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
          d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
        }
        return d + 'Z';
      };
      // 一整根煮軟的芥菜：中間淡綠的粗莖（菜梗），兩側深綠、皺皺的葉片，從湯裡垂下來掛在筷子上
      // 有 Gemini 圖（fest/cx-veg.webp：一整根長年菜直直垂下，最上面是筷子夾的地方）就用圖：
      // 圖跟著筷子往上走，湯面以下用 clipPath 切掉，看起來像從湯裡被拉出來
      const VEG_ART = hasArt('cx-veg'), VH = B0[1] - TOP + 46, VW = VH / 4.5;
      if (VEG_ART) vegG.insertAdjacentHTML('beforebegin', `<clipPath id="cxClip"><rect x="0" y="0" width="360" height="${B0[1] + 2}"/></clipPath>`);
      const draw = () => {
        const len = B0[1] - top;
        if (VEG_ART) {
          vegG.innerHTML = `<g clip-path="url(#cxClip)"><g transform="rotate(${f1(clamp(-vx * 1.6, -10, 10))} ${f1(tx)} ${f1(top)})"><image href="${artUrl('cx-veg')}" x="${f1(tx - VW / 2)}" y="${f1(top - 8)}" width="${f1(VW)}" height="${f1(VH)}" preserveAspectRatio="xMidYMin meet"/></g></g>`;
          place(chop, tx, top);
          ageEl.textContent = `長命 ${Math.round(clamp((B0[1] - 34 - top) / (B0[1] - 34 - TOP), 0, 1) * 100)} 歲`;
          return;
        }
        // 三次曲線：湯面往上、筷子往下垂，手左右晃時菜身會甩成 S 形
        const P1 = [B0[0] - vx * 1.5 + Math.sin(top / 31) * 6, B0[1] - len * .35];
        const P2 = [tx - vx * 3.2 + Math.sin(top / 23) * 9, top + len * .4];
        const N = Math.max(14, Math.round(len / 4));
        const C = [];
        for (let i = 0; i <= N; i++) {
          const k = i / N, u = 1 - k; // k=0 湯面，k=1 筷子
          const x = u * u * u * B0[0] + 3 * u * u * k * P1[0] + 3 * u * k * k * P2[0] + k * k * k * tx;
          const y = u * u * u * B0[1] + 3 * u * u * k * P1[1] + 3 * u * k * k * P2[1] + k * k * k * top;
          const dx = 3 * u * u * (P1[0] - B0[0]) + 6 * u * k * (P2[0] - P1[0]) + 3 * k * k * (tx - P2[0]);
          const dy = 3 * u * u * (P1[1] - B0[1]) + 6 * u * k * (P2[1] - P1[1]) + 3 * k * k * (top - P2[1]);
          const m = Math.hypot(dx, dy) || 1;
          C.push([x, y, -dy / m, dx / m, len * k]);
        }
        // 菜梗兩側的薄葉片（窄，連起一片片葉子）
        const thin = (sd) => C.map(([x, y, nx, ny, s], i) => { const w = (5 + Math.sin(s / 5) * 1.6) * Math.min(1, i / 3 + .3); return [x + nx * w * sd, y + ny * w * sd]; });
        const Lb = thin(1), Rb = thin(-1).reverse();
        const blade = [...Lb, ...Rb].map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('') + 'Z';
        // 一片片皺葉：左右交錯，煮軟了往下垂；邊緣三個波浪
        const lobes = [];
        for (let s = 10, j = 0; s < len - 8; s += 15, j++) {
          const i = Math.min(C.length - 1, Math.round(s / len * N)), [x, y, nx, ny] = C[i];
          const sd = j % 2 ? 1 : -1, sz = 15 + ((j * 7) % 5) + Math.min(6, s / 30);
          // 葉尖往外、往下垂（重力）
          let ax = nx * sd * .85, ay = ny * sd * .85 + .55; const am = Math.hypot(ax, ay); ax /= am; ay /= am;
          const tipx = x + ax * sz * 1.35, tipy = y + ay * sz * 1.35, px = -ay, py = ax;
          const e = (f, w, r) => [x + ax * sz * 1.35 * f + px * w * r, y + ay * sz * 1.35 * f + py * w * r];
          const W = sz * .62, rf = (q) => 1 + Math.sin(q * 2.3 + j * 1.7) * .16;
          const up = [e(.18, W * .75, rf(1)), e(.42, W, rf(2)), e(.66, W * .95, rf(3)), e(.88, W * .6, rf(4))];
          const dn = [e(.88, -W * .55, rf(5)), e(.66, -W * .9, rf(6)), e(.42, -W * .95, rf(7)), e(.18, -W * .65, rf(8))];
          const d = smooth([[x, y], ...up, [tipx, tipy], ...dn]);
          const shade = ['#3A7530', '#47843A', '#3F7C33', '#4C8C3E'][j % 4];
          lobes.push(`<path d="${d}" fill="${shade}" stroke="#244E1C" stroke-width="1.2" stroke-linejoin="round"/><path d="M${f1(x)} ${f1(y)} Q${f1(e(.5, W * .15, 1)[0])} ${f1(e(.5, W * .15, 1)[1])} ${f1(e(.85, 0, 1)[0])} ${f1(e(.85, 0, 1)[1])}" stroke="#8DBB66" stroke-width="1.1" fill="none" opacity=".6"/><path d="M${f1(e(.3, W * .45, 1)[0])} ${f1(e(.3, W * .45, 1)[1])} Q${f1(e(.5, W * .6, 1)[0])} ${f1(e(.5, W * .6, 1)[1])} ${f1(e(.65, W * .4, 1)[0])} ${f1(e(.65, W * .4, 1)[1])}" stroke="#FFF" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round"/>`);
        }
        const rib = C.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
        const [cx0, cy0] = C[C.length - 1];
        const side = tx >= 180 ? 1 : -1; // 菜尾掛過筷子，垂在另一邊
        vegG.innerHTML = `
          <path d="${blade}" fill="#1E4A18" transform="translate(3 4)" opacity=".3"/>
          ${lobes.filter((_, j) => j % 2).join('')}
          <path d="${blade}" fill="url(#cxBlade)" stroke="#1D4A16" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="${rib}" fill="none" stroke="#7FAE52" stroke-width="8" stroke-linecap="round"/>
          <path d="${rib}" fill="none" stroke="url(#cxRib)" stroke-width="5.5" stroke-linecap="round"/>
          <path d="${rib}" fill="none" stroke="#FFF" stroke-width="1.3" stroke-linecap="round" opacity=".6" transform="translate(-1.3 0)"/>
          ${lobes.filter((_, j) => !(j % 2)).join('')}
          <path d="M${f1(cx0 - 8)} ${f1(cy0 + 2)} q${10 * side + 4} -14 ${20 * side} -2 q${6 * side} 8 ${4 * side} 24 q${-8 * side} -6 ${-11 * side} -9 q${-8 * side} -4 ${-13 * side} -13z" fill="#3C8530" stroke="#1D4A16" stroke-width="1.2"/>
          <path d="M${f1(cx0 - 3)} ${f1(cy0 - 1)} q${9 * side} -7 ${16 * side} 2" fill="none" stroke="#CFE9A0" stroke-width="2" stroke-linecap="round"/>`;
        place(chop, tx, top);
        const age = Math.round(clamp((B0[1] - 34 - top) / (B0[1] - 34 - TOP), 0, 1) * 100);
        ageEl.textContent = `長命 ${age} 歲`;
      };
      let dropT = 0;
      const drip = () => { // 湯汁從菜上滴回碗裡
        if (Date.now() - dropT < 140) return; dropT = Date.now();
        const y0 = top + (B0[1] - top) * rand(.45, .8), x0 = tx + (B0[0] - tx) * .6 + rand(-10, 10);
        const d = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        d.setAttribute('rx', '2'); d.setAttribute('ry', '2.8'); d.setAttribute('fill', '#F6DE9A'); d.setAttribute('opacity', '.85');
        drops.appendChild(d);
        st.tween(420, (t) => { d.setAttribute('cx', x0); d.setAttribute('cy', y0 + (B0[1] - y0) * t * t); }, () => d.remove());
      };
      draw();
      st.say('除夕圍爐，長年菜要<b>整根不切</b>，吃了長命百歲。手指按住往上慢慢拉，筷子會把菜從湯裡夾起來，拉到「長命 100 歲」。', 'temple');
      const finish = () => {
        phase = 'end'; top = TOP; draw();
        st.burst('star', tx, top, 18); st.sfx.chime(); st.progress(7, 7);
        st.floatText('長命百歲', 180, 160, '#FFE08A');
        st.later(700, () => o.done(`全家圍爐吃得飽飽，收了 ${reds()} 個紅包，長年菜也拉得好長，祝全家長命百歲、年年有餘。吃完年夜飯記得守歲。`));
      };
      st.touch({
        move(p) {
          if (phase !== 'veg') return;
          const want = p.y - st.lift();
          if (want < top) {
            const step = top - want;
            if (step > 26) { st.say('慢慢拉，菜才不會斷。', 'temple'); top -= 26; } else top = want;
            drip();
          }
          top = Math.max(TOP, top);
          const nx = clamp(p.x, 120, 240); vx = vx * .7 + (nx - lastX) * .3; lastX = tx = nx;
          draw();
          if (top <= TOP + 2) finish();
        },
        up() { vx = 0; if (phase === 'veg') draw(); },
      });
      st.buttons([{ label: '幫我拉', on: () => { const run = () => { if (phase !== 'veg') return; top -= 10; drip(); tx = 180 + Math.sin(top / 40) * 26; vx = Math.cos(top / 40) * 4; if (top <= TOP + 2) finish(); else { draw(); st.later(40, run); } }; run(); } }]);
    }
  },
};

/* ================= 春節：初一～初五 ================= */
const sticks = () => `<rect x="-22" y="-80" width="44" height="86" fill="#000" opacity="0"/><path d="M-5 0 L-9 -70 M0 0 L0 -74 M5 0 L9 -70" stroke="#9A4A2E" stroke-width="2.6" stroke-linecap="round"/><path d="M-5 0 L-6 -16 M0 0 L0 -16 M5 0 L6 -16" stroke="#E0443E" stroke-width="3.2" stroke-linecap="round"/><circle cx="-9" cy="-70" r="2.6" fill="#FF6A3A"/><circle cy="-74" r="2.6" fill="#FF6A3A"/><circle cx="9" cy="-70" r="2.6" fill="#FF6A3A"/>`;
const img = (url, w, h) => `<image href="${url}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/>`;

const chunjie = {
  days: ['搶頭香', '回娘家發紅包', '赤狗日早早睡', '接神擺四果', '開工放鞭炮'],
  play(st, o) {
    const day = clamp(o.day || 1, 1, 5);
    [(s, oo) => day1(s, oo, touxiang), day2, (s, oo) => day3(s, oo, sleepIn), day4, (s, oo) => day5(s, oo, kaigong)][day - 1](st, o);
  },
};

// 初一：開廟門搶頭香
function touxiang(st, o) {
  o = withExtras('touxiang', st, o); // 插完香再加碼玩子時鐘聲或跟對手搶
  const BURNER = [180, 360], MOUTH = [180, 336], REST = [292, 525];
  let phase = 'wait', opened = 0, pos = [...REST], autoGo = false;
  st.set(`${backdrop('chunjie', { wall: ['#F2C9A0', '#D8986A'], table: 430, tableColor: ['#B8302A', '#8A2420'] })}
    <g transform="translate(${BURNER[0]} ${BURNER[1] + 20})">${img(burnerUrl, 170, 125)}</g>
    <g id="planted" style="display:none" transform="translate(${MOUTH[0]} ${MOUTH[1] + 6})">${sticks()}</g>
    <g id="sticks" class="fest-hit" filter="url(#fToy)" style="display:none">${sticks()}</g>
    ${hasArt('cj-door') ? `<defs><clipPath id="cjL"><rect width="180" height="645"/></clipPath><clipPath id="cjR"><rect x="180" width="180" height="645"/></clipPath></defs>
    <g id="doorL"><image href="${artUrl('cj-door')}" width="360" height="645" clip-path="url(#cjL)"/></g><g id="doorR"><image href="${artUrl('cj-door')}" width="360" height="645" clip-path="url(#cjR)"/></g>` : `
    <g id="doorL"><rect x="0" y="0" width="180" height="645" fill="#B8302A" stroke="#7A1E1A" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6].map((r) => [0, 1, 2, 3].map((c) => `<circle cx="${30 + c * 40}" cy="${70 + r * 80}" r="7" fill="#F3C64A"/>`).join('')).join('')}<circle cx="164" cy="330" r="14" fill="none" stroke="#F3C64A" stroke-width="4"/></g>
    <g id="doorR"><rect x="180" y="0" width="180" height="645" fill="#B8302A" stroke="#7A1E1A" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6].map((r) => [0, 1, 2, 3].map((c) => `<circle cx="${210 + c * 40}" cy="${70 + r * 80}" r="7" fill="#F3C64A"/>`).join('')).join('')}<circle cx="196" cy="330" r="14" fill="none" stroke="#F3C64A" stroke-width="4"/></g>`}
    <g id="rivals"></g>
    <text id="count" x="180" y="300" text-anchor="middle" class="fest-count"></text>`);
  const stk = st.$('#sticks');
  // 一起搶頭香的香客：門一開就從兩邊衝過來，誰先插上香誰是頭香
  // 有全身跑步圖（cj-run-<角色>）的三位香客優先上場；圖裡都朝左跑，所以從左邊進場的要翻轉。
  // 進香團大叔的帽子和背心有字，不能翻 → 固定從右邊（第 2 個位置）進場。
  const RUN_AR = { pilgrim: 420 / 300, farmer: 420 / 293, pilgrim2: 420 / 294 }, meId = o.chars.me?.()?.id;
  const shuf = (a) => [...a].sort(() => Math.random() - .5);
  const runIds = shuf(Object.keys(RUN_AR).filter((id) => id !== meId && hasArt('cj-run-' + id)));
  const ids = [...runIds, ...shuf(['ama', 'bajiu', 'miaokou', 'driver', 'agong', 'councilor', 'mama'].filter((id) => id !== meId))].slice(0, 3);
  { const pi = ids.indexOf('pilgrim'); if (pi >= 0 && pi !== 1) [ids[pi], ids[1]] = [ids[1], ids[pi]]; }
  const RIV = ids.map((id, i) => ({ id, c: o.chars.byId(id), from: [[-40, 560], [400, 590], [-40, 470]][i], to: [MOUTH[0] + [-22, 22, -8][i], MOUTH[1] + 4], t: [rand(1.2, 1.7), rand(1.9, 2.6), rand(2.7, 3.6)][i], in: false }));
  st.$('#rivals').innerHTML = RIV.map((r, i) => {
    if (RUN_AR[r.id] && hasArt('cj-run-' + r.id)) {
      const h = 100, w = h / RUN_AR[r.id], flip = r.from[0] < 180 && r.id !== 'pilgrim';
      return `<g id="rv${i}" style="display:none"><g class="rv-run"><ellipse cy="30" rx="${w * .42}" ry="5" fill="#2A0E04" opacity=".28"/><g${flip ? ' transform="scale(-1 1)"' : ''}><image href="${artUrl('cj-run-' + r.id)}" x="${-w / 2}" y="${30 - h}" width="${w}" height="${h}"/></g></g></g>`;
    }
    return `<g id="rv${i}" style="display:none"><g class="rv-run"><path d="M10 -6 L14 -66" stroke="#9A4A2E" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="-66" r="2.4" fill="#FF6A3A"/><circle r="22" fill="#FFF4E0" stroke="#E0A440" stroke-width="2.4"/><clipPath id="rvc${i}"><circle r="20"/></clipPath><image href="${r.c.face}" x="-20" y="-20" width="40" height="40" clip-path="url(#rvc${i})" preserveAspectRatio="xMidYMid slice"/></g></g>`;
  }).join('');
  const rivalsIn = () => RIV.filter((r) => r.in).length;
  function runRivals() {
    RIV.forEach((r, i) => {
      const el = st.$('#rv' + i); el.style.display = ''; place(el, ...r.from);
      st.tween(r.t * 1000, (k) => {
        const x = r.from[0] + (r.to[0] - r.from[0]) * k, y = r.from[1] + (r.to[1] - r.from[1]) * k - Math.abs(Math.sin(k * 18)) * 8;
        place(el, x, y, 1 - k * .25);
        if (k >= 1 && !r.in) {
          r.in = true; st.sfx.pop(); st.floatText(`${r.c.name}插上了`, r.to[0], r.to[1] - 90, '#FFF4E0');
          if (phase === 'go' && rivalsIn() === 1) st.say(`<b>${r.c.name}</b>先插上了！快，還有位置！`, 'temple');
        }
      }, (k) => k);
    });
  }
  st.progress(0, 1);
  st.say('大年初一搶頭香！廟門一開，就把香插進香爐。準備好了嗎？', 'temple');
  const go = () => {
    if (phase !== 'wait') return; phase = 'count'; st.buttons([]);
    [3, 2, 1].forEach((n, i) => st.later(i * 800, () => { st.$('#count').textContent = n; st.sfx.knock(); }));
    st.later(2400, () => {
      st.$('#count').textContent = ''; st.sfx.bowl();
      st.tween(500, (k, e) => { st.$('#doorL').setAttribute('transform', `translate(${-e * 180} 0)`); st.$('#doorR').setAttribute('transform', `translate(${e * 180} 0)`); });
      stk.style.display = ''; place(stk, ...REST); phase = 'go'; opened = performance.now();
      runRivals();
      st.say('廟門開了！人潮把你<b>左右擠來擠去</b>，<b>按住香</b>對準香爐，快插進去！', 'temple');
      st.buttons([{ label: '幫我插', on: () => { if (phase !== 'go' || autoGo) return; autoGo = true; flyTo(st, stk, pos, [MOUTH[0], MOUTH[1] + 6], 1700); st.later(1700, plant); } }]);
    });
  };
  st.buttons([{ label: '開廟門', primary: true, on: go }]);
  st.hold(stk, {
    magnet: () => (phase === 'go' ? [...MOUTH, 50] : null),
    onStart() { if (phase === 'go') st.zoom(200, 420, 260, 250); },
    onMove(x, y) { if (phase !== 'go') return; x += Math.sin(performance.now() / 230) * 9; pos = [x, y]; place(stk, x, y, 1, -6); if (Math.random() < .2) st.emit('smoke', x, y - 74, { vy: -24, vx: rand(-5, 5), life: 1.2, s0: .3, s1: 1, fade: true }); },
    onUp() { if (phase !== 'go') return; if (D(pos, MOUTH) < 34) plant(); else { flyTo(st, stk, pos, REST, 260); st.reset(300); } },
  });
  function plant() {
    if (phase !== 'go') return; phase = 'end';
    const s = (performance.now() - opened) / 1000, rank = 1 + rivalsIn();
    stk.style.display = 'none'; st.$('#planted').style.display = '';
    st.reset(); st.progress(1, 1); st.sfx.chime();
    const puff = () => { st.emit('smoke', MOUTH[0] + rand(-8, 8), MOUTH[1] - 74, { vy: -26, vx: rand(-6, 6), life: 2, s0: .4, s1: 1.4, fade: true }); st.later(300, puff); };
    puff();
    st.burst('star', MOUTH[0], MOUTH[1] - 60, 20);
    st.floatText(rank === 1 ? '頭香！' : `第 ${rank} 名`, 180, 220, '#FFE08A');
    const first = RIV.filter((r) => r.in)[0];
    o.done(`開門後 ${s.toFixed(1)} 秒就插上香，${rank === 1 ? `比${RIV.map((r) => r.c.name).join('、')}都快，搶到<b>頭香</b>！` : `被${first.c.name}搶先一步，排第 ${rank} 位，也很早！`}新年第一炷香，祝你整年順順利利。`);
  }
}

// 初二：回娘家發紅包
function hongbao(st, o) {
  const fam = [
    { id: 'ama', name: '外婆', at: [70, 270], line: '外婆：「乖孫，新年快樂！吃飽未？桌上有甜粿。」' },
    { id: 'agong', name: '外公', at: [180, 220], line: '外公：「好好好，平安就好，工作別太累。」' },
    { id: 'kid', name: '小姪子', at: [290, 270], line: '小姪子：「謝謝！恭喜發財，我要存起來買書包！」' },
  ];
  const REST = [180, 520];
  let got = new Set(), pos = [...REST], held = false;
  st.set(`${backdrop('chunjie-home', { wall: ['#FBE2C8', '#F1C49A'], table: 430, extra: `<g transform="translate(180 120)"><rect x="-26" y="-26" width="52" height="52" fill="#E0443E" transform="rotate(45)"/><text y="11" text-anchor="middle" class="fest-fu">春</text></g>`, over: `<text x="180" y="107" text-anchor="middle" class="fest-fu">春</text>` })}
    ${fam.map((f) => { const c = o.chars.byId(f.id); return `<g id="f-${f.id}" transform="translate(${f.at[0]} ${f.at[1]})"><circle r="48" fill="#FFF4E0" stroke="#E0A440" stroke-width="3"/><clipPath id="cl-${f.id}"><circle r="45"/></clipPath><image href="${c.face}" x="-45" y="-45" width="90" height="90" clip-path="url(#cl-${f.id})" preserveAspectRatio="xMidYMid slice"/><rect x="-30" y="52" width="60" height="22" rx="11" fill="#E0443E"/><text y="68" text-anchor="middle" class="fest-small" fill="#FFF4E0">${f.name}</text></g>`; }).join('')}
    <g transform="translate(${REST[0] + 6} ${REST[1] + 6})" opacity=".7">${img(hongbaoUrl, 66, 74)}</g>
    <g id="hb" class="fest-hit" filter="url(#fToy)">${img(hongbaoUrl, 66, 74)}</g>`);
  const hb = st.$('#hb'); place(hb, ...REST);
  st.progress(0, 3);
  st.say('大年初二回娘家！按住紅包，拿去給外婆、外公和小姪子。', 'temple');
  const nearest = () => { let best = null; for (const f of fam) if (!got.has(f.id) && (!best || D(pos, f.at) < D(pos, best.at))) best = f; return best; };
  st.hold(hb, {
    magnet: () => { const f = nearest(); return f ? [...f.at, 70] : null; },
    onStart() { held = true; },
    onMove(x, y) { pos = [x, y]; place(hb, x, y, .8); },
    onUp() {
      held = false; const f = nearest();
      if (f && D(pos, f.at) < 50) give(f); else flyTo(st, hb, pos, REST, 300, .8, 1);
    },
  });
  function give(f) {
    got.add(f.id); place(hb, ...REST);
    st.sfx.pop(); st.burst('heart', ...f.at, 10);
    st.$('#f-' + f.id).classList.add('fest-happy');
    st.say(f.line, 'temple'); st.progress(got.size, 3);
    if (got.size === 3) { hb.style.display = 'none'; st.buttons([]); st.later(1400, () => o.done('紅包發完，大家都笑咪咪。回娘家最重要的是陪陪家人。')); }
  }
  st.buttons([{ label: '發給下一位', on: () => { const f = fam.find((x) => !got.has(x.id)); if (f) give(f); } }]);
}

// 初三：赤狗日，不出門、早早睡（幫虎爺蓋被子、關燈）
function sleepIn(st, o) {
  const TIGER = [180, 412]; // 臥在背景圖的圓地毯上
  // 被子：虎爺橫躺（頭在左、身體往右），被子先摺成一捲放在尾巴那頭，往左拉蓋到脖子。
  // HEM＝被子左緣（白色被頭）的 x：START 摺在尾巴邊，FULL 蓋到脖子、不遮臉。BOT＝被子下緣（墊子前緣）
  const BOT = 498, START = 272, FULL = 206, R = 300;
  // 虎爺背部的高度（量自 tiger-sleep.webp 的輪廓，再墊高幾點當被子厚度）
  const BACK = [[196, 364], [214, 360], [230, 364], [244, 374], [256, 390], [268, 414], [280, 440], [292, 462], [304, 476]];
  const backY = (x) => { for (let i = 1; i < BACK.length; i++) { const [x0, y0] = BACK[i - 1], [x1, y1] = BACK[i]; if (x <= x1) return y0 + (y1 - y0) * clamp((x - x0) / (x1 - x0), 0, 1); } return BACK[BACK.length - 1][1]; };
  let grab = null, hem = START, phase = 'cover', cord = 0, pulling = false, noise = 0, wakes = 0, lastP = null, waking = false;
  // 台灣紅底牡丹花布（有 Gemini 花布圖 cj-quilt 就用圖當花紋）
  const quiltPat = hasArt('cj-quilt')
    ? `<pattern id="quiltPat" patternUnits="userSpaceOnUse" width="90" height="90"><image href="${artUrl('cj-quilt')}" width="90" height="90" preserveAspectRatio="xMidYMid slice"/></pattern>`
    : `<pattern id="quiltPat" patternUnits="userSpaceOnUse" width="64" height="56">
        <rect width="64" height="56" fill="#C8242A"/>
        ${[[16, 14], [48, 42]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-12 4 Q-16 -6 -6 -6 M12 4 Q16 -6 6 -6" stroke="#2E7A3A" stroke-width="3" fill="none"/><ellipse cx="-10" cy="5" rx="6" ry="3" fill="#3E8E46" transform="rotate(-30 -10 5)"/><ellipse cx="10" cy="5" rx="6" ry="3" fill="#3E8E46" transform="rotate(30 10 5)"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5" rx="4.6" ry="6.4" fill="#F27AA0" transform="rotate(${a})"/>`).join('')}<circle r="3.4" fill="#FFE07A"/></g>`).join('')}
        ${[[48, 12], [16, 42]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 90, 180, 270].map((a) => `<circle cx="0" cy="-3" r="2.4" fill="#FFF4E8" transform="rotate(${a})"/>`).join('')}<circle r="1.6" fill="#F3C64A"/></g>`).join('')}
      </pattern>`;
  st.set(`${backdrop('chunjie-night', { wall: ['#3A3456', '#262040'], table: 470, tableColor: ['#6A4A6A', '#4A3450'], extra: `<circle cx="80" cy="110" r="28" fill="#FFF3C0"/><circle cx="92" cy="102" r="28" fill="#3A3456"/><ellipse cx="${TIGER[0]}" cy="${TIGER[1] + 58}" rx="130" ry="30" fill="#E0544A"/>` })}
    <defs>${quiltPat}
      <linearGradient id="quiltShade" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".18"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2A0006" stop-opacity=".35"/></linearGradient>
      <radialGradient id="lampGlow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
      <linearGradient id="lampShade" x1="0" x2="1"><stop offset="0" stop-color="#F2D08A"/><stop offset=".5" stop-color="#FFF2C8"/><stop offset="1" stop-color="#E0B868"/></linearGradient>
    </defs>
    <ellipse cx="${TIGER[0]}" cy="${BOT + 6}" rx="128" ry="12" fill="#000" opacity=".22"/>
    <g transform="translate(${TIGER[0]} ${TIGER[1]})">${img(tigerSleepUrl, 220, 160)}</g>
    <g id="blanket">
      <path id="blkP" fill="url(#quiltPat)"/><path id="blkS" fill="url(#quiltShade)"/>
      <path id="blkRoll" fill="none" stroke="#2A0006" stroke-width="9" stroke-linecap="round" opacity=".28" transform="translate(6 0)"/>
      <path id="blkFold" fill="none" stroke="#FFF6EA" stroke-width="4.5" stroke-linecap="round"/>
      <path id="blkStitch" fill="none" stroke="#FFF6EA" stroke-width="1.4" stroke-dasharray="4 4" opacity=".7"/>
    </g>
    <g id="lamp" transform="translate(302 236)">
      <ellipse id="lampG" cy="-10" rx="90" ry="80" fill="url(#lampGlow)"/>
      <rect x="-3" y="-4" width="6" height="118" rx="3" fill="#8A6A3E"/><ellipse cy="116" rx="26" ry="7" fill="#6A4E2A"/>
      <path id="lampS" d="M-34 0 L34 0 L22 -50 L-22 -50Z" fill="url(#lampShade)" stroke="#C8963E" stroke-width="1.5"/>
      <path d="M-34 0 L34 0" stroke="#C8963E" stroke-width="3"/>
      <line x1="16" y1="2" x2="16" y2="44" id="cordL" stroke="#C8963E" stroke-width="2"/>
      <g id="cordK" class="fest-hit"><circle cx="16" cy="48" r="14" fill="#000" opacity="0"/><circle id="cordB" cx="16" cy="48" r="6" fill="#E0443E" stroke="#8A2A20" stroke-width="1.5"/></g>
    </g>
    <g id="hush" transform="translate(110 64)"><rect width="140" height="12" rx="6" fill="#1A1430" stroke="#8A7AB0" stroke-width="1.5"/><rect id="hushF" x="1.5" y="1.5" width="0" height="9" rx="4.5" fill="#7CD08A"/><text x="70" y="-6" text-anchor="middle" class="fest-small" fill="#E8E0FF">輕輕的…別吵醒虎爺</text></g>
    <text id="zzz" x="${TIGER[0] + 70}" y="${TIGER[1] - 50}" class="fest-small" fill="#FFF3C0">z z z</text>
    <rect id="dark" width="360" height="645" fill="#0A0818" opacity="0" pointer-events="none"/>`);
  // 動作太大會吵醒虎爺：手指移動越快，噓量表越滿；滿了虎爺醒來，被子滑下去一點
  const paintHush = () => { const k = Math.min(1, noise / 100); st.$('#hushF').setAttribute('width', (137 * k).toFixed(1)); st.$('#hushF').setAttribute('fill', k > .7 ? '#F27A6A' : k > .4 ? '#F3C64A' : '#7CD08A'); };
  const hear = (p) => {
    const now = performance.now();
    if (lastP) {
      const dt = Math.max(8, now - lastP.t), v = Math.hypot(p.x - lastP.x, p.y - lastP.y) / dt; // 每毫秒幾單位
      noise = Math.max(0, noise - dt * .03) + Math.max(0, v - .4) * 20;
      paintHush();
      if (noise >= 100) wake();
    }
    lastP = { x: p.x, y: p.y, t: now };
  };
  function wake() {
    if (waking) return; waking = true; noise = 0; wakes++; paintHush();
    st.sfx.knock(); st.floatText('！', TIGER[0] - 30, TIGER[1] - 70, '#FFE08A');
    st.$('#zzz').textContent = '';
    st.say(wakes > 1 ? '又吵醒了…虎爺翻個身。<b>慢慢地</b>拉，像怕吵醒小嬰兒那樣。' : '太大力了！虎爺張開一隻眼睛。噓～<b>慢慢地</b>拉，量表不要變紅。', 'cat');
    if (phase === 'cover') { hem = Math.min(START, hem + 20); drawBlanket(); }
    st.later(1300, () => { waking = false; st.$('#zzz').textContent = 'z z z'; });
  }
  // 被子蓋在虎爺身上：上緣沿著背部起伏，右邊垂到墊子外，左緣是白色被頭，隨手指往左拉
  const along = (x0, x1, dy = 0) => { const pts = []; for (let x = x0; x <= x1 + .1; x += 4) pts.push(`${x.toFixed(1)} ${(backY(x) + dy).toFixed(1)}`); return pts; };
  const drawBlanket = () => {
    const top = along(hem, R);
    // 左緣：被頭微微往左鼓（被子的厚度），下緣貼著墊子
    const hy = backY(hem), lip = `C${hem - 10} ${hy + 34} ${hem - 12} ${BOT - 34} ${hem - 4} ${BOT}`;
    const body = `M${top.join(' L')} C${R + 10} ${backY(R) + 8} ${R + 12} ${BOT - 10} ${R + 4} ${BOT} Q${(hem + R) / 2} ${BOT + 10} ${hem - 4} ${BOT} C${hem - 12} ${BOT - 34} ${hem - 10} ${hy + 34} ${hem} ${hy}Z`;
    st.$('#blkP').setAttribute('d', body); st.$('#blkS').setAttribute('d', body);
    // 白色滾邊＋被頭內側一點陰影，看起來是捲起來的厚被子
    const edge = `M${hem} ${hy} ${lip}`;
    st.$('#blkFold').setAttribute('d', edge); st.$('#blkRoll').setAttribute('d', edge);
    const sx = hem + 16;
    st.$('#blkStitch').setAttribute('d', sx < R - 10 ? `M${sx} ${backY(sx) + 8} C${sx - 8} ${backY(sx) + 44} ${sx - 10} ${BOT - 34} ${sx - 4} ${BOT - 6}` : '');
  };
  drawBlanket();
  st.progress(0, 2);
  st.say('初三赤狗日，早點睡。虎爺睡著了：按住右邊的<b>被子</b>往左拉，蓋到脖子就好。動作要<b>輕</b>，太快會吵醒祂。', 'temple');
  st.touch({
    down(p) { pulling = phase === 'lamp'; lastP = null; grab = null; },
    move(p) {
      if (phase !== 'end') hear(p);
      if (waking) return;
      if (phase === 'cover') {
        if (grab == null) grab = hem - p.x; // 抓住被子哪裡都行，被頭跟著手指往左
        const want = clamp(p.x + grab, FULL, START);
        if (want < hem) { hem = want; drawBlanket(); }
        if (hem <= FULL + 2) { phase = 'lamp'; st.progress(1, 2); st.sfx.pop(); st.burst('heart', TIGER[0], TIGER[1] - 40, 6); st.say('蓋好了，虎爺打呼嚕。最後把右上角燈的<b>拉繩</b>輕輕往下拉，關燈睡覺。', 'cat'); }
      } else if (phase === 'lamp' && pulling) {
        const dy = clamp(p.y - st.lift() * .4 - 284, 0, 50);
        cord = dy; st.$('#cordK').setAttribute('transform', `translate(0 ${dy})`); st.$('#cordL').setAttribute('y2', 44 + dy);
        if (dy >= 40) lightsOff();
      }
    },
    up() { if (phase === 'lamp') { cord = 0; st.$('#cordK').setAttribute('transform', ''); st.$('#cordL').setAttribute('y2', 44); } },
  });
  function lightsOff() {
    if (phase !== 'lamp') return; phase = 'end'; st.buttons([]);
    st.sfx.knock(); st.$('#lampS').setAttribute('fill', '#8A7A5A'); st.$('#lampG').setAttribute('opacity', '0');
    st.tween(700, (k, e) => st.$('#dark').setAttribute('opacity', (e * .55).toFixed(2)));
    st.progress(2, 2); st.$('#hush').style.display = 'none';
    ['Z', 'z', 'Z'].forEach((z, i) => st.later(400 + i * 500, () => st.floatText(z, TIGER[0] + 60 + i * 14, TIGER[1] - 60 - i * 16, '#FFF3C0')));
    st.later(1600, () => o.done(`${wakes ? `中間吵醒虎爺 ${wakes} 次，最後還是哄睡了。` : '一次都沒吵醒虎爺，好溫柔！'}晚安。初三在家好好休息，把過年的元氣補回來。`));
  }
  st.buttons([{ label: '幫我蓋好、關燈', on: () => { hem = FULL; drawBlanket(); phase = 'lamp'; lightsOff(); } }]);
}

// 初四：接神，擺四果
function jieshen(st, o) {
  // 供品底部對齊桌面（y = TOP），同一條線上才不會歪；sitImg 會加貼桌陰影
  const TOP = 389;
  const ITEMS = [['fruit', fruitUrl, 58, 66, '水果'], ['flowers', flowersUrl, 38, 68, '鮮花'], ['cakes', cakesUrl, 62, 55, '糕餅'], ['tea', teaUrl, 58, 41, '清茶']];
  const SPOTS = [[92, TOP], [150, TOP], [210, TOP], [268, TOP]];
  const REST = [[58, 566], [138, 572], [222, 572], [302, 566]];
  let filled = [], pos = [0, 0];
  const beams = `<g id="beams" opacity="0">${[90, 150, 210, 270].map((x) => `<path d="M${x} 0 L${x - 26} ${TOP} L${x + 26} ${TOP}Z" fill="#FFE9A0" opacity=".3"/>`).join('')}</g>`;
  const cloud = (w) => `<g opacity=".95">${[[-w * .32, 6, w * .26], [0, 0, w * .34], [w * .32, 6, w * .26], [-w * .12, 12, w * .3], [w * .14, 12, w * .3]].map(([x, y, r]) => `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${r.toFixed(1)}" ry="${(r * .42).toFixed(1)}" fill="#FFF8E6"/>`).join('')}<ellipse cy="14" rx="${(w * .55).toFixed(1)}" ry="6" fill="#F3D9A0" opacity=".6"/></g>`;
  // 回來的神明：財神爺在中間最大，土地公、媽祖在兩邊（站在雲上，從天上降下來）
  const GODS = [['cai', caishenUrl, 180, 250, 150, '財神爺'], ['tudi', tudiUrl, 70, 268, 108, '土地公'], ['mazu', mazuUrl, 290, 268, 108, '媽祖']];
  st.set(`${backdrop('chunjie-jieshen', { wall: ['#F4D2A8', '#E0A878'], table: 400, tableColor: ['#B8302A', '#8A2420'], extra: `<path d="M0 0 H360 V60 Q180 100 0 60Z" fill="#E0443E"/>${beams}`, over: beams })}
    <g id="gods">${GODS.map(([k, url, x, y, h, name]) => `<g id="god-${k}" opacity="0" transform="translate(${x} ${y - 260})"><ellipse cy="${-h * .5}" rx="${h * .55}" ry="${h * .62}" fill="url(#fGlow)" opacity=".85"/><image href="${url}" x="${-h * .36}" y="${-h}" width="${h * .72}" height="${h}" preserveAspectRatio="xMidYMax meet"/><g transform="translate(0 2)">${cloud(h * .8)}</g><text y="${26}" text-anchor="middle" class="fest-small" fill="#7A2A18" stroke="#FFF8E6" stroke-width="3" paint-order="stroke">${name}</text></g>`).join('')}</g>
    ${SPOTS.map(([x, y], i) => `<ellipse id="spot${i}" cx="${x}" cy="${y - 1}" rx="24" ry="5" fill="rgb(255 244 216 / .18)" stroke="#FFF4D8" stroke-width="2" stroke-dasharray="5 4"/>`).join('')}
    ${ITEMS.map(([k, url, w, h]) => `<g id="it-${k}" class="fest-hit">${sitImg(url, w, h)}</g>`).join('')}`);
  ITEMS.forEach(([k], i) => place(st.$('#it-' + k), ...REST[i]));
  st.progress(0, 4);
  st.say('初四接神：年前送上天的眾神，今天要回到人間了，<b>財神爺</b>也一起回來！把四樣供品擺上供桌，歡迎祂們回來。', 'temple');
  const freeSpot = () => { let b = -1; SPOTS.forEach((s, i) => { if (!filled.includes(i) && (b < 0 || D(pos, s) < D(pos, SPOTS[b]))) b = i; }); return b; };
  const putOn = (el, s) => { place(el, ...SPOTS[s]); st.$('#spot' + s).setAttribute('opacity', '0'); };
  ITEMS.forEach(([k], i) => {
    const el = st.$('#it-' + k); let done = false;
    st.hold(el, {
      magnet: () => { if (done) return null; const s = freeSpot(); return s >= 0 ? [...SPOTS[s], 40] : null; },
      onStart() { if (!done) st.zoom(180, 430, 280); },
      onMove(x, y) { if (done) return; pos = [x, y]; place(el, x, y); },
      onUp() {
        if (done) return; st.reset();
        const s = freeSpot();
        if (s >= 0 && D(pos, SPOTS[s]) < 36) {
          done = true; filled.push(s); putOn(el, s);
          st.sfx.pop(); st.burst('star', SPOTS[s][0], SPOTS[s][1] - 30, 8);
          st.progress(filled.length, 4);
          if (filled.length === 4) welcome();
        } else flyTo(st, el, pos, REST[i], 300);
      },
    });
  });
  function welcome() {
    st.buttons([]); st.sfx.bowl(); st.zoom(180, 300, 330);
    st.tween(1200, (k, e) => st.$('#beams').setAttribute('opacity', e.toFixed(2)));
    const rain = (n) => { if (n <= 0) return; st.emit('star', rand(30, 330), 0, { vy: rand(60, 120), vx: rand(-10, 10), life: 2.4, s0: 1, s1: .4 }); st.later(70, () => rain(n - 1)); };
    rain(40);
    // 神明一位一位坐雲降下來，財神爺最後到
    [1, 2, 0].forEach((gi, n) => st.later(500 + n * 650, () => {
      const [k, , x, y] = GODS[gi], g = st.$('#god-' + k);
      st.sfx.chime();
      st.tween(1100, (t, e) => { g.setAttribute('opacity', Math.min(1, t * 2).toFixed(2)); g.setAttribute('transform', `translate(${x} ${(y - 260 * (1 - e)).toFixed(1)})`); });
      if (k === 'cai') st.later(1100, () => { st.floatText('財神爺回來了！', 180, 92, '#FFE08A'); st.burst('coin', 180, 200, 18); });
    }));
    st.later(4200, () => o.done('眾神回到人間，財神爺也到了，金光灑滿供桌。新的一年，請神明繼續保佑、財源滾滾。'));
  }
  st.buttons([{ label: '幫我擺好', on: () => { ITEMS.forEach(([k], i) => { if (!filled.includes(i)) putOn(st.$('#it-' + k), i); }); filled = [0, 1, 2, 3]; st.progress(4, 4); welcome(); } }]);
}

// 初五：開工放鞭炮，迎財神
function kaigong(st, o, next) {
  const prog = next ? () => {} : (...a) => st.progress(...a);
  const X = 250, TOP = 70, SEG = 15, FUSE = [X, TOP + SEG * 26 + 18], REST = [90, 520];
  // 有鞭炮串圖：整串一張圖，從下面一節一節剪掉（圖裡炮身在 23%～93%，最下面是引信）
  const FC = hasArt('cj-firecracker'), FC_TOP = 12, FC_H = FUSE[1] + 4 - FC_TOP, FC_W = FC_H * 160 / 985;
  let phase = 'light', pos = [...REST], heat = 0, popped = 0;
  st.set(`${backdrop('chunjie-kaigong', hasArt('cj-kaigong-sign') ? { wall: ['#F6D2A4', '#E8AC72'], table: 520, extra: `<image href="${artUrl('cj-kaigong-sign')}" x="34" y="76" width="132" height="177"/>`, over: hasArt('bg-chunjie-kaigong') ? `<image href="${artUrl('cj-kaigong-sign')}" x="41" y="89" width="118" height="158"/>` : '' } : { wall: ['#F6D2A4', '#E8AC72'], table: 520, extra: `<rect x="40" y="90" width="120" height="160" rx="6" fill="#E0443E"/><text x="100" y="160" text-anchor="middle" class="fest-sign">開工</text><text x="100" y="215" text-anchor="middle" class="fest-sign">大吉</text>`, over: `<text x="100" y="160" text-anchor="middle" class="fest-sign">開工</text><text x="100" y="215" text-anchor="middle" class="fest-sign">大吉</text>` })}
    ${FC ? '' : `<line x1="${X}" y1="0" x2="${X}" y2="${FUSE[1]}" stroke="#5A3018" stroke-width="2"/>`}
    ${FC ? `<defs><clipPath id="fcClip"><rect id="fcRect" x="${X - 60}" y="0" width="120" height="${FC_TOP + FC_H}"/></clipPath></defs><image href="${artUrl('cj-firecracker')}" x="${X - FC_W / 2}" y="${FC_TOP}" width="${FC_W}" height="${FC_H}" clip-path="url(#fcClip)"/>${Array.from({ length: SEG }, (_, i) => `<g id="seg${i}"></g>`).join('')}` : `
    ${Array.from({ length: SEG }, (_, i) => `<g id="seg${i}" transform="translate(${X} ${TOP + i * 26})"><rect x="-22" y="0" width="18" height="24" rx="4" fill="#E0443E" stroke="#9A2420" stroke-width="1.4" transform="rotate(-25 -13 12)"/><rect x="4" y="0" width="18" height="24" rx="4" fill="#E0443E" stroke="#9A2420" stroke-width="1.4" transform="rotate(25 13 12)"/></g>`).join('')}`}
    <circle cx="${FUSE[0]}" cy="${FUSE[1]}" r="16" fill="none" stroke="#FFE08A" stroke-width="2" stroke-dasharray="4 4" id="fuseRing"/>
    <g id="lighter" class="fest-hit" filter="url(#fToy)"><g id="flame" style="display:none"><circle cy="-4" r="12" fill="url(#fGlow)"/><path d="M0 -15 C6 -8 6 -1 0 1 C-6 -1 -6 -8 0 -15 Z" fill="#FF9A3A"/></g><image href="${lighterUrl}" x="-57" y="-1.5" width="60" height="60"/></g>`);
  const lt = st.$('#lighter'); place(lt, ...REST);
  prog(0, 2);
  st.say('初五開工、迎財神！按住打火機，把火靠近鞭炮最下面的<b>引信</b>，停一下就會點著。', 'temple');
  st.hold(lt, {
    magnet: () => (phase === 'light' ? [...FUSE, 44] : null),
    onStart() { if (phase === 'light') { st.$('#flame').style.display = ''; st.zoom(X - 30, FUSE[1] + 40, 230); } },
    onMove(x, y) {
      if (phase !== 'light') return; pos = [x, y]; place(lt, x, y);
      if (D(pos, FUSE) < 14) { heat += 1 / 30; if (Math.random() < .4) st.emit('spark', ...FUSE, { speed: 30, life: .4 }); if (heat > .6) fire(); } else heat = Math.max(0, heat - .05);
    },
    onUp() { st.$('#flame').style.display = 'none'; if (phase === 'light') { flyTo(st, lt, pos, REST, 300); st.reset(); } },
  });
  // 手指停著不動也要能點著
  const keep = () => { if (phase !== 'light') return; if (D(pos, FUSE) < 14 && st.$('#flame').style.display === '') { heat += .05; if (heat > .6) fire(); } st.later(50, keep); };
  keep();
  let dud = Math.random() < .2;
  function fire() {
    if (phase !== 'light') return;
    if (dud) { dud = false; heat = 0; st.sfx.pop(); st.floatText('啞炮！再點一次', 180, 300, '#FFB0A0'); st.say('引信沒點著，是<b>啞炮</b>！再靠近點一次。', 'temple'); return; }
    phase = 'pop'; st.buttons([]);
    st.$('#flame').style.display = 'none'; flyTo(st, lt, pos, REST, 300); st.$('#fuseRing').setAttribute('opacity', '0');
    st.reset(); prog(1, 2);
    const bang = () => {
      const i = SEG - 1 - popped; if (i < 0) { done(); return; }
      const y = TOP + i * 26 + 12;
      st.$('#seg' + i).setAttribute('opacity', '0');
      if (FC) st.$('#fcRect').setAttribute('height', (FC_TOP + FC_H * (.23 + .7 * i / SEG)).toFixed(1));
      st.burst('star', X, y, 6, { color: '#FFE08A', speed: 70, life: .4 });
      st.burst('paper', X, y, 5, () => ({ vx: rand(-90, 90), vy: rand(-80, 0), g: 200, life: 1.4, color: '#E0443E' }));
      st.emit('smoke', X, y, { vy: -14, vx: rand(-10, 10), life: 1.6, s0: .8, s1: 2.2, fade: true });
      st.sfx.knock(); st.sfx.buzz?.(15);
      st.world.setAttribute('transform', `translate(${rand(-3, 3)} ${rand(-3, 3)})`);
      popped++; st.later(110, bang);
    };
    bang();
  }
  function done() {
    st.world.setAttribute('transform', '');
    if (next) { st.sfx.chime(); st.floatText('點著了！', 180, 300, '#FFE08A'); st.later(1200, () => playItem('bianpao', st, o, () => next())); return; }
    st.progress(2, 2); st.sfx.chime();
    st.floatText('開工大吉', 180, 300, '#FFE08A');
    o.done('劈哩啪啦！開工大吉，財神爺聽到鞭炮聲就會來。要不要順便去財神殿拜一下？');
    st.later(50, () => st.buttons([{ label: '去財神殿迎財神', primary: true, on: () => o.goHall('cai') }, { label: '回到殿裡', on: () => o.goHall(null) }]));
  }
  st.buttons([{ label: '幫我點', on: () => { pos = [...FUSE]; place(lt, ...FUSE); fire(); } }]);
}

export const GAMES = { dongzhi, songshen, chuxi, chunjie };

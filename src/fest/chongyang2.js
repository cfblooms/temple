// 重陽前半場：陪阿嬤登高（固定）→ 隨機一關：敬老禮物猜心 或 九降風箏（原本的風箏）
import { xr } from '../mini/index.js';
import { art, hasArt, artUrl, clamp, rand, pick, place } from './core.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function nextPick(key, pool) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const rest = pool.filter((p) => p !== last), ch = pick(rest.length ? rest : pool);
  try { localStorage.setItem(key, ch); } catch { /* 無痕模式 */ }
  return ch;
}
const bg = () => (hasArt('cy-trail') ? `<image href="${artUrl('cy-trail')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : '<rect width="360" height="645" fill="#CFE8F0"/><rect y="400" width="360" height="245" fill="#7AB35A"/>');
const tip = (t) => `<text id="tip" x="180" y="624" text-anchor="middle" class="fest-tip">${t}</text>`;

/* ---------- A：陪阿嬤登高（固定）：按住走、放開歇，體力用完要休息，太陽下山前要到涼亭 ---------- */
function climb(st, o, next) {
  const P = [[570, 1960], [560, 1700], [860, 1500], [640, 1360], [700, 1260], [722, 1225]].map(([x, y]) => [x * 360 / 1125, y * 645 / 2000]);
  const segLen = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), TOT = segLen.reduce((a, b) => a + b, 0);
  let d = 0, stamina = 100, walking = false, winded = false, over = false, t = 0, rests = 0;
  const SUN = 42; // 秒
  const ama = o.chars?.byId?.('ama'), face = ama?.head || ama?.face;
  const at = (dist) => { let r = dist; for (let i = 0; i < segLen.length; i++) { if (r <= segLen[i]) { const k = r / segLen[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } r -= segLen[i]; } return P[P.length - 1]; };
  st.progress(0, 6);
  st.set(`${bg()}<rect id="dusk" width="360" height="645" fill="#FF8A3A" opacity="0" pointer-events="none"/>
    <g id="am"><ellipse cy="2" rx="22" ry="5" fill="#000" opacity=".3"/>${hasArt('cy-ama-walk') ? `<g transform="translate(0 -56)">${['back', 'walk', 'rest', 'cheer'].filter((k) => hasArt('cy-ama-' + k)).map((k, _, all) => `<g class="amp" data-p="${k}" style="display:${k === (all.includes('back') ? 'back' : 'walk') ? 'inline' : 'none'}">${art('cy-ama-' + k, 80, 112, '')}</g>`).join('')}</g>` : `<path d="M-6 -62 L-13 -6 L13 -6 L6 -62Z" fill="#8A9CC8" stroke="#5A6A98" stroke-width="2"/><path d="M-8 -6v-8M8 -6v-8" stroke="#5A3A20" stroke-width="5" stroke-linecap="round"/><path d="M22 -48 V2" stroke="#7A4A22" stroke-width="3.5" stroke-linecap="round"/><path d="M22 -48 q5 -6 10 0" fill="none" stroke="#7A4A22" stroke-width="3.5" stroke-linecap="round"/>${face ? `<image href="${face}" x="-28" y="-122" width="56" height="66" preserveAspectRatio="xMidYMax meet"/>` : '<circle cy="-78" r="22" fill="#FFE0B8"/>'}`}</g>
    <g transform="translate(180 130)"><rect x="-100" y="-14" width="200" height="12" rx="6" fill="#3A2A1A" opacity=".7"/><rect id="sb" x="-98" y="-12" width="196" height="8" rx="4" fill="#9AE06A"/><text y="-22" text-anchor="middle" class="fest-small" fill="#FFF" stroke="#3A1A08" stroke-width="3" paint-order="stroke">阿嬤的體力</text></g>
    <g transform="translate(180 175)"><rect x="-100" y="-10" width="200" height="8" rx="4" fill="#3A2A1A" opacity=".7"/><circle id="sun" cx="-96" cy="-6" r="9" fill="#FFD84A"/><text x="104" y="2" class="fest-small" fill="#FFF" stroke="#3A1A08" stroke-width="3" paint-order="stroke">日落</text></g>
    ${tip('按住畫面陪阿嬤往上走，放開就休息')}`);
  st.say('九月初九<b>重陽登高</b>，也是敬老節，今天陪<b>阿嬤</b>爬山。<b>按住畫面</b>牽阿嬤往上走，<b>放開</b>讓她喘口氣；體力用完她會走不動。要在<b>日落前</b>到山頂的涼亭！', 'temple');
  const am = st.$('#am'), sb = st.$('#sb'), dusk = st.$('#dusk'), sun = st.$('#sun');
  // 阿嬤的姿勢：走路 / 喘氣歇腳（體力用完、停下來看風景）/ 到涼亭歡呼；沒有那張圖就維持走路
  const WALK = hasArt('cy-ama-back') ? 'back' : 'walk'; // 山路往深處延伸：往上走時用背影
  let pose = WALK;
  const setPose = (p) => { if (p === pose || !am.querySelector(`.amp[data-p="${p}"]`)) return; pose = p; am.querySelectorAll('.amp').forEach((el) => { el.style.display = el.dataset.p === p ? 'inline' : 'none'; }); };
  st.touch({ down() { walking = true; }, up() { walking = false; } });
  st.buttons([{ label: '按住牽阿嬤（點一下走一步）', on: () => { d = Math.min(TOT, d + TOT * .06); stamina = Math.max(0, stamina - 5); } }]);
  const stops = [TOT * rand(.3, .45), TOT * rand(.6, .75)]; let stopped = 0, stopT = 0;
  // 落葉：路上會有 3 片落葉掉到阿嬤面前，要點掉；沒點掉阿嬤會滑一下，體力少 15
  const leafAt = [TOT * rand(.12, .22), TOT * rand(.48, .58), TOT * rand(.82, .9)]; let leafN = 0;
  function leaf() {
    const [lx, ly] = at(d), x = clamp(lx + rand(-40, 40), 30, 330), y = ly - 80; let hit = false;
    const g = st.add(`<g class="fest-hit" data-nograb transform="translate(${x} ${y})"><circle r="34" fill="#000" opacity="0"/><path d="M0-18C16-10 16 10 0 18C-16 10-16-10 0-18Z" fill="#D8742A" stroke="#7A3A10" stroke-width="2"/><path d="M0-14V16" stroke="#7A3A10" stroke-width="1.5"/></g>`);
    st.floatText('落葉！點掉', x, y - 34, '#FFE29A');
    g.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (hit) return; hit = true; st.sfx.pop(); st.burst('spark', x, y, 6, { color: '#D8742A' }); g.remove(); });
    st.tween(1900, (k) => place(g, x, y + k * 70), () => { if (!hit) { g.remove(); stamina = Math.max(0, stamina - 15); st.floatText('阿嬤差點滑一下', x, y + 80, '#FFB0A0'); } });
  }
  let last = performance.now();
  const loop = (now) => {
    if (!st.alive || over) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (stopT > 0) { stopT -= dt; walking = false; if (stopT <= 0) st.say('看夠了，繼續走吧。', 'temple'); } else if (stopped < 2 && d >= stops[stopped]) { stopped++; stopT = 1.6; st.floatText('阿嬤：「風景真好～」', 180, 230, '#FFE29A'); st.say('阿嬤停下來看風景，<b>先等她一下</b>，不要硬拉。', 'temple'); }
    if (leafN < 3 && d >= leafAt[leafN]) { leafN++; leaf(); }
    if (walking && !winded && stopT <= 0) { d = Math.min(TOT, d + TOT / 16 * dt); stamina = Math.max(0, stamina - 15 * dt); if (stamina <= 0) { winded = true; st.floatText('阿嬤：「喘…喘一下」', 180, 230, '#FFB0A0'); } } else { stamina = Math.min(100, stamina + (walking ? (winded ? 10 : 0) : 24) * dt); if (winded && stamina > 35) winded = false; }
    setPose(winded || stopT > 0 ? 'rest' : WALK);
    const [x, y] = at(d); place(am, x, y, .8 + (1 - y / 645) * -.2); sb.setAttribute('width', (stamina * 1.96).toFixed(1)); sb.setAttribute('fill', stamina > 40 ? '#9AE06A' : stamina > 15 ? '#F3C64A' : '#E0443E');
    sun.setAttribute('cx', (-96 + clamp(t / SUN, 0, 1) * 192).toFixed(1)); dusk.setAttribute('opacity', (clamp(t / SUN, 0, 1) * .45).toFixed(2));
    st.progress(Math.floor(d / TOT * 5), 6);
    if (d >= TOT - 1) { over = true; setPose('cheer'); st.buttons([]); st.progress(5, 6); st.sfx.chime?.(); st.burst('star', x, y - 30, 20); st.floatText('登頂！', 180, 230, '#FFE29A'); st.say(t < SUN * .7 ? '到涼亭了！太陽還高高的，阿嬤笑得好開心。' : '趕在日落前到涼亭了，阿嬤說夕陽真漂亮！', 'temple'); st.later(1800, () => next(t < SUN * .7 ? '陪阿嬤輕輕鬆鬆登上山頂涼亭。' : '趕在日落前陪阿嬤登頂，看了好美的夕陽。')); return; }
    if (t > SUN) { over = true; st.buttons([]); st.say('天黑了，阿嬤說：「我們慢慢走下山就好，明天再來。」', 'temple'); st.later(1800, () => next('日落了沒爬到山頂，不過陪阿嬤走這一趟就是孝心。')); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- B：敬老禮物猜心：聽長輩的碎念，猜他想要什麼 ---------- */
const GIFT = [
  { id: 'glasses', name: '老花眼鏡', w: 110, h: 43, clues: ['「最近報紙的字都變好小…」', '「這個藥瓶的字我看不清楚。」'] },
  { id: 'massage', name: '按摩椅', w: 95, h: 100, clues: ['「腰痠背痛，晚上睡不好…」', '「站久了腿好酸喔。」'] },
  { id: 'scooter', name: '小綿羊機車', w: 120, h: 97, clues: ['「去市場好遠，走得好累…」', '「想去找老朋友，可是腳走不動。」'] },
];
function gifts(st, o, next) {
  const WHO = shuffle([['阿嬤', 'ama'], ['阿公', hasArt('cy-agong') ? 'agong' : 'farmer'], ['外婆', 'ama'], ['外公', 'pilgrim']]).slice(0, 3), order = shuffle(GIFT); let i = 0, ok = 0;
  st.progress(3, 6);
  const round = () => {
    const g = order[i], [who, cid] = WHO[i], pic = o.chars?.byId?.(cid), pimg = pic?.head || pic?.face, full = [{ ama: 'cy-ama-rest', agong: 'cy-agong', pilgrim: 'cj-guest-pilgrim' }[cid]].find((k) => k && hasArt(k)), opts = shuffle(GIFT), clue = pick(g.clues);
    st.set(`${bg()}<rect width="360" height="645" fill="#FFF8E8" opacity=".55"/><g transform="translate(180 190)">${full ? `<ellipse cy="50" rx="40" ry="8" fill="#000" opacity=".22"/><image href="${artUrl(full)}" x="-70" y="-110" width="140" height="162" preserveAspectRatio="xMidYMax meet"/>` : `<defs><clipPath id="pcl"><circle r="54"/></clipPath></defs><circle r="58" fill="#FFE8C8" stroke="#8A5430" stroke-width="4"/>${pimg ? `<image href="${pimg}" x="-58" y="-62" width="116" height="138" preserveAspectRatio="xMidYMin slice" clip-path="url(#pcl)"/>` : '<circle r="30" fill="#FFE0B8"/>'}`}<rect x="-130" y="62" width="260" height="46" rx="12" fill="#FFF" stroke="#8A5430" stroke-width="2"/><text y="90" text-anchor="middle" class="fest-small" fill="#5A2A10">${who}：${clue}</text></g>
      ${opts.map((x, k) => `<g class="fest-hit" data-g="${x.id}" transform="translate(${60 + k * 120} 430)"><rect x="-54" y="-70" width="108" height="130" rx="14" fill="#FFF" opacity=".85" stroke="#C9A98A" stroke-width="2"/><g transform="translate(0 -14)">${art('cy-' + x.id, x.w * .8, x.h * .8, '')}</g><text y="48" text-anchor="middle" class="fest-small" fill="#5A2A10">${x.name}</text></g>`).join('')}
      ${tip(`第 ${i + 1} 位 / 共 3 位`)}`);
    st.say(`敬老送禮要<b>送到心坎裡</b>。聽聽${who}說了什麼，猜他最需要哪一個。`, 'temple'); st.buttons([]);
    st.world.querySelectorAll('[data-g]').forEach((el) => el.addEventListener('click', () => {
      if (st.world.dataset.lock) return; st.world.dataset.lock = '1';
      if (el.dataset.g === g.id) { ok++; st.sfx.chime?.(); st.burst('heart', 180, 200, 10); st.floatText('剛剛好！', 180, 120, '#C8382E'); st.say(`${who}笑得眼睛瞇起來：「你怎麼知道我想要這個！」`, 'temple'); }
      else { st.sfx.pop(); st.floatText('不太對', 180, 120, '#8A5430'); st.say(`${who}說：「謝謝你的心意…不過我其實想要${g.name}。」`, 'temple'); }
      st.later(1500, () => { delete st.world.dataset.lock; if (++i < 3) round(); else { st.progress(6, 6); next(ok === 3 ? '三位長輩的心思都猜中，送禮送到心坎裡！' : `猜中 ${ok} 位長輩的心思，下次多聽他們碎念就知道了。`); } });
    }));
  };
  round();
}

// finishText(text)：做完直接結束；runKite(pre)：接原本的風箏
export function chongyangBefore(st, o, runKite, finishText) {
  climb(st, o, (t1) => {
    const which = nextPick('fest-chongyang-extra', ['gifts', 'kite']);
    if (which === 'kite') runKite(t1); else gifts(st, o, (t2) => finishText(`${t1}${t2}`));
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
climb = xr('cyclimb', climb);

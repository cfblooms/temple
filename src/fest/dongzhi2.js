// 冬至後半場：全家點湯圓（固定）→ 湯圓黏門窗 或 薑母鴨進補控火（每次隨機一個，避開上一次）
import { xr } from '../mini/index.js';
import { art, hasArt, clamp, rand, pick, place } from './core.js';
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
// 家人：名字、站姿圖（平常／開心／等太久）、口頭禪、耐心（秒）。
// 有 dz-cust-<id>-wait|happy|pout（冬至穿家居冬衣、拿空碗）就自動換上，沒有先用現有的全身站姿。
const WHO_ALL = [
  ['阿嬤', 'ama', ['cy-ama-walk', 'cy-ama-cheer', 'cy-ama-rest'], '牙齒不好，要軟軟的', 9],
  ['小孩', 'kid', ['cj-guest-kid'], '我要我要！', 5],
  ['阿公', 'agong', ['cj-guest-agong'], '給我來一碗', 8],
  ['媽媽', 'mama', ['cj-guest-mama'], '我想吃', 7],
  ['爸爸', 'dad', ['cj-guest-dad'], '趕快幫我拿', 5],
  ['姊姊', 'shades', ['dz-cust-shades-wait'], '我要拍照打卡！', 7], // 墨鏡女孩
];
const MOOD = ['wait', 'happy', 'pout'];
function diandang(st, o, next) {
  // 三位家人：第三位點「兩顆」（組合）；耐心條跑完就嘟嘴；前半段就端對 → 被誇獎（讚）
  const WHO = shuffle(WHO_ALL).slice(0, 3);
  const grid = SHAPE.flatMap(([s]) => COLOR.map(([c]) => [s, c]));
  const nm = ([s, c]) => `${COLOR.find((x) => x[0] === c)[1]}${SHAPE.find((x) => x[0] === s)[1]}`;
  let i = 0, ok = 0, likes = 0;
  st.progress(0, 5);
  const CX = 92, FEET = 372, H = 236, TABLE = 292; // 家人站在桌子後面：桌面以下被桌子擋住（裁掉），不會站在檯面上
  const round = () => {
    const [who, cid, pics, pre, pat] = WHO[i], combo = i === 2;
    const want = shuffle(grid).slice(0, combo ? 2 : 1), got = [];
    const cells = shuffle(grid);
    // 某個表情還沒生：同一人有 wait 就先用 wait（衣服才不會突然換掉），再沒有才用舊站姿
    const pic = (k) => { const key = [`dz-cust-${cid}-${MOOD[k]}`, `dz-cust-${cid}-wait`].find(hasArt) || pics[Math.min(k, pics.length - 1)]; return art(key, H * .62, H, ''); };
    st.set(`${room()}
      <clipPath id="dzCustClip"><rect x="-40" y="0" width="440" height="${TABLE}"/></clipPath>
      <g clip-path="url(#dzCustClip)"><g id="cust" transform="translate(${CX + 260} ${FEET})"><g id="custImg" transform="translate(0 ${-H / 2})">${pic(0)}</g></g></g>
      <g transform="translate(250 150)">
        <path d="M-92 -56h184a12 12 0 0 1 12 12v84a12 12 0 0 1-12 12h-150l-30 16 8-16h-12a12 12 0 0 1-12-12v-84a12 12 0 0 1 12-12z" fill="#FFF8E8" stroke="#8A5430" stroke-width="2.5"/>
        <text y="-32" text-anchor="middle" class="fest-small" fill="#5A2A10">${who}：「${pre}」</text>
        ${want.map((w, k) => `<g id="want${k}" transform="translate(${want.length === 1 ? 0 : k * 72 - 36} 8)">${art(`dz-s-${w[0]}-${w[1]}`, 54, 54, '')}<text y="38" text-anchor="middle" class="fest-small" fill="#5A2A10" style="font-size:12px">${nm(w)}</text></g>`).join('')}
        <rect x="-90" y="58" width="180" height="9" rx="4.5" fill="#4A2A1A" opacity=".55"/><rect id="pat" x="-90" y="58" width="180" height="9" rx="4.5" fill="#5AB04A"/>
      </g>
      ${cells.map(([sh, co], k) => `<g class="fest-hit" data-s="${sh}" data-c="${co}" transform="translate(${70 + (k % 3) * 110} ${340 + Math.floor(k / 3) * 120})">${art(`dz-s-${sh}-${co}`, 92, 92, `<circle r="34" fill="${co === 'w' ? '#FFF8EC' : '#F7B6C0'}" stroke="#C9A98A" stroke-width="2"/><text y="10" text-anchor="middle" font-size="30">${SHAPE.find((x) => x[0] === sh)[2]}</text>`)}</g>`).join('')}
      ${tip(`第 ${i + 1} 位 / 共 3 位${combo ? '　這位要兩顆！' : ''}　讚 ${likes}`)}`);
    st.say(i === 0 ? `冬至全家吃湯圓，大家輪流來點！頭上有<b>耐心條</b>，在它變黃之前端對，就會被<b>誇獎</b>。<b>${who}</b>來了！`
      : combo ? `最後一位<b>${who}</b>一次點<b>兩顆</b>，兩顆都要點到！` : `下一位，<b>${who}</b>${pat <= 5 ? '是急性子，動作要快！' : '慢慢來，不急。'}`, 'temple');
    st.buttons([]);
    const cust = st.$('#cust'), img = st.$('#custImg'), bar = st.$('#pat');
    // 走進來
    st.tween(420, (k, e) => place(cust, CX + 260 * (1 - e), FEET - Math.abs(Math.sin(k * Math.PI * 3)) * 8));
    const t0 = performance.now() + 420; let done = false;
    const face = (k) => { img.innerHTML = pic(k); };
    const leave = (msg) => {
      done = true;
      st.later(1100, () => st.tween(420, (k, e) => place(cust, CX - 220 * e, FEET - Math.abs(Math.sin(k * Math.PI * 3)) * 8), () => {
        if (++i < 3) round(); else next(msg());
      }));
    };
    const tick = (now) => {
      if (!st.alive || done) return;
      const left = clamp(1 - (now - t0) / 1000 / pat, 0, 1);
      bar.setAttribute('width', (180 * left).toFixed(1));
      bar.setAttribute('fill', left > .5 ? '#5AB04A' : left > .22 ? '#E8B83A' : '#D9483B');
      if (left < .22) place(img, Math.sin(now / 40) * 2.5, -H / 2); // 等不及，抖腳
      if (left <= 0) {
        face(2); place(img, 0, -H / 2); st.sfx.pop();
        st.floatText('等太久了啦～', CX, 90, '#FFB0A0');
        st.say(`${who}嘟著嘴：「好慢喔～」下一位快一點！`, 'temple');
        leave(endMsg); return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    st.world.querySelectorAll('[data-s]').forEach((g) => g.addEventListener('click', () => {
      if (done) return;
      const k = want.findIndex((w, j) => !got.includes(j) && w[0] === g.dataset.s && w[1] === g.dataset.c);
      if (k < 0) {
        done = true; face(2); st.sfx.pop(); st.floatText('不是這個～', CX, 90, '#FFB0A0');
        st.tween(300, (q) => place(img, Math.sin(q * Math.PI * 6) * 5, -H / 2));
        st.say(`${who}歪著頭：「我要的是${want.map(nm).join('和')}啦。」不過還是吃掉了。`, 'temple');
        leave(endMsg); return;
      }
      got.push(k); st.sfx.pop();
      const [gx, gy] = g.getAttribute('transform').match(/[-\d.]+/g).map(Number);
      st.burst('spark', gx, gy, 8, { color: '#FFFFFF' });
      st.$('#want' + k).setAttribute('opacity', '.35');
      st.$('#want' + k).insertAdjacentHTML('beforeend', '<path d="M-12 0l8 9 16-18" fill="none" stroke="#3E9A3A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
      if (got.length < want.length) return;
      // 全部端對
      const fast = clamp(1 - (performance.now() - t0) / 1000 / pat, 0, 1) > .5;
      ok++; if (fast) likes++;
      face(1); st.sfx.chime(); st.burst('heart', CX, FEET - H - 6, 10);
      st.tween(420, (q) => place(img, 0, -H / 2 - Math.abs(Math.sin(q * Math.PI * 2)) * 14));
      st.floatText(fast ? '好快！讚 +1' : '剛剛好！', CX, 90, '#FFE29A');
      if (fast) st.burst('star', CX + 40, FEET - H * .6, 10, { color: '#FFE29A' });
      st.say(fast ? `${who}笑得好開心：「這麼快！你最貼心了～」` : `${who}：「就是這個！」`, 'temple');
      leave(endMsg);
    }));
  };
  const endMsg = () => (ok === 3 ? `三位家人全部端對${likes ? `，被誇了 ${likes} 次` : ''}，大家都說你手腳俐落！`
    : `湯圓都端出去了，端對 ${ok} 位${likes ? `、被誇了 ${likes} 次` : ''}。`);
  round();
}

/* ---------- B：湯圓黏門窗（驅邪）：點發亮的地方把湯圓黏上去 ---------- */
function sticky(st, o, next) {
  // 有 bg-dongzhi-door（老家門口與灶腳）就把發亮點對到圖裡真的門窗米缸上，只留小名牌；沒有就用廚房背景＋虛線框。
  const door = hasArt('bg-dongzhi-door');
  const SPOTS = door
    ? [[128, 192, '窗戶'], [296, 236, '大門'], [182, 272, '米缸'], [56, 396, '灶'], [282, 388, '門閂'], [72, 133, '窗花']]
    : [[70, 300, '窗戶'], [290, 300, '大門'], [180, 250, '米缸'], [70, 470, '灶'], [290, 470, '門閂'], [180, 420, '窗花']];
  const seq = shuffle(SPOTS).slice(0, 4); let i = 0, hit = 0;
  st.progress(3, 5);
  const bg = door ? `<g transform="translate(180 322.5)">${art('bg-dongzhi-door', 360, 645, '')}</g><text x="180" y="52" text-anchor="middle" class="fest-sign">冬至</text>` : room();
  const spot = ([x, y, n]) => (door
    ? `<g transform="translate(${x} ${y + 34})"><rect x="-22" y="-11" width="44" height="22" rx="11" fill="#5A2A10" opacity=".55"/><text y="5" text-anchor="middle" class="fest-small" fill="#FFF4D8" style="font-size:13px">${n}</text></g>`
    : `<g transform="translate(${x} ${y})"><rect x="-44" y="-30" width="88" height="60" rx="8" fill="#7A3A20" opacity=".45" stroke="#FFE29A" stroke-width="2" stroke-dasharray="6 5"/><text y="6" text-anchor="middle" class="fest-small" fill="#FFF4D8">${n}</text></g>`);
  st.set(`${bg}<g id="spots">${SPOTS.map(spot).join('')}</g>
    <g id="mark" style="display:none"><circle r="46" fill="url(#fGlow)"/></g><g id="stuck"></g><text id="tip" x="180" y="584" text-anchor="middle" class="fest-tip">點發亮的地方，把湯圓黏上去</text>`);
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
  const POT = [180, 380]; const RECIPE = ['ginger', 'oil', 'meat', 'wine']; let added = 0, mistakes = 0, heat = .3, hold = false, t = 0, inZone = 0, phase = 'add';
  st.progress(3, 5);
  st.set(`${room()}
    <g transform="translate(${POT[0]} ${POT[1]})">${art('dz-jmy-pot', 250, 200, '<ellipse rx="100" ry="50" fill="#5A3A28"/>')}</g>
    ${ITEMS.map(([id, n, [x, y]]) => `<g class="fest-hit" data-i="${id}" transform="translate(${x} ${y})">${art('dz-jmy-' + id, 62, 62, '')}<text y="46" text-anchor="middle" class="fest-small" fill="#FFF4D8" stroke="#5A2A10" stroke-width="3" paint-order="stroke">${n}</text></g>`).join('')}
    <g id="gauge" style="display:none" transform="translate(180 540)"><rect x="-110" y="-10" width="220" height="20" rx="10" fill="#4A2A1A"/><rect x="-26" y="-10" width="52" height="20" fill="#5AB04A" opacity=".85"/><circle id="ndl" r="11" fill="#FFE29A" stroke="#7A3A20" stroke-width="3"/></g>
    ${tip('點一下食材放進鍋子')}`);
  st.say('冬天進補吃<b>薑母鴨</b>！先炒香<b>薑片、麻油</b>，再下鴨肉，最後沿鍋邊嗆<b>米酒</b>。下對順序，香氣會一層一層出來。', 'temple');
  const clicks = new Set();
  st.world.querySelectorAll('[data-i]').forEach((g) => g.addEventListener('click', () => {
    if (phase !== 'add' || clicks.has(g.dataset.i)) return;
    const expected = RECIPE[added];
    if (g.dataset.i !== expected) { mistakes++; st.sfx.knock?.(); st.floatText(`先放${ITEMS.find((a) => a[0] === expected)[1]}`, 180, 300, '#FFD0B0'); st.say(`這一步先別急，薑母鴨要先放<b>${ITEMS.find((a) => a[0] === expected)[1]}</b>，香氣才會炒出來。`, 'temple'); return; }
    clicks.add(g.dataset.i); added++; st.sfx.pop();
    st.tween(400, (k, e) => { const [x, y] = ITEMS.find((a) => a[0] === g.dataset.i)[2]; place(g, x + (POT[0] - x) * e, y + (POT[1] - 40 - y) * e - Math.sin(k * Math.PI) * 40, 1 - e * .4); g.setAttribute('opacity', 1 - e * .6); }, () => { g.style.display = 'none'; });
    st.burst('spark', POT[0], POT[1] - 20, 6, { color: '#FFD08A' });
    if (added >= 4) st.later(600, fire);
  }));
  st.buttons([{ label: '照順序幫我放', on: () => RECIPE.forEach((id, i) => st.later(i * 450, () => st.$(`[data-i="${id}"]`)?.dispatchEvent(new Event('click')))) }]);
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
      if (inZone >= 6) { phase = 'end'; st.sfx.chime(); st.burst('star', POT[0], POT[1] - 30, 20); st.floatText('香噴噴！', 180, 280, '#FFE29A'); st.say('鴨肉燉得又香又嫩，一家人喝了暖呼呼。', 'temple'); st.later(1600, () => { st.progress(4, 5); next('薑母鴨火候剛剛好，全家吃得暖呼呼！', { tag: mistakes ? `薑母鴨・火候完成（失誤 ${mistakes} 次）` : '薑母鴨・順序與火候都掌握', text: `薑片、麻油、鴨肉、米酒依序下鍋，火候維持 ${mistakes ? `有 ${mistakes} 次提醒後` : '順利'}完成。` }); }); return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    st.buttons([{ label: '幫我顧火', on: () => { phase = 'end'; st.later(500, () => next('薑母鴨燉好了，全家吃得暖呼呼！', { tag: `薑母鴨・火候完成（失誤 ${mistakes} 次）`, text: `食材依序下鍋，但火候由香客請人協助完成。` })); } }]);
  }
}

export function dongzhiAfter(st, o, finish) {
  diandang(st, o, (t1) => {
    const which = nextPick('fest-dongzhi-extra', ['sticky', 'jmy']);
    (which === 'sticky' ? sticky : jiangmuya)(st, o, (t2, memory) => { st.progress(5, 5); finish(`${t1}${t2}`, memory); });
  });
}

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
sticky = xr('dzsticky', sticky);

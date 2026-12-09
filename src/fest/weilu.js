// 除夕圍爐：夾菜給全家（固定）→ 轉圓桌說吉祥話 或 火鍋撈錢餃（每次隨機一個）→ 回 games-1 拉長年菜（固定）
// 場景都畫在 bg-chuxi-dinner 的圓桌上：轉盤中心 (180, 388)，後排椅子在 y≈320
import { sitArt, clamp, rand, pick, place } from './core.js';

const BZ = import.meta.glob('../assets/bz/*.webp', { eager: true, import: 'default' });
const dish = (k) => BZ[`../assets/bz/${k}.webp`];
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const NS = 'http://www.w3.org/2000/svg';
function flyTo(st, el, from, to, ms, s0 = 1, s1 = 1, done) {
  st.tween(ms, (k, e) => place(el, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(k * Math.PI) * 24, s0 + (s1 - s0) * e), done);
}
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const SEATS = [[48, 292], [132, 270], [228, 270], [312, 292]];
const HEAD = 70, HEAD_H = HEAD * 620 / 520;
const bowlCode = (w, h) => `<ellipse cy="${-h * .18}" rx="${w * .5}" ry="${h * .16}" fill="#F3C9A8"/>
  <path d="M${-w * .5} ${-h * .18}C${-w * .45} ${h * .38} ${w * .45} ${h * .38} ${w * .5} ${-h * .18}Z" fill="#FFFFFF" stroke="#D9C2AA" stroke-width="2"/>`;
const chopsticks = `<path d="M-4 2 L-13 -96 M4 2 L13 -96" stroke="#C8382E" stroke-width="5.5" stroke-linecap="round"/><path d="M-11.9 -84 L-13 -96 M11.9 -84 L13 -96" stroke="#F3C64A" stroke-width="6" stroke-linecap="round"/>`;
const envelope = `<rect x="-9" y="-12" width="18" height="24" rx="2.5" fill="#D8352E" stroke="#F3C64A" stroke-width="1.5"/><path d="M-9 -6 L0 0 L9 -6" fill="none" stroke="#F3C64A" stroke-width="1.2"/><text y="8" text-anchor="middle" class="cx-hb">福</text>`;

// 對話泡泡（兩行字）
function bubble(x, y, lines, { w = 0, tone = '' } = {}) {
  w = w || Math.max(86, Math.max(...lines.map((l) => [...l].length)) * 12 + 18);
  const h = lines.length > 1 ? 40 : 26, bx = clamp(x, w / 2 + 22, 338 - w / 2); // 手機會裁掉左右兩邊，泡泡往內收，尾巴還是指著人
  return `<g class="cx-bubble ${tone}"><rect x="${bx - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10"/>
    <path d="M${x - 6} ${y + h / 2 - 1} L${x} ${y + h / 2 + 9} L${x + 6} ${y + h / 2 - 1}Z"/>
    ${lines.map((l, i) => `<text x="${bx}" y="${y - (lines.length - 1) * 7 + i * 14 + 4}" text-anchor="middle">${l}</text>`).join('')}</g>`;
}

export function weilu(st, o, { room, next }) {
  const me = o.chars.me?.()?.id;
  const FAM = [['ama', '阿嬤'], ['agong', '阿公'], ['mom', '媽媽'], ['kid', '小姪子']]
    .map(([id, name]) => (id === me ? (id === 'kid' ? ['junior', '小表弟'] : ['dad', '爸爸']) : [id, name]))
    .map(([id, name], i) => ({ id, name, c: o.chars.byId(id), at: SEATS[i] }));
  const family = () => FAM.map((f, i) => {
    const [x, y] = f.at;
    return `<g id="fam${i}"><image href="${f.c.head || f.c.face}" x="${x - HEAD / 2}" y="${y - HEAD_H / 2}" width="${HEAD}" height="${HEAD_H}"/>
      <g transform="translate(${x} ${y + HEAD * .6})"><rect x="-25" y="-9" width="50" height="18" rx="9" fill="#B8302A" stroke="#F3C64A" stroke-width="1.5"/><text y="4" text-anchor="middle" class="cx-name">${f.name}</text></g></g>`;
  }).join('');
  const cheer = (i, txt) => st.floatText(txt, FAM[i].at[0], FAM[i].at[1] - 50, '#FFE08A');
  let reds = 0;

  /* ---------- 1. 夾菜給全家：每個人想吃的不一樣 ---------- */
  function jiacai() {
    const WANT = [
      { dish: 'fotiao', ask: ['軟的就好', '牙齒不好啦'], ok: ['軟軟的剛好！', '福氣滿堂'], no: ['太硬了', '咬不動啦～'], luck: '福氣滿堂' },
      { dish: 'chicken', ask: ['雞腿給我！', '吃雞起家'], ok: ['吃雞起家！', '明年更旺'], no: ['我要吃雞啦！'], luck: '吃雞起家' },
      { dish: 'kong', ask: ['我在減肥…', '（偷看控肉）'], ok: ['好啦…', '一塊就好！'], no: ['不是這個啦…', '（還在看控肉）'], luck: '節節高升' },
      { dish: 'roll', ask: ['不要青菜！', '我要炸的'], ok: ['蝦捲！', '金條滿桌！'], no: ['噁～', '我要炸的啦！'], luck: '金條滿桌' },
    ];
    const DISHES = [
      { k: 'fish', at: [104, 384], w: 70, h: 38 }, { k: 'fotiao', at: [180, 360], w: 58, h: 44 }, { k: 'roll', at: [256, 384], w: 66, h: 36 },
      { k: 'kong', at: [138, 418], w: 66, h: 38 }, { k: 'chicken', at: [224, 418], w: 70, h: 40 },
    ];
    const BOWLS = [[58, 482], [126, 504], [236, 504], [302, 482]];
    const TGT = BOWLS.map(([x, y]) => [x, y - 22]);
    const fed = [false, false, false, false];
    let held = null, pos = [0, 0], busy = false;
    st.set(`${room}${family()}
      <g id="bubs">${WANT.map((w, i) => `<g id="bub${i}">${bubble(SEATS[i][0], SEATS[i][1] - 92 + (i === 1 || i === 2 ? 0 : 2), w.ask)}</g>`).join('')}</g>
      ${DISHES.map((d, j) => `<g id="dish${j}" class="fest-hit"><image href="${dish(d.k)}" x="${d.at[0] - d.w / 2}" y="${d.at[1] - d.h / 2}" width="${d.w}" height="${d.h}"/></g>`).join('')}
      ${BOWLS.map(([x, y], i) => `<g transform="translate(${x} ${y})">${sitArt('dw-rice', 48, 42, bowlCode, .4)}</g><g id="inBowl${i}"></g><g id="red${i}"></g>`).join('')}
      <g transform="translate(180 556)"><rect x="-62" y="-14" width="124" height="28" rx="14" fill="#2A0E08" opacity=".72"/><text id="cxRed" y="5" text-anchor="middle" class="cx-pill">紅包 0／4</text></g>
      <g id="held" style="display:none" filter="url(#fToy)" pointer-events="none"><image id="heldImg" x="-17" y="-12" width="34" height="20"/><g transform="translate(0 8)">${chopsticks}</g></g>`);
    const heldEl = st.$('#held'), heldImg = st.$('#heldImg');
    st.say('全家都在等你夾菜！看每個人頭上的<b>泡泡</b>，按住桌上的菜，夾進那個人的碗。', 'temple');
    st.buttons([{ label: '幫我夾', on: auto }]);

    function feed(i, k) {
      const w = WANT[i], f = FAM[i];
      if (fed[i]) { st.say(`${f.name}碗裡已經有菜了，夾給別人吧。`, 'temple'); return false; }
      if (k === 'fish') {
        st.floatText('年年有餘', TGT[i][0], TGT[i][1] - 30, '#FFE08A');
        st.say('除夕的魚要<b>留一半到明天</b>，才會「年年有餘」！先別夾魚。', 'temple'); return false;
      }
      if (k !== w.dish) {
        st.$('#bub' + i).innerHTML = bubble(SEATS[i][0], SEATS[i][1] - 92, w.no, { tone: 'no' });
        st.later(1400, () => { if (!fed[i]) st.$('#bub' + i).innerHTML = bubble(SEATS[i][0], SEATS[i][1] - 92, w.ask); });
        st.say(`${f.name}：「${w.no.join('')}」看看泡泡再夾一次。`, 'temple'); st.sfx.pop(); return false;
      }
      fed[i] = true; reds++;
      st.$('#inBowl' + i).innerHTML = `<image href="${dish(k)}" x="${BOWLS[i][0] - 15}" y="${BOWLS[i][1] - 38}" width="30" height="18"/>`;
      st.$('#bub' + i).innerHTML = bubble(SEATS[i][0], SEATS[i][1] - 92, w.ok, { tone: 'ok' });
      const red = st.$('#red' + i); red.innerHTML = `<g>${envelope}</g>`;
      flyTo(st, red.firstElementChild, [SEATS[i][0] + 26, SEATS[i][1] - 10], [BOWLS[i][0] + 24, BOWLS[i][1] - 14], 520, .4, 1);
      st.floatText(w.luck, TGT[i][0], TGT[i][1] - 34, '#FFE08A');
      st.burst('coin', BOWLS[i][0], BOWLS[i][1] - 20, 8); st.sfx.chime();
      st.$('#cxRed').textContent = `紅包 ${reds}／4`;
      st.say(`${f.name}：「${w.ok.join('')}」<br>給你一個紅包！`, 'temple');
      if (fed.every(Boolean)) { busy = true; st.later(1300, done1); }
      return true;
    }
    DISHES.forEach((d, j) => {
      const el = st.$('#dish' + j);
      st.hold(el, {
        magnet: () => {
          if (held !== j) return null;
          const t = TGT.map((p, i) => [p, D(pos, p), i]).filter(([, , i]) => !fed[i]).sort((a, b) => a[1] - b[1])[0];
          return t ? [...t[0], 46] : null;
        },
        onStart() { if (busy) return; held = j; heldImg.setAttribute('href', dish(d.k)); heldEl.style.display = ''; st.zoom(180, 430, 300); },
        onMove(x, y) { if (held !== j) return; pos = [x, y]; place(heldEl, x, y); },
        onUp() {
          if (held !== j) return;
          held = null; st.reset();
          const i = TGT.findIndex((p) => D(pos, p) < 40);
          const ok = i >= 0 && feed(i, d.k);
          if (ok) { heldEl.style.display = 'none'; return; }
          if (i < 0) st.say('把菜拖到<b>碗</b>上再放開。看泡泡，誰想吃什麼？', 'temple');
          flyTo(st, heldEl, pos, d.at, 280, 1, .6, () => { heldEl.style.display = 'none'; });
        },
      });
    });
    function auto() {
      if (busy) return;
      const i = fed.findIndex((v) => !v); if (i < 0) return;
      const d = DISHES.find((x) => x.k === WANT[i].dish);
      busy = true; heldImg.setAttribute('href', dish(d.k)); heldEl.style.display = '';
      flyTo(st, heldEl, d.at, TGT[i], 520, 1, 1, () => { heldEl.style.display = 'none'; busy = false; feed(i, d.k); });
    }
    function done1() {
      st.progress(5, 7);
      // 中間這關每次隨機：轉圓桌說吉祥話 或 火鍋撈錢餃
      const mid = Math.random() < .5 ? { on: zhuan, label: '轉圓桌', say: '<b>轉圓桌</b>，菜轉到你面前要說吉祥話' } : { on: huoguo, label: '吃火鍋', say: '<b>火鍋</b>上桌，裡面藏了一顆包硬幣的水餃' };
      st.say(`全家都吃到想吃的，收到 <b>${reds} 個紅包</b>！接下來${mid.say}。`, 'temple');
      st.buttons([{ label: mid.label, primary: true, on: mid.on }]);
    }
  }

  /* ---------- 2. 轉圓桌說吉祥話 ---------- */
  function zhuan() {
    const R = [
      { k: 'fish', n: '清蒸魚', l: '年年有餘' }, { k: 'chicken', n: '白斬雞', l: '吃雞起家' }, { k: 'crab', n: '紅蟳米糕', l: '鴻運當頭' },
      { k: 'bihun', n: '炒米粉', l: '長長久久' }, { k: 'tangyuan', n: '炸湯圓', l: '圓圓滿滿' }, { k: 'mianxian', n: '豬腳麵線', l: '去霉添壽' },
    ];
    const C = [180, 388], RX = 84, RY = 30, N = R.length, STEP = Math.PI * 2 / N, FRONT = Math.PI / 2;
    const said = R.map(() => false);
    let a = FRONT - STEP / 2, vel = 0, phase = 'spin', combo = 0, best = 0, cur = -1, spinRun = 0;
    st.set(`${room}${family()}
      <g transform="translate(180 158)"><rect x="-80" y="-14" width="160" height="28" rx="14" fill="#2A0E08" opacity=".72"/><text id="cxScore" y="5" text-anchor="middle" class="cx-pill">說對 0／6</text></g>
      <g id="sus"></g>
      <path d="M180 440 l-9 14 h18z" fill="#FFE08A" stroke="#7A3A1A" stroke-width="1.5"/>
      <g id="spinHint"><path d="M80 372 q -10 18 6 34" fill="none" stroke="#FFE08A" stroke-width="3.5" stroke-linecap="round"/><path d="M82 408 l9 -1 l-6 -8z" fill="#FFE08A"/><path d="M280 404 q 10 -18 -6 -34" fill="none" stroke="#FFE08A" stroke-width="3.5" stroke-linecap="round"/><path d="M278 368 l-9 1 l6 8z" fill="#FFE08A"/></g>
      <g id="quiz" data-nograb style="display:none"></g>`);
    const sus = st.$('#sus'), quiz = st.$('#quiz');
    const angleOf = (i) => a + i * STEP;
    function draw() {
      sus.innerHTML = R.map((r, i) => {
        const t = angleOf(i), s = .74 + .36 * (Math.sin(t) + 1) / 2, x = C[0] + Math.cos(t) * RX, y = C[1] + Math.sin(t) * RY;
        return [y, `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})"><image href="${dish(r.k)}" x="-36" y="-22" width="72" height="42"/>${said[i] ? '<g transform="translate(26 -16)"><circle r="8" fill="#3E8A3A" stroke="#FFF" stroke-width="1.5"/><path d="M-4 0 l3 3 l5 -6" fill="none" stroke="#FFF" stroke-width="2"/></g>' : ''}</g>`];
      }).sort((p, q) => p[0] - q[0]).map((p) => p[1]).join('');
    }
    const frontIdx = () => { let best = 0, bd = 9; R.forEach((_, i) => { const d = Math.abs(Math.atan2(Math.sin(angleOf(i) - FRONT), Math.cos(angleOf(i) - FRONT))); if (d < bd) { bd = d; best = i; } }); return best; };
    function snap() {
      const i = frontIdx(), d = Math.atan2(Math.sin(FRONT - angleOf(i)), Math.cos(FRONT - angleOf(i))), a0 = a;
      st.tween(260, (k, e) => { a = a0 + d * e; draw(); }, () => ask(i));
    }
    function spinTo(i) { // 「幫我轉」：轉到下一道還沒說的菜
      const d0 = FRONT - angleOf(i), d = ((d0 % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI * 2, a0 = a; // 往同一個方向轉
      phase = 'turning'; quiz.style.display = 'none'; st.sfx.pop();
      st.tween(700, (k, e) => { a = a0 + d * e; draw(); }, () => ask(i));
    }
    function ask(i) {
      cur = i; phase = 'quiz';
      if (said[i]) { phase = 'spin'; st.say(`<b>${R[i].n}</b>說過了，再轉一下，換別道。`, 'temple'); return; }
      const opts = shuffle([R[i].l, ...shuffle(R.filter((_, j) => j !== i).map((r) => r.l)).slice(0, 2)]);
      quiz.innerHTML = `<rect x="20" y="466" width="320" height="104" rx="16" fill="#2A0E08" opacity=".78"/>
        <text x="180" y="490" text-anchor="middle" class="cx-q">這道是「${R[i].n}」，要說什麼？</text>
        ${opts.map((t, j) => `<g class="cx-opt" data-t="${t}" style="cursor:pointer"><rect x="${70 + j * 110 - 50}" y="502" width="100" height="54" rx="12"/><text x="${70 + j * 110}" y="535" text-anchor="middle">${t}</text></g>`).join('')}`;
      quiz.style.display = '';
      quiz.querySelectorAll('.cx-opt').forEach((g) => g.addEventListener('click', () => answer(g)));
      st.say(`菜停在你面前了！<b>${R[i].n}</b>要說哪一句吉祥話？`, 'temple');
    }
    function answer(g) {
      if (phase !== 'quiz') return;
      const r = R[cur], right = g.dataset.t === r.l;
      phase = 'shown'; said[cur] = true;
      quiz.querySelectorAll('.cx-opt').forEach((x) => x.classList.add(x.dataset.t === r.l ? 'right' : x === g ? 'wrong' : 'dim'));
      if (right) {
        combo++; best = Math.max(best, combo);
        st.floatText(r.l, 180, 340, '#FFE08A'); st.burst('star', 180, 420, 14); st.sfx.chime();
        cheer(Math.floor(Math.random() * 4), pick(['說得好！', '好口彩！', '讚啦！', '答對了！']));
        st.say(`「<b>${r.l}</b>」！${combo >= 2 ? `吉祥話連擊 ×${combo}！` : '全家拍手！'}`, 'temple');
      } else {
        combo = 0; st.sfx.pop();
        st.say(`差一點！${r.n}要說「<b>${r.l}</b>」，記起來，明年就會了。`, 'temple');
      }
      const n = said.filter(Boolean).length;
      st.$('#cxScore').textContent = `說過 ${n}／6${best >= 2 ? `　最高連擊 ×${best}` : ''}`;
      st.later(right ? 1100 : 1700, () => {
        quiz.style.display = 'none'; draw();
        if (said.every(Boolean)) { done2(); return; }
        phase = 'spin'; st.say('再<b>左右滑</b>轉圓桌，下一道菜。', 'temple');
      });
    }
    draw();
    st.say('手指<b>左右滑</b>轉圓桌！菜停在你面前，點出它的<b>吉祥話</b>。', 'temple');
    let lx = 0, moved = 0;
    const off = st.touch({
      down(p) { if (phase !== 'spin') return; lx = p.x; moved = 0; vel = 0; spinRun++; st.$('#spinHint')?.remove(); },
      move(p) { if (phase !== 'spin') return; const dx = p.x - lx; lx = p.x; moved += Math.abs(dx); const da = -dx / 70; a += da; vel = vel * .5 + da * .5; draw(); },
      up() {
        if (phase !== 'spin') return;
        if (moved < 6) { st.say('手指按住圓桌<b>左右滑</b>，就會轉。', 'temple'); return; }
        phase = 'turning'; st.sfx.pop();
        const run = ++spinRun;
        const coast = () => {
          if (run !== spinRun || !st.alive) return;
          a += vel; vel *= .93; draw();
          if (Math.abs(vel) > .004) requestAnimationFrame(coast); else snap();
        };
        requestAnimationFrame(coast);
      },
    });
    st.buttons([{ label: '幫我轉', on: () => { if (phase !== 'spin') return; const i = said.findIndex((v, j) => !v && j !== frontIdx()); spinTo(i >= 0 ? i : said.findIndex((v) => !v)); } }]);
    function done2() {
      off(); phase = 'end'; st.progress(6, 7);
      st.say(`六道年菜的吉祥話都說過了${best >= 3 ? `，最高連擊 ×${best}，嘴超甜` : ''}！最後一道<b>長年菜</b>，整根不切，夾起來越長越長壽。`, 'temple');
      st.buttons([{ label: '拉長年菜', primary: true, on: next }]);
    }
  }

  /* ---------- 3. 火鍋撈錢餃 ---------- */
  function huoguo() {
    const P = [180, 404], SRX = 92, SRY = 32; // 湯面
    const KIND = {
      ball: { n: '魚丸', l: '團團圓圓', svg: '<circle r="8.5" fill="#F4EEE2" stroke="#C9B8A0" stroke-width="1.5"/><ellipse cx="-3" cy="-3" rx="3" ry="2" fill="#FFF"/>' },
      egg: { n: '蛋餃', l: '金元寶', svg: '<path d="M-13 0 q13 -15 26 0 q-13 8 -26 0z" fill="#F3C64A" stroke="#C8902A" stroke-width="1.5"/>' },
      cab: { n: '白菜', l: '百財入袋', svg: '<path d="M-12 2 q8 -14 24 -6 q-4 12 -24 6z" fill="#B9DC8A" stroke="#5E9A3A" stroke-width="1.4"/><path d="M-8 1 q8 -5 16 -4" stroke="#F2F8E4" stroke-width="2.4" fill="none"/>' },
      dump: { n: '水餃', l: '', svg: '<path d="M-13 2 q13 -16 26 0 q-13 7 -26 0z" fill="#F6F1E6" stroke="#B8A890" stroke-width="1.5"/><path d="M-9 0 l2.5 -3 M-4 -3 l2 -3.5 M1.5 -4 l1.5 -3.5 M6.5 -2.5 l2 -3" stroke="#D2C6B2" stroke-width="1.2"/>' },
    };
    const items = [];
    const addN = (kind, n) => { for (let i = 0; i < n; i++) items.push({ kind, r: rand(.15, .8), w: rand(.25, .55) * (Math.random() < .5 ? -1 : 1), ph: rand(0, 6.3), bob: rand(0, 6.3), el: null }); };
    addN('ball', 4); addN('egg', 3); addN('cab', 2); addN('dump', 4);
    let phase = 'scoop', ladle = [292, 352], inPot = false, cand = null, got = null, hot = 0, kidSteals = 0, myBowl = [], dumpLeft = 4, t0 = performance.now();
    st.set(`${room}${family()}
      <defs><radialGradient id="hpSoup"><stop offset="0" stop-color="#F59A4A"/><stop offset=".8" stop-color="#D2582A"/><stop offset="1" stop-color="#A8401E"/></radialGradient>
        <clipPath id="hpClip"><ellipse cx="${P[0]}" cy="${P[1]}" rx="${SRX + 2}" ry="${SRY + 2}"/></clipPath></defs>
      <g id="kidBub"></g>
      <g transform="translate(${P[0]} ${P[1] - 2})">
        <ellipse cx="0" cy="38" rx="112" ry="22" fill="#3B1408" opacity=".28"/>
        <ellipse cx="0" cy="10" rx="106" ry="40" fill="#8A8F96"/><ellipse cx="0" cy="2" rx="106" ry="40" fill="#C9CED6" stroke="#6E737A" stroke-width="3"/>
        <rect x="-122" y="-6" width="22" height="12" rx="6" fill="#6E737A"/><rect x="100" y="-6" width="22" height="12" rx="6" fill="#6E737A"/>
      </g>
      <ellipse cx="${P[0]}" cy="${P[1]}" rx="${SRX}" ry="${SRY}" fill="url(#hpSoup)"/>
      <g id="hpItems" clip-path="url(#hpClip)"></g>
      <g id="hpSteam" opacity=".5" pointer-events="none">${[-50, 0, 50].map((dx, i) => `<path d="M${P[0] + dx} ${P[1] - 24} q-8 -14 0 -26 q8 -12 0 -26" fill="none" stroke="#FFF" stroke-width="5" stroke-linecap="round"><animate attributeName="opacity" values="0;.9;0" dur="2.8s" begin="${i * .9}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -16" dur="2.8s" begin="${i * .9}s" repeatCount="indefinite"/></path>`).join('')}</g>
      <g id="ladle" filter="url(#fToy)" pointer-events="none">
        <path d="M4 -4 L64 -94" stroke="#8E877C" stroke-width="7.5" stroke-linecap="round"/><path d="M4 -4 L64 -94" stroke="#E8E2D8" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="0" cy="2" rx="28" ry="13" fill="#D4D8DE" stroke="#80868E" stroke-width="2.5"/><ellipse id="ladSoup" cx="0" cy="0" rx="22" ry="8" fill="#E07A3A" opacity="0"/>
        <g id="ladItem"></g><g id="ladHot"></g>
      </g>
      <circle id="hpRing" r="20" fill="none" stroke="#FFE08A" stroke-width="2.5" stroke-dasharray="4 4" style="display:none"/>
      <g transform="translate(180 510)"><rect x="-120" y="-16" width="240" height="32" rx="16" fill="#2A0E08" opacity=".74"/><text id="hpGot" y="5" text-anchor="middle" class="cx-pill">你的碗：還是空的</text></g>`);
    const itemsG = st.$('#hpItems'), ladEl = st.$('#ladle'), ring = st.$('#hpRing');
    items.forEach((it) => { it.el = document.createElementNS(NS, 'g'); it.el.innerHTML = KIND[it.kind].svg; itemsG.appendChild(it.el); });
    const posOf = (it, t) => { const ang = it.ph + t * it.w * .6; return [P[0] + Math.cos(ang) * SRX * it.r, P[1] + Math.sin(ang) * SRY * it.r + Math.sin(t * 2 + it.bob) * 1.5]; };
    const inside = ([x, y]) => ((x - P[0]) / SRX) ** 2 + ((y - P[1]) / SRY) ** 2 <= 1;
    const loop = (now) => {
      if (!st.alive || phase === 'end') return;
      const t = (now - t0) / 1000;
      cand = null; let bd = 26;
      items.forEach((it) => { const p = posOf(it, t); it.p = p; place(it.el, p[0], p[1], 1, Math.sin(t + it.bob) * 12); if (inPot && phase === 'scoop') { const d = D(p, ladle); if (d < bd) { bd = d; cand = it; } } });
      if (cand) { ring.style.display = ''; place(ring, ...cand.p); } else ring.style.display = 'none';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    place(ladEl, ...ladle);
    st.say('火鍋裡藏了一顆<b>包硬幣的水餃</b>，撈到明年發大財！按住畫面拿湯杓，伸進鍋裡對準一顆料，再<b>往上提</b>就撈起來。', 'temple');
    const gotText = () => { const c = {}; myBowl.forEach((k) => { c[k] = (c[k] || 0) + 1; }); return '你的碗：' + Object.entries(c).map(([k, n]) => `${KIND[k].n}×${n}`).join('　'); };
    function scoop(it) {
      items.splice(items.indexOf(it), 1); it.el.remove();
      got = it; hot = 3; phase = 'blow'; ring.style.display = 'none';
      st.$('#ladItem').innerHTML = `<g transform="translate(0 -2)">${KIND[it.kind].svg}</g>`;
      st.$('#ladHot').innerHTML = [-10, 2, 14].map((dx, i) => `<path d="M${dx} -12 q-5 -9 0 -18 q5 -8 0 -16" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" opacity=".8"><animate attributeName="opacity" values=".2;.9;.2" dur="1s" begin="${i * .3}s" repeatCount="indefinite"/></path>`).join('');
      st.sfx.pop(); st.burst('spark', ladle[0], ladle[1], 6, () => ({ color: '#FFB060' }));
      st.say(`撈到一顆<b>${KIND[it.kind].n}</b>！好燙，放開手指，再<b>點畫面三下</b>吹涼它。`, 'temple');
    }
    function blow() {
      hot--; st.sfx.pop();
      st.burst('steam', ladle[0] - 8, ladle[1] - 18, 5, () => ({ vx: rand(-60, -20), vy: rand(-50, -10), life: .7, s0: .6, s1: 1.4, fade: true }));
      st.floatText('呼～', ladle[0] - 40, ladle[1] - 30, '#FFF4D0');
      if (hot > 0) return;
      st.$('#ladHot').innerHTML = '';
      reveal(got);
    }
    function reveal(it) {
      const k = it.kind; got = null; myBowl.push(k);
      st.$('#ladItem').innerHTML = '';
      if (k === 'dump') {
        const coin = Math.random() < 1 / dumpLeft; dumpLeft--;
        if (coin) {
          phase = 'end';
          st.$('#hpGot').textContent = gotText() + '　＋錢餃！';
          st.floatText('咬到硬幣！', ladle[0], ladle[1] - 50, '#FFE08A');
          st.burst('coin', ladle[0], ladle[1] - 10, 24, () => ({ vy: rand(-160, -60), vx: rand(-90, 90), g: 220, life: 1.4 }));
          st.sfx.chime();
          FAM.forEach((_, i) => st.later(200 + i * 160, () => cheer(i, pick(['發財啦！', '好運氣！', '恭喜！', '明年請客！']))));
          st.say('咬下去「喀」一聲，是<b>硬幣</b>！包到錢的水餃被你撈到了，明年<b>發大財</b>！', 'temple');
          st.later(900, done3);
          return;
        }
        st.floatText('普通水餃', ladle[0], ladle[1] - 40, '#FFF4D0');
        st.say(`是普通水餃，沒有硬幣。鍋裡還有 <b>${dumpLeft} 顆水餃</b>，繼續撈！`, 'temple');
      } else {
        st.floatText(KIND[k].l, ladle[0], ladle[1] - 40, '#FFE08A');
        st.say(`${KIND[k].n}，「${KIND[k].l}」！不過硬幣是包在<b>水餃</b>裡喔，水餃是白白有摺子的那種。`, 'temple');
      }
      st.$('#hpGot').textContent = gotText();
      phase = 'scoop';
    }
    // 小姪子也搶著撈：撈走一顆普通水餃（硬幣留給玩家）
    const kidTurn = () => {
      if (phase === 'end') return;
      if (kidSteals < 2 && dumpLeft > 1) {
        const it = items.find((x) => x.kind === 'dump');
        if (it) {
          kidSteals++; dumpLeft--; items.splice(items.indexOf(it), 1);
          const el = it.el, from = it.p || P, to = [FAM[3].at[0], FAM[3].at[1] + 10];
          flyTo(st, el, from, to, 600, 1, .6, () => el.remove());
          itemsG.parentNode.appendChild(el);
          st.$('#kidBub').innerHTML = bubble(FAM[3].at[0], FAM[3].at[1] - 92, ['我撈到水餃！', '…沒有錢 QQ'], { w: 96 });
          st.later(2200, () => { const b = st.$('#kidBub'); if (b) b.innerHTML = ''; });
          if (phase === 'scoop') st.say(`${FAM[3].name}也在撈，撈走一顆水餃，還好沒有硬幣！鍋裡剩 <b>${dumpLeft} 顆水餃</b>。`, 'temple');
        }
      }
      st.later(rand(7000, 9000), kidTurn);
    };
    st.later(8000, kidTurn);
    let zoomed = false;
    let holding = false;
    const mv = (p) => {
        if (phase !== 'scoop' || !holding) return;
        const was = inPot;
        ladle = [clamp(p.x, 30, 330), p.y - st.lift()];
        inPot = inside(ladle);
        place(ladEl, ...ladle, inPot ? .92 : 1);
        st.$('#ladSoup').setAttribute('opacity', inPot ? '.9' : '0');
        if (was && !inPot && ladle[1] < P[1] - SRY + 4 && cand) scoop(cand);
    };
    st.touch({
      down(p) {
        if (phase === 'blow') { blow(); return; }
        if (phase !== 'scoop') return;
        if (!zoomed) { zoomed = true; st.zoom(P[0], P[1] - 40, 320); }
        holding = true; mv(p);
      },
      move: mv,
      up() {
        const wasHolding = holding; holding = false; inPot = false; st.$('#ladSoup')?.setAttribute('opacity', '0');
        if (phase === 'scoop' && wasHolding && !myBowl.length) st.say('湯杓伸進鍋裡，對準一顆料（會出現黃色虛線圈），再<b>往上提</b>出鍋。', 'temple');
      },
    });
    st.buttons([{ label: '幫我撈', on: () => {
      if (phase === 'blow') { while (phase === 'blow' && hot > 0) blow(); return; }
      if (phase !== 'scoop') return;
      dumpLeft = 1; const it = items.find((x) => x.kind === 'dump'); if (!it) return;
      ladle = [...(it.p || P)]; place(ladEl, ...ladle); scoop(it); hot = 1; blow();
    } }]);
    function done3() {
      st.reset(); st.progress(6, 7);
      st.say('吃飽了！最後一道<b>長年菜</b>，整根不切，夾起來越長越長壽。', 'temple');
      st.buttons([{ label: '拉長年菜', primary: true, on: next }]);
    }
  }

  jiacai();
  return () => reds;
}

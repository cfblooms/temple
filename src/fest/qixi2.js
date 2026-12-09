// 七夕前半場：做十六歲鑽七娘媽亭（固定）→ 有時再丟胭脂上屋頂 → 回 games-3 鵲橋＋穿針
import { art, clamp, rand, pick, place } from './core.js';
import { backdrop } from './games-1.js';

function nextBool(key) {
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch { /* 無痕模式 */ }
  const yes = last === 'y' ? Math.random() < .25 : Math.random() < .75;
  try { localStorage.setItem(key, yes ? 'y' : 'n'); } catch { /* 無痕模式 */ }
  return yes;
}
const room = () => backdrop('qixi', { wall: ['#14143A', '#3A2A5A'], table: 645, extra: `${Array.from({ length: 40 }, () => `<circle cx="${rand(0, 360)}" cy="${rand(0, 400)}" r="${rand(.5, 1.5)}" fill="#FFF8D8" opacity="${rand(.3, .9)}"/>`).join('')}<rect y="470" width="360" height="175" fill="#2A2040"/>` });
const tip = (t) => `<text id="tip" x="180" y="616" text-anchor="middle" class="fest-tip">${t}</text>`;
const TING = `<g transform="translate(180 360)">${art('qx-ting', 300, 267, '<rect x="-120" y="-100" width="240" height="200" fill="#D8483A"/><rect x="-30" y="0" width="60" height="100" fill="#14143A"/>')}</g>`;

/* ---------- A：做十六歲（固定）：從亭子鑽過去三次 ---------- */
function zuoshiliu(st, o, next) {
  const Y = 470, LEFT = 40, RIGHT = 320; let side = 0, passes = 0, busy = false, pos = [LEFT, Y];
  st.progress(0, 7);
  const kneel = o.me?.kneel || o.me?.face;
  st.set(`${room()}
    ${TING}
    <ellipse id="goal" cx="${RIGHT}" cy="${Y - 4}" rx="30" ry="12" fill="#FFE29A" fill-opacity=".25" stroke="#FFE29A" stroke-width="2.5" stroke-dasharray="6 4"/>
    <ellipse cx="${LEFT}" cy="${Y - 4}" rx="30" ry="12" fill="none" stroke="#FFF" stroke-width="1.5" stroke-dasharray="6 4" opacity=".6"/>
    <path d="M${LEFT + 36} ${Y + 14} H${RIGHT - 36}" stroke="#FFE29A" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity=".8"/><path id="arr" d="M${RIGHT - 42} ${Y + 6} l12 8 l-12 8" fill="none" stroke="#FFE29A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="me" transform="translate(${LEFT} ${Y})"><ellipse cy="-1" rx="30" ry="7" fill="#000" opacity=".3"/>${kneel ? `<image href="${kneel}" x="-48" y="-118" width="96" height="118" preserveAspectRatio="xMidYMax meet"/>` : '<circle cy="-52" r="34" fill="#FFE0B8"/>'}</g>
    <text id="gl" x="${RIGHT}" y="${Y + 34}" text-anchor="middle" class="fest-tip" fill="#FFE29A">拖到這裡</text><text id="sl" x="${LEFT}" y="${Y + 34}" text-anchor="middle" class="fest-tip">小人在這</text>
    <text id="cnt" x="180" y="205" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">鑽 0 / 3 次</text>
    <text id="tip" x="180" y="566" text-anchor="middle" class="fest-tip">用手指按住小人，慢慢拖到右邊的黃圈圈</text><text id="tip2" x="180" y="586" text-anchor="middle" class="fest-tip">一趟算鑽一次，來回共 3 次</text>`);
  st.say('七夕是<b>七娘媽生</b>，也是台灣南部的「<b>做十六歲</b>」：十六歲的孩子要<b>鑽過七娘媽亭三次</b>，感謝七娘媽保佑長大，從此就是大人了。按住小人，穿過亭子。', 'temple');
  const me = st.$('#me');
  const moveGoal = () => { const gx = side ? LEFT : RIGHT, other = side ? RIGHT : LEFT; st.$('#goal').setAttribute('cx', gx); st.$('#gl').setAttribute('x', gx); st.$('#sl').setAttribute('x', other); st.$('#arr').setAttribute('transform', side ? `translate(${LEFT + RIGHT} 0) scale(-1 1)` : ''); st.$('#tip2').textContent = ''; st.$('#tip').textContent = side ? '很好！再按住小人，拖回左邊的黃圈圈' : '最後一次！再拖回右邊的黃圈圈'; };
  const setCnt = () => { st.$('#cnt').textContent = `鑽 ${passes} / 3 次`; const gx = side ? LEFT : RIGHT; };
  const arrived = () => {
    passes++; setCnt(); st.progress(passes, 7); st.sfx.chime?.(); st.burst('star', side ? RIGHT : LEFT, Y - 40, 10);
    st.floatText(['鑽過一次！', '第二次！', '第三次！'][passes - 1], 180, 250, '#FFE29A'); side = 1 - side; moveGoal();
    if (passes >= 3) { st.buttons([]); st.later(900, () => { st.burst('star', 180, 280, 30); st.floatText('長大了！', 180, 240, '#FFE29A'); st.say('三次都鑽完了！七娘媽保佑你平安長大，十六歲成年禮完成。', 'god'); st.later(1700, () => next('鑽過七娘媽亭三次，做完十六歲成年禮，七娘媽保佑你平安長大。')); }); }
    else st.say(passes === 1 ? '再鑽回來！' : '最後一次，鑽回去！', 'temple');
  };
  st.hold(me, {
    onStart() { if (busy) return; },
    onMove(x) { if (busy || passes >= 3) return; const nx = clamp(x, LEFT, RIGHT); pos = [nx, Y]; place(me, nx, Y, 1, 0); },
    onUp() { if (passes >= 3) return; const goal = side ? LEFT : RIGHT, start = side ? RIGHT : LEFT; if (Math.abs(pos[0] - goal) < 28) { place(me, goal, Y); arrived(); } else { st.tween(300, (k, e) => place(me, pos[0] + (start - pos[0]) * e, Y)); } },
  });
  const auto = () => { if (busy || passes >= 3) return; busy = true; const from = side ? RIGHT : LEFT, to = side ? LEFT : RIGHT; st.tween(1100, (k, e) => place(me, from + (to - from) * e, Y - Math.sin(k * Math.PI * 6) * 3), () => { busy = false; pos = [to, Y]; arrived(); if (passes < 3) st.later(300, auto); }); };
  st.buttons([{ label: '幫我鑽', on: auto }]);
}

/* ---------- C：丟胭脂上屋頂（有時才出現）：向上甩，丟上屋頂讓織女的光落下來 ---------- */
function yanzhi(st, o, next) {
  const START = [180, 495], S = 1.9, ROOF_Y = 300; let tries = 0, hit = 0, busy = false, pos = [...START];
  st.progress(0, 7);
  const pot = () => art('qx-beauty', 56, 40, '<ellipse rx="26" ry="16" fill="#F2627A" stroke="#B83A58" stroke-width="3"/><ellipse cy="-4" rx="18" ry="8" fill="#FFB0C0"/>');
  st.set(`${room()}${TING}<ellipse cx="180" cy="262" rx="70" ry="16" fill="#FFE29A" fill-opacity=".18" stroke="#FFE29A" stroke-width="2.5" stroke-dasharray="6 4"/><text x="180" y="240" text-anchor="middle" class="fest-tip" fill="#FFE29A">↑ 丟到亭子屋頂這裡 ↑</text>
    <g id="cp" class="fest-hit" data-nograb filter="url(#fToy)" transform="translate(${START[0]} ${START[1]})"><circle r="48" fill="#fff" opacity="0.001"/><g transform="scale(${S})">${pot()}</g></g>
    <text id="cnt" x="180" y="205" text-anchor="middle" class="fest-sign" fill="#FFE29A" stroke="#3A1A08" stroke-width="4" paint-order="stroke">丟上屋頂 0 / 3</text><text x="180" y="572" text-anchor="middle" class="fest-tip">按住粉紅色的胭脂盒，往上甩</text><text x="180" y="590" text-anchor="middle" class="fest-tip">丟進黃圈圈就算一次，共 3 次</text>`);
  st.say('七夕少女的老習俗：把<b>胭脂水粉丟上屋頂</b>，分給織女和七娘媽，換一年的好氣色。按住胭脂，<b>往上甩</b>，丟到亭子的屋頂上！', 'temple');
  const el = st.$('#cp');
  st.hold(el, {
    onStart() { if (!busy) st.zoom(180, 380, 300); },
    onMove(x, y) { if (busy) return; pos = [x, y]; place(el, x, y, 1); },
    onUp() { toss(); },
  });
  function toss() {
      if (busy) return; busy = true; tries++; st.reset();
      const ok = pos[1] < ROOF_Y + 60 && pos[1] > 150 && Math.abs(pos[0] - 180) < 130;
      const to = ok ? [clamp(pos[0], 70, 290), 260] : [pos[0] + rand(-40, 40), 480];
      st.tween(600, (k, e) => place(el, pos[0] + (to[0] - pos[0]) * e, pos[1] + (to[1] - pos[1]) * e - Math.sin(k * Math.PI) * 70, 1, k * 300), () => {
        if (ok) { hit++; st.sfx.chime?.(); st.burst('heart', to[0], to[1], 12, { color: '#F7A2B4' }); st.floatText('上屋頂了！', 180, 300, '#FFE29A'); } else { st.sfx.pop(); st.floatText('掉下來了', 180, 300, '#FFB0A0'); }
        st.$('#cnt').textContent = `丟上屋頂 ${hit} / 3`; st.progress(hit, 7);
        place(el, ...START); busy = false;
        if (tries >= 3 || hit >= 3) { st.buttons([]); st.later(800, () => next(hit >= 2 ? '胭脂丟上屋頂，織女收下了，明年氣色一定很好。' : '胭脂沒丟幾個上去，織女說：心意到了就好。')); }
      });
  }
  st.buttons([{ label: '幫我丟', on: () => { if (!busy) { pos = [180, 280]; toss(); } } }]);
}

export function qixiBefore(st, o, finish) {
  zuoshiliu(st, o, (t1) => {
    if (nextBool('fest-qixi-yanzhi')) yanzhi(st, o, (t2) => finish(`${t1}${t2}`));
    else finish(t1);
  });
}

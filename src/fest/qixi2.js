// 七夕前半場：做十六歲鑽七娘媽亭（固定）→ 有時再丟胭脂上屋頂 → 回 games-3 鵲橋＋穿針
import { art, clamp, rand, pick, place } from './core.js';
import { playItem, withExtras, xr } from '../mini/index.js';
import { draggable as mDrag, mi as mMi, blob as mBlob } from '../mini/kit.js';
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
function zuoshiliu(st, o, next) { playItem('zuoshiliu', st, o, next); }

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
        place(el, ...START);
        if (tries < 3 && hit < 3) busy = false; // 最後一次丟完就保持鎖住，等下一關時不能再丟
        else { st.buttons([]); st.later(800, () => next(hit >= 2 ? '胭脂丟上屋頂，織女收下了，明年氣色一定很好。' : '胭脂沒丟幾個上去，織女說：心意到了就好。')); }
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

// 「普通」關卡的加碼（mini/morefest.js）：這關結束先玩加碼，再接原本的下一步
yanzhi = xr('qxyanzhi', yanzhi);

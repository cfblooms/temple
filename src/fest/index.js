// 節慶入口：場景左上角的燈籠按鈕 → 節慶印章冊；節日前後三天都可以玩那個節慶的小遊戲並蓋章。
// 平常日也能「試玩」（不蓋章），方便預覽。
import { FESTIVALS, festById, nearFests, nextDates, makeStage, lunarOf, FEST_SPAN } from './core.js';
import { GAMES as G1 } from './games-1.js';
import { GAMES as G2 } from './games-2.js';
import { GAMES as G3 } from './games-3.js';
import { GAMES as GW } from './weiya.js';
import { GAMES as GFP } from './games-fengpao.js';
import { mazu as raojing } from './raojing.js';
import { GAMES as G4 } from './games-4.js';
import { GAMES as GZ } from './zhongyuan.js';

const GAMES = { ...G1, ...G2, ...G3, ...GW, ...GFP, mazu: raojing, ...G4, ...GZ }; // 媽祖生改成完整的小遶境
// 好幾天的節慶（春節初一～初五、中元十四～十五）：今天是第幾天、每天的標籤
const CN = '一二三四五';
const dayOf = (id, L) => { const g = GAMES[id]; if (!g?.days) return 1; return g.dayOf ? g.dayOf(L) : Math.min(g.days.length, Math.max(1, L?.day || 1)); };
const dayLabel = (id, i) => GAMES[id].dayLabels?.[i] ?? `初${CN[i]}`;
const STAMP_DAYS = 330;
const MAKEUP_FU = 80; // 節慶過了、這年還沒蓋章，花福氣幣補玩一次 // 一年內蓋過的章算「今年已蓋」
// 福氣幣：每個節慶每天第一次正式玩完就給，越費工的給越多。蜂炮（看旺度）、遶境（平安符）遊戲裡自己會給，這裡不重複給。
const FU = { chunjie: 10, tiangong: 15, qigui: 20, yuanxiao: 15, qingming: 20, duanwu: 25, qixi: 20, zhongyuan: 20, qianggu: 25, zhongqiu: 15, chongyang: 15, dongzhi: 25, weiya: 20, songshen: 15, chuxi: 20 };
const wallet = Object.values(import.meta.glob('../wallet.js', { eager: true }))[0]?.wallet;

export function initFest({ $, state, save, say, sfx, openSheet, closeSheet, esc, dayKey, updateFish, chars, goHall, onYearDone, shareBook }) {
  const wrap = $('#sceneWrap');
  wrap.insertAdjacentHTML('beforeend', `<div id="festHost" class="fest-host" hidden></div>
    <button type="button" class="fest-chip" id="festBtn" aria-label="節慶活動與印章冊"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v3" stroke="#7A3A1A" stroke-width="1.6"/><ellipse cx="12" cy="13" rx="8" ry="8.5" fill="#E0443E"/><path d="M12 4.5c-3 2-3 15 0 17M12 4.5c3 2 3 15 0 17" stroke="#FFB43A" stroke-width="1.2" fill="none"/><rect x="8" y="3.5" width="8" height="2.4" rx="1" fill="#FFC94A"/><rect x="8" y="20" width="8" height="2.4" rx="1" fill="#FFC94A"/></svg><span id="festTxt"></span></button>`);
  const host = $('#festHost'), btn = $('#festBtn');
  state.festStamps ||= {};

  const stamped = (id) => {
    const s = state.festStamps[id]; if (!s) return false;
    const [y, m, d] = s.split('-').map(Number);
    return (Date.now() - new Date(y, m - 1, d).getTime()) / 864e5 < STAMP_DAYS;
  };
  const playable = (id) => !!GAMES[id];
  // 今天可以玩的節慶（同一天可能不只一個）
  const todayList = () => nearFests().filter((x) => playable(x.f.id));
  const when = (x) => (x.off === 0 ? '今天' : x.off > 0 ? `${x.off}天前` : `${-x.off}天後`);

  function paintChip() {
    const ts = todayList(), t = ts[0];
    if (t) {
      btn.classList.add('today');
      const g = GAMES[t.f.id], di = dayOf(t.f.id, t.L) - 1;
      $('#festTxt').textContent = t.off === 0 && g.days && t.L ? `${dayLabel(t.f.id, di)}・${g.days[di]}` : t.off === 0 ? `今天${t.f.name}${ts.length > 1 ? `＋${ts.length - 1}` : ''}` : `${t.f.name}${t.off > 0 ? '・還能補' : `・${-t.off}天後`}`;
      btn.setAttribute('aria-label', `${ts.map((x) => `${when(x)}是${x.f.name}`).join('、')}，來玩${ts.map((x) => x.f.game).join('、')}`);
      return;
    }
    btn.classList.remove('today');
    const nd = nextDates();
    const soon = FESTIVALS.filter((f) => nd[f.id] && nd[f.id].days > 0).sort((a, b) => nd[a.id].days - nd[b.id].days)[0];
    $('#festTxt').textContent = soon ? `${soon.name}・${nd[soon.id].days}天` : '節慶';
    btn.setAttribute('aria-label', soon ? `節慶印章冊，${soon.name}還有 ${nd[soon.id].days} 天` : '節慶印章冊');
  }

  const md = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
  function openAlbum() {
    const ts = todayList(), isToday = (id) => ts.some((x) => x.f.id === id), nearOf = (id) => ts.find((x) => x.f.id === id), nd = nextDates();
    const list = [...FESTIVALS].sort((a, b) => (nd[a.id]?.days ?? 999) - (nd[b.id]?.days ?? 999));
    const got = FESTIVALS.filter((f) => stamped(f.id)).length;
    const body = openSheet('節慶印章冊', `
      <p class="hint">每到一個節慶，<b>節日當天和前後 ${FEST_SPAN} 天</b>來廟裡玩那個節慶的小遊戲，就能蓋一枚章、拿福氣幣，一年集滿 ${FESTIVALS.length} 枚。今年已經蓋了 <b>${got}</b> 枚。</p>
      ${ts.map((x) => `<button type="button" class="btn" data-go="${x.f.id}">${x.off === 0 ? '今天是' : `${when(x)}是`}${x.f.name}：${x.f.game}${stamped(x.f.id) && state.festStamps[x.f.id] === dayKey() ? '（已蓋章）' : ''}</button>`).join('')}
      <div class="stamp-grid">${list.map((f) => {
        const n = nd[f.id], s = stamped(f.id);
        return `<div class="stamp${s ? ' got' : ''}${isToday(f.id) ? ' now' : ''}">
          <div class="stamp-seal" aria-hidden="true">${s ? f.name : ''}</div>
          <div class="stamp-info"><b>${f.name}</b><span>${f.game}</span><small>${f.date}${n ? `・${n.days === 0 ? '今天' : `${md(n.date)}，還有 ${n.days} 天`}` : ''}</small></div>
          ${playable(f.id) ? `<button type="button" class="chip" data-try="${f.id}">${isToday(f.id) ? '開始' : '試玩'}</button>${!s && !isToday(f.id) && !ts.some((x) => x.f.id === f.id) && n && n.days > 180 ? `<button type="button" class="chip" data-makeup="${f.id}">補玩 ${MAKEUP_FU} 福</button>` : ''}` : '<span class="chip soon">籌備中</span>'}
        </div>`;
      }).join('')}</div>
      ${got ? '<button type="button" class="btn ghost" id="bookShare">把印章冊做成分享圖</button>' : ''}
      <p class="muted small">已經過了的節慶（還沒蓋章）可以花 ${MAKEUP_FU} 福氣幣補玩一次、補蓋章。試玩不會蓋章；節日當天和前後 ${FEST_SPAN} 天玩才會蓋。</p>`);
    body.addEventListener('click', async (e) => {
      if (e.target.closest('#bookShare')) { shareBook?.(await renderBook()); return; }
      const mk = e.target.closest('[data-makeup]');
      if (mk) { if (!wallet?.spend(MAKEUP_FU, `補玩${festById(mk.dataset.makeup).name}`)) return; makeupId = mk.dataset.makeup; closeSheet(); start(makeupId, { real: true, day: GAMES[makeupId]?.days ? 1 : undefined }); return; }
      const b = e.target.closest('[data-go],[data-try]'); if (!b) return;
      const id = b.dataset.go || b.dataset.try;
      if (GAMES[id]?.days && !isToday(id)) { pickDay(id); return; }
      closeSheet(); start(id, { real: isToday(id), L: nearOf(id)?.L, off: nearOf(id)?.off });
    });
  }
  // 好幾天的節慶試玩：選哪一天
  function pickDay(id) {
    const f = festById(id), g = GAMES[id];
    const body = openSheet(`${f.name}試玩：選一天`, `<p>${f.name}每天的小遊戲都不一樣。</p>
      <div class="day-list">${g.days.map((d, i) => `<button type="button" class="day-btn" data-d="${i + 1}"><b>${dayLabel(id, i)}</b><span>${d}</span></button>`).join('')}</div>`);
    body.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); start(id, { real: false, day: +b.dataset.d }); });
  }

  // 印章冊分享圖：今年蓋到的章排成一格一格
  async function renderBook() {
    const fs = FESTIVALS.filter((f) => playable(f.id)), cols = 3, rows = Math.ceil(fs.length / cols), W = 800, H = 260 + rows * 190 + 120;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#FFF4E0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#C99A3A'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28);
    g.textAlign = 'center'; g.fillStyle = '#8E2A1E'; g.font = '900 54px "Noto Serif TC", serif'; g.fillText('節慶印章冊', W / 2, 110);
    g.fillStyle = '#8A5A32'; g.font = '28px sans-serif'; g.fillText(`心靈大廟・今年蓋了 ${fs.filter((f) => stamped(f.id)).length}／${fs.length} 枚`, W / 2, 160);
    fs.forEach((f, i) => {
      const x = 90 + (i % cols) * 230 + 80, y = 260 + Math.floor(i / cols) * 190 + 60, on = stamped(f.id);
      g.save(); g.translate(x, y); g.rotate(on ? ((i % 5) - 2) * 0.05 : 0);
      g.lineWidth = 6; g.strokeStyle = on ? '#B3261E' : '#D8C8B0'; g.fillStyle = on ? 'rgba(179,38,30,.08)' : 'rgba(0,0,0,.03)';
      g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.stroke();
      g.fillStyle = on ? '#B3261E' : '#B8A890'; g.font = `900 ${f.name.length > 3 ? 24 : 30}px "Noto Serif TC", serif`; g.fillText(on ? f.name : '？', 0, 10);
      g.restore();
      g.fillStyle = '#8A5A32'; g.font = '22px sans-serif'; g.fillText(on ? f.game : f.date, x, y + 100);
    });
    return c;
  }
  let stage = null, hidden = [];
  let curOff = 0;
  let makeupId = null;
  const canStamp = (id, real) => real && state.festStamps[id] !== dayKey() && ((GAMES[id]?.days && curOff === 0) || !stamped(id) || makeupId === id);
  if (import.meta.env.DEV) window.__fest = { start: (...a) => start(...a), stage: () => stage }; // 測試用：直接開某個節慶某一天
  function start(id, { real = false, day, L: festL, off = 0 } = {}) {
    curOff = off;
    const f = festById(id), game = GAMES[id];
    if (!game) return;
    if (stage) stop(true);
    // 收起殿裡的按鈕列和神明列，小遊戲用自己的
    hidden = [...document.querySelectorAll('nav.bar:not([hidden]), #godBar, #festBtn, #questBtn')];
    hidden.forEach((el) => { el.dataset.festHid = '1'; el.hidden = true; });
    host.hidden = false; wrap.classList.add('festing');
    stage = makeStage(host, { sfx, say, onClose: () => stop() });
    const L = festL || lunarOf(new Date()); // 補玩時用節日那天的農曆（春節第幾天、中元哪一天）
    sfx.chime();
    game.play(stage, {
      real, reward: canStamp(id, real), day: day || dayOf(id, L), // reward：這次玩完會蓋章、能拿獎勵（遊戲自己發福氣幣時看這個）
      chars, me: chars.me(), esc, state, save,
      goHall: (h) => { stop(true); if (h) goHall(h); },
      done: (text) => finish(f, real, text),
    });
  }
  function finish(f, real, text) {
    let extra = '';
    // 好幾天的節慶（春節、中元）在正日每天都能蓋；其他節慶前後三天裡蓋一次就好
    const can = canStamp(f.id, real);
    if (real && !can) extra = '<br>這個節慶的章已經蓋過了，玩得開心！';
    if (can) {
      const first = !stamped(f.id);
      state.festStamps[f.id] = dayKey(); state.fish += 6; save(); updateFish?.();
      extra = first ? `<br>節慶印章冊蓋上「${f.name}」，虎爺叼來小魚乾 ×6。` : '<br>虎爺叼來小魚乾 ×6，明天再來。';
      if (FU[f.id] && wallet) { wallet.earn(FU[f.id], f.name); extra += `福氣幣 +${FU[f.id]}。`; }
      makeupId = null;
      const yr = new Date().getFullYear();
      if (FESTIVALS.filter((x) => playable(x.id)).every((x) => stamped(x.id)) && state.festYear !== yr) { state.festYear = yr; save(); extra += '<br>印章冊集滿了！年度擺飾已經送到。'; onYearDone?.(yr); }
    } else if (!real) extra = `<br>（這是試玩，節日當天和前後 ${FEST_SPAN} 天來玩才會蓋章。）`;
    say(`${text}${extra}`, 'god');
    sfx.chime(); sfx.buzz?.([20, 50, 30]);
    stage?.buttons([{ label: '回到殿裡', primary: true, on: () => stop() }, { label: '印章冊', on: () => { stop(); openAlbum(); } }]);
    paintChip();
  }
  function stop(quiet) {
    stage?.destroy(); stage = null;
    host.hidden = true; wrap.classList.remove('festing');
    hidden.forEach((el) => { if (el.dataset.festHid) { el.hidden = false; delete el.dataset.festHid; } });
    hidden = [];
    if (!quiet) say('回到殿裡了。左上角的燈籠可以看節慶印章冊。');
  }

  btn.addEventListener('click', () => {
    sfx.knock();
    const ts = todayList();
    // 同一天有好幾個節慶：打開印章冊讓人選
    if (ts.length === 1) start(ts[0].f.id, { real: true, L: ts[0].L, off: ts[0].off }); else openAlbum();
  });
  paintChip();
  return {
    openAlbum, start, stop, paintChip,
    greetLine() { // 進廟的招呼加一句節慶
      const ts = todayList();
      if (ts.length) { const left = ts.filter((x) => state.festStamps[x.f.id] !== dayKey() && !(x.off !== 0 && stamped(x.f.id))); return left.length ? `${left.map((x) => `${when(x)}是<b>${x.f.name}</b>`).join('、')}，點左上角的燈籠玩「${left.map((x) => x.f.game).join('」「')}」，可以蓋節慶印章、拿福氣幣。` : ''; }
      const nd = nextDates(), soon = FESTIVALS.find((f) => nd[f.id] && nd[f.id].days > 0 && nd[f.id].days <= 3);
      return soon ? `再 ${nd[soon.id].days} 天就是<b>${soon.name}</b>了，到時候記得回來玩「${soon.game}」。` : '';
    },
  };
}

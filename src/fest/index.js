// 節慶入口：場景左上角的燈籠按鈕 → 節慶印章冊；節日前後三天都可以玩那個節慶的小遊戲並蓋章。
// 平常日也能「試玩」（不蓋章），方便預覽。
import { FESTIVALS, festById, nearFests, nextDates, makeStage, lunarOf, FEST_SPAN } from './core.js';

// 節慶小遊戲的程式很大，不放第一包。日曆、印章冊要用到的「哪天玩什麼」先放在這裡（要跟遊戲檔的 days 一致），
// 真正的遊戲在 games-all.js，閒置幾秒後或按下開始時才載入。
const META = {
  chunjie: { days: ['搶頭香', '回娘家發紅包', '赤狗日早早睡', '接神擺四果', '開工放鞭炮'] },
  zhongyuan: { days: ['寫牌位・放水燈', '普渡・燒法船'], dayLabels: ['十四', '十五'], dayOf: (L) => Math.min(2, Math.max(1, (L?.day || 14) - 13)) },
};
const PLAYABLE = new Set(['dongzhi', 'songshen', 'chuxi', 'chunjie', 'tiangong', 'yuanxiao', 'qingming', 'duanwu', 'qixi', 'zhongqiu', 'chongyang', 'weiya', 'fengpao', 'qigui', 'qianggu', 'zhongyuan', 'mazu']);
let GAMES = null, gamesP = null;
const loadGames = () => (gamesP ||= import('./games-all.js').then((m) => { GAMES = m.GAMES; return GAMES; }));
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
idle(() => { const n = navigator.connection || {}; if (!(n.saveData || n.type === 'cellular' || /(^|-)(2g|3g)$/.test(n.effectiveType || ''))) setTimeout(loadGames, 3000); }); // 第一畫面出來、安靜幾秒後先在背景載好
// 好幾天的節慶（春節初一～初五、中元十四～十五）：今天是第幾天、每天的標籤
const CN = '一二三四五';
const dayOf = (id, L) => { const g = META[id]; if (!g?.days) return 1; return g.dayOf ? g.dayOf(L) : Math.min(g.days.length, Math.max(1, L?.day || 1)); };
const dayLabel = (id, i) => META[id].dayLabels?.[i] ?? `初${CN[i]}`;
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
  // 印章是完成一次；熟練度讓節慶玩法有理由重玩。舊存檔會自然建立這欄。
  state.festProgress ||= {};
  // 只記錄玩法表現，不影響籤詩、擲筊或祈福結果。
  state.festivalMemories ||= [];
  const progress = (id) => state.festProgress[id] || (state.festProgress[id] = { plays: 0, days: [] });
  const memoryText = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const remember = (f, text, memory) => {
    state.festivalMemories.push({ id: f.id, y: new Date().getFullYear(), day: dayKey(), title: f.name, tag: memory?.tag || '完成參拜', badges: memory?.badges || [], text: memoryText(memory?.text || text) });
    state.festivalMemories = state.festivalMemories.slice(-40);
  };
  const progressLabel = (id) => {
    const p = progress(id), target = META[id]?.days?.length || 3;
    return `${Math.min(p.plays, 99)} 次${META[id]?.days ? `・${p.days.length}/${target} 日` : ''}`;
  };
  const currentYear = () => new Date().getFullYear();
  const yearMemories = () => state.festivalMemories.filter((m) => m.y === currentYear());
  const replayLine = (f, p, memories) => {
    if (!p.plays) return '第一次參拜：來留下今年的第一枚足跡';
    if (f.id === 'tiangong') {
      const branches = new Set(memories.map((m) => m.tag).filter((tag) => tag?.includes('子時敬天') || tag?.includes('甘蔗園避難')));
      if (branches.size >= 2) return '天公生雙支線已收齊：兩段參拜足跡都在香客簿';
      if (branches.size === 1) return `天公生支線 1/2：再訪完成另一條${branches.has('天公生・子時敬天') ? '甘蔗園避難' : '子時敬天'}`;
    }
    if (f.id === 'qingming') {
      const family = new Set(memories.flatMap((m) => m.badges || []).filter((b) => b.startsWith('清明・家人・')));
      if (family.size >= 5) return `全家五種口味都收齊，口味簿最佳 ${state.qmBest || family.size} 捲`;
      return `家人口味簿 ${family.size}/5：再來服務${['阿公', '阿嬤', '小朋友', '爸爸', '媽媽'].filter((_, i) => !family.has(`清明・家人・${['agong', 'ama', 'kid', 'dad', 'mom'][i]}`)).slice(0, 2).join('、') || '其他家人'}`;
    }
    if (f.id === 'yuanxiao') {
      const badges = new Set(memories.flatMap((m) => m.badges || []));
      if (badges.has('元宵・無提示完成') && badges.has('元宵・燈謎王')) return '元宵兩枚燈謎徽記都收齊：還能回來挑戰不同題庫';
      if (badges.has('元宵・無提示完成')) return '無提示完成已收集：再挑戰一次成為燈謎王';
      if (badges.has('元宵・燈謎王')) return '燈謎王足跡已留下：再挑戰一次無提示完成';
    }
    if (p.plays === 1) return '再來一次：看看能不能留下更漂亮的成果';
    if (p.plays === 3) return '熟練已解鎖：可以挑戰自己的最佳紀錄';
    if (f.id === 'tiangong' && p.plays < 3) return '天公生支線還可再走一次，留下另一段參拜回憶';
    return '再訪廟裡，留下不同的一段節慶回憶';
  };

  const stamped = (id) => {
    const s = state.festStamps[id]; if (!s) return false;
    const [y, m, d] = s.split('-').map(Number);
    return (Date.now() - new Date(y, m - 1, d).getTime()) / 864e5 < STAMP_DAYS;
  };
  const playable = (id) => PLAYABLE.has(id);
  // 今天可以玩的節慶（同一天可能不只一個）
  const todayList = () => nearFests().filter((x) => playable(x.f.id));
  const when = (x) => (x.off === 0 ? '今天' : x.off > 0 ? `${x.off}天前` : `${-x.off}天後`);

  function paintChip() {
    const ts = todayList(), t = ts[0];
    if (t) {
      btn.classList.add('today');
      const g = META[t.f.id] || {}, di = dayOf(t.f.id, t.L) - 1;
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
    const year = currentYear(), memories = yearMemories();
    const body = openSheet('節慶印章冊', `
      <div class="fest-book-head"><div><b>今年香客簿</b><small>${got}/${FESTIVALS.length} 枚節慶印章・${memories.length} 段參拜足跡</small></div><strong>${Math.round(got / FESTIVALS.length * 100)}%</strong></div>
      <p class="hint">每到一個節慶，<b>節日當天和前後 ${FEST_SPAN} 天</b>來廟裡玩那個節慶的小遊戲，就能蓋一枚章、拿福氣幣。印章記錄「來過」，香客簿則記錄你怎麼參拜、下次還能挑戰什麼。</p>
      ${ts.map((x) => `<button type="button" class="btn" data-go="${x.f.id}">${x.off === 0 ? '今天是' : `${when(x)}是`}${x.f.name}：${x.f.game}${stamped(x.f.id) && state.festStamps[x.f.id] === dayKey() ? '（已蓋章）' : ''}</button>`).join('')}
      <div class="stamp-grid">${list.map((f) => {
        const n = nd[f.id], s = stamped(f.id);
        const p = progress(f.id), fm = memories.filter((m) => m.id === f.id), latest = fm.at(-1);
        return `<div class="stamp${s ? ' got' : ''}${isToday(f.id) ? ' now' : ''}">
          <div class="stamp-seal" aria-hidden="true">${s ? f.name : ''}</div>
          <div class="stamp-info"><b>${f.name}</b><span>${f.game}</span><small>${f.date}${n ? `・${n.days === 0 ? '今天' : `${md(n.date)}，還有 ${n.days} 天`}` : ''}</small><small class="muted">熟練 ${progressLabel(f.id)}${p.plays >= 3 ? '・已解鎖回饋' : `・再 ${3 - p.plays} 次解鎖回饋`}</small>${latest ? `<small class="fest-latest">最近：${latest.tag}</small><small class="fest-next">${replayLine(f, p, fm)}</small>` : `<small class="fest-next">${replayLine(f, p, fm)}</small>`}</div>
          ${playable(f.id) ? `<button type="button" class="chip" data-try="${f.id}">${isToday(f.id) ? '開始' : '試玩'}</button>${!s && !isToday(f.id) && !ts.some((x) => x.f.id === f.id) && n && n.days > 180 ? `<button type="button" class="chip" data-makeup="${f.id}">補玩 ${MAKEUP_FU} 福</button>` : ''}` : '<span class="chip soon">籌備中</span>'}
        </div>`;
      }).join('')}</div>
      ${got ? '<button type="button" class="btn ghost" id="bookShare">把印章冊做成分享圖</button>' : ''}
      ${memories.length ? `<div class="fest-memory"><b>${year} 年最近參拜足跡</b>${memories.slice(-5).reverse().map((m) => `<p><b>${m.title}</b>・${m.tag}<br><span>${memoryText(m.text)}</span></p>`).join('')}</div>` : ''}
      <p class="muted small">已經過了的節慶（還沒蓋章）可以花 ${MAKEUP_FU} 福氣幣補玩一次、補蓋章。試玩不會蓋章；節日當天和前後 ${FEST_SPAN} 天玩才會蓋。</p>`);
    body.addEventListener('click', async (e) => {
      if (e.target.closest('#bookShare')) { shareBook?.(await renderBook()); return; }
      const mk = e.target.closest('[data-makeup]');
      if (mk) { if (!wallet?.spend(MAKEUP_FU, `補玩${festById(mk.dataset.makeup).name}`)) return; makeupId = mk.dataset.makeup; closeSheet(); start(makeupId, { real: true, day: META[makeupId]?.days ? 1 : undefined }); return; }
      const b = e.target.closest('[data-go],[data-try]'); if (!b) return;
      const id = b.dataset.go || b.dataset.try;
      if (META[id]?.days && !isToday(id)) { pickDay(id); return; }
      closeSheet(); start(id, { real: isToday(id), L: nearOf(id)?.L, off: nearOf(id)?.off });
    });
  }
  // 好幾天的節慶試玩：選哪一天
  function pickDay(id) {
    const f = festById(id), g = META[id];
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
  const canStamp = (id, real) => real && state.festStamps[id] !== dayKey() && ((META[id]?.days && curOff === 0) || !stamped(id) || makeupId === id);
  if (import.meta.env.DEV) window.__fest = { start: (...a) => start(...a), stage: () => stage, games: () => GAMES, finish: (id, t) => finish(festById(id), true, t), skip: (id) => skipCard(festById(id), id, {}) }; // 測試用：直接開某個節慶某一天
  function start(id, opt = {}) {
    if (GAMES) return startNow(id, opt);
    if (!PLAYABLE.has(id)) return;
    say('節慶準備中，等一下下…', 'temple'); // 第一次點開時才下載遊戲，通常不到一秒
    loadGames().then(() => startNow(id, opt)).catch(() => say('節慶遊戲載入失敗，網路穩一點再試一次。', 'temple'));
  }
  function startNow(id, { real = false, day, L: festL, off = 0 } = {}) {
    curOff = off;
    const f = festById(id), game = GAMES[id];
    if (!game) return;
    if (stage) stop(true);
    // 收起殿裡的按鈕列和神明列，小遊戲用自己的
    hidden = [...document.querySelectorAll('nav.bar:not([hidden]), #godBar, #festBtn, #questBtn')];
    hidden.forEach((el) => { el.dataset.festHid = '1'; el.hidden = true; });
    host.hidden = false; wrap.classList.add('festing');
    stage = makeStage(host, { sfx, say, title: `${f.name}・${f.game}`, goal: real ? '玩完蓋節慶章' : '試玩（不蓋章）', onClose: () => skipCard(f, id, { real, day, L: festL, off }) });
    const L = festL || lunarOf(new Date()); // 補玩時用節日那天的農曆（春節第幾天、中元哪一天）
    sfx.chime();
    game.play(stage, {
      real, reward: canStamp(id, real), day: day || dayOf(id, L), // reward：這次玩完會蓋章、能拿獎勵（遊戲自己發福氣幣時看這個）
      chars, me: chars.me(), esc, state, save,
      goHall: (h) => { stop(true); if (h) goHall(h); },
      done: (text, memory) => finish(f, real, text, memory),
    });
  }
  // 跳過：同一張結果卡，說清楚沒蓋章、沒獎勵，並給下一步
  function skipCard(f, id, opt) {
    if (!stage) return;
    const st = stage;
    st.result({ status: 'skip', title: `先不玩「${f.game}」`, say: '沒關係，節日前後三天都還能再來玩。', got: [], next: opt.real ? '這次沒有蓋章、也沒有獎勵。' : '試玩本來就不蓋章。',
      buttons: [{ label: '再玩一次', primary: true, on: () => start(id, opt) }, { label: '回正殿', on: () => stop() }, { label: '看節慶冊', on: () => { stop(true); openAlbum(); } }] });
  }
  function finish(f, real, text, memory) {
    const got = []; let note = '';
    // 好幾天的節慶（春節、中元）在正日每天都能蓋；其他節慶前後三天裡蓋一次就好
    const can = canStamp(f.id, real);
    let mastery = '';
    if (real) {
      remember(f, text, memory);
      const p = progress(f.id);
      p.plays++;
      if (META[f.id]?.days) {
        const di = dayOf(f.id, lunarOf(new Date()));
        if (di && !p.days.includes(di)) p.days.push(di);
      }
      if (p.plays === 3 || p.plays === 7) {
        const reward = p.plays === 3 ? 30 : 70;
        wallet?.earn(reward, `${f.name}熟練里程碑`);
        mastery = `${f.name}熟練 ${p.plays} 次・福氣幣 +${reward}`;
        got.push(`節慶熟練里程碑・福氣幣 +${reward}`);
      }
      save();
    }
    if (real && !can) note = '這個節慶的章已經蓋過了，玩得開心！';
    if (can) {
      const first = !stamped(f.id);
      state.festStamps[f.id] = dayKey(); state.fish += 6; save(); updateFish?.(); dispatchEvent(new CustomEvent('temple:track', { detail: { name: 'fest_stamp', data: { id: f.id } } }));
      got.push(first ? `節慶印章「${f.name}」` : '節慶印章（今天的）', '小魚乾 ×6');
      if (FU[f.id] && wallet) { wallet.earn(FU[f.id], f.name); got.push(`福氣幣 +${FU[f.id]}`); }
      makeupId = null;
      const yr = new Date().getFullYear();
      if (FESTIVALS.filter((x) => playable(x.id)).every((x) => stamped(x.id)) && state.festYear !== yr) { state.festYear = yr; save(); got.push('年度擺飾'); onYearDone?.(yr); }
    } else if (!real) note = `這是試玩，節日當天和前後 ${FEST_SPAN} 天來玩才會蓋章。`;
    if (mastery) note = mastery + (note ? `。${note}` : '。');
    sfx.chime(); sfx.buzz?.([20, 50, 30]);
    paintChip();
    const st = stage; if (!st) return;
    st.result({ status: 'done', title: `${f.name}・${f.game}`, say: text, got, next: note || '明天再來，還有新的小任務。',
      buttons: [{ label: '回正殿', primary: true, on: () => stop() }, { label: '看節慶冊', on: () => { stop(true); openAlbum(); } }] });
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

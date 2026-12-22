// 回訪的理由：今日值日神明、今日挑戰、連續天數里程碑、參拜完成預告、節慶預告、加入主畫面教學、香火成績單。
// 存檔：state.dayGod / state.challenge { date, done } / state.msGot { 7, 30 } / state.visitDays / state.a2hs / state.prevDay / state.festHeads
import { wallet } from './wallet.js';

export function createRetention(ctx) {
  const { state, save, HALLS, FESTS, lunar, dayKey, qbook, openSheet, closeSheet, esc } = ctx; // daily、decor 要晚一點才建好，用到才取
  const allIds = Object.keys(HALLS), ids = allIds;
  const openIds = () => { const o = allIds.filter((i) => !ctx.lockDay?.(i)); return o.length ? o : allIds; }; // 還沒開門的殿不挑（30 天旅程）
  const hash = (s) => { let h = 7; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };

  /* ---- 值日神明：初一媽祖、十五觀音，其他日子輪流 ---- */
  function godOfDay(d = new Date()) {
    const L = lunar(d);
    const ids = openIds();
    if (L?.day === 1) return 'main';
    if (L?.day === 15 && ids.includes('gy')) return 'gy';
    return ids[hash(dayKey(d)) % ids.length];
  }
  const isDayGod = (h) => godOfDay() === h;

  /* ---- 今日挑戰：指定某殿做一次招牌動作 ---- */
  const KINDS = [['incense', '上一炷香'], ['draw', '求一支籤']];
  function challenge() {
    if (state.challenge?.date !== dayKey() || (!state.challenge.done && ctx.lockDay?.(state.challenge.hall))) {
      const ids = openIds(), r = hash('ch' + dayKey());
      const kind = KINDS[r % KINDS.length], hall = ids[(r >>> 3) % ids.length];
      state.challenge = { date: dayKey(), kind: kind[0], hall, done: false }; save();
    }
    const c = state.challenge;
    return { ...c, text: `到${HALLS[c.hall].god}那裡${KINDS.find((k) => k[0] === c.kind)[1]}`, reward: 25 };
  }
  function hit(kind, hall) {
    const c = challenge();
    if (c.done || c.kind !== kind || c.hall !== hall) return;
    state.challenge.done = true; save();
    wallet.earn(c.reward, '今日挑戰', 182, 300);
    setTimeout(() => ctx.daily?.showToast(`<b>今日挑戰完成</b><br>${esc(c.text)}，福氣幣 +${c.reward}`), 900);
  }

  /* ---- 上香時：值日神明加碼、挑戰 ---- */
  function onIncense(hall) {
    hit('incense', hall);
    if (isDayGod(hall) && state.dayGodDone !== `${dayKey()}|${hall}`) {
      state.dayGodDone = `${dayKey()}|${hall}`; save();
      wallet.earn(10, '值日神明加碼', 182, 270);
      setTimeout(() => ctx.daily?.showToast(`<b>今天${HALLS[hall].god}值日</b><br>福氣幣加碼 +10`), 1400);
    }
  }
  function milestone(streak) {
    state.msGot ||= {};
    if ((streak === 7 || streak === 30) && !state.msGot[streak]) {
      state.msGot[streak] = 1; const g = ctx.decor.gift(`連續 ${streak} 天`); save();
      setTimeout(() => ctx.daily?.showToast(`<b>連續參拜 ${streak} 天</b><br>擺飾：${g}`), 2600);
    }
  }

  /* ---- 廟務共修：不是蓋自己的城，而是一起把既有廟宇照顧得更完整 ---- */
  const TEMPLE_STAGES = [
    [0, '香火初起', '山門與正殿已經有人守著'],
    [30, '香客漸聚', '廟埕開始有更多香客與小攤'],
    [100, '鐘鼓有聲', '鐘鼓樓與夜間燈火逐步恢復'],
    [250, '花園成蔭', '後院花園與靜心路線逐步整理'],
    [500, '香火鼎盛', '整座廟宇成為大家共同照顧的家'],
  ];
  function growth() {
    const days = ids.reduce((n, h) => n + (ctx.daily?.xh(h)?.days || 0), 0);
    let stage = 0;
    TEMPLE_STAGES.forEach(([at], i) => { if (days >= at) stage = i; });
    const next = TEMPLE_STAGES[stage + 1];
    return { days, stage, name: TEMPLE_STAGES[stage][1], text: TEMPLE_STAGES[stage][2], next: next ? next[0] - days : 0, nextName: next?.[1] || '' };
  }

  /* ---- 預告：明天是什麼日子、下個節慶、差幾天升級 ---- */
  const festOn = (d) => { const L = lunar(d); return L ? FESTS.find(([m, a, b]) => L.mon === m && L.day >= a && L.day <= b) : null; };
  function nextFest(max = 60) {
    const t = new Date();
    for (let i = 1; i <= max; i++) { const d = new Date(t); d.setDate(t.getDate() + i); const f = festOn(d); if (f && !festOn(new Date(d.getTime() - 864e5))?.[3]?.startsWith?.(f[3])) return { n: i, name: f[3], d }; }
    return null;
  }
  function previewLines(hall) {
    const out = [], t = new Date(); t.setDate(t.getDate() + 1);
    const L = lunar(t), f = festOn(t);
    if (f) out.push(`明天${L ? `${L.text.replace('農曆', '')}・` : ''}${f[3]}`);
    else if (L && (L.day === 1 || L.day === 15)) out.push(`明天${L.text.replace('農曆', '')}，初一十五香火旺`);
    const x = ctx.daily?.xh(hall);
    if (x && x.lv < 8) out.push(`再 ${x.next - x.days} 天${HALLS[hall].god}香火升 Lv.${x.lv + 1}`);
    const nf = !f && nextFest(); if (nf && nf.n > 1) out.push(`${nf.name}還有 ${nf.n} 天`);
    out.push(`明天值日：${HALLS[godOfDay(t)].god}`);
    return out.slice(0, 3);
  }
  function showPreview(hall) {
    if (state.prevDay === dayKey()) return; state.prevDay = dayKey(); save();
    ctx.daily?.showToast(`<b>明天見</b><br>${previewLines(hall).map(esc).join('<br>')}`);
  }
  // 節慶前 3 天：開頁時預告一次
  function festHeadsUp() {
    const nf = nextFest(3); if (!nf || state.festHeads === `${dayKey()}|${nf.name}`) return;
    state.festHeads = `${dayKey()}|${nf.name}`; save();
    setTimeout(() => ctx.daily?.showToast(`<b>${esc(nf.name)}快到了</b><br>還有 ${nf.n} 天，到時候廟裡會有特別的活動`), 3500);
  }

  /* ---- 加入主畫面 ---- */
  let deferred = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function visit() { const v = (state.visitDays ||= []); if (!v.includes(dayKey())) { v.push(dayKey()); if (v.length > 10) v.shift(); save(); } }
  function maybeA2HS() {
    if (state.a2hs || standalone() || (state.visitDays?.length || 0) < 2) return;
    state.a2hs = 1; save();
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setTimeout(() => {
      const body = openSheet('把廟放到手機桌面', `<p class="hint">這是你第二次來。放到主畫面，每天一點就開，像真的順路進廟拜一下。</p>
        ${ios ? `<ol class="a2-steps"><li>用 <b>Safari</b> 開這個網頁（不是 LINE 或 IG 裡面開的）</li><li>點下方中間的<b>分享</b>按鈕（方框加向上箭頭）</li><li>往下滑，點<b>加入主畫面</b></li><li>右上角按<b>新增</b>，桌面就有廟的圖示了</li></ol>`
          : deferred ? '<button class="btn gold" id="a2Go">加到主畫面</button>' : '<ol class="a2-steps"><li>點瀏覽器右上角的<b>選單（⋮）</b></li><li>選<b>安裝應用程式</b>或<b>加到主畫面</b></li></ol>'}
        <button class="btn ghost" id="a2Close">下次再說</button>`);
      body.querySelector('#a2Go')?.addEventListener('click', async () => { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; closeSheet(); });
      body.querySelector('#a2Close').addEventListener('click', closeSheet);
    }, 7000);
  }

  /* ---- 香火成績單（分享圖） ---- */
  async function renderReport(faceUrl) {
    const W = 800, H = 1000, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#8E2A1E'); grd.addColorStop(1, '#4A1410'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = '#FFF4E0'; g.beginPath(); g.roundRect(40, 40, W - 80, H - 80, 36); g.fill();
    g.strokeStyle = '#C99A3A'; g.lineWidth = 6; g.beginPath(); g.roundRect(58, 58, W - 116, H - 116, 28); g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#8E2A1E'; g.font = '900 54px "Noto Serif TC", serif'; g.fillText('香火成績單', W / 2, 150);
    g.fillStyle = '#8A5A32'; g.font = '28px sans-serif'; g.fillText('心靈大廟', W / 2, 192);
    if (faceUrl) {
      try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = faceUrl; });
        g.save(); g.beginPath(); g.arc(W / 2, 300, 72, 0, Math.PI * 2); g.clip(); g.drawImage(im, W / 2 - 72, 228, 144, 144 * im.height / im.width); g.restore();
        g.strokeStyle = '#C99A3A'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 300, 72, 0, Math.PI * 2); g.stroke(); } catch {}
    }
    g.fillStyle = '#3B1F17'; g.font = '700 40px sans-serif'; g.fillText(state.name || '香客', W / 2, 420);
    const top = ids.map((h) => [h, ctx.daily?.xh(h)]).sort((a, b) => (b[1]?.days || 0) - (a[1]?.days || 0))[0];
    const rows = [
      ['連續參拜', `${state.streak || 0} 天`],
      ['香火最旺', top && top[1]?.days ? `${HALLS[top[0]].god} Lv.${top[1].lv}（${top[1].days} 天）` : '還沒開始'],
      ['籤詩收集', `${qbook.sum()}／${qbook.all()} 支`],
      ['廟宇擺飾', `${state.decor?.own?.length || 0} 件`],
    ];
    rows.forEach(([k, v], i) => {
      const y = 520 + i * 100;
      g.fillStyle = '#FFE9C2'; g.beginPath(); g.roundRect(110, y - 54, W - 220, 80, 20); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#8A5A32'; g.font = '30px sans-serif'; g.fillText(k, 140, y);
      g.textAlign = 'right'; g.fillStyle = '#8E2A1E'; g.font = '900 36px sans-serif'; g.fillText(v, W - 140, y);
    });
    g.textAlign = 'center'; g.fillStyle = '#8A5A32'; g.font = '26px sans-serif'; g.fillText(new Date().toLocaleDateString('zh-TW'), W / 2, 930);
    return c;
  }
  async function renderQiyu(q, faceUrl) {
    const W = 800, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#2A1A4A'); grd.addColorStop(1, '#8E2A1E'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,224,150,${0.15 + (i % 5) * 0.1})`; g.beginPath(); g.arc((i * 137) % W, (i * 89) % 420, 2 + (i % 3), 0, 7); g.fill(); }
    g.textAlign = 'center'; g.fillStyle = '#FFE08A'; g.font = '900 40px "Noto Serif TC", serif'; g.fillText('✦ 廟裡的奇遇 ✦', W / 2, 120);
    g.fillStyle = '#FFF4E0'; g.font = '900 84px "Noto Serif TC", serif'; g.fillText(q.name, W / 2, 290);
    g.font = '34px sans-serif'; const words = q.text; const per = 16;
    for (let i = 0; i * per < words.length && i < 4; i++) g.fillText(words.slice(i * per, (i + 1) * per), W / 2, 400 + i * 54);
    if (faceUrl) { try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = faceUrl; }); g.save(); g.beginPath(); g.arc(120, 690, 48, 0, 7); g.clip(); g.drawImage(im, 72, 642, 96, 96 * im.height / im.width); g.restore(); } catch {} }
    g.textAlign = 'left'; g.fillStyle = '#FFE9C2'; g.font = '28px sans-serif'; g.fillText(`${state.name || '香客'}・${new Date().toLocaleDateString('zh-TW')}`, 190, 680);
    g.fillStyle = '#C99A3A'; g.font = '24px sans-serif'; g.fillText('心靈大廟', 190, 718);
    return c;
  }
  return { renderQiyu, godOfDay, isDayGod, challenge, hit, onIncense, milestone, growth, previewLines, showPreview, festHeadsUp, visit, maybeA2HS, renderReport };
}

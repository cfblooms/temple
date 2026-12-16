// 籤詩冊：每殿一頁，抽到的籤點亮；抽籤優先抽還沒抽過的；集滿一殿給福氣幣。
// 存檔：state.qbook = { 殿id: [籤號...] }，state.qbookDone = { 殿id: true }
import { wallet } from './wallet.js';

const imgs = import.meta.glob('./assets/qianbook/*.webp', { eager: true, import: 'default' });
const CARD = imgs['./assets/qianbook/card.webp'], LOCKED = imgs['./assets/qianbook/card-locked.webp'];
export const FULL_REWARD = 150; // 集滿一殿的福氣幣

export function createQianBook({ state, save, QIAN_LISTS, HALLS, SUB, openSheet, esc, cn, HIDDEN_NO = {}, hiddenOpen = () => false, goldOf = () => false, onFull = () => {} }) {
  const book = () => (state.qbook ||= {});
  const got = (h) => book()[h] || (book()[h] = []);
  // 隱藏籤還沒解鎖前不算進總數
  const hid = (h) => (HIDDEN_NO[h] && !hiddenOpen(h) ? 1 : 0);
  const total = (h) => (QIAN_LISTS[h]?.length || 0) - hid(h);
  const sum = () => Object.keys(QIAN_LISTS).reduce((n, h) => n + (book()[h]?.length || 0), 0);
  const all = () => Object.keys(QIAN_LISTS).reduce((n, h) => n + total(h), 0);

  // 抽籤：還沒抽過的優先，全部抽過才會重複
  function pick(h, count) {
    count -= hid(h);
    const have = new Set(got(h)), unseen = [];
    for (let i = 1; i <= count; i++) if (!have.has(i)) unseen.push(i);
    const pool = unseen.length ? unseen : Array.from({ length: count }, (_, i) => i + 1);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const gold = (h) => (goldOf(h)); // 該殿香火第 4 級：籤詩卡金邊
  // 求到籤（擲出聖筊確認後）記下來；回傳 { isNew, full }
  function record(h, no) {
    const list = got(h); if (list.includes(no)) return { isNew: false, full: false };
    list.push(no);
    const full = list.length >= total(h) && !(state.qbookDone ||= {})[h];
    if (full) { state.qbookDone[h] = true; wallet.earn(FULL_REWARD, `${HALLS[h]?.god || ''}籤集滿`, 182, 300); onFull(h); }
    save(); return { isNew: true, full };
  }
  // 「新」字紅印章：蓋在籤詩面板右上角
  function seal() {
    const host = document.querySelector('#sheet .sheet-panel, #sheet > div') || document.getElementById('sheet');
    if (!host) return;
    const s = document.createElement('div'); s.className = 'qb-seal'; s.textContent = '新'; s.setAttribute('aria-label', '新的一支籤');
    host.appendChild(s); setTimeout(() => s.remove(), 4200);
  }

  function open(startHall) {
    const hs = Object.keys(QIAN_LISTS);
    let cur = hs.includes(startHall) ? startHall : (hs.includes(state.home) ? state.home : 'main'), sel = 0;
    const body = openSheet('籤詩冊', '');
    const paint = () => {
      const list = QIAN_LISTS[cur].filter((q) => !q.hidden || hiddenOpen(cur)), have = new Set(got(cur)), H = HALLS[cur], qn = cur === 'main' ? '心安籤' : SUB[cur]?.qianName || '籤';
      const done = !!state.qbookDone?.[cur];
      body.innerHTML = `
        <p class="hint">抽到的籤會在這裡亮起來。每殿抽的時候會<b>先抽還沒抽過的</b>，集滿一殿有 <b>福氣幣 +${FULL_REWARD}</b> 和一件廟宇擺飾。</p>
        <div class="qb-sum"><b>${sum()}</b>／${all()} 支　<small>全廟收集</small></div>
        <div class="qb-tabs" role="tablist">${hs.map((h) => `<button type="button" role="tab" data-h="${h}" class="${h === cur ? 'on' : ''}" aria-selected="${h === cur}">${esc(HALLS[h].god)}<small>${got(h).length}/${total(h)}</small></button>`).join('')}</div>
        <p class="qb-h"><b>${esc(H.name)}・${qn}</b>　${have.size}／${list.length}${done ? '　✓ 已集滿' : ''}</p>
        <div class="qb-grid${list.length > 30 ? " many" : ""}">${list.map((q) => `<button type="button" class="qb-card${q.hidden ? ' hid' : ''}${gold(cur) ? ' gold' : ''}${have.has(q.no) ? ' on' : ''}${sel === q.no ? ' sel' : ''}" data-no="${q.no}" ${have.has(q.no) ? '' : 'disabled'} aria-label="第${cn(q.no)}籤${have.has(q.no) ? '：' + esc(q.title) : '（還沒抽到）'}"><img src="${have.has(q.no) ? CARD : LOCKED}" alt=""><b>${q.no}</b>${have.has(q.no) ? `<i>${esc(q.title)}</i>` : ''}</button>`).join('')}</div>
        <div class="qb-detail" id="qbDetail">${sel ? detail(list.find((x) => x.no === sel)) : '<small>點亮起來的籤，可以再讀一次籤詩。</small>'}</div>`;
      body.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => { cur = b.dataset.h; sel = 0; paint(); }));
      body.querySelectorAll('.qb-card.on').forEach((b) => b.addEventListener('click', () => { sel = +b.dataset.no; paint(); body.querySelector('#qbDetail')?.scrollIntoView({ block: 'nearest' }); }));
    };
    const detail = (q) => q ? `<b>第${cn(q.no)}籤・${esc(q.title)}　${esc(q.level)}</b><p>${q.poem.map(esc).join('<br>')}</p><p>${esc(q.gist)}</p><small>${esc(q.tip)}</small>` : '';
    paint();
  }
  return { pick, record, seal, open, sum, all };
}

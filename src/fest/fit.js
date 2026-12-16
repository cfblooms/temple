// 小遊戲畫面的版面保險：不管各玩法怎麼放字，都不讓字被按鈕蓋住、不超出螢幕、數字看得清楚。
// 掛在舞台上：按鈕換了、畫面加了字，下一個畫面更新時自動重排一次。
const NS = 'http://www.w3.org/2000/svg';
const WRAP_AT = /[，、。！？：；,!?]/;

function splitTwo(s) {
  const mid = s.length / 2; let best = -1;
  for (let i = 0; i < s.length - 1; i++) if (WRAP_AT.test(s[i]) && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  const at = best >= 0 && Math.abs(best - mid) < s.length / 3 ? best + 1 : Math.ceil(mid);
  return [s.slice(0, at), s.slice(at)];
}

export function installFit(svg, world, host) {
  let queued = 0;
  const run = () => {
    queued = 0;
    if (!svg.isConnected) return;
    const sr = svg.getBoundingClientRect(); if (!sr.width) return;
    const ctm = svg.getScreenCTM(); if (!ctm) return;
    const k = ctm.a || 1; // 1 個畫面單位 = k 像素
    const btns = [...host.querySelectorAll('.fest-actions .fest-btn')].map((b) => b.getBoundingClientRect()).filter((r) => r.width);
    // 1) 提示字：太寬就分兩行，被按鈕蓋到就整塊往上讓
    for (const t of world.querySelectorAll('text.fest-tip')) {
      if (t.closest('[display="none"]') || t.dataset.fitDone === String(btns.length) + t.textContent) continue;
      const y0 = +t.getAttribute('y');
      const src = t.textContent;
      t.removeAttribute('transform'); if (t.querySelector('tspan')) t.textContent = src;
      let r = t.getBoundingClientRect(); if (!r.width) continue;
      const room = sr.width - 28;
      if (r.width > room && src.length > 6) {
        const [a, b] = splitTwo(src), x = t.getAttribute('x') || 0;
        t.textContent = ''; for (const [i, s] of [a, b].entries()) { const sp = document.createElementNS(NS, 'tspan'); sp.setAttribute('x', x); if (i) sp.setAttribute('dy', '1.25em'); sp.textContent = s; t.appendChild(sp); }
        r = t.getBoundingClientRect();
        if (r.width > room) { const s = room / r.width; t.setAttribute('transform', `translate(${x} 0) scale(${s.toFixed(3)}) translate(${-x} 0)`); }
      }
      if (y0 > 500) { // 底部提示：往上讓開按鈕
        r = t.getBoundingClientRect();
        let up = 0;
        for (const b of btns) { const hOverlap = r.left < b.right + 2 && r.right > b.left - 2; if (hOverlap && r.bottom > b.top - 4 && r.top < b.bottom) up = Math.max(up, r.bottom - (b.top - 6)); }
        if (up > 0) { const tf = t.getAttribute('transform') || ''; t.setAttribute('transform', `translate(0 ${(-up / k).toFixed(1)}) ${tf}`.trim()); }
      }
      t.dataset.fitDone = String(btns.length) + t.textContent;
    }
    // 2) 計數字：後面墊一塊深色小膠囊，疊在背景圖案上也讀得到
    for (const t of world.querySelectorAll('text.fest-sign')) {
      if (t.closest('[display="none"]')) continue;
      let pill = t.previousElementSibling?.classList?.contains('fest-pill') ? t.previousElementSibling : null;
      const b = t.getBBox(); if (!b.width) continue;
      if (!pill) { pill = document.createElementNS(NS, 'rect'); pill.setAttribute('class', 'fest-pill'); pill.setAttribute('pointer-events', 'none'); t.parentNode.insertBefore(pill, t); }
      const tr = t.getAttribute('transform'); if (tr) pill.setAttribute('transform', tr); else pill.removeAttribute('transform');
      pill.setAttribute('x', b.x - 12); pill.setAttribute('y', b.y - 3); pill.setAttribute('width', b.width + 24); pill.setAttribute('height', b.height + 6); pill.setAttribute('rx', (b.height + 6) / 2);
      pill.setAttribute('fill', '#2A1208'); pill.setAttribute('opacity', '.62');
      pill.setAttribute('stroke', '#E8B07A'); pill.setAttribute('stroke-opacity', '.55');
    }
  };
  const queue = () => { if (!queued) queued = requestAnimationFrame(run); };
  const mo = new MutationObserver(queue);
  mo.observe(world, { childList: true, subtree: true, characterData: true });
  mo.observe(host.querySelector('.fest-actions'), { childList: true });
  addEventListener('resize', queue);
  queue();
  return () => { mo.disconnect(); removeEventListener('resize', queue); cancelAnimationFrame(queued); };
}

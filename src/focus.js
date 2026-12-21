// 專注模式：小遊戲／節慶進行中，頂端只留「活動名稱、目標、進度」＋聲音設定；福氣幣、逛廟、今日等先藏起來（CSS 靠 #sceneWrap.festing）。
let bar = null;
const ensure = () => {
  if (bar?.isConnected) return bar;
  const top = document.querySelector('header.top'); if (!top) return null;
  bar = document.createElement('div'); bar.className = 'focus-bar'; bar.hidden = true;
  bar.innerHTML = '<div class="fb-txt"><b class="fb-title"></b><span class="fb-goal"></span></div><div class="fb-step" aria-label="進度"></div>';
  top.insertBefore(bar, top.querySelector('.top-right'));
  return bar;
};
export const focus = {
  on(title, goal = '') { const b = ensure(); if (!b) return; b.querySelector('.fb-title').textContent = title; b.querySelector('.fb-goal').textContent = goal; b.querySelector('.fb-step').innerHTML = ''; b.hidden = false; },
  goal(t) { const b = ensure(); if (b) b.querySelector('.fb-goal').textContent = t; },
  step(n, total) {
    const b = ensure(); if (!b) return;
    b.querySelector('.fb-step').innerHTML = total > 0 ? `<span>${Math.min(n + 1, total)}／${total}</span>${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}` : '';
  },
  off() { if (bar) bar.hidden = true; },
};

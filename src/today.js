// 「今日」：把原本兩顆浮在場景上的膠囊（節慶倒數、今日小任務）合成一顆。
// 點開是一張小面板，再從面板進到原本的節慶印章冊、每日輕任務。
// 原本的兩顆按鈕還留在畫面裡（CSS 藏起來），這裡只是讀它們的文字、幫忙點它們，所以兩邊的邏輯都不用改。
export function initToday({ $, season, seasonLine, unlocked, wrap, openSheet, closeSheet, sfx, qianBook, decorShop, extras, report, regulars, vows, vowCount, atlas, atlasPct, social, socialOn, socialN, rows }) {
  const fest = $('#festBtn'), quest = $('#questBtn');
  const chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'today-chip'; chip.id = 'todayBtn';
  chip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.4"/><path d="M3.5 9.5h17" stroke="#C2372B" stroke-width="2"/><path d="M8 3v4M16 3v4" stroke="#8A5A32" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="15" r="2.6" fill="#E0443E"/></svg><b>今日</b><span id="todayTxt"></span>';
  chip.insertAdjacentHTML('beforeend', '<em class="chip-cap">今日</em>');
  wrap.appendChild(chip);

  const festTxt = () => $('#festTxt')?.textContent || '節慶';
  const questTxt = () => $('#questTxt')?.textContent || '';
  const questReady = () => quest?.classList.contains('all');
  const festToday = () => fest?.classList.contains('today');

  function paint() {
    // 最要緊的一件事寫在膠囊上：印章待領 > 今天的節慶 > 小任務進度
    const q = questTxt().replace('今日小任務 ', '任務 ').replace('今日已收下', '✓');
    const t = questReady() ? '印章待領' : festToday() ? festTxt() : q;
    $('#todayTxt').textContent = t;
    try { const e = extras?.(); const n = (rows?.() || []).filter((r) => r.hot).length + (e && !e.challengeDone ? 1 : 0); chip.classList.toggle('todo', n > 0 && !questReady()); } catch { /* 開機時還沒準備好，之後 paint 會補上 */ }
    chip.classList.toggle('ready', !!questReady());
    chip.classList.toggle('fest', !questReady() && !!festToday());
    chip.setAttribute('aria-label', `今日：${questReady() ? '今日印章待領' : questTxt()}；${festTxt()}。點開看今天有什麼`);
  }
  const mo = new MutationObserver(paint);
  for (const el of [fest, quest]) if (el) mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  paint(); setTimeout(paint, 3000); setInterval(paint, 30000); addEventListener('focus', paint);

  chip.addEventListener('click', () => {
    sfx?.knock?.();
    const body = openSheet('今日', `
      <p class="today-lunar">${($('#lunar')?.innerHTML || '').replace(/<br>/g, '・').replace(/<[^>]+>/g, '')}</p>
      <p class="hint">今天有什麼，都在這裡。小任務不用每天全做，漏掉的不會清空。連續上香每週有一次虎爺守護，漏一天也不歸零。</p>
      <div class="today-list">${(() => { const e = extras?.(); return e ? `
        <div class="today-row${e.challengeDone ? '' : ' hot'}" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#FFB43A" stroke="#8A5A32" stroke-width="1.2"/></svg><span><b>今日挑戰</b><small>${e.challenge}</small></span></div>
        <p class="today-sub">值日神明：${e.god}${e.rule ? `　${e.rule}` : ''}</p>
        ${e.growth ? `<div class="today-row temple-growth" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6M8 9h8" fill="none" stroke="#C99A3A" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 4V2" stroke="#E0443E" stroke-width="1.5"/></svg><span><b>廟務共修・${e.growth.name}</b><small>${e.growth.text}<br>${e.growth.next ? `再累積 ${e.growth.next} 殿日香火，下一階段：${e.growth.nextName}` : '香火已經鼎盛，繼續照顧這座廟。'}</small></span></div>` : ''}
        ` : ''; })()}
        ${(rows?.() || []).map((r, i) => `<button type="button" class="today-row${r.hot ? ' hot' : ''}" data-row="${i}">${r.img ? `<img class="today-face" src="${r.img}" alt="">` : r.svg || ''}<span><b>${r.b}</b><small>${r.small || ''}</small></span><i aria-hidden="true">›</i></button>`).join('')}
        ${season ? `<button type="button" class="today-row" data-go="season">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8l-1-9H9z" fill="#C2372B" stroke="#7A2A10" stroke-width="1.2"/><path d="M12 12c-3-3-1-6 0-9 1 3 3 6 0 9z" fill="#FFB43A" stroke="#C2372B" stroke-width="1"/><path d="M6 21h12" stroke="#8A5A32" stroke-width="1.6"/></svg>
          <span><b>${new Date().getMonth() + 1}月香火季</b><small>${seasonLine?.() || ''}</small></span><i aria-hidden="true">›</i>
        </button>` : ''}
        <button type="button" class="today-row${questReady() ? ' hot' : ''}" data-go="quest">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l3 3v15H5z" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#C2372B" stroke-width="1.5"/></svg>
          <span><b>今日小任務</b><small>${questReady() ? '印章待領，點開收下' : questTxt().replace('今日小任務 ', '完成 ')}</small></span><i aria-hidden="true">›</i>
        </button>
        <button type="button" class="today-row${festToday() ? ' hot' : ''}" data-go="fest">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v3" stroke="#7A3A1A" stroke-width="1.6"/><ellipse cx="12" cy="13" rx="8" ry="8.5" fill="#E0443E"/><path d="M12 4.5c-3 2-3 15 0 17M12 4.5c3 2 3 15 0 17" stroke="#FFB43A" stroke-width="1.2" fill="none"/><rect x="8" y="3.5" width="8" height="2.4" rx="1" fill="#FFC94A"/><rect x="8" y="20" width="8" height="2.4" rx="1" fill="#FFC94A"/></svg>
          <span><b>節慶印章冊</b><small>${festToday() ? `今天：${festTxt()}` : `下一個：${festTxt()}`}</small></span><i aria-hidden="true">›</i>
        </button>
        ${socialOn?.() ? `<button type="button" class="today-row" data-go="social">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3c2 2 2 4 0 6-2-2-2-4 0-6zM16 3c2 2 2 4 0 6-2-2-2-4 0-6z" fill="#FFB43A"/><rect x="6" y="9" width="4" height="12" rx="1" fill="#E0443E"/><rect x="14" y="9" width="4" height="12" rx="1" fill="#E0443E"/></svg>
          <span><b>一起拜</b><small>今天 ${socialN?.() || 0} 人來拜拜・祈福牆・好友點燈・我家的廟</small></span><i aria-hidden="true">›</i>
        </button>` : ''}
        <button type="button" class="today-row" data-go="atlas">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M12 4v16" stroke="#8A5A32" stroke-width="1.2"/><circle cx="7.5" cy="10" r="2" fill="#E0443E"/><circle cx="16.5" cy="10" r="2" fill="#FFB43A"/><path d="M6 15h3M15 15h3" stroke="#8A5A32" stroke-width="1.3"/></svg>
          <span><b>廟宇圖鑑</b><small>全廟完成度 ${atlasPct?.() ?? 0}%・每月主題</small></span><i aria-hidden="true">›</i>
        </button>
        <button type="button" class="today-row" data-go="vows">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="1.5" fill="#E8B86A" stroke="#7A4A14" stroke-width="1.3"/><path d="M12 1v3" stroke="#C2372B" stroke-width="1.6"/><path d="M9 9h6M9 13h6M9 17h3" stroke="#7A2A10" stroke-width="1.4"/></svg>
          <span><b>心願簿</b><small>${vowCount?.() ? `${vowCount()} 個心願，神明會回頭問你` : '寫下心願，過幾天神明會問你後來怎麼了'}</small></span><i aria-hidden="true">›</i>
        </button>
        ${(unlocked?.() ?? true) ? `<details class="today-more"><summary>我的收藏（籤詩冊、成績單、香客、擺飾）</summary>
        <button type="button" class="today-row" data-go="qbook">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M9 3v18" stroke="#C2372B" stroke-width="1.6"/><path d="M12 8h4M12 12h4" stroke="#8A5A32" stroke-width="1.4"/></svg>
          <span><b>籤詩冊</b><small>收集各殿的籤，抽過的會亮起來</small></span><i aria-hidden="true">›</i>
        </button>
        <button type="button" class="today-row" data-go="report">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="#FFF4D8" stroke="#8A5A32" stroke-width="1.3"/><path d="M8 8h8M8 12h8M8 16h4" stroke="#C2372B" stroke-width="1.5"/></svg>
          <span><b>香火成績單</b><small>做成圖片，分享給朋友</small></span><i aria-hidden="true">›</i>
        </button>
        <button type="button" class="today-row" data-go="regulars">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="#F2C9A0" stroke="#8A5A32" stroke-width="1.2"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z" fill="#C2372B"/></svg>
          <span><b>香客圖鑑</b><small>認識殿裡的每一位香客</small></span><i aria-hidden="true">›</i>
        </button>
        <button type="button" class="today-row" data-go="decor">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c3 3 3 7 0 9-3-2-3-6 0-9z" fill="#E0443E"/><rect x="5" y="12" width="14" height="9" rx="2" fill="#FFB43A" stroke="#8A5A32" stroke-width="1.2"/></svg>
          <span><b>廟宇擺飾</b><small>桌巾、燈籠、盆栽、虎爺服裝</small></span><i aria-hidden="true">›</i>
        </button>
        </details>` : '<p class="hint">連續參拜 3 天，會解鎖籤詩冊、香客圖鑑、成績單和廟宇擺飾。</p>'}
      </div>`);
    regroup(body);
    { const rs = rows?.() || []; body.querySelectorAll('[data-row]').forEach((b) => b.addEventListener('click', () => { closeSheet(); setTimeout(() => rs[+b.dataset.row]?.go?.(), 60); })); }
    body.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.go === 'season') { closeSheet(); setTimeout(() => season?.(), 60); return; }
      if (b.dataset.go === 'social') { closeSheet(); setTimeout(() => social?.(), 60); return; }
      if (b.dataset.go === 'atlas') { closeSheet(); setTimeout(() => atlas?.(), 60); return; }
      if (b.dataset.go === 'vows') { closeSheet(); setTimeout(() => vows?.(), 60); return; }
      if (b.dataset.go === 'report') { closeSheet(); setTimeout(() => report?.(), 60); return; }
      if (b.dataset.go === 'regulars') { closeSheet(); setTimeout(() => regulars?.(), 60); return; }
      if (b.dataset.go === 'decor') { closeSheet(); setTimeout(() => decorShop?.(), 60); return; }
      if (b.dataset.go === 'qbook') { closeSheet(); setTimeout(() => qianBook?.(), 60); return; }
      const go = b.dataset.go === 'quest' ? quest : fest;
      closeSheet(); setTimeout(() => go?.click(), 60);
    }));
  });
  // 12-22 UX V2：「現在可以做」放最上面（最多 4 個、沒做完的），其餘收進「慢慢收集」，做完的沉到底
  function regroup(body) {
    const list = body.querySelector('.today-list'); if (!list) return;
    const kids = [...list.children].filter((el) => el.matches('.today-row, .temple-growth'));
    const done = (el) => /已收下|✓|已完成|（完成）/.test(el.textContent);
    const must = (el) => el.dataset.go === 'quest' || (el.dataset.go === 'fest' && festToday());
    const keepSub = new Set();
    const now = kids.filter((el) => !el.classList.contains('temple-growth') && !done(el) && (el.classList.contains('hot') || must(el))).slice(0, 4);
    const rest = kids.filter((el) => !now.includes(el));
    rest.sort((a, b) => done(a) - done(b));
    if (now.length) {
      const h = document.createElement('h4'); h.className = 'today-h'; h.textContent = '現在可以做';
      const fr = document.createDocumentFragment(); fr.appendChild(h);
      for (const el of now) { const sub = el.nextElementSibling; fr.appendChild(el); if (sub?.matches('.today-sub')) { fr.appendChild(sub); keepSub.add(sub); } }
      list.prepend(fr);
    }
    list.querySelectorAll('.today-sub').forEach((x) => { if (!keepSub.has(x)) x.remove(); });
    if (rest.length) {
      const d = document.createElement('details'); d.className = 'today-more collect'; if (!now.length) d.open = true;
      const names = rest.filter((el) => !done(el)).map((el) => el.querySelector('b')?.textContent).filter(Boolean).slice(0, 3).join('、');
      d.innerHTML = `<summary>慢慢收集（${rest.length}）<small>${names ? `${names}…` : '都做完了'}</small></summary>`;
      for (const el of rest) d.appendChild(el);
      const mine = list.querySelector('details.today-more:not(.collect)');
      list.insertBefore(d, mine || null);
    }
  }
  return { chip, paint };
}

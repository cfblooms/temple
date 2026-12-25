// 香油錢箱：玩家自願贊助作者（真的錢，不是福氣幣）。
// 原則：不擋任何玩法、不影響任何遊戲內容、不在開機或玩到一半打斷，只在「心情好的時刻」問一次，而且永遠可以說「下次再說」。
// 12-22 試玩清單 D1/D2/D3/D5/D6：
//   D1 還願（心願簿標「成真了」）那一刻問一次；D2 連續 7 天、第 30 天兩張感謝卡；
//   D3 正殿左下角一個實體小木箱（常駐、不閃）；D5 捐了可以領一張感謝卡、名字寫進香客簿（只有好看，不給玩法）；
//   D6 金額三檔（豆漿 30／滷肉飯 60／平安宴 168），每檔一個收款連結。
// 規則：同一個請求只問一次；除了「還願」之外，兩次主動請求至少隔 30 天；
//   12-24：不管哪種請求，一天最多主動問 1 次；彈出時有「下次再說」和「不要再提醒我」，
//   選了「不要再提醒我」就存 state.dnAsk = false（設定 › 提醒 可以再打開）。手動打開香油錢箱不受影響。
//
// 要開啟：把收款連結填進 LINKS（或在 Cloudflare Pages 設環境變數 VITE_DONATE_URL）。
// LINKS 是空的時候，地圖上不會出現香油錢箱。
const ENV_URL = import.meta.env.VITE_DONATE_URL;
import { openInfo } from './donate-info.js';
import { enArt } from './enart.js';
export const LINKS = [
  // 金額三檔：amt 是顯示用的數字，url 是那一檔的收款連結（沒有 amt 的就當作自訂金額）
  // { name: '請廟公喝杯豆漿', amt: 30, url: 'https://…' },
  // { name: '一碗滷肉飯', amt: 60, url: 'https://…' },
  // { name: '一桌平安宴', amt: 168, url: 'https://…' },
  // { name: '自己決定金額', url: 'https://…' },
  // 兩個收款（台灣／海外）：每一筆加 region: 'tw' 或 'intl'，面板會分兩組，依玩家所在地把比較可能用得到的那組放前面。
  //   台灣：{ region: 'tw', name: '台灣（信用卡、ATM、超商）', url: 'https://…' }
  //   海外：{ region: 'intl', name: '海外（PayPal／信用卡）', url: 'https://ko-fi.com/…' }
  // 沒寫 region 的就當作不分地區，維持原本的樣子。
  ...(ENV_URL ? [{ name: '添香油錢', url: ENV_URL }] : []),
];
// 玩家大概在不在台灣：語言是繁中台灣、或時區是 Asia/Taipei 就算（只用來排順序，兩組連結都一直看得到）
const inTaiwan = () => { try { return /^zh-TW/i.test(navigator.language || '') || Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Taipei'; } catch { return true; } };
export const donateOn = () => LINKS.length > 0;

const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; } };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 12-23 Sheara 生的香油桶圖：src/assets/dn/box.webp 在的話，小木箱和面板都換成這張（沒有就用下面程式畫的）
const BOX_IMG = enArt('dn/box', Object.values(import.meta.glob('./assets/dn/box.webp', { eager: true, import: 'default' }))[0]);
const BOX_SVG_CODE = `<svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">
  <rect x="14" y="30" width="92" height="58" rx="6" fill="#B8322A" stroke="#7A1A10" stroke-width="3"/>
  <rect x="8" y="22" width="104" height="14" rx="4" fill="#D9A04A" stroke="#7A4A14" stroke-width="2.5"/>
  <rect x="44" y="26" width="32" height="5" rx="2.5" fill="#3A140C"/>
  <rect x="36" y="46" width="48" height="30" rx="3" fill="#FFE7B0" stroke="#D9A04A" stroke-width="2"/>
  <text x="60" y="67" text-anchor="middle" font-family="Noto Serif TC, serif" font-weight="900" font-size="17" fill="#B8322A">香油</text>
  <g class="dn-coin"><circle cx="60" cy="10" r="8" fill="#F2C14E" stroke="#A8761E" stroke-width="2"/><rect x="57" y="7" width="6" height="6" fill="#A8761E"/></g>
</svg>`;
const BOX_SVG = BOX_IMG ? `<img src="${BOX_IMG}" alt="" width="120" height="94" draggable="false">` : BOX_SVG_CODE;

// ---- 狀態：state.donate = { ask: { 要問的key: 日期 }, last: 上次主動請求日, pend: 等著問的里程碑, gave: 按「我添過了」的日期, book: [{d,name}] }
const MILESTONES = {
  streak7: { title: '連續參拜七天', say: '謝謝你連續七天都來。廟是一個人慢慢蓋的，有你在，這裡才像廟。' },
  streak14: { title: '連續參拜兩週', say: '十四天沒有斷，謝謝你每天都來。' },
  topqian: { title: '抽到上上籤', say: '恭喜你抽到上上籤，神明替你高興。' },
  day30: { title: '陪廟走了三十天', say: '三十天了，謝謝你。這一個月，神明和廟公都記得你。' },
};

export function createDonate({ state, save, dayKey, openSheet, closeSheet, sfx, esc, track, toast, busy, renderThanks, shareCanvas, wrapEl }) {
  const D = (state.donate ||= { ask: {}, last: '', pend: '', gave: '', book: [] });
  D.ask ||= {}; D.book ||= [];
  const daysAgo = (k) => (k ? Math.floor((new Date(dayKey()) - new Date(k)) / 86400000) : 9999);
  const links = () => LINKS.map((l) => ({ ...l, url: safeUrl(l.url) })).filter((l) => l.url);

  // ---- 面板（D6 金額、D5 感謝卡）
  function open(from) {
    sfx?.knock?.(); track?.('donate_open', { from: from || 'box' });
    const L = links(), gave = D.gave;
    const linkHtml = (list) => `${list.filter((l) => l.amt).map((l) => `<a class="btn gold" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(l.name)}</b> <small>${l.region === 'intl' ? 'US$' : 'NT$'} ${+l.amt}</small></a>`).join('')}${list.filter((l) => !l.amt).map((l) => `<a class="btn${l.region ? ' gold' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.name)}</a>`).join('')}`;
    const regions = ['tw', 'intl'].filter((r) => L.some((l) => l.region === r));
    // 兩個地區都有：按玩家所在地決定誰放前面；只有一個地區或沒分地區：照原樣
    const linksBlock = regions.length > 1
      ? (inTaiwan() ? regions : [...regions].reverse()).map((r) => `<p class="hint dn-small"><b>${r === 'tw' ? '在台灣' : '在海外'}</b></p>${linkHtml(L.filter((l) => l.region === r))}`).join('') + linkHtml(L.filter((l) => !l.region))
      : linkHtml(L);
    const body = openSheet('香油錢箱', `
      <div class="dn">
        <div class="dn-box">${BOX_SVG}</div>
        <p>心靈大廟是一個人慢慢蓋起來的小廟，<b>免費、沒有廣告</b>。</p>
        <p>如果這裡曾經讓你心安一點，可以隨喜<b>贊助營運</b>（不是公益捐款）。</p>
        <p class="hint"><b>用途：</b>燈油、供品、修繕與伺服器營運（主機，以及畫神明、道具的費用）。</p>
        <p class="hint">不添也完全沒關係。所有殿、所有籤、所有玩法都一樣開著，<b>添了也不會多一支籤或更快</b>。這是真的錢，跟遊戲裡的福氣幣無關，也不能換福氣幣。想謝謝你的話，會送你一張可以分享的感謝卡，名字也會寫進香客簿。</p>
        <div class="dn-links">${linksBlock}</div>
        <p class="hint dn-small">會開到外部的付款頁面，金額你自己決定。</p>
        <p class="dn-info"><button type="button" id="dnInfo">贊助說明、退款政策與聯絡方式</button></p>
        <div class="dn-thanks"><button type="button" class="btn ghost" id="dnDone">${gave ? '再看一次感謝卡' : '我添過了，領感謝卡'}</button>
          <p class="hint dn-small">這是你自己按的，遊戲不會去查帳；按了只會得到一張好看的卡，不會多任何玩法。</p></div>
        ${D.book.length ? `<p class="hint dn-small">香客簿：${D.book.slice(-5).map((b) => esc(b.name)).join('、')}</p>` : ''}
      </div>`);
    body.querySelector('#dnDone').addEventListener('click', () => thanks(body));
    body.querySelector('#dnInfo').addEventListener('click', () => openInfo(openSheet, 'support'));
  }

  async function thanks(body) {
    if (!D.gave) {
      D.gave = dayKey(); const name = state.name || '香客';
      D.book.push({ d: dayKey(), name }); D.book = D.book.slice(-50);
      const t = (state.seasonTitles ||= []); if (!t.includes('護廟香客')) t.push('護廟香客');
      save(); track?.('donate_claimed');
    }
    body.innerHTML = '<p class="hint">感謝卡製作中……</p>';
    try {
      const c = await renderThanks({ name: state.name || '香客', date: D.gave });
      const url = c.toDataURL('image/png');
      body.innerHTML = `<p class="hint">謝謝你。你的名字已經寫進香客簿，稱號「護廟香客」收下了。</p><img src="${url}" alt="感謝卡" style="width:100%;border-radius:12px"><div class="row"><button type="button" class="btn gold" id="dnShare">分享／存圖</button><button type="button" class="btn ghost" id="dnClose">關閉</button></div>`;
      body.querySelector('#dnShare').addEventListener('click', () => shareCanvas(c, { filename: '心靈大廟-感謝卡.png', title: '心靈大廟感謝卡', text: '我是心靈大廟的護廟香客。' }));
      body.querySelector('#dnClose').addEventListener('click', closeSheet);
    } catch { body.innerHTML = '<p class="hint">謝謝你。你的名字已經寫進香客簿。</p>'; }
  }

  // ---- 請求（D1 還願、D2 里程碑）：一個 key 只問一次；說「下次再說」就不再問
  const remindOn = () => state.dnAsk !== false; // 設定裡的「香油錢提醒」開關（預設開）
  const askedToday = () => D.today === dayKey(); // 一天最多主動問 1 次
  const can = (key, major) => donateOn() && remindOn() && !askedToday() && !D.ask[key] && (!major || daysAgo(D.last) >= 30);
  const markAsked = (key, major) => { D.ask[key] = dayKey(); D.today = dayKey(); if (major) D.last = dayKey(); save(); };
  const never = () => { state.dnAsk = false; D.pend = ''; save(); track?.('donate_ask_never'); };
  const NEVER_BTN = '<button type="button" class="dn-never" data-a="never">不要再提醒我</button>';
  const NEVER_DONE = '<p class="hint">好的，之後不會再主動提醒。想再打開，到「設定 › 提醒」。</p>';

  /** D1：還願畫面底下加一段（不跳新視窗）。回傳 true 表示有加。 */
  function vowAsk(vowId, body) {
    const key = 'vow:' + vowId;
    if (!can(key, false)) return false;
    markAsked(key, false); track?.('donate_ask', { k: 'vow' });
    const box = document.createElement('div'); box.className = 'dn-ask';
    box.innerHTML = `<p><b>願望成真，想還個願、隨喜贊助營運嗎？</b></p><p class="hint">用於燈油、供品、修繕與伺服器營運。</p><div class="row"><button type="button" class="btn gold" data-a="go">隨喜添香油</button><button type="button" class="btn ghost" data-a="no">下次再說</button>${NEVER_BTN}</div>`;
    body.appendChild(box);
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'go') { track?.('donate_ask_go', { k: 'vow' }); open('vow'); } else if (b.dataset.a === 'never') { never(); box.innerHTML = NEVER_DONE; setTimeout(() => box.remove(), 2600); } else { track?.('donate_ask_no', { k: 'vow' }); box.remove(); } });
    return true;
  }

  /** D2：里程碑。當下在玩東西就先放著，之後回到殿裡再問。 */
  function milestone(id) {
    const m = MILESTONES[id]; if (!m || !can('ms:' + id, true)) return;
    D.pend = id; save(); setTimeout(flush, 3500);
  }
  function flush() {
    const id = D.pend; if (!id) return;
    if (!donateOn() || !remindOn()) { D.pend = ''; save(); return; }
    if (askedToday()) return; // 今天已經問過了，留著明天以後再說
    if (busy?.()) return; // 等一下下次回到殿裡再問
    const m = MILESTONES[id]; D.pend = ''; markAsked('ms:' + id, true); track?.('donate_ask', { k: id });
    const body = openSheet('謝謝你', `<div class="dn-ask"><p class="vow-god"><b>${m.title}</b></p><p>${m.say}</p><p class="hint">如果你想，可以隨喜贊助營運：用於燈油、供品、修繕與伺服器。不贊助也一樣，神明照樣保佑你。</p><div class="row"><button type="button" class="btn gold" data-a="go">隨喜添香油</button><button type="button" class="btn ghost" data-a="no">下次再說</button>${NEVER_BTN}</div></div>`);
    body.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'go') { track?.('donate_ask_go', { k: id }); open(id); } else if (b.dataset.a === 'never') { never(); closeSheet(); } else { track?.('donate_ask_no', { k: id }); closeSheet(); } });
  }

  // ---- D3：正殿左下角的實體小木箱
  let boxBtn = null;
  function mountBox() {
    if (boxBtn || !donateOn() || !wrapEl) return;
    boxBtn = document.createElement('button'); boxBtn.type = 'button'; boxBtn.className = 'dn-prop'; boxBtn.hidden = true;
    boxBtn.setAttribute('aria-label', '香油錢箱');
    boxBtn.innerHTML = BOX_SVG; wrapEl.appendChild(boxBtn);
    boxBtn.addEventListener('click', () => { boxBtn.classList.remove('knock'); void boxBtn.offsetWidth; boxBtn.classList.add('knock'); open('prop'); });
  }
  const showBox = (on) => { mountBox(); if (boxBtn) boxBtn.hidden = !on; };
  return { open, vowAsk, milestone, flush, showBox, thanks, remindOn };
}

// 舊的入口（地圖上的香油錢箱）：面板內容跟上面一樣，不需要 createDonate 也能開
export function openDonate({ openSheet, sfx, mod }) {
  if (mod) { mod.open('map'); return; }
  sfx?.knock?.();
  const links = LINKS.map((l) => ({ ...l, url: safeUrl(l.url) })).filter((l) => l.url);
  openSheet('香油錢箱', `<div class="dn"><div class="dn-box">${BOX_SVG}</div><div class="dn-links">${links.map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.name)}</a>`).join('')}</div></div>`);
}

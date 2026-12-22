// 提醒我回來（12-22 回訪新點子 N3 A＋B＋C）
//   A：自己選提醒時間（6:00–22:00），手機推播在那個時間響（要網站設好 VAPID 金鑰＋排程 Worker）。
//   B：加到手機行事曆：下載一個 .ics 檔，不用推播也能提醒（iPhone、Android、電腦都吃）。
//   C：只在大日子提醒：初一、十五、節慶才響；選「每天」則每天那個時間響一次。
// 存檔：state.remind = { mode: 'big' | 'daily', hour: 8 }
import { pushConfigured, pushState, enablePush, disablePush, savePushPrefs } from './push.js';
import { FESTIVALS, lunarOf } from './fest/core.js';

const MON = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '臘'];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

/** 接下來一年的大日子：[Date, 名稱] */
export function bigDays(from = new Date(), days = 366) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i), L = lunarOf(d);
    const f = FESTIVALS.filter((x) => { try { return x.when(d, L); } catch { return false; } });
    // 同一個節慶連好幾天（春節、中元）只提醒第一天
    const fresh = f.filter((x) => !out.some(([pd, , id]) => id === x.id && (d - pd) / 864e5 < 7));
    if (fresh.length) out.push([d, fresh.map((x) => x.name).join('・'), fresh[0].id]);
    else if (L && !L.leap && (L.day === 1 || L.day === 15) && !f.length) out.push([d, `農曆${MON[L.mon]}月${L.day === 1 ? '初一' : '十五'}`, '']);
  }
  return out.map(([d, n]) => [d, n]);
}

export function icsText({ mode, hour, url, name = '心靈大廟' }) {
  const now = new Date(), stamp = `${ymd(now)}T${pad(now.getHours())}${pad(now.getMinutes())}00`;
  const ev = (uid, date, title, desc, rrule = '') => [
    'BEGIN:VEVENT', `UID:${uid}@temple`, `DTSTAMP:${stamp}`, `DTSTART:${ymd(date)}T${pad(hour)}0000`, `DURATION:PT10M`,
    `SUMMARY:${title}`, `DESCRIPTION:${desc}\\n${url}`, `URL:${url}`, rrule, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT',
  ].filter(Boolean).join('\r\n');
  const list = mode === 'daily'
    ? [ev('daily', now, `${name}・來上一炷香`, '虎爺在等你，今天的小任務和籤都準備好了。', 'RRULE:FREQ=DAILY')]
    : bigDays(now).map(([d, n]) => ev(`big-${ymd(d)}`, d, `${name}・今天${n}`, n.startsWith('農曆') ? '初一十五香火旺，來點燭上香，抽一支籤。' : `廟裡有${n}的小遊戲，來蓋印章。`));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//temple//remind//ZH', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${name}`, ...list, 'END:VCALENDAR'].join('\r\n');
}

export function createRemind({ state, save, openSheet, toast, track, siteUrl, name }) {
  const r = () => state.remind || (state.remind = { mode: 'big', hour: 8 });
  const label = () => `${r().mode === 'daily' ? '每天' : '只在初一、十五和節慶'} ${r().hour}:00`;
  function download() {
    const blob = new Blob([icsText({ ...r(), url: siteUrl(), name })], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'temple-remind.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    state.remindIcs = 1; save(); track?.('remind_ics', { mode: r().mode, hour: r().hour });
  }
  async function open() {
    const cfg = r();
    const body = openSheet('提醒我回來', `
      <p class="hint">選一個你方便的時間。不想天天被吵，就選「只在大日子」。</p>
      <div class="rm-row"><span>什麼時候提醒</span><div class="rm-seg" role="radiogroup">
        <button type="button" data-m="big" class="${cfg.mode === 'big' ? 'on' : ''}" role="radio" aria-checked="${cfg.mode === 'big'}">只在大日子<small>初一、十五、節慶</small></button>
        <button type="button" data-m="daily" class="${cfg.mode === 'daily' ? 'on' : ''}" role="radio" aria-checked="${cfg.mode === 'daily'}">每天<small>一天一次</small></button></div></div>
      <div class="rm-row"><span>幾點</span><select id="rmHour">${HOURS.map((h) => `<option value="${h}"${h === cfg.hour ? ' selected' : ''}>${h < 12 ? '早上' : h < 18 ? '下午' : '晚上'} ${h}:00</option>`).join('')}</select></div>
      <div class="set-list" style="margin-top:12px">
        <div class="set-row"><div><b>加到手機行事曆</b><small>下載後用「行事曆」打開，按「加入」就好。不用開通知也會響。改了時間要重新加一次。</small></div><button type="button" class="btn gold" id="rmIcs">加到行事曆</button></div>
        ${pushConfigured() ? '<div class="set-row"><div><b>手機推播</b><small id="rmPushNote">檢查中……</small></div><button type="button" class="btn" id="rmPush" hidden></button></div>' : ''}
      </div>`);
    const note = body.querySelector('#rmPushNote'), pbtn = body.querySelector('#rmPush');
    const T = { 'need-install': ['iPhone 要先把遊戲「加入主畫面」，再從主畫面打開，才能開推播（iOS 16.4 以上）。也可以先用上面的「加到行事曆」。'], unsupported: ['這個瀏覽器不支援推播，用上面的「加到行事曆」就好。'], denied: ['通知被關掉了，要到手機的設定裡打開這個網站的通知。'], off: ['照上面選的時間響。', '開啟推播'], on: ['已開啟，照上面選的時間響。', '關掉推播'] };
    const paint = async () => { if (!pbtn) return; const st = await pushState(), t = T[st] || ['推播暫時不能用。']; note.textContent = t[0]; pbtn.hidden = !t[1]; pbtn.textContent = t[1] || ''; pbtn.dataset.s = st; };
    const changed = async () => { save(); track?.('remind_set', { mode: r().mode, hour: r().hour }); if (pbtn?.dataset.s === 'on') { await savePushPrefs(r()).catch(() => null); toast?.(`<b>提醒改好了</b><br>${label()}`); } };
    body.querySelector('.rm-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; r().mode = b.dataset.m; body.querySelectorAll('[data-m]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); changed(); });
    body.querySelector('#rmHour').addEventListener('change', (e) => { r().hour = +e.target.value; changed(); });
    body.querySelector('#rmIcs').addEventListener('click', download);
    pbtn?.addEventListener('click', async () => {
      pbtn.disabled = true;
      try {
        if (pbtn.dataset.s === 'on') { await disablePush(); r().push = 0; save(); }
        else { const x = await enablePush(r()); if (x === 'no-server') note.textContent = '網站還沒準備好推播，先用「加到行事曆」。'; else if (x === 'on') { r().push = 1; save(); track?.('remind_push', { mode: r().mode, hour: r().hour }); } }
      } catch { /* 失敗就維持原狀 */ }
      pbtn.disabled = false; paint();
    });
    paint();
  }
  const set = () => !!(state.remindIcs || state.remind?.push);
  return { open, label, set };
}

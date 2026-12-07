// 時間會變：依手機的時間，在殿內畫面上疊一層顏色和光（不用新圖）。
//   清晨 5:00–7:00   淡淡粉金色
//   早上 7:00–10:00  陽光從左上斜照進來
//   白天 10:00–16:30 原圖，不疊東西
//   傍晚 16:30–18:30 橘色夕陽從右邊照進來
//   晚上 18:30–23:00 整體變暗，供桌燭光、兩邊燈籠變亮
//   深夜 23:00–5:00  更暗，只剩神明上方的長明燈
// 天氣（weather.js）也用同一層：陰天、下雨蓋一層灰。
// 這一層 pointer-events: none，不會擋到任何手勢；設定裡可以關掉。
// 測試：網址加 ?hour=20 可以直接看晚上的樣子。

export function phaseAt(d = new Date()) {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m < 300) return 'late';
  if (m < 420) return 'dawn';
  if (m < 600) return 'morning';
  if (m < 990) return 'day';
  if (m < 1110) return 'dusk';
  if (m < 1380) return 'night';
  return 'late';
}
const forced = (() => { try { const h = new URLSearchParams(location.search).get('hour'); return h != null && h !== '' ? +h : null; } catch { return null; } })();
export function nowForLight() {
  const d = new Date();
  if (forced != null && forced >= 0 && forced < 24) d.setHours(Math.floor(forced), Math.round((forced % 1) * 60));
  return d;
}

export function initLight({ wrap, before, enabled }) {
  const el = document.createElement('div');
  el.className = 'rl-light'; el.id = 'rlLight'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="rl-tint"></i><i class="rl-glow"></i><i class="rl-wx"></i><i class="rl-flash"></i>';
  wrap.insertBefore(el, before);
  let phase = '', wx = '';
  function paint() {
    phase = phaseAt(nowForLight());
    el.dataset.phase = enabled() ? phase : 'off';
    el.dataset.wx = wx;
  }
  paint();
  setInterval(paint, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  return {
    paint,
    phase: () => phaseAt(nowForLight()),
    setWeather(kind) { wx = kind || ''; paint(); },
    flash() { // 打雷：畫面亮一下
      const f = el.querySelector('.rl-flash');
      f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    },
  };
}

// 一進來招呼時加一句跟時間有關的話（白天不說）
export function timeLine(phase) {
  return {
    dawn: '天剛亮，廟裡還很安靜，只有早課的木魚聲。',
    morning: '早上的陽光從門口斜斜照進來。',
    dusk: '夕陽照進殿裡，整座廟變成橘色的。',
    night: '晚上了，燈籠和燭光都亮起來。',
    late: '夜深了，殿裡只剩神明前的長明燈還亮著。',
  }[phase] || '';
}

// 天氣跟現實一樣（設定裡打開才有，預設關）：
// - 位置：只在玩家打開開關時向手機要「大概位置」（不用 GPS 精準定位），小數點只留一位（約 10 公里），
//   只拿來向 Open-Meteo（免費、免金鑰）查現在天氣，不存檔、不備份、不給任何其他服務。
// - 存下來的只有天氣結果（晴／陰／雨…、氣溫），放在這支手機的 localStorage，30 分鐘內不重查。
// - 取不到位置或天氣就什麼都不顯示，照常玩。
// 效果：陰天雨天畫面蓋一層灰（light.js）、下雨屋簷滴水＋細雨（這裡的 canvas）、雨聲（audio.js）、
//       雷雨偶爾閃電、冷天香煙比較濃、颱風天廟公叫你在家線上拜就好。
const CACHE = 'cyber-temple.wx';
const FRESH = 30 * 60 * 1000;
const NAME = { clear: '晴', cloud: '陰', rain: '下雨', storm: '雷雨', typhoon: '颱風' };

export function kindOf(code, wind, gust) {
  if (gust >= 75 || wind >= 50) return 'typhoon';
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 2) return 'cloud';
  return 'clear';
}

export function initWeather({ wrap, before, light, sfx, say, dayKey, reduced, enabled, onFail }) {
  let cur = null, timer = 0, flashT = 0;
  const cv = document.createElement('canvas');
  cv.className = 'rl-rain'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
  wrap.insertBefore(cv, before);
  const rain = rainCanvas(cv, wrap);

  function read() { try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch { return null; } }
  function apply(w, fresh) {
    cur = w && enabled() ? w : null;
    const k = cur?.kind || '';
    light.setWeather(k === 'clear' ? '' : k);
    const wet = k === 'rain' || k === 'storm' || k === 'typhoon';
    sfx.setRain?.(wet ? (k === 'rain' ? 0.6 : 1) : 0);
    if (wet && !reduced) rain.start(k === 'typhoon' ? 2 : k === 'storm' ? 1.5 : 1); else rain.stop();
    clearInterval(flashT);
    if (k === 'storm' && !reduced) flashT = setInterval(() => { if (!document.hidden && Math.random() < 0.35) light.flash(); }, 9000);
    if (cur && fresh) tell();
  }
  // 一天每種天氣只講一次
  function tell() {
    const k = cur.kind, key = `${dayKey()}|${k}`;
    if (sessionStorage.getItem('wxSaid') === key) return;
    const line = {
      rain: '外面在下雨，傘收好放門口再進來，屋簷一直在滴水。',
      storm: '外面打雷下大雨，進來躲一下雨，順便拜拜。',
      typhoon: '颱風天外面很危險！廟公說：<b>今天在家線上拜就好</b>，神明都收得到，不用出門。',
      cloud: '',
      clear: '',
    }[k];
    const t = cur.temp, extra = t != null && t < 15 ? '天氣冷，香煙飄得比較濃。' : t != null && t >= 32 ? '今天好熱，喝口水再拜。' : '';
    const text = [line, extra].filter(Boolean).join('');
    if (!text) return;
    try { sessionStorage.setItem('wxSaid', key); } catch {}
    setTimeout(() => say(text), 2500);
  }
  function locate(ask) {
    return new Promise((ok, no) => {
      if (!navigator.geolocation) return no(new Error('no-geo'));
      const go = () => navigator.geolocation.getCurrentPosition(
        (p) => ok({ lat: Math.round(p.coords.latitude * 10) / 10, lon: Math.round(p.coords.longitude * 10) / 10 }),
        no, { enableHighAccuracy: false, maximumAge: 6 * 3600 * 1000, timeout: 12000 });
      if (ask || !navigator.permissions?.query) return ask ? go() : no(new Error('no-ask'));
      navigator.permissions.query({ name: 'geolocation' }).then((r) => (r.state === 'granted' ? go() : no(new Error('not-granted'))), () => no(new Error('no-perm')));
    });
  }
  async function refresh(ask = false) {
    if (!enabled()) return;
    const c = read();
    if (c && Date.now() - c.t < FRESH && !ask) { apply(c, true); return; }
    try {
      const { lat, lon } = await locate(ask);
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m&timezone=auto`;
      const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error('wx ' + r.status);
      const j = (await r.json()).current || {};
      const w = { t: Date.now(), kind: kindOf(j.weather_code ?? 0, j.wind_speed_10m ?? 0, j.wind_gusts_10m ?? 0), temp: j.temperature_2m != null ? Math.round(j.temperature_2m) : null };
      try { localStorage.setItem(CACHE, JSON.stringify(w)); } catch {}
      apply(w, true);
    } catch (e) {
      if (c && Date.now() - c.t < 3 * 3600 * 1000) apply(c, false); // 舊一點的結果還能用就先用
      else apply(null);
      if (ask) onFail?.(e);
    }
  }
  function start(ask = false) { clearInterval(timer); refresh(ask); timer = setInterval(() => !document.hidden && refresh(), FRESH); }
  function stop() { clearInterval(timer); apply(null); try { localStorage.removeItem(CACHE); } catch {} }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && enabled()) refresh(); });
  if (enabled()) start(false);
  return {
    start, stop,
    now: () => cur,
    label: () => (cur ? `現在：${NAME[cur.kind]}${cur.temp != null ? ` ${cur.temp}°C` : ''}` : ''),
    // 冷天香煙比較濃、比較大團
    smokeOpts: () => (cur && cur.temp != null && cur.temp < 15 ? { alpha: 0.5, size: 3.4 } : null),
  };
}

// 下雨：上緣屋簷一排水滴往下掉，加上很淡的斜雨絲。只在下雨、畫面看得到時才跑，約 30fps。
function rainCanvas(cv, wrap) {
  const g = cv.getContext('2d');
  let on = false, level = 1, raf = 0, last = 0, w = 0, h = 0, dpr = 1;
  const drops = [], streaks = [], EAVES = [0.07, 0.19, 0.33, 0.47, 0.6, 0.74, 0.86, 0.95];
  const next = EAVES.map(() => Math.random() * 1.5);
  const fit = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr); };
  new ResizeObserver(fit).observe(cv);
  function frame(now) {
    if (!on) return;
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (document.hidden || wrap.hidden) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    // 斜雨絲（很淡）
    const n = Math.round(26 * level);
    while (streaks.length < n) streaks.push({ x: Math.random() * w, y: Math.random() * h, v: 0.8 + Math.random() * 0.5 });
    streaks.length = n;
    g.strokeStyle = `rgba(225,232,245,${0.1 + 0.04 * level})`; g.lineWidth = 1;
    const slant = 0.18 * level;
    g.beginPath();
    for (const s of streaks) {
      s.y += 900 * s.v * dt; s.x -= 900 * s.v * slant * dt;
      if (s.y > h || s.x < 0) { s.y = -20; s.x = Math.random() * (w + 60); }
      g.moveTo(s.x, s.y); g.lineTo(s.x + 14 * slant, s.y - 14);
    }
    g.stroke();
    // 屋簷滴水
    EAVES.forEach((fx, i) => {
      next[i] -= dt * level;
      if (next[i] <= 0) { next[i] = 0.6 + Math.random() * 1.6; drops.push({ x: fx * w + (Math.random() - 0.5) * 6, y: 2, vy: 30, r: 1.6 + Math.random() * 1.1 }); }
    });
    g.fillStyle = 'rgba(214,232,255,.55)';
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]; d.vy += 1300 * dt; d.y += d.vy * dt;
      if (d.y > h + 10) { drops.splice(i, 1); continue; }
      g.beginPath(); g.ellipse(d.x, d.y, d.r * 0.7, d.r * 1.7, 0, 0, Math.PI * 2); g.fill();
    }
    // 上緣一條濕濕的屋簷影子
    const gr = g.createLinearGradient(0, 0, 0, 18); gr.addColorStop(0, 'rgba(40,46,60,.28)'); gr.addColorStop(1, 'rgba(40,46,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, 18);
  }
  return {
    start(l) { level = l; if (on) return; on = true; cv.hidden = false; fit(); last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { on = false; cancelAnimationFrame(raf); cv.hidden = true; drops.length = 0; },
  };
}

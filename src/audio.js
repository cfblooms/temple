// 音效：用 Web Audio 即時合成，不需要音檔（零下載、iOS 也能播）。
// 三個開關各自存：音效（muted）、背景聲（amb）、震動（haptic）。
// 手機瀏覽器規定要「使用者先碰一下」才能出聲，所以第一次觸控時才建立 AudioContext、開背景聲。
let ctx = null, master = null, sfxBus = null, ambBus = null;
let muted = false, ambOn = true, hapticOn = true, unlocked = false;

export function setMuted(v) { muted = v; syncAmb(); }
export function isMuted() { return muted; }
export function setAmbOn(v) { ambOn = v; syncAmb(); }
export function setHaptic(v) { hapticOn = v; }

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  // 壓縮器擋住疊音爆音；音效、背景聲各一條匯流排，背景聲可以單獨淡入淡出
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = 0.85;
  sfxBus = ctx.createGain(); ambBus = ctx.createGain(); ambBus.gain.value = 0;
  sfxBus.connect(master); ambBus.connect(master); master.connect(comp).connect(ctx.destination);
}
function ac() {
  if (muted) return null;
  try {
    if (!ctx) build();
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  } catch { return null; }
}
const out = () => sfxBus;

// 第一次碰螢幕：解鎖聲音（iOS 要在手勢裡播一個無聲片段）並開背景聲
function unlock() {
  if (unlocked) return;
  const c = ac(); if (!c) return;
  unlocked = true;
  try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch {}
  syncAmb();
}
if (typeof window !== 'undefined') {
  const once = () => { unlock(); if (unlocked) for (const e of ['pointerdown', 'touchend', 'keydown']) removeEventListener(e, once, true); };
  for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, once, true);
  // 切到背景就整個停掉，省電也不吵；回來再接著播
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (!muted && unlocked) ctx.resume().catch(() => {});
  });
}

function noiseBuffer(c, secs) {
  const b = c.createBuffer(1, Math.floor(c.sampleRate * secs), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function env(c, g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

// 點火「啵」
export function pop() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.09);
  env(c, g, t, 0.35, 0.005, 0.12);
  o.connect(g).connect(out(c)); o.start(t); o.stop(t + 0.2);
}

// 木頭筊杯「噠」
export function knock(delay = 0, vol = 1) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.08);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 4;
  const g = c.createGain(); env(c, g, t, 0.9 * vol, 0.002, 0.07);
  const o = c.createOscillator(), og = c.createGain();
  o.frequency.value = 420; env(c, og, t, 0.25 * vol, 0.002, 0.06);
  src.connect(bp).connect(g).connect(out(c));
  o.connect(og).connect(out(c));
  src.start(t); o.start(t); o.stop(t + 0.1);
}

// 木魚「叩」：空心木頭的短音，pitch 可以微調讓連敲不單調
export function muyu(pitch = 1, vol = 1, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(560 * pitch, t); o.frequency.exponentialRampToValueAtTime(390 * pitch, t + 0.05);
  env(c, g, t, 0.55 * vol, 0.002, 0.2);
  const o2 = c.createOscillator(), g2 = c.createGain();
  o2.type = 'sine'; o2.frequency.value = 1420 * pitch; env(c, g2, t, 0.12 * vol, 0.001, 0.05);
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.05);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 * pitch; bp.Q.value = 5;
  const gn = c.createGain(); env(c, gn, t, 0.5 * vol, 0.001, 0.035);
  o.connect(g).connect(out(c)); o2.connect(g2).connect(out(c)); src.connect(bp).connect(gn).connect(out(c));
  o.start(t); o2.start(t); src.start(t); o.stop(t + 0.3); o2.stop(t + 0.1);
}

// 磬／頌缽長尾音
export function bowl() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, base = 392;
  [[1, 0.28, 6], [2.71, 0.12, 4.5], [5.12, 0.06, 3], [8.2, 0.025, 2]].forEach(([r, a, d]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = base * r;
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 3.2; lg.gain.value = a * 0.25;
    lfo.connect(lg).connect(g.gain);
    env(c, g, t, a, 0.01, d);
    o.connect(g).connect(out(c));
    o.start(t); lfo.start(t); o.stop(t + d + 0.1); lfo.stop(t + d + 0.1);
  });
}

// 虎爺呼嚕
export function purr() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, dur = 1.4;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, dur);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
  const g = c.createGain(); g.gain.value = 0;
  const lfo = c.createOscillator(), lg = c.createGain();
  lfo.frequency.value = 24; lg.gain.value = 0.35; lfo.connect(lg).connect(g.gain);
  const master = c.createGain(); env(c, master, t, 1, 0.15, dur - 0.15);
  src.connect(lp).connect(g).connect(master).connect(out(c));
  src.start(t); lfo.start(t); lfo.stop(t + dur);
}

// 搖籤筒沙沙
export function rattle(secs = 1.4) {
  const c = ac(); if (!c) return;
  for (let s = 0; s < secs; s += 0.07 + Math.random() * 0.05) knock(s);
}

// 好結果的叮
export function chime() {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  [[880, 0], [1318, 0.12]].forEach(([f, d]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    env(c, g, t + d, 0.18, 0.01, 0.9);
    o.connect(g).connect(out(c)); o.start(t + d); o.stop(t + d + 1);
  });
}

// 震動：Android 用 navigator.vibrate（可以有長短節奏）。
// iPhone 的 Safari 沒有 vibrate，只能借 iOS 18 起「切換開關」的系統輕觸回饋（只有一下，長節奏只震頭尾兩下）。
// 注意：iOS 26.5 起 Apple 擋掉用程式按開關，只剩「手指真的點到開關（或它的 label）」才會震，
// 所以 iPhone 上落地、聖筊這種自動的震動可能沒反應；tapHaptic() 讓按鈕、籤筒本身變成那個開關，點下去一定震。
// 開關要用原本大小、不能被 overflow 裁掉，不然 WebKit 不畫它，連點按也不震。
export const IOS = typeof navigator !== 'undefined' && /iP(hone|ad|od)/.test(navigator.userAgent + (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent) ? 'iPad' : ''));
// iOS 版本：Safari 26 的 UA 把系統版本凍在 18_6，所以也看 Version/xx
export const IOS_VER = (() => {
  if (!IOS) return 0;
  const ua = navigator.userAgent, o = ua.match(/OS (\d+)_(\d+)/), v = ua.match(/Version\/(\d+)\.(\d+)/);
  const n = (m) => (m ? +m[1] + +m[2] / 100 : 0);
  return Math.max(n(o), n(v));
})();
let lastTick = 0, tickEl = null;
function hiddenSwitch() {
  if (tickEl) return tickEl;
  tickEl = document.createElement('label'); tickEl.ariaHidden = 'true';
  tickEl.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1';
  const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
  tickEl.appendChild(i); document.body.appendChild(tickEl);
  return tickEl;
}
function iosTick() {
  const now = performance.now(); if (now - lastTick < 60) return; lastTick = now;
  try { hiddenSwitch().click(); } catch {}
}
export function buzz(pattern) {
  if (!hapticOn) return;
  try {
    if (navigator.vibrate && !IOS) navigator.vibrate(pattern);
    else if (IOS) { iosTick(); if (Array.isArray(pattern) && pattern.length > 2) setTimeout(iosTick, pattern[0] + pattern[1]); }
  } catch {}
}
// 讓 el 被手指點到時，在 iPhone 上由真的開關發出輕觸（iOS 26.5 以後只有這招有效）。
// el 裡放一個原尺寸透明開關，外加鋪滿 el 的透明 <label for>；點到 label = 點到開關。拖曳不會觸發 click，不影響手勢。
let tapN = 0;
export function tapHaptic(el) {
  if (!IOS || !el || el.querySelector(':scope > .tap-haptic')) return;
  const id = `tapHaptic${++tapN}`;
  const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.id = id; i.tabIndex = -1; i.ariaHidden = 'true';
  i.className = 'tap-haptic-sw';
  i.addEventListener('click', (e) => { if (!hapticOn) e.preventDefault(); lastTick = performance.now(); });
  const l = document.createElement('label'); l.htmlFor = id; l.className = 'tap-haptic'; l.ariaHidden = 'true';
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(i, l);
}

// 布袋戲後場：大鑼「哐」
export function gong(delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  [[180, .3, 1.6], [271, .16, 1.2], [409, .1, .9], [630, .05, .6]].forEach(([f, a, d]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + .25);
    env(c, g, t, a, 0.004, d);
    o.connect(g).connect(out(c)); o.start(t); o.stop(t + d + .1);
  });
}
// 堂鼓「咚」
export function drum(delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(60, t + .18);
  env(c, g, t, 0.6, 0.003, 0.22);
  o.connect(g).connect(out(c)); o.start(t); o.stop(t + .3);
}
// 台下拍手
export function clap(n = 8) {
  const c = ac(); if (!c) return;
  for (let i = 0; i < n; i++) {
    const t = c.currentTime + i * (0.07 + Math.random() * 0.06);
    const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.04);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 600; bp.Q.value = 1.2;
    const g = c.createGain(); env(c, g, t, 0.35, 0.002, 0.035);
    src.connect(bp).connect(g).connect(out(c)); src.start(t);
  }
}
// 電音三太子：一拍一拍合成（大鼓＋反拍小鈸＋方波旋律），i 是第幾拍
const EDM_NOTES = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 988, 784, 659, 587];
export function edm(i, hype = false) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  // 大鼓
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .12);
  env(c, g, t, 0.55, 0.002, 0.16); o.connect(g).connect(out(c)); o.start(t); o.stop(t + .2);
  // 反拍小鈸
  const th = t + 0.23, src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.05);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
  const gh = c.createGain(); env(c, gh, th, 0.12, 0.002, 0.04);
  src.connect(hp).connect(gh).connect(out(c)); src.start(th);
  // 旋律（每拍兩個音）
  for (let k = 0; k < 2; k++) {
    const tn = t + k * 0.23, s = c.createOscillator(), gs = c.createGain();
    s.type = 'square'; s.frequency.setValueAtTime(EDM_NOTES[(i * 2 + k) % EDM_NOTES.length] * (hype ? 2 : 1) / 2, tn);
    env(c, gs, tn, hype ? 0.07 : 0.05, 0.004, 0.16); s.connect(gs).connect(out(c)); s.start(tn); s.stop(tn + .2);
  }
}

// 筊杯落地：兩片木頭先後「噠噠」，再小彈一下
export function land() { knock(0); knock(0.09, 0.8); knock(0.24, 0.35); }

// 籤詩展開：紙張沙沙往上掃
export function paper() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, d = 0.5;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, d);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3800, t + d);
  const g = c.createGain(); env(c, g, t, 0.16, 0.04, d - 0.04);
  const am = c.createGain(); am.gain.value = 0.6; // 顆粒感
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 38; lg.gain.value = 0.4;
  lfo.connect(lg).connect(am.gain);
  src.connect(bp).connect(am).connect(g).connect(out(c)); src.start(t); lfo.start(t); lfo.stop(t + d);
}

// 換殿：一陣香煙「呼」
export function whoosh() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, d = 0.55;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, d);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(280, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.2); lp.frequency.exponentialRampToValueAtTime(300, t + d);
  const g = c.createGain(); env(c, g, t, 0.22, 0.12, d - 0.12);
  src.connect(lp).connect(g).connect(out(c)); src.start(t);
}

// 廟門：木門「咿呀」，close 時多一聲「碰」
export function door(close = false) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, d = close ? 0.26 : 0.5;
  const o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(close ? 140 : 95, t); o.frequency.linearRampToValueAtTime(close ? 105 : 130, t + d);
  const wob = c.createOscillator(), wg = c.createGain(); wob.frequency.value = 23; wg.gain.value = 14; wob.connect(wg).connect(o.frequency);
  bp.type = 'bandpass'; bp.frequency.value = 1050; bp.Q.value = 6;
  env(c, g, t, 0.05, 0.05, d);
  o.connect(bp).connect(g).connect(out(c)); o.start(t); wob.start(t); o.stop(t + d + 0.1); wob.stop(t + d + 0.1);
  if (close) {
    const tt = t + d, th = c.createOscillator(), tg = c.createGain();
    th.type = 'sine'; th.frequency.setValueAtTime(110, tt); th.frequency.exponentialRampToValueAtTime(48, tt + 0.2);
    env(c, tg, tt, 0.42, 0.004, 0.22); th.connect(tg).connect(out(c)); th.start(tt); th.stop(tt + 0.3);
    knock(d, 0.25);
  }
}

/* ---------- 背景聲：很小聲的廟裡環境音 ----------
   廟裡（hall）：空間底噪＋偶爾風鈴＋遠處木魚；有點香時多一點香爐細細的劈啪聲。
   廟埕／地圖（yard）：戶外風聲＋風鈴＋偶爾鳥叫。 */
let ambMode = 'off', ambSrc = null, ambTimers = [], incenseFn = () => false;
const AMB_VOL = 0.55;
export function setAmbience(mode, opts = {}) {
  if (opts.incense) incenseFn = opts.incense;
  if (mode === ambMode) return;
  ambMode = mode; syncAmb(true);
}
function stopLoops() { ambTimers.forEach(clearTimeout); ambTimers = []; }
function every(min, max, fn) {
  const tick = () => { fn(); ambTimers.push(setTimeout(tick, (min + Math.random() * (max - min)) * 1000)); };
  ambTimers.push(setTimeout(tick, (min * 0.4 + Math.random() * min) * 1000));
}
function syncAmb(restart = false) {
  if (!ctx || !ambBus) { if (!muted && ambOn && unlocked) ac(); if (!ctx) return; }
  const want = !muted && ambOn && unlocked && ambMode !== 'off';
  const t = ctx.currentTime;
  ambBus.gain.cancelScheduledValues(t); ambBus.gain.setValueAtTime(ambBus.gain.value, t);
  ambBus.gain.linearRampToValueAtTime(want ? AMB_VOL : 0, t + (want ? 1.6 : 0.4));
  if (!want) { stopLoops(); if (ambFileName && ctx) playAmbFile(""); return; }
  if (rainLevel && !rainNode) startRain();
  if (restart || !ambTimers.length) startLoops();
}
// 真的錄音（src/assets/sound/）：有檔案就用錄音，沒有就用下面的合成聲。檔名見 src/assets/sound/README.md
const FILES = Object.fromEntries(Object.entries(import.meta.glob('./assets/sound/*.{mp3,m4a,ogg,wav}', { eager: true, import: 'default' }))
  .map(([k, v]) => [k.replace(/^.*\/|\.\w+$/g, ''), v]));
export const soundFiles = () => Object.keys(FILES);
const bufs = {};
function loadBuf(name) {
  if (!FILES[name] || !ctx) return Promise.resolve(null);
  return bufs[name] || (bufs[name] = fetch(FILES[name]).then((r) => r.arrayBuffer())
    .then((a) => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).catch(() => null));
}
// 用一段錄音當循環背景，淡入淡出切換
let ambFile = null, ambFileName = '';
function playAmbFile(name) {
  if (name === ambFileName) return;
  const prev = ambFile; ambFile = null; ambFileName = name;
  if (prev) { const t = ctx.currentTime; prev.g.gain.setTargetAtTime(0, t, 0.6); setTimeout(() => { try { prev.src.stop(); } catch {} }, 3000); }
  if (!name) return;
  loadBuf(name).then((b) => {
    if (!b || ambFileName !== name || !ctx) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; src.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(0.9, ctx.currentTime, 0.8);
    src.connect(g).connect(ambBus); src.start(0, Math.random() * Math.max(0, b.duration - 1)); // 從中間隨機一處開始，每次聽起來不一樣
    ambFile = { src, g };
  });
}
const nightNow = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
function ambFileFor(mode) {
  if (mode === 'yard') return FILES['amb-yard'] ? 'amb-yard' : '';
  const want = nightNow() ? 'amb-hall-night' : 'amb-hall-day', alt = want === 'amb-hall-day' ? 'amb-hall-night' : 'amb-hall-day';
  return FILES[want] ? want : FILES[alt] ? alt : '';
}
function startLoops() {
  stopLoops();
  const c = ctx, yard = ambMode === 'yard', file = ambFileFor(ambMode);
  playAmbFile(file);
  // 底噪：一段循環的濾波噪音，慢慢呼吸（有錄音時就不用）
  if (!ambSrc) {
    ambSrc = c.createBufferSource(); ambSrc.buffer = noiseBuffer(c, 4); ambSrc.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.3;
    const g = c.createGain(); g.gain.value = 0.03;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.014;
    lfo.connect(lg).connect(g.gain);
    const on = c.createGain(); // 有錄音時把合成底噪關掉
    ambSrc.connect(lp).connect(g).connect(on).connect(ambBus); ambSrc.start(); lfo.start();
    ambSrc._lp = lp; ambSrc._on = on;
  }
  ambSrc._on.gain.setTargetAtTime(file ? 0 : 1, c.currentTime, 0.5);
  ambSrc._lp.frequency.setTargetAtTime(yard ? 700 : 380, c.currentTime, 0.8);
  if (!file) {
    every(yard ? 6 : 9, yard ? 15 : 20, windChime);
    if (yard) every(9, 22, birds);
    else every(38, 70, () => { for (let i = 0; i < 4 + (Math.random() * 3 | 0); i++) ambMuyu(i * 0.72); });
  }
  if (!yard) every(0.5, 1.6, () => { if (incenseFn()) crackle(); });
  if (rainLevel) startRain();
}

/* ---------- 下雨聲（真實天氣）：有 rain 錄音就用，沒有就用濾波噪音＋屋簷滴答 ---------- */
let rainLevel = 0, rainNode = null;
export function setRain(level) {
  rainLevel = level;
  if (!ctx || !ambBus) return;
  if (!level) { stopRain(); return; }
  startRain();
}
function stopRain() {
  if (!rainNode) return;
  const n = rainNode; rainNode = null;
  n.g.gain.setTargetAtTime(0, ctx.currentTime, 0.8);
  setTimeout(() => { try { n.src.stop(); } catch {} clearInterval(n.drip); }, 4000);
}
function startRain() {
  if (rainNode || !ctx) return;
  const c = ctx, g = c.createGain(); g.gain.value = 0;
  const node = { g, src: null, drip: 0 };
  rainNode = node;
  const vol = 0.5 + 0.5 * Math.min(1, rainLevel);
  loadBuf('rain').then((b) => {
    if (rainNode !== node) return;
    let src;
    if (b) { src = c.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g); }
    else {
      src = c.createBufferSource(); src.buffer = noiseBuffer(c, 3); src.loop = true;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      const sg = c.createGain(); sg.gain.value = 0.05;
      src.connect(hp).connect(lp).connect(sg).connect(g);
      // 屋簷滴水：偶爾「滴」一聲
      node.drip = setInterval(() => {
        if (c.state !== 'running' || Math.random() < 0.4) return;
        const t = c.currentTime, o = c.createOscillator(), og = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(1400 + Math.random() * 900, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.05);
        env(c, og, t, 0.03, 0.002, 0.07); pan(c, o.connect(og), Math.random() * 1.4 - 0.7).connect(g); o.start(t); o.stop(t + 0.1);
      }, 700);
    }
    src.start(); node.src = src;
    g.connect(ambBus); g.gain.setTargetAtTime(vol, c.currentTime, 1.2);
  });
}

/* ---------- 晨鐘暮鼓：有 bell / drum-big 錄音就用，沒有就合成 ---------- */
export const ready = () => !!ctx && unlocked && ctx.state === 'running' && !muted;
function playFile(name, delay = 0, vol = 1) {
  return loadBuf(name).then((b) => {
    if (!b || !ctx) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; g.gain.value = vol; src.connect(g).connect(out(ctx)); src.start(ctx.currentTime + delay);
    return true;
  });
}
// 大鐘「噹——」：低沉、不和諧的泛音，尾音拖很長、有一點拍頻
function synthBell(delay) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay, base = 98;
  [[0.5, .16, 9], [1, .22, 8], [1.19, .1, 6], [1.5, .08, 5], [2.0, .07, 4], [2.52, .05, 3], [3.01, .03, 2.2], [4.17, .02, 1.5]].forEach(([r, a, d], i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = base * r * (i === 1 ? 1.003 : 1);
    env(c, g, t, a, 0.006, d);
    o.connect(g).connect(out(c)); o.start(t); o.stop(t + d + 0.1);
  });
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.08);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
  const g = c.createGain(); env(c, g, t, 0.35, 0.002, 0.07);
  src.connect(lp).connect(g).connect(out(c)); src.start(t);
}
// 大鼓「咚」：比 drum() 低、長，帶一點皮面的噪音
function synthBigDrum(delay, vol = 1) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.35);
  env(c, g, t, 0.7 * vol, 0.004, 0.75);
  o.connect(g).connect(out(c)); o.start(t); o.stop(t + 0.9);
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.1);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const ng = c.createGain(); env(c, ng, t, 0.3 * vol, 0.002, 0.09);
  src.connect(lp).connect(ng).connect(out(c)); src.start(t);
}
const bell = (d) => (FILES.bell ? playFile('bell', d) : synthBell(d));
const bigDrum = (d, v) => (FILES['drum-big'] ? playFile('drum-big', d, v) : synthBigDrum(d, v));
// 鼓一通：先慢後快再慢
function drumRoll(start) {
  let t = start;
  const gaps = [1.1, .95, .8, .65, .52, .42, .34, .3, .28, .28, .3, .36, .5, .75, 1];
  gaps.forEach((gp, i) => { bigDrum(t, i === gaps.length - 1 ? 1 : 0.65 + 0.35 * Math.sin(i / gaps.length * Math.PI)); t += gp; });
  return t;
}
// 早上：先鐘後鼓；傍晚：先鼓後鐘。有早晚課錄音（chant-am / chant-pm）就接著小聲播一段
export function bellsAndDrum(which) {
  if (!ac()) return 0;
  let t = 0;
  if (which === 'am') { for (let i = 0; i < 6; i++) { bell(t); t += 4.2; } t = drumRoll(t + 1); }
  else { t = drumRoll(0) + 1.2; for (let i = 0; i < 3; i++) { bell(t); t += 4.2; } }
  const chant = which === 'am' ? 'chant-am' : 'chant-pm';
  if (FILES[chant]) playFile(chant, t + 2, 0.6);
  return t;
}
function pan(c, node, p) {
  if (!c.createStereoPanner) return node;
  const s = c.createStereoPanner(); s.pan.value = p; node.connect(s); return s;
}
const CHIME = [1568, 1760, 2093, 2349, 2637, 3136];
function windChime() {
  const c = ctx; if (!c || c.state !== 'running') return;
  const n = 2 + (Math.random() * 4 | 0), p = Math.random() * 1.2 - 0.6;
  for (let i = 0; i < n; i++) {
    const t = c.currentTime + i * (0.08 + Math.random() * 0.25), f = CHIME[Math.random() * CHIME.length | 0];
    const a = 0.025 + Math.random() * 0.025;
    [[1, a, 2.6], [2.76, a * 0.3, 1.2]].forEach(([r, amp, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = r === 1 ? 'triangle' : 'sine'; o.frequency.value = f * r;
      env(c, g, t, amp, 0.003, d);
      pan(c, o.connect(g), p).connect(ambBus); o.start(t); o.stop(t + d + 0.1);
    });
  }
}
function birds() {
  const c = ctx; if (!c || c.state !== 'running') return;
  const n = 2 + (Math.random() * 3 | 0), base = 2600 + Math.random() * 1400, p = Math.random() * 1.6 - 0.8;
  for (let i = 0; i < n; i++) {
    const t = c.currentTime + i * (0.12 + Math.random() * 0.08), o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.3), t + 0.06);
    o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.1);
    env(c, g, t, 0.022, 0.01, 0.09);
    pan(c, o.connect(g), p).connect(ambBus); o.start(t); o.stop(t + 0.15);
  }
}
function ambMuyu(delay) {
  const c = ctx; if (!c || c.state !== 'running') return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(380, t + 0.05);
  env(c, g, t, 0.06, 0.002, 0.2);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; // 隔一道牆的遠處
  pan(c, o.connect(g).connect(lp), 0.45).connect(ambBus); o.start(t); o.stop(t + 0.3);
}
function crackle() {
  const c = ctx; if (!c || c.state !== 'running') return;
  const t = c.currentTime + Math.random() * 0.3;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.02);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 2500; bp.Q.value = 3;
  const g = c.createGain(); env(c, g, t, 0.02 + Math.random() * 0.025, 0.001, 0.015);
  src.connect(bp).connect(g).connect(ambBus); src.start(t);
}

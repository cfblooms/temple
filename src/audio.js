// 音效：預設全部用程式合成（src/sfxsynth.js 算出聲音，第一次用到才算、存起來重播），零下載、iOS 也能播。
// 日後要換真實音檔：把檔案放進 src/assets/sound/，檔名用下面「聲音名稱」（例：bell.mp3、muyu-2.m4a），
// 有檔案就自動用檔案、沒有就用合成；同名多個（-1、-2…）會輪流隨機播。名稱表見 src/assets/sound/README.md。
// 三個開關各自存：音效（muted）、背景聲（amb）、震動（haptic）。
// 手機瀏覽器規定要「使用者先碰一下」才能出聲，所以第一次觸控時才建立 AudioContext、開背景聲。
import { GEN, RATE, murmurVoice, murmurFinish, windBed, roomBed, reverbIR } from './sfxsynth.js';
import SynthWorker from './sfxworker.js?worker&inline';

let ctx = null, master = null, sfxBus = null, ambBus = null, revSend = null;
let muted = false, ambOn = true, hapticOn = true, unlocked = false;

export function setMuted(v) {
  muted = v; syncAmb();
  // 按靜音時連正在響的餘音（鐘、磬）也一起收掉
  if (ctx && master) { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v ? 0 : 0.85, t + 0.15); }
}
export function isMuted() { return muted; }
export function setAmbOn(v) { ambOn = v; syncAmb(); }
export function setHaptic(v) { hapticOn = v; }

// 低階手機（2 核以下或記憶體 ≤2GB）：不開殘響、背景人聲少算幾個人
const LITE = typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2);

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  // 壓縮器擋住疊音爆音；音效、背景聲各一條匯流排，背景聲可以單獨淡入淡出
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
  master = ctx.createGain(); master.gain.value = 0.85;
  sfxBus = ctx.createGain(); ambBus = ctx.createGain(); ambBus.gain.value = 0;
  sfxBus.connect(master); ambBus.connect(master); master.connect(comp).connect(ctx.destination);
  // 殿裡的一點回音：音效送一小部分到殘響（背景聲本來就很散，不送）
  if (!LITE && ctx.createConvolver) {
    try {
      const conv = ctx.createConvolver(), ir = toBuffer(reverbIR());
      conv.buffer = ir; revSend = ctx.createGain(); revSend.gain.value = 0.14;
      revSend.connect(conv).connect(master);
    } catch { revSend = null; }
  }
}
function ac() {
  if (muted) return null;
  try {
    if (!ctx) build();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

// 第一次碰螢幕：解鎖聲音（iOS 要在手勢裡播一個無聲片段）並開背景聲
function unlock() {
  if (unlocked) return;
  const c = ac(); if (!c) return;
  unlocked = true;
  try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch {}
  loadFiles();
  prewarm();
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

/* ---------- 真實音檔（有就用） ---------- */
// 檔名 bell.mp3 / bell-2.mp3 → 名稱 bell（同名多個就隨機輪流）。名稱表見 src/assets/sound/README.md。
// 用到才下載解碼；還沒好之前那一次先用合成音，不讓遊戲等。
const FILE_LIST = {};
for (const [path, url] of Object.entries(import.meta.glob('./assets/sound/*.{mp3,m4a,aac,ogg,oga,wav,webm,opus}', { eager: true, query: '?url', import: 'default' }))) {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '').replace(/-\d+$/, '');
  (FILE_LIST[name] ||= []).push(url);
}
export const soundFiles = () => Object.keys(FILE_LIST);
const hasFile = (name) => !!FILE_LIST[name];
const files = {}, fileLoading = {}; // 名稱 → [AudioBuffer]
function decode(ab) { return new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }); }
function loadBuf(name) {
  if (!FILE_LIST[name] || !ctx) return Promise.resolve(null);
  return (fileLoading[name] ||= Promise.all(FILE_LIST[name].map((url) => fetch(url).then((r) => r.arrayBuffer()).then(decode).catch(() => null)))
    .then((bs) => { const ok = bs.filter(Boolean); if (ok.length) files[name] = ok; return ok[0] || null; }));
}
// 短音效檔先載好（背景長段、誦經、雨聲用到才載）
function loadFiles() { for (const n of Object.keys(FILE_LIST)) if (!/^(amb-|chant-|rain)/.test(n)) loadBuf(n); }
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------- 合成音快取 ---------- */
const cache = new Map();
function toBuffer({ sr, ch }) {
  const b = ctx.createBuffer(ch.length, ch[0].length, sr);
  ch.forEach((d, i) => b.copyToChannel ? b.copyToChannel(d, i) : b.getChannelData(i).set(d));
  return b;
}
// 每種聲音有 VAR 種變化（不同亂數種子），輪流播才不會每次一模一樣
const VAR = { knock: 3, muyu: 3, land: 3, shake: 2, stick: 2, pop: 3, ember: 4, pigeon: 3, flick: 2, ignite: 2, joss: 2, flip: 2, steps: 2, drum: 2, bell: 2 };
function synth(name, param) {
  const n = VAR[name] || 1, v0 = Math.floor(Math.random() * n);
  // 先找已經算好的變化
  for (let k = 0; k < n; k++) { const b = cache.get(`${name}|${(v0 + k) % n}|${param ?? ''}`); if (b) { if (k) warm(name, v0, param); return b; } }
  if (HEAVY.has(name) && worker !== false) { warm(name, v0, param); return null; }
  const b = toBuffer(GEN[name](RATE[name] || 44100, v0, param)); cache.set(`${name}|${v0}|${param ?? ''}`, b);
  return b;
}
// 背景執行緒：長的聲音（鐘、磬、金紙）和環境底都在那邊算，主畫面不卡。
// 不支援 Worker 的瀏覽器就退回在主執行緒算。
let worker = null, wid = 0; const pending = new Map();
function viaWorker(msg) {
  if (worker === null) {
    try { worker = new SynthWorker(); worker.onmessage = ({ data }) => { const f = pending.get(data.id); pending.delete(data.id); f?.(data); }; }
    catch { worker = false; }
  }
  if (!worker) return null;
  return new Promise((ok) => { const id = ++wid; pending.set(id, ok); worker.postMessage({ id, ...msg }); });
}
const queued = new Set();
// 背景先算好某個聲音（重複叫不會重算）
function warm(name, v, p) {
  const key = `${name}|${v}|${p ?? ''}`;
  if (cache.has(key) || queued.has(key)) return;
  queued.add(key);
  const job = viaWorker({ name, v, p });
  if (!job) { try { cache.set(key, toBuffer(GEN[name](RATE[name] || 44100, v, p))); } catch {} return; }
  job.then((r) => { if (!r.err && ctx) cache.set(key, toBuffer(r)); else queued.delete(key); });
}
// 第一次碰螢幕後就把常用的全部丟給背景執行緒算
function prewarm() {
  const want = [['knock'], ['pop'], ['chime'], ['flick'], ['ignite'], ['land', 0.16], ['land', 0.32], ['shake', 0.16], ['shake', 0.7], ['stick'], ['paper'], ['qing'], ['muyu'], ['joss'], ['flip'], ['steps', 2], ['steps', 3], ['bell'], ['drum'], ['pigeon'], ['wings'], ['ember']];
  for (const [n, p] of want) for (let v = 0; v < (VAR[n] || 1); v++) warm(n, v, p);
}
// 這些很長，還沒算好時這一次就先不播（等背景算好），不在主執行緒硬算
const HEAVY = new Set(['bell', 'qing', 'joss', 'pigeon']);

/* ---------- 播放 ---------- */
// 音量表：每個合成音都先拉到同一峰值，這裡再依「聽起來多大聲」調平衡（scripts/sound-check 的響度檢查對過）
const GAIN = {
  bell: 0.5, qing: 0.42, chime: 0.3, drum: 0.5, muyu: 0.42, knock: 0.42, land: 0.62, shake: 0.42, stick: 0.7,
  flick: 0.4, ignite: 0.35, joss: 0.4, ember: 0.1, paper: 0.26, flip: 0.3, steps: 0.45, pigeon: 0.12, wings: 0.12, pop: 0.4,
};
let voices = 0;
const MAX_VOICES = LITE ? 14 : 28;
// name：聲音名稱；opts：delay 延遲秒數、vol 音量倍數、rate 播放速度（音高）、pan 左右、dest 匯流排、param 合成參數、far 遠處（悶、小聲）
function fire(name, { delay = 0, vol = 1, rate = 1, pan = 0, dest = null, param, far = false, wet = true, force = false } = {}) {
  const c = ac(); if (!c) return null;
  if (voices >= MAX_VOICES && !dest && !force) return null; // 同時太多聲音就略過新的小聲音，手機不會卡
  let buf, fromFile = false;
  if (files[name]?.length) { buf = pick(files[name]); fromFile = true; }
  else if (hasFile(name)) loadBuf(name);
  else { try { buf = synth(name, param); } catch { return null; } if (!buf) return null; }
  const t = c.currentTime + delay, src = c.createBufferSource(), g = c.createGain();
  src.buffer = buf; src.playbackRate.value = rate;
  g.gain.value = (fromFile ? 0.8 : GAIN[name] ?? 0.4) * vol;
  let node = src.connect(g);
  if (far) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; node = node.connect(lp); }
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; node = node.connect(p); }
  node.connect(dest || sfxBus);
  if (wet && revSend && !dest) node.connect(revSend);
  voices++; src.onended = () => { voices--; };
  src.start(t);
  return src;
}
const jitter = (x = 0.03) => 1 + (Math.random() - 0.5) * 2 * x;

/* ---------- 對外的音效 ---------- */
// 小「啵」：完成、擺好、點著時的輕回饋
export function pop() { fire('pop', { rate: jitter(0.04) }); }
// 一般的木頭「叩」：拿起東西、按到不能按的、提示
export function knock(delay = 0, vol = 1) { fire('knock', { delay, vol, rate: jitter(0.05) }); }
// 木魚：pitch 可以微調讓連敲不單調
export function muyu(pitch = 1, vol = 1, delay = 0) { fire('muyu', { delay, vol, rate: pitch * jitter(0.01) }); }
// 磬：長長的銅缽餘韻（舊名 bowl 保留）
export function bowl() { fire('qing'); }
export const qing = bowl;
// 廟鐘：far=true 是遠處傳來的鐘聲
export function bell({ far = false, vol = 1, delay = 0 } = {}) { fire('bell', { far, vol, delay, pan: far ? 0.35 : 0 }); }
// 好結果的叮～叮
export function chime() { fire('chime'); }
// 堂鼓「咚」
export function drum(delay = 0, vol = 1) { fire('drum', { delay, vol, rate: jitter(0.02) }); }
// 搖籤筒：竹籤在筒裡碰撞（secs 秒）
export function rattle(secs = 1.4) {
  const p = secs <= 0.25 ? 0.16 : secs <= 0.9 ? 0.7 : 1.4;
  fire('shake', { param: p, rate: jitter(0.03) });
}
// 一支籤從籤筒掉出來落在桌上
export function stick() { fire('stick', { rate: jitter(0.03) }); }
// 筊杯落地：兩片先後「喀喀」、彈一下、圓背搖幾下停住。bounce＝第二次落地距第一次幾秒（配合畫面）
export function land(bounce = 0.16) { fire('land', { param: bounce >= 0.25 ? 0.32 : 0.16, rate: jitter(0.03) }); }
// 打火機「喀擦」
export function flick() { fire('flick', { rate: jitter(0.04) }); }
// 火點著「呼」
export function ignite(vol = 1) { fire('ignite', { vol, rate: jitter(0.05) }); }
// 一張金紙進爐燒起來
export function jossBurn() { fire('joss', { rate: jitter(0.06) }); }
// 籤詩展開的紙聲
export function paper() { fire('paper', { rate: jitter(0.04) }); }
// 翻一頁紙（農民曆、經書）
export function flip() { fire('flip', { rate: jitter(0.06) }); }
// 腳步（布鞋走石板），n 步
export function steps(n = 3, delay = 0) { fire('steps', { param: Math.max(1, Math.min(6, n | 0)), delay, wet: true }); }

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

/* ---------- 下面這些本來就是即時振盪器做的，保持原樣 ---------- */
function noiseBuffer(c, secs) {
  const key = 'noise|' + secs; let b = cache.get(key);
  if (!b) {
    b = c.createBuffer(1, Math.floor(c.sampleRate * secs), c.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    cache.set(key, b);
  }
  return b;
}
function env(c, g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
const out = () => sfxBus;

// 虎爺呼嚕
export function purr() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, dur = 1.4;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, dur);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
  const g = c.createGain(); g.gain.value = 0;
  const lfo = c.createOscillator(), lg = c.createGain();
  lfo.frequency.value = 24; lg.gain.value = 0.35; lfo.connect(lg).connect(g.gain);
  const m = c.createGain(); env(c, m, t, 1, 0.15, dur - 0.15);
  src.connect(lp).connect(g).connect(m).connect(out());
  src.start(t); lfo.start(t); lfo.stop(t + dur);
}

// 布袋戲後場：大鑼「哐」（銅鑼音高會先往下掉）
export function gong(delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  [[180, .3, 1.6], [271, .16, 1.2], [409, .1, .9], [630, .05, .6], [877, .03, .4]].forEach(([f, a, d]) => {
    for (const s of [-0.6, 0.6]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime((f + s) * 1.05, t); o.frequency.exponentialRampToValueAtTime(f + s, t + .25);
      env(c, g, t, a * 0.6, 0.004, d);
      o.connect(g).connect(out()); o.start(t); o.stop(t + d + .1);
    }
  });
  fire('knock', { delay, vol: 0.4, rate: 0.6 });
}
// 台下拍手
export function clap(n = 8) {
  const c = ac(); if (!c) return;
  for (let i = 0; i < n; i++) {
    const t = c.currentTime + i * (0.07 + Math.random() * 0.06);
    const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.04);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 600; bp.Q.value = 1.2;
    const g = c.createGain(); env(c, g, t, 0.35, 0.002, 0.035);
    src.connect(bp).connect(g).connect(out()); src.start(t);
  }
}
// 電音三太子：一拍一拍合成（大鼓＋反拍小鈸＋方波旋律），i 是第幾拍
const EDM_NOTES = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 988, 784, 659, 587];
export function edm(i, hype = false) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .12);
  env(c, g, t, 0.55, 0.002, 0.16); o.connect(g).connect(out()); o.start(t); o.stop(t + .2);
  const th = t + 0.23, src = c.createBufferSource(); src.buffer = noiseBuffer(c, 0.05);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
  const gh = c.createGain(); env(c, gh, th, 0.12, 0.002, 0.04);
  src.connect(hp).connect(gh).connect(out()); src.start(th);
  for (let k = 0; k < 2; k++) {
    const tn = t + k * 0.23, s = c.createOscillator(), gs = c.createGain();
    s.type = 'square'; s.frequency.setValueAtTime(EDM_NOTES[(i * 2 + k) % EDM_NOTES.length] * (hype ? 2 : 1) / 2, tn);
    env(c, gs, tn, hype ? 0.07 : 0.05, 0.004, 0.16); s.connect(gs).connect(out()); s.start(tn); s.stop(tn + .2);
  }
}

// 換殿：一陣香煙「呼」
export function whoosh() {
  const c = ac(); if (!c) return;
  const t = c.currentTime, d = 0.55;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, d);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(280, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.2); lp.frequency.exponentialRampToValueAtTime(300, t + d);
  const g = c.createGain(); env(c, g, t, 0.22, 0.12, d - 0.12);
  src.connect(lp).connect(g).connect(out()); src.start(t);
}

// 廟門：木門「咿呀」，close 時多一聲「碰」；開門後走進去幾步
export function door(close = false) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, d = close ? 0.26 : 0.5;
  const o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(close ? 140 : 95, t); o.frequency.linearRampToValueAtTime(close ? 105 : 130, t + d);
  const wob = c.createOscillator(), wg = c.createGain(); wob.frequency.value = 23; wg.gain.value = 14; wob.connect(wg).connect(o.frequency);
  bp.type = 'bandpass'; bp.frequency.value = 1050; bp.Q.value = 6;
  env(c, g, t, 0.05, 0.05, d);
  o.connect(bp).connect(g).connect(out()); o.start(t); wob.start(t); o.stop(t + d + 0.1); wob.stop(t + d + 0.1);
  if (close) {
    const tt = t + d, th = c.createOscillator(), tg = c.createGain();
    th.type = 'sine'; th.frequency.setValueAtTime(110, tt); th.frequency.exponentialRampToValueAtTime(48, tt + 0.2);
    env(c, tg, tt, 0.42, 0.004, 0.22); th.connect(tg).connect(out()); th.start(tt); th.stop(tt + 0.3);
    knock(d, 0.25);
  } else steps(2, 0.25);
}

/* ---------- 背景聲：很小聲的廟裡環境音 ----------
   廟裡（hall）：殿內空間底噪＋遠處人聲（更小）＋偶爾風鈴＋遠處木魚、偶爾遠處鐘聲；有點香時香爐細細的火星聲。
   廟埕／地圖（yard）：風聲＋遠處人聲＋風鈴＋鴿子咕咕、偶爾拍翅飛走＋小鳥＋偶爾遠處鐘鼓。
   長段的底（風、人聲、底噪）在背景執行緒算好後循環播放。
   有真實錄音就改用錄音：殿內 amb-hall-day / amb-hall-night（白天 6–18 點／晚上，缺一個就用另一個，或 amb-hall），廟埕 amb-yard；
   有錄音時合成的底和偶發聲都讓位（香爐火星、遠處鐘聲照樣）。 */
let ambMode = 'off', ambTimers = [], incenseFn = () => false;
const AMB_VOL = 0.55;
const beds = {}, bedGain = {}, bedSrc = {}; let bedsBuilding = false;
const BED_MIX = { hall: { room: 0.5, murmur: 0.09, wind: 0 }, yard: { room: 0, murmur: 0.16, wind: 0.22 } };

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
  if (!want) { stopLoops(); return; }
  if (rainLevel && !rainNode) startRain();
  if (restart || !ambTimers.length) startLoops();
}

const nightNow = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
function ambFileFor(mode) {
  if (mode === 'yard') return hasFile('amb-yard') ? 'amb-yard' : '';
  if (mode !== 'hall') return '';
  const want = nightNow() ? 'amb-hall-night' : 'amb-hall-day', alt = want === 'amb-hall-day' ? 'amb-hall-night' : 'amb-hall-day';
  return [want, alt, 'amb-hall'].find(hasFile) || '';
}

// 長段的底在背景執行緒算（不支援就在主執行緒算）
async function buildBeds() {
  if (bedsBuilding) return; bedsBuilding = true;
  for (const which of ['room', 'wind', 'murmur']) {
    const job = viaWorker({ bed: which, lite: LITE });
    let r = job && await job;
    if (!r || r.err) { await new Promise((ok) => setTimeout(ok, 50)); r = which === 'room' ? roomBed(22050, 1, 10) : which === 'wind' ? windBed(22050, 2, 14) : syncMurmur(); }
    if (!ctx) return;
    beds[which] = toBuffer(r); mixBeds();
  }
}
function syncMurmur() {
  const sr = 22050, secs = 12, n = Math.floor((secs + 1.5) * sr), L = new Float32Array(n), R = new Float32Array(n);
  for (let v = 0; v < 4; v++) murmurVoice(sr, 300 + v, secs, L, R);
  return murmurFinish(sr, secs, L, R);
}
// 把每條底接上（第一次）並依目前場景調音量；錄音在的話只開錄音
function mixBeds() {
  if (!ctx) return;
  const fname = ambFileFor(ambMode), fbuf = fname && files[fname]?.[0];
  if (fname && !fbuf) loadBuf(fname).then((b) => { if (b) mixBeds(); });
  const mix = BED_MIX[ambMode] || {}, t = ctx.currentTime;
  const parts = { ...beds }; if (fbuf) parts['file:' + fname] = fbuf;
  for (const [k, buf] of Object.entries(parts)) {
    if (!bedSrc[k]) {
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0;
      s.connect(g).connect(ambBus); s.start(ctx.currentTime, Math.random() * buf.duration * 0.8); // 從隨機一處開始，每次聽起來不一樣
      bedSrc[k] = s; bedGain[k] = g;
    }
    const target = k.startsWith('file:') ? (k === 'file:' + fname ? 0.9 : 0) : fbuf ? 0 : mix[k] || 0;
    bedGain[k].gain.setTargetAtTime(target, t, 0.8);
  }
  for (const k of Object.keys(bedGain)) if (!parts[k]) bedGain[k].gain.setTargetAtTime(0, t, 0.8);
}
function startLoops() {
  stopLoops();
  const yard = ambMode === 'yard', file = ambFileFor(ambMode);
  buildBeds(); mixBeds();
  every(yard ? 70 : 100, yard ? 140 : 200, () => farBell(yard));
  if (!yard) every(0.4, 1.4, () => { if (incenseFn()) fire('ember', { dest: ambBus, delay: Math.random() * 0.3, vol: 0.6 + Math.random() * 0.6, pan: Math.random() * 0.4 - 0.2, rate: jitter(0.1) }); });
  if (file) return; // 錄音裡已經有風鈴、鳥、人聲
  every(yard ? 6 : 10, yard ? 15 : 24, windChime);
  if (yard) {
    every(9, 22, birds);
    every(12, 30, () => fire('pigeon', { dest: ambBus, vol: 0.9 + Math.random() * 0.3, pan: Math.random() * 1.4 - 0.7, rate: jitter(0.05) }));
    every(50, 110, () => fire('wings', { dest: ambBus, pan: Math.random() * 1.2 - 0.6, rate: jitter(0.08) }));
  } else {
    every(38, 70, () => { for (let i = 0; i < 4 + (Math.random() * 3 | 0); i++) fire('muyu', { delay: i * 0.72, dest: ambBus, vol: 0.16, far: true, pan: 0.45, rate: 0.98 }); });
  }
}
// 遠處的鐘聲：廟埕有時先三聲鼓再一聲鐘
function farBell(yard) {
  if (!ctx || ctx.state !== 'running') return;
  if (yard && Math.random() < 0.4) { for (let i = 0; i < 3; i++) fire('drum', { dest: ambBus, delay: i * 0.9, vol: 0.35, far: true, pan: -0.3 }); fire('bell', { dest: ambBus, delay: 3, vol: 0.32, far: true, pan: -0.3 }); }
  else fire('bell', { dest: ambBus, vol: yard ? 0.3 : 0.22, far: true, pan: 0.3 });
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
  setTimeout(() => { try { n.src?.stop(); } catch {} clearInterval(n.drip); }, 4000);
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

/* ---------- 晨鐘暮鼓：有 bell / drum-big 錄音就用，沒有就用上面合成的廟鐘、大鼓 ---------- */
export const ready = () => !!ctx && unlocked && ctx.state === 'running' && !muted;
function playFile(name, delay = 0, vol = 1) {
  return loadBuf(name).then((b) => {
    if (!b || !ctx) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; g.gain.value = vol; src.connect(g).connect(sfxBus); src.start(ctx.currentTime + delay);
    return true;
  });
}
// 合成鐘如果還在背景算，等算好再一起排（整段晚一點點開始，不會少幾聲）
function whenSynth(name, param) {
  const key = `${name}|0|${param ?? ''}`;
  if (cache.has(key) || hasFile(name)) return Promise.resolve();
  warm(name, 0, param);
  return new Promise((ok) => { let n = 0; const iv = setInterval(() => { if (cache.has(key) || ++n > 60) { clearInterval(iv); ok(); } }, 100); });
}
const bigDrum = (d, v) => (hasFile('drum-big') ? playFile('drum-big', d, v) : fire('drum', { delay: d, vol: v, rate: 0.82, force: true }));
// 鼓一通：先慢後快再慢
function drumRoll(start, play) {
  let t = start;
  const gaps = [1.1, .95, .8, .65, .52, .42, .34, .3, .28, .28, .3, .36, .5, .75, 1];
  gaps.forEach((gp, i) => { if (play) bigDrum(t, i === gaps.length - 1 ? 1 : 0.65 + 0.35 * Math.sin(i / gaps.length * Math.PI)); t += gp; });
  return t;
}
function schedule(which, play) {
  let t = 0;
  const ring = (d) => play && fire('bell', { delay: d, vol: 0.9, force: true });
  if (which === 'am') { for (let i = 0; i < 6; i++) { ring(t); t += 4.2; } t = drumRoll(t + 1, play); }
  else { t = drumRoll(0, play) + 1.2; for (let i = 0; i < 3; i++) { ring(t); t += 4.2; } }
  const chant = which === 'am' ? 'chant-am' : 'chant-pm';
  if (play && hasFile(chant)) playFile(chant, t + 2, 0.6);
  return t;
}
// 早上：先鐘後鼓；傍晚：先鼓後鐘。有早晚課錄音（chant-am / chant-pm）就接著小聲播一段。回傳整段秒數。
export function bellsAndDrum(which) {
  if (!ac()) return 0;
  Promise.all([whenSynth('bell'), whenSynth('drum')]).then(() => { if (ready()) schedule(which, true); });
  return schedule(which, false);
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
    const a = 0.02 + Math.random() * 0.02;
    [[1, a, 2.6], [2.76, a * 0.3, 1.2]].forEach(([r, amp, d]) => {
      for (const s of [-0.8, 0.8]) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f * r + s;
        env(c, g, t, amp / 2, 0.003, d);
        pan(c, o.connect(g), p).connect(ambBus); o.start(t); o.stop(t + d + 0.1);
      }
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
    env(c, g, t, 0.016, 0.01, 0.09);
    pan(c, o.connect(g), p).connect(ambBus); o.start(t); o.stop(t + 0.15);
  }
}

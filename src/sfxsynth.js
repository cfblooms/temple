// 音效合成器：純計算，不碰 DOM／WebAudio。每個函式算出一段聲音（取樣陣列），
// audio.js 第一次用到時才算、算一次存起來重播，手機上很省。
// 也可以直接在 node 裡跑（scripts/sound-check.mjs 用它算出 WAV 做頻譜檢查）。
//
// 做法是「模態合成」：真實的鐘、木頭、竹子被敲時，會在幾個固定頻率上共振，各自以不同速度衰減。
// 這裡把每個共振（mode）算成一條會衰減的正弦波，再加上敲擊瞬間的噪音，疊起來就是那個東西的聲音。
// 金屬（鐘、磬）每個泛音故意拆成兩條差零點幾赫茲的波，互相拍出「嗡～嗡～」的起伏（輕微失諧）。

// 可重現的亂數（同一個 seed 每次算出一樣的聲音，方便做成 2～3 種變化輪流播）
export function rng(seed = 1) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LN1000 = 6.907755; // t60：音量掉 60dB 所需秒數
const TAU = Math.PI * 2;

// 一個會衰減的共振（固定頻率，用旋轉相量算，不必每格呼叫 sin）
function mode(buf, sr, f, amp, t60, start = 0, phase = 0, attack = 0.0015) {
  if (f <= 0 || f >= sr * 0.45 || amp <= 0) return;
  const n0 = Math.max(0, Math.floor(start * sr));
  const len = Math.min(buf.length - n0, Math.ceil(t60 * sr));
  if (len <= 0) return;
  const w = TAU * f / sr, c = Math.cos(w), s = Math.sin(w), d = Math.exp(-LN1000 / (t60 * sr));
  const na = Math.max(1, Math.floor(attack * sr));
  let re = Math.cos(phase), im = Math.sin(phase), g = amp;
  for (let i = 0; i < len; i++) {
    buf[n0 + i] += g * (i < na ? i / na : 1) * im;
    const r = re * c - im * s; im = re * s + im * c; re = r; g *= d;
  }
}

// 頻率會滑動的共振（鼓皮、木魚剛敲下去音高會往下掉一點）
function glide(buf, sr, f, amp, t60, { start = 0, bend = 0, bendT = 0.03, attack = 0.001, phase = 0 } = {}) {
  const n0 = Math.max(0, Math.floor(start * sr));
  const len = Math.min(buf.length - n0, Math.ceil(t60 * sr));
  const d = Math.exp(-LN1000 / (t60 * sr)), kb = Math.exp(-1 / (bendT * sr)), na = Math.max(1, Math.floor(attack * sr));
  let ph = phase, g = amp, b = bend;
  for (let i = 0; i < len; i++) {
    buf[n0 + i] += g * (i < na ? i / na : 1) * Math.sin(ph);
    ph += TAU * f * (1 + b) / sr; b *= kb; g *= d;
  }
}

// RBJ 雙二階濾波器
class BQ {
  constructor(type, f, q, sr) { this.t = type; this.sr = sr; this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(f, q); }
  set(f, q = this.q) {
    this.q = q;
    const w = TAU * Math.min(Math.max(f, 10), this.sr * 0.45) / this.sr, cs = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    let b0, b1, b2;
    if (this.t === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
    else if (this.t === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = -2 * cs / a0; this.a2 = (1 - al) / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y;
  }
}

// 一小段濾波噪音（敲擊瞬間、紙、火、腳步都靠它）
// f2：頻率從 f 滑到 f2；grain：顆粒感（0～1，紙張、火的劈啪那種不規則起伏）
function noise(buf, sr, R, { start = 0, dur = 0.02, amp = 0.5, type = 'bp', f = 1000, q = 0.8, f2 = 0, attack = 0.001, grain = 0, hold = 0 } = {}) {
  const n0 = Math.max(0, Math.floor(start * sr)), len = Math.min(buf.length - n0, Math.ceil((dur + hold) * sr));
  if (len <= 0) return;
  const bq = new BQ(type, f, q, sr), na = Math.max(1, Math.floor(attack * sr)), nh = Math.floor(hold * sr);
  const d = Math.exp(-LN1000 / (dur * sr));
  let g = amp, gr = 1, grT = 0;
  for (let i = 0; i < len; i++) {
    if (f2 && (i & 31) === 0) bq.set(f * Math.pow(f2 / f, i / len));
    if (grain) { if (--grT <= 0) { gr = 1 - grain + grain * R() * 2; grT = Math.floor(sr * (0.001 + R() * 0.006)); } }
    const e = i < na ? i / na : 1;
    buf[n0 + i] += bq.run(R() * 2 - 1) * g * e * (grain ? gr : 1);
    if (i >= nh) g *= d;
  }
}

function fadeEdges(buf, sr, ms = 8) {
  const n = Math.min(buf.length, Math.floor(sr * ms / 1000));
  for (let i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n;
}
// 去直流＋把峰值拉到同一個標準，最後的音量由 audio.js 的音量表統一管
function finish(chs, sr, peak = 0.9) {
  let m = 0;
  for (const b of chs) {
    let x1 = 0, y1 = 0; const k = 1 - TAU * 20 / sr;
    for (let i = 0; i < b.length; i++) { const y = b[i] - x1 + k * y1; x1 = b[i]; y1 = y; b[i] = y; }
    fadeEdges(b, sr);
    for (let i = 0; i < b.length; i++) { const a = Math.abs(b[i]); if (a > m) m = a; }
  }
  if (m > 0) for (const b of chs) for (let i = 0; i < b.length; i++) b[i] *= peak / m;
  return { sr, ch: chs };
}
const mono = (sr, secs) => new Float32Array(Math.ceil(sr * secs));

/* ================= 金屬：鐘、磬、叮 ================= */

// 廟鐘：撞木撞銅鐘。分音比例照西式教堂鐘的分析（hum 0.5、prime 1、小三度 1.19、五度 1.5、nominal 2…），
// 低的泛音拖得最長；每個泛音兩條微差頻率→嗡嗡起伏。左右聲道相位、拍頻都不同，聽起來比較寬。
const BELL = [[0.5, 0.3, 9], [1, 0.55, 7], [1.19, 0.45, 5], [1.5, 0.3, 3.6], [2, 0.75, 4], [2.51, 0.4, 2.8], [2.66, 0.35, 2.4], [3.01, 0.3, 2], [4.08, 0.2, 1.3], [5.3, 0.1, 0.8], [6.9, 0.05, 0.5]];
export function bell(sr = 22050, seed = 1, f0 = 196) {
  const R = rng(seed), secs = 9, L = mono(sr, secs), Rt = mono(sr, secs);
  const mis = BELL.map(() => 1 + (R() - 0.5) * 0.006);
  for (const [ci, b] of [[0, L], [1, Rt]]) {
    BELL.forEach(([r, a, t], k) => {
      const f = f0 * r * mis[k] * (1 + (ci ? 1 : -1) * 0.0004), split = 0.3 + R() * 1.1;
      mode(b, sr, f - split / 2, a * 0.55, t, 0, R() * TAU, 0.004);
      mode(b, sr, f + split / 2, a * 0.45, t * 0.92, 0, R() * TAU, 0.004);
    });
    // 撞木打到鐘的悶響（木頭＋銅）
    noise(b, sr, R, { dur: 0.06, amp: 0.55, type: 'lp', f: 700, q: 0.7 });
    mode(b, sr, 72, 0.3, 0.3, 0, 0, 0.002);
  }
  return finish([L, Rt], sr);
}

// 磬（銅缽）：缽的分音約 1 : 2.76 : 5.1 : 8 : 11.4，也是拆成兩條互拍，餘韻很長
const QING = [[1, 0.6, 9], [2.76, 0.6, 6.5], [5.12, 0.35, 4], [8.0, 0.15, 2.2], [11.4, 0.06, 1.2]];
export function qing(sr = 22050, seed = 1, f0 = 300) {
  const R = rng(seed), secs = 9, L = mono(sr, secs), Rt = mono(sr, secs);
  for (const [ci, b] of [[0, L], [1, Rt]]) {
    QING.forEach(([r, a, t]) => {
      const f = f0 * r * (1 + (R() - 0.5) * 0.004), split = 0.6 + R() * (1.6 + ci * 0.4);
      mode(b, sr, f - split / 2, a * 0.5, t, 0, R() * TAU, 0.001);
      mode(b, sr, f + split / 2, a * 0.5, t * 0.95, 0, R() * TAU, 0.001);
    });
    noise(b, sr, R, { dur: 0.008, amp: 0.25, f: 3200, q: 1.2 }); // 木槌碰到銅的「叮」頭
  }
  return finish([L, Rt], sr);
}

// 好結果的「叮～叮」：兩個小鈴，泛音比照小缽
export function chime(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 1.6);
  [[880, 0], [1318.5, 0.12]].forEach(([f, st]) => {
    [[1, 0.6, 1.3], [2.76, 0.18, 0.6], [5.4, 0.06, 0.25]].forEach(([r, a, t]) => {
      mode(b, sr, f * r - 0.7, a / 2, t, st, R() * TAU, 0.002);
      mode(b, sr, f * r + 0.7, a / 2, t, st, R() * TAU, 0.002);
    });
  });
  return finish([b], sr);
}

/* ================= 鼓 ================= */

// 廟裡的大鼓：鼓皮的分音不成整數倍（1、1.59、2.14…），剛打下去音高會往下掉；
// 加上木頭鼓身的共振和鼓棒的頭，手機小喇叭聽不到低音時也聽得出是鼓。
const DRUM = [[1, 1, 1.1], [1.59, 0.45, 0.6], [2.14, 0.3, 0.45], [2.3, 0.25, 0.4], [2.65, 0.15, 0.3], [2.92, 0.12, 0.25], [3.16, 0.1, 0.2]];
export function drum(sr = 22050, seed = 1, f0 = 78) {
  const R = rng(seed), b = mono(sr, 1.4);
  const f = f0 * (1 + (R() - 0.5) * 0.04);
  DRUM.forEach(([r, a, t]) => glide(b, sr, f * r, a, t, { bend: 0.14, bendT: 0.04, attack: 0.0015, phase: R() * TAU }));
  mode(b, sr, 410 + R() * 30, 0.7, 0.16, 0, 0, 0.001);   // 鼓身
  mode(b, sr, 620 + R() * 40, 0.4, 0.1, 0, 0, 0.001);
  noise(b, sr, R, { dur: 0.12, amp: 0.5, f: 320, q: 0.8 }); // 鼓皮
  noise(b, sr, R, { dur: 0.06, amp: 0.6, f: 800, q: 0.9 });
  noise(b, sr, R, { dur: 0.08, amp: 0.5, type: 'lp', f: 150, q: 0.7 });
  noise(b, sr, R, { dur: 0.012, amp: 0.12, f: 2600, q: 1.2 }); // 鼓棒
  return finish([b], sr);
}

/* ================= 木頭 ================= */

// 木魚：空心木頭，主要共振約 500Hz（腔體），上面兩個短短的木頭分音，木槌頭很軟
export function muyu(sr = 44100, seed = 1, f0 = 520) {
  const R = rng(seed), b = mono(sr, 0.5), f = f0 * (1 + (R() - 0.5) * 0.04);
  glide(b, sr, f, 1, 0.32, { bend: 0.035, bendT: 0.015, attack: 0.0008 });
  glide(b, sr, f * 1.01, 0.25, 0.22, { bend: 0.03, bendT: 0.015, attack: 0.0008, phase: 1 });
  mode(b, sr, f * 2.62, 0.22, 0.08, 0, R() * TAU, 0.0005);
  mode(b, sr, f * 4.1, 0.08, 0.05, 0, R() * TAU, 0.0005);
  noise(b, sr, R, { dur: 0.02, amp: 0.3, f: 1500, q: 1.5 });
  return finish([b], sr);
}

// 一般的木頭「叩」（按鈕、拿起東西、提示）：小塊硬木
export function knock(sr = 44100, seed = 1, f0 = 880) {
  const R = rng(seed), b = mono(sr, 0.22), f = f0 * (0.94 + R() * 0.12);
  [[1, 0.7, 0.09], [2.3, 0.35, 0.06], [3.7, 0.16, 0.04], [5.1, 0.07, 0.03]].forEach(([r, a, t]) => mode(b, sr, f * r * (1 + (R() - 0.5) * 0.03), a, t, 0, R() * TAU, 0.0005));
  noise(b, sr, R, { dur: 0.005, amp: 0.3, f: 3000, q: 1 });
  return finish([b], sr);
}

// 一片筊杯打在磨石地上：竹木的分音＋地板悶響＋碰撞瞬間的「喀」
function jiaoHit(b, sr, R, start, amp, f0) {
  const f = f0 * (0.96 + R() * 0.08);
  [[1, 0.6, 0.1], [2.45, 0.45, 0.07], [4.2, 0.28, 0.05], [6.3, 0.12, 0.035]].forEach(([r, a, t]) => mode(b, sr, f * r * (1 + (R() - 0.5) * 0.04), a * amp, t, start, R() * TAU, 0.0004));
  noise(b, sr, R, { start, dur: 0.04, amp: 0.35 * amp, type: 'lp', f: 260, q: 0.7 });
  noise(b, sr, R, { start, dur: 0.005, amp: 0.5 * amp, f: 4200, q: 0.8 });
}
// 筊杯落地：兩片先後「喀、喀」→ 彈起來再落一次 → 圓背在地上搖幾下停住
// bounce：第二次落地是在第一次之後幾秒（配合畫面上的彈跳）
export function land(sr = 44100, seed = 1, bounce = 0.16) {
  const R = rng(seed), b = mono(sr, bounce + 0.9);
  const fa = 700 + R() * 40, fb = 780 + R() * 40;
  const tb = 0.03 + R() * 0.05;
  jiaoHit(b, sr, R, 0, 1, fa);
  jiaoHit(b, sr, R, tb, 0.85, fb);
  const ba = bounce + R() * 0.02, bb = bounce + tb * 0.6 + R() * 0.03;
  jiaoHit(b, sr, R, ba, 0.4, fa);
  jiaoHit(b, sr, R, bb, 0.33, fb);
  // 圓背在地上搖：間隔越來越短、越來越小聲
  for (const [st, f, a0] of [[ba, fa, 0.16], [bb, fb, 0.13]]) {
    let t = st + 0.07 + R() * 0.02, dt = 0.075, a = a0;
    for (let k = 0; k < 4; k++) { jiaoHit(b, sr, R, t, a, f * 1.02); t += dt; dt *= 0.7; a *= 0.55; }
  }
  return finish([b], sr);
}

// 搖籤筒：一下一下搖，每一下裡面幾十支竹籤互相碰撞（很密的高頻小「喀」），
// 尾巴撞到竹筒底，帶出空心竹筒的低一點的「咚」
export function shake(sr = 44100, seed = 1, secs = 0.7) {
  const R = rng(seed), b = mono(sr, secs + 0.25);
  for (let ts = 0; ts < secs; ts += 0.15 + R() * 0.04) {
    const n = 14 + Math.floor(R() * 14);
    for (let i = 0; i < n; i++) {
      const t = ts + ((R() + R() + R()) / 3) * 0.1, f = 1300 + R() * 1900, a = 0.12 + R() * 0.3;
      mode(b, sr, f, a, 0.018 + R() * 0.014, t, R() * TAU, 0.0003);
      mode(b, sr, f * (1.9 + R() * 0.3), a * 0.45, 0.012, t, R() * TAU, 0.0003);
    }
    const tt = ts + 0.075 + R() * 0.02, ft = 360 + R() * 40;
    [[1, 0.4, 0.12], [2.2, 0.16, 0.06], [3.4, 0.07, 0.04]].forEach(([r, a, t]) => mode(b, sr, ft * r, a, t, tt, R() * TAU, 0.001));
    noise(b, sr, R, { start: ts, dur: 0.09, amp: 0.05, f: 3200, q: 0.7, attack: 0.02 }); // 竹籤擦過的沙沙
  }
  return finish([b], sr);
}

// 一支籤掉出來：從筒口滑出（短短的摩擦）→ 打在供桌上「喀」→ 籤頭籤尾輪流彈兩三下
export function stick(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.65), f = 1600 + R() * 300;
  noise(b, sr, R, { dur: 0.06, amp: 0.1, f: 1200, f2: 2800, q: 1.2, attack: 0.02, grain: 0.5 });
  const hit = (t, a) => {
    [[1, 0.5, 0.07], [2.7, 0.35, 0.045], [5.2, 0.18, 0.03]].forEach(([r, aa, tt]) => mode(b, sr, f * r * (1 + (R() - 0.5) * 0.05), aa * a, tt, t, R() * TAU, 0.0004));
    noise(b, sr, R, { start: t, dur: 0.004, amp: 0.4 * a, f: 4000, q: 0.9 });
    noise(b, sr, R, { start: t, dur: 0.03, amp: 0.25 * a, type: 'lp', f: 320, q: 0.7 });
  };
  hit(0.09, 1); hit(0.2, 0.4); hit(0.27, 0.2); hit(0.31, 0.1);
  return finish([b], sr);
}

/* ================= 火、香、紙 ================= */

// 打火機：打火輪「喀擦」＋一點點瓦斯聲
export function flick(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.35);
  noise(b, sr, R, { dur: 0.035, amp: 0.5, f: 4200, q: 0.9, grain: 0.6 });
  mode(b, sr, 3100 + R() * 300, 0.22, 0.015, 0.012, 0, 0.0003);
  mode(b, sr, 5300 + R() * 400, 0.12, 0.01, 0.012, 0, 0.0003);
  noise(b, sr, R, { start: 0.03, dur: 0.22, amp: 0.05, f: 2400, q: 0.5, attack: 0.03 });
  return finish([b], sr);
}

// 點著：火苗「呼」一下燒起來（低通噪音的頻率先往上再往下）＋幾聲細細的劈啪
export function ignite(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.8), n = b.length;
  const lp = new BQ('lp', 250, 0.9, sr), na = Math.floor(0.025 * sr), d = Math.exp(-LN1000 / (0.6 * sr));
  let g = 0.8;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    if ((i & 31) === 0) lp.set(t < 0.06 ? 250 * Math.pow(1600 / 250, t / 0.06) : 400 + 1200 * Math.exp(-(t - 0.06) / 0.15));
    b[i] += lp.run(R() * 2 - 1) * g * (i < na ? i / na : 1);
    if (i >= na) g *= d;
  }
  for (let k = 0; k < 5; k++) noise(b, sr, R, { start: 0.05 + R() * 0.45, dur: 0.004, amp: 0.15 + R() * 0.1, f: 3000 + R() * 2000, q: 2 });
  return finish([b], sr);
}

// 燒金紙：一張紙進爐「轟」地燒起來，接著一連串紙張燒捲的劈啪（越來越稀），底下有細細的嘶聲
export function joss(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 2.1), n = b.length;
  const lp = new BQ('lp', 120, 0.8, sr), na = Math.floor(0.08 * sr), d = Math.exp(-LN1000 / (1.0 * sr));
  let g = 0.7;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    if ((i & 31) === 0) lp.set(t < 0.1 ? 120 * Math.pow(900 / 120, t / 0.1) : 300 + 600 * Math.exp(-(t - 0.1) / 0.3));
    b[i] += lp.run(R() * 2 - 1) * g * (i < na ? i / na : 1);
    if (i >= na) g *= d;
  }
  for (let k = 0; k < 42; k++) {
    const t = 0.04 + Math.pow(R(), 1.6) * 1.8;
    noise(b, sr, R, { start: t, dur: 0.003 + R() * 0.009, amp: (0.1 + R() * 0.35) * (1 - t / 2.1), f: 1200 + R() * 3300, q: 2 });
  }
  noise(b, sr, R, { start: 0.05, dur: 1.6, amp: 0.06, f: 1800, q: 0.6, attack: 0.1, grain: 0.5 });
  return finish([b], sr);
}

// 香在爐裡燒：極小聲的一顆火星「滋」（背景聲裡用，隨機出現）
export function ember(sr = 22050, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.12);
  noise(b, sr, R, { dur: 0.004 + R() * 0.006, amp: 0.6, f: 2600 + R() * 2200, q: 2.5 });
  if (R() < 0.5) noise(b, sr, R, { start: 0.01 + R() * 0.03, dur: 0.004, amp: 0.3, f: 3500, q: 2 });
  noise(b, sr, R, { dur: 0.08, amp: 0.05, f: 5000, q: 0.7, attack: 0.01 });
  return finish([b], sr);
}

// 籤詩攤開：紙張沙沙往上掃，顆粒不規則
export function paper(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.55);
  noise(b, sr, R, { dur: 0.45, amp: 0.5, f: 800, f2: 2600, q: 0.9, attack: 0.05, grain: 0.75 });
  for (let k = 0; k < 6; k++) noise(b, sr, R, { start: 0.04 + R() * 0.4, dur: 0.006, amp: 0.15 + R() * 0.15, f: 3000 + R() * 2000, q: 1.5 });
  return finish([b], sr);
}

// 翻一頁紙：一陣快速拍動的「啪啦」，最後紙面落下輕輕「啪」
export function flip(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.42), n = Math.floor(0.26 * sr);
  const bp = new BQ('bp', 1500, 0.7, sr), rate = 18 + R() * 10;
  for (let i = 0; i < n; i++) {
    const t = i / sr, env = Math.sin(Math.PI * Math.min(1, t / 0.26)) ** 1.5;
    const fl = 0.55 + 0.45 * Math.sin(TAU * rate * t + Math.sin(TAU * 3 * t) * 2);
    b[i] += bp.run(R() * 2 - 1) * env * fl * 0.6;
  }
  noise(b, sr, R, { start: 0.22, dur: 0.035, amp: 0.45, f: 650, q: 0.8 });
  return finish([b], sr);
}

/* ================= 人、鳥 ================= */

// 腳步：布鞋走在石板上，每步「腳跟悶響＋腳尖擦地」，n 步
export function steps(sr = 22050, seed = 1, n = 3) {
  const R = rng(seed), b = mono(sr, n * 0.5 + 0.3);
  for (let i = 0; i < n; i++) {
    const t = i * 0.5 + (R() - 0.5) * 0.06, a = 0.8 + R() * 0.2;
    noise(b, sr, R, { start: t, dur: 0.05, amp: 0.8 * a, type: 'lp', f: 220, q: 0.7 });
    mode(b, sr, 95 + R() * 20, 0.35 * a, 0.06, t, 0, 0.002);
    noise(b, sr, R, { start: t, dur: 0.035, amp: 0.8 * a, f: 650, q: 0.8 }); // 讓小喇叭也聽得到
    noise(b, sr, R, { start: t + 0.06 + R() * 0.02, dur: 0.06, amp: 0.25 * a, f: 1400, q: 0.7, grain: 0.4 });
  }
  return finish([b], sr);
}

// 鴿子「咕—咕嚕—咕」：喉音低沉，有一點顫音和氣聲
export function pigeon(sr = 22050, seed = 1) {
  const R = rng(seed), b = mono(sr, 1.3), k = 0.92 + R() * 0.16;
  const notes = [[0, 0.22, [430, 470, 440]], [0.32, 0.4, [420, 560, 470]], [0.8, 0.2, [450, 430, 400]]];
  const lp = new BQ('lp', 1800, 0.7, sr), hp = new BQ('lp', 900, 0.7, sr);
  for (const [st, dur, [f1, f2, f3]] of notes) {
    const n0 = Math.floor(st * sr), len = Math.floor(dur * sr);
    let ph = 0;
    for (let i = 0; i < len && n0 + i < b.length; i++) {
      const x = i / len, f = k * (x < 0.5 ? f1 + (f2 - f1) * (x / 0.5) : f2 + (f3 - f2) * ((x - 0.5) / 0.5));
      const env = Math.min(1, x / 0.15) * Math.min(1, (1 - x) / 0.3), trem = 1 - 0.25 * (0.5 + 0.5 * Math.sin(TAU * 28 * i / sr));
      ph += TAU * f / sr;
      const v = Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph) + 0.08 * Math.sin(4 * ph);
      b[n0 + i] += (v * 0.5 + hp.run(R() * 2 - 1) * 0.15) * env * trem;
    }
  }
  for (let i = 0; i < b.length; i++) b[i] = lp.run(b[i]);
  return finish([b], sr);
}

// 一群鴿子拍翅飛走
export function wings(sr = 22050, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.9);
  for (let t = 0, a = 0.9; t < 0.75; t += 1 / (11 + R() * 3), a *= 0.9) {
    noise(b, sr, R, { start: t, dur: 0.045, amp: a, f: 700 + R() * 500, q: 0.7, attack: 0.008 });
  }
  return finish([b], sr);
}

// 小「啵」：一般的完成、點按回饋（比原本的柔和，像水泡）
export function pop(sr = 44100, seed = 1) {
  const R = rng(seed), b = mono(sr, 0.18);
  glide(b, sr, 330 * (0.95 + R() * 0.1), 1, 0.11, { bend: 1.6, bendT: 0.018, attack: 0.002 });
  noise(b, sr, R, { dur: 0.01, amp: 0.15, f: 1800, q: 1 });
  return finish([b], sr);
}

/* ================= 背景聲（長段、可無縫循環，用 22050Hz 算省一半） ================= */

// 平滑的隨機曲線（值在 lo～hi 之間，大約每 step 秒換一個目標）
function wander(R, n, sr, step, lo, hi) {
  const out = new Float32Array(n), m = Math.floor(step * sr);
  let a = lo + R() * (hi - lo), bb = lo + R() * (hi - lo), j = 0, len = m * (0.6 + R() * 0.8) | 0;
  for (let i = 0; i < n; i++, j++) {
    if (j >= len) { a = bb; bb = lo + R() * (hi - lo); j = 0; len = m * (0.6 + R() * 0.8) | 0; }
    const x = j / len; out[i] = a + (bb - a) * (0.5 - 0.5 * Math.cos(Math.PI * x));
  }
  return out;
}
// 頭尾交叉淡化成可以無縫循環的一段
function loopify(b, sr, secs, xf) {
  const n = Math.floor(secs * sr), m = Math.floor(xf * sr), out = new Float32Array(n);
  out.set(b.subarray(0, n));
  for (let i = 0; i < m; i++) { const x = i / m; out[i] = b[n + i] * Math.cos(x * Math.PI / 2) + b[i] * Math.sin(x * Math.PI / 2); }
  return out;
}

// 廟埕的風：噪音經過慢慢變化的濾波，加上一陣一陣的陣風
// 一次算一個聲道（windChannel），audio.js 分兩次算，手機不會一次卡太久
export function windChannel(sr, seed, secs) {
  const R = rng(seed), xf = 2, n = Math.floor((secs + xf) * sr);
  const b = new Float32Array(n), cut = wander(R, n, sr, 2.2, 260, 800), gust = wander(R, n, sr, 2.6, 0.25, 1);
  const bp = new BQ('bp', 400, 0.6, sr), lp = new BQ('lp', 1200, 0.7, sr);
  for (let i = 0; i < n; i++) { if ((i & 63) === 0) bp.set(cut[i]); b[i] = lp.run(bp.run(R() * 2 - 1)) * gust[i]; }
  return loopify(b, sr, secs, xf);
}
export function windBed(sr = 22050, seed = 1, secs = 14) {
  return finish([windChannel(sr, seed, secs), windChannel(sr, seed + 1, secs)], sr);
}
export const bedFinish = (sr, chs) => finish(chs, sr);

// 殿裡的空間底噪：很低、很柔的褐色噪音
export function roomBed(sr = 22050, seed = 1, secs = 12) {
  const R = rng(seed), xf = 1.5, n = Math.floor((secs + xf) * sr), chs = [];
  for (let c = 0; c < 2; c++) {
    const b = new Float32Array(n), lp = new BQ('lp', 320, 0.6, sr), sw = wander(R, n, sr, 3, 0.7, 1);
    let br = 0;
    for (let i = 0; i < n; i++) { br = br * 0.985 + (R() * 2 - 1) * 0.15; b[i] = lp.run(br) * sw[i]; }
    chs.push(loopify(b, sr, secs, xf));
  }
  return finish(chs, sr);
}

// 遠處人聲（一群人在講話，聽不清楚內容）：每個「人」是聲帶脈衝經過兩個母音共振峰，
// 一句一句、一個字一個字有起伏，句子之間停頓；最後整體壓低高頻，像隔著一段距離。
// 一次算一個人（voice），audio.js 會分幾次算，避免手機一次卡太久。
export function murmurVoice(sr, seed, secs, L, Rt) {
  const R = rng(seed), n = L.length, f0 = 95 + R() * 140, pan = R();
  const f1 = new BQ('bp', 500, 4, sr), f2 = new BQ('bp', 1500, 5, sr), lp = new BQ('lp', 1100, 0.7, sr);
  let ph = 0, i = Math.floor(R() * sr * 1.5);
  while (i < n) {
    // 一句話：3～9 個字
    const words = 3 + Math.floor(R() * 7);
    for (let w = 0; w < words && i < n; w++) {
      const len = Math.floor((0.11 + R() * 0.14) * sr), F1 = 300 + R() * 500, F2 = 900 + R() * 1300, pitch = f0 * (0.9 + R() * 0.25);
      f1.set(F1, 4); f2.set(F2, 5);
      for (let j = 0; j < len && i < n; j++, i++) {
        const x = j / len, env = Math.sin(Math.PI * x) ** 0.7;
        ph += pitch * (1 - 0.08 * x) / sr; if (ph >= 1) ph -= 1;
        const src = (ph * 2 - 1) * 0.6 + (R() * 2 - 1) * 0.15;
        const v = lp.run(f1.run(src) + 0.5 * f2.run(src)) * env;
        L[i] += v * (1 - pan * 0.6); Rt[i] += v * (0.4 + pan * 0.6);
      }
      i += Math.floor(R() * 0.06 * sr);
    }
    i += Math.floor((0.4 + R() * 1.8) * sr);
  }
}
export function murmurFinish(sr, secs, L, Rt) {
  return finish([loopify(L, sr, secs, 1.5), loopify(Rt, sr, secs, 1.5)], sr);
}

// 殘響用的脈衝響應（殿裡的回音）：兩聲道各自的衰減噪音，越後面越悶
export function reverbIR(sr = 22050, seed = 7, secs = 1.4) {
  const R = rng(seed), n = Math.floor(secs * sr), chs = [];
  for (let c = 0; c < 2; c++) {
    const b = new Float32Array(n), lp = new BQ('lp', 6000, 0.7, sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr; if ((i & 63) === 0) lp.set(6000 * Math.exp(-t * 2.2) + 500);
      b[i] = lp.run(R() * 2 - 1) * Math.exp(-LN1000 * t / secs) * (i < sr * 0.012 ? i / (sr * 0.012) : 1);
    }
    chs.push(b);
  }
  return finish(chs, sr, 0.5);
}

// 給 audio.js 查表：名字 → (取樣率, 第幾種變化) → 聲音
export const GEN = {
  bell: (sr, v) => bell(sr, 11 + v, v === 1 ? 175 : 196),
  qing: (sr, v) => qing(sr, 21 + v),
  chime: (sr, v) => chime(sr, 31 + v),
  drum: (sr, v) => drum(sr, 41 + v),
  muyu: (sr, v) => muyu(sr, 51 + v),
  knock: (sr, v) => knock(sr, 61 + v),
  land: (sr, v, p = 0.16) => land(sr, 71 + v, p),
  shake: (sr, v, p = 0.7) => shake(sr, 81 + v, p),
  stick: (sr, v) => stick(sr, 91 + v),
  flick: (sr, v) => flick(sr, 101 + v),
  ignite: (sr, v) => ignite(sr, 111 + v),
  joss: (sr, v) => joss(sr, 121 + v),
  ember: (sr, v) => ember(sr, 131 + v),
  paper: (sr, v) => paper(sr, 141 + v),
  flip: (sr, v) => flip(sr, 151 + v),
  steps: (sr, v, p = 3) => steps(sr, 161 + v, p),
  pigeon: (sr, v) => pigeon(sr, 171 + v),
  wings: (sr, v) => wings(sr, 181 + v),
  pop: (sr, v) => pop(sr, 191 + v),
};
// 每種聲音用多少取樣率算（低沉、長的用 22050 省記憶體和時間）
export const RATE = { bell: 22050, qing: 22050, drum: 22050, steps: 22050, pigeon: 22050, wings: 22050, ember: 22050 };

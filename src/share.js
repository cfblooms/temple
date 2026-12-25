// 分享圖：籤詩、平安符畫成 1080×1350 圖片（IG 貼文 4:5，限動也放得下），一鍵用手機分享或存下來。
// 不支援 Web Share 檔案分享的瀏覽器（大部分桌機）改成直接下載 PNG。
import { cn } from './fortunes.js';
import { lang as curLang } from './i18n.js';

const SERIF = '"Noto Serif TC", "Songti TC", "PMingLiU", serif';
const UI = '"Huninn", "PingFang TC", "Microsoft JhengHei", sans-serif';
export const GAME = '心靈大廟';
const FALLBACK_HOST = 'temple-2nq.pages.dev';

// 圖上印的網址：在正式站（或之後綁的自訂網域）就印目前網址；本機、試玩版、預覽分支一律印正式站
export function siteHost() {
  try {
    const h = location.hostname;
    if (!h || h === 'localhost' || /^[\d.]+$/.test(h) || /claude|usercontent|anthropic/.test(h)) return FALLBACK_HOST;
    if (h.endsWith('.' + FALLBACK_HOST)) return FALLBACK_HOST; // PR 預覽 abc123.temple-2nq.pages.dev
    return h;
  } catch { return FALLBACK_HOST; }
}
export const siteUrl = () => `https://${siteHost()}/`;
// 分享給朋友的連結：英文玩家帶 ?lang=en，朋友點開是英文版、分享預覽圖也是英文（見 functions/index.js）
export const shareLink = (q = '') => siteUrl() + (curLang === 'en' ? (q ? `${q}&lang=en` : '?lang=en') : q);

const W = 1080, H = 1350;
const PAPER = '#FBF4E6', INK = '#3B1F17', RED = '#B8322A', GOLD = '#F2C14E', SOFT = '#7A5A4C';

function loadImg(src) {
  return new Promise((ok, bad) => { if (!src) return bad(); const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
}
function wrap(g, text, maxW) {
  const lines = []; let cur = '';
  for (const ch of text) {
    if (g.measureText(cur + ch).width > maxW && cur) {
      // 標點不放行首
      if ('，。、！？；：」）'.includes(ch)) { cur += ch; continue; }
      lines.push(cur); cur = ch;
    } else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}
function clampLines(g, lines, n, maxW) {
  if (lines.length <= n) return lines;
  const out = lines.slice(0, n); let last = out[n - 1];
  while (last && g.measureText(last + '…').width > maxW) last = last.slice(0, -1);
  out[n - 1] = last + '…';
  return out;
}
async function fonts(text) {
  try {
    await Promise.all([
      document.fonts.load(`900 60px ${SERIF}`, GAME + text),
      document.fonts.load(`600 60px ${SERIF}`, text),
      document.fonts.load(`34px ${UI}`, text + '0123456789.abcdefghijklmnopqrstuvwxyz'),
    ]);
  } catch {}
}
function canvas() { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; }

// 底：米色相紙、細細的雲紋點點、紅色雙框
function paper(g) {
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, H * .55, 60, W / 2, H * .55, 760);
  glow.addColorStop(0, 'rgba(255,236,190,.9)'); glow.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(200,150,62,.10)';
  for (let i = 0; i < 90; i++) { const x = (i * 211) % W, y = (i * 137) % H; g.beginPath(); g.arc(x, y, 2 + (i % 4), 0, Math.PI * 2); g.fill(); }
}
function frame(g) {
  g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.roundRect(28, 28, W - 56, H - 56, 26); g.stroke();
  g.strokeStyle = 'rgba(200,150,62,.85)'; g.lineWidth = 2; g.beginPath(); g.roundRect(42, 42, W - 84, H - 84, 18); g.stroke();
  // 四角回紋
  g.strokeStyle = RED; g.lineWidth = 4;
  for (const [x, y, sx, sy] of [[42, 42, 1, 1], [W - 42, 42, -1, 1], [42, H - 42, 1, -1], [W - 42, H - 42, -1, -1]]) {
    g.beginPath(); g.moveTo(x + sx * 14, y + sy * 46); g.lineTo(x + sx * 14, y + sy * 14); g.lineTo(x + sx * 46, y + sy * 14);
    g.moveTo(x + sx * 26, y + sy * 34); g.lineTo(x + sx * 26, y + sy * 26); g.lineTo(x + sx * 34, y + sy * 26); g.stroke();
  }
}

// 上方：殿內背景（神像那一塊），往下淡進相紙
// zoom：正殿等殿在遊戲裡以供桌 (182,380)/(360×645) 為中心放大 1.38 倍，這裡照同樣比例裁，神像大小才會跟月老閣一致
async function hallTop(g, bg, h = 560, { zoom = 1, focusY = .36, focusX = .5 } = {}) {
  const x = 48, y = 48, w = W - 96;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, [18, 18, 0, 0]); g.clip();
  const base = g.createLinearGradient(0, y, 0, y + h); base.addColorStop(0, '#F59A86'); base.addColorStop(1, '#C9504C');
  g.fillStyle = base; g.fillRect(x, y, w, h);
  try {
    const im = await loadImg(bg);
    const ax = 182 / 360, ay = 380 / 645;
    const sw = im.width / zoom, sh = sw * h / w;
    const cy = im.height * (ay + (focusY - ay) / zoom);
    const sx = Math.min(im.width - sw, Math.max(0, im.width * ax - sw * focusX)); // focusX：神像要落在輸出圖的哪個位置
    g.drawImage(im, sx, Math.max(0, cy - sh / 2), sw, sh, x, y, w, h);
  } catch {}
  const halo = g.createRadialGradient(W / 2, y + h * .45, 10, W / 2, y + h * .45, 420);
  halo.addColorStop(0, 'rgba(255,225,150,.45)'); halo.addColorStop(1, 'rgba(255,225,150,0)');
  g.fillStyle = halo; g.fillRect(x, y, w, h);
  const fade = g.createLinearGradient(0, y + h * .45, 0, y + h);
  fade.addColorStop(0, 'rgba(251,244,230,0)'); fade.addColorStop(1, 'rgba(251,244,230,1)');
  g.fillStyle = fade; g.fillRect(x, y, w, h);
  g.restore();
}

function pill(g, text, x, y, { align = 'left', bg = 'rgba(59,31,23,.62)', fg = '#FFF1C8', size = 32, font = UI } = {}) {
  g.font = `${size}px ${font}`;
  const tw = g.measureText(text).width, pw = tw + size * 1.2, ph = size * 1.7;
  const left = align === 'right' ? x - pw : x;
  g.fillStyle = bg; g.beginPath(); g.roundRect(left, y, pw, ph, ph / 2); g.fill();
  g.fillStyle = fg; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(text, left + size * .6, y + ph / 2 + 1);
  g.textBaseline = 'alphabetic';
}

// 印章（紅底金字，兩個字直排）
function seal(g, x, y, text, size = 92, rot = -0.12) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#C8352B'; g.beginPath(); g.roundRect(-size / 2, -size / 2, size, size, 10); g.fill();
  g.strokeStyle = '#F6D98A'; g.lineWidth = 3; g.beginPath(); g.roundRect(-size / 2 + 7, -size / 2 + 7, size - 14, size - 14, 6); g.stroke();
  g.fillStyle = '#F6D98A'; g.font = `900 ${size * .37}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const [a, b = ''] = [text.slice(0, 1), text.slice(1, 2)];
  g.fillText(a, 0, -size * .19); g.fillText(b, 0, size * .21);
  g.restore(); g.textBaseline = 'alphabetic';
}

// 底部：玩家頭像＋名字日期，右邊遊戲名＋網址
async function footer(g, { face, name, dateLine, cta }) {
  const y = H - 214;
  g.strokeStyle = 'rgba(184,50,42,.35)'; g.lineWidth = 2; g.setLineDash([10, 8]);
  g.beginPath(); g.moveTo(90, y); g.lineTo(W - 90, y); g.stroke(); g.setLineDash([]);
  const cx = 150, cy = y + 80, r = 54;
  g.fillStyle = '#F6E3C4'; g.beginPath(); g.arc(cx, cy, r + 6, 0, Math.PI * 2); g.fill();
  try {
    const im = await loadImg(face);
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    const s = Math.max(2 * r / im.width, 2 * r / im.height);
    g.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s);
    g.restore();
  } catch {}
  g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r + 4, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'left'; g.fillStyle = INK; g.font = `36px ${UI}`;
  g.fillText(clampLines(g, [name || '香客'], 1, 330)[0], cx + r + 26, cy - 8);
  g.font = `26px ${UI}`; g.fillStyle = SOFT;
  g.fillText(clampLines(g, [dateLine || ''], 1, 360)[0], cx + r + 26, cy + 34);

  g.textAlign = 'right';
  const rx = W - 104;
  g.fillStyle = RED; g.font = `900 46px ${SERIF}`; g.fillText(GAME, rx, cy - 14);
  g.fillStyle = SOFT; g.font = `26px ${UI}`; g.fillText(cta, rx, cy + 26);
  g.fillStyle = INK; g.font = `600 28px ${UI}`; g.fillText(siteHost(), rx, cy + 64);
}

/* ---------------- 籤詩圖 ---------------- */
// q: { level, title, poem[4], gist, tip }；meta: { qianName, no, noText, god, hallName, bg, face, name, dateLine, extra }
// 殿裡的擺飾（桌巾、燈籠、盆栽）疊在殿的畫面上：d = { rug, plant, lantern } 圖片網址
export async function drawDecor(g, d, y0 = 48, h = 600) {
  if (!d) return;
  const put = async (src, x, y, w, hh, flip) => {
    if (!src) return; const im = await loadImg(src).catch(() => null); if (!im) return;
    const r = Math.min(w / im.width, hh / im.height), dw = im.width * r, dh = im.height * r;
    g.save(); g.translate(flip ? x + w / 2 + dw / 2 : x + w / 2 - dw / 2, y + hh - dh); if (flip) g.scale(-1, 1); g.drawImage(im, 0, 0, dw, dh); g.restore();
  };
  if (d.rug) { const im = await loadImg(d.rug).catch(() => null); if (im) { g.save(); g.globalAlpha = .96; g.drawImage(im, 300, y0 + h - 150, 480, 130); g.restore(); } }
  await put(d.plant, 56, y0 + h - 250, 190, 230); await put(d.plant, W - 246, y0 + h - 250, 190, 230, true);
  await put(d.lantern, 60, y0 + 20, 120, 170); await put(d.lantern, W - 180, y0 + 20, 120, 170, true);
}
export async function renderQianImage(q, meta) {
  const poem = q.poem.map((l) => l.replace(/[，。、]/g, ''));
  const noText = meta.noText || `第${cn(meta.no)}首`;
  await fonts(poem.join('') + q.title + q.gist + q.tip + meta.qianName + noText + meta.god + meta.hallName + (meta.name || '') + (meta.dateLine || '') + (meta.extra || '') + '今日開運小事白話解籤來抽一支抽於');
  const [c, g] = canvas();
  paper(g);
  await hallTop(g, meta.bg, 600, { zoom: (meta.zoom || 1) * 1.14, focusX: .68, focusY: .37 }); // 神像往右讓出籤條的位置
  await drawDecor(g, meta.decor);
  frame(g);
  pill(g, GAME, 80, 80, { size: 30 });
  pill(g, `${meta.hallName}・${meta.god}`, W - 80, 80, { size: 30, align: 'right' });

  // 籤條（直式）：紅頭、米白身、四句直排，由右往左
  const maxLen = Math.max(...poem.map((l) => [...l].length));
  const cs = maxLen > 8 ? 52 : 58, gap = cs * 1.08;
  const sw = 372, sx = 92, sy = 330, headH = 150, sh = headH + 60 + maxLen * gap + 70;
  g.save(); g.shadowColor = 'rgba(80,30,10,.28)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.fillStyle = '#FFF8E8'; g.beginPath(); g.roundRect(sx, sy, sw, sh, 14); g.fill(); g.restore();
  g.fillStyle = RED; g.beginPath(); g.roundRect(sx, sy, sw, headH, [14, 14, 0, 0]); g.fill();
  g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.roundRect(sx, sy, sw, sh, 14); g.stroke();
  g.strokeStyle = 'rgba(184,50,42,.45)'; g.lineWidth = 2; g.beginPath(); g.roundRect(sx + 14, sy + headH + 14, sw - 28, sh - headH - 28, 6); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#FFE7A8'; g.font = `900 46px ${SERIF}`;
  g.fillText(meta.qianName, sx + sw / 2, sy + 64);
  g.font = `600 34px ${SERIF}`; g.fillStyle = '#FFF4D8';
  g.fillText(noText, sx + sw / 2, sy + 118);
  // 直排詩句
  g.fillStyle = INK; g.font = `600 ${cs}px ${SERIF}`; g.textBaseline = 'middle';
  const colW = (sw - 60) / poem.length;
  poem.forEach((line, i) => {
    const x = sx + sw - 30 - colW * (i + .5);
    [...line].forEach((ch, j) => g.fillText(ch, x, sy + headH + 60 + gap * (j + .5)));
  });
  g.textBaseline = 'alphabetic';
  // 欄線
  g.strokeStyle = 'rgba(184,50,42,.22)'; g.lineWidth = 2;
  for (let i = 1; i < poem.length; i++) { const x = sx + sw - 30 - colW * i; g.beginPath(); g.moveTo(x, sy + headH + 40); g.lineTo(x, sy + sh - 44); g.stroke(); }

  // 右側：籤等、題目、白話、今日小事
  const rx = 520, rw = W - rx - 96;
  // 籤等圓章
  const lx = rx + 74, ly = 620;
  g.fillStyle = RED; g.beginPath(); g.arc(lx, ly, 74, 0, Math.PI * 2); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.arc(lx, ly, 63, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#FFE7A8'; g.font = `900 ${[...q.level].length > 2 ? 34 : 48}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(q.level, lx, ly + 2); g.textBaseline = 'alphabetic';
  // 題目
  g.textAlign = 'left'; g.fillStyle = INK;
  const tsize = [...q.title].length > 3 ? 72 : 92;
  g.font = `900 ${tsize}px ${SERIF}`;
  g.fillText(clampLines(g, [q.title], 1, rw - 170)[0], rx + 170, ly + tsize * .36);

  let y = 760;
  g.fillStyle = RED; g.font = `900 32px ${SERIF}`; g.fillText('白話解籤', rx, y);
  y += 54; g.fillStyle = INK; g.font = `34px ${UI}`;
  for (const l of clampLines(g, wrap(g, q.gist, rw), 4, rw)) { g.fillText(l, rx, y); y += 50; }
  if (meta.extra) {
    y += 6; g.fillStyle = SOFT; g.font = `28px ${UI}`;
    for (const l of clampLines(g, wrap(g, meta.extra, rw), 2, rw)) { g.fillText(l, rx, y); y += 42; }
  }
  y += 24;
  // 今日小事：淡金底的小框
  g.font = `30px ${UI}`;
  const tipLines = clampLines(g, wrap(g, q.tip, rw - 48), 3, rw - 48);
  const boxH = 70 + tipLines.length * 44;
  const maxY = H - 230;
  if (y + boxH > maxY) y = maxY - boxH;
  g.fillStyle = 'rgba(242,193,78,.22)'; g.beginPath(); g.roundRect(rx - 4, y, rw + 8, boxH, 16); g.fill();
  g.fillStyle = '#9A6A1E'; g.font = `900 28px ${SERIF}`; g.fillText('今日開運小事', rx + 20, y + 44);
  g.fillStyle = INK; g.font = `30px ${UI}`;
  tipLines.forEach((l, i) => g.fillText(l, rx + 20, y + 92 + i * 44));

  await footer(g, { face: meta.face, name: meta.name, dateLine: `抽於 ${meta.dateLine || ''}`, cta: `來${meta.hallName}抽一支` });
  seal(g, sx + sw - 18, sy + sh - 6, '心安', 86, -0.14);
  return c;
}

/* ---------------- 平安符圖 ---------------- */
// a: { name, color, note }；meta: { god, bg, face, name, dateLine, count, total }
export async function renderAmuletImage(a, meta) {
  await fonts(a.name + a.note + '媽祖賜福過爐完成平安符收集冊已收集種' + (meta.name || '') + (meta.dateLine || '') + '來求一個');
  const [c, g] = canvas();
  paper(g);
  await hallTop(g, meta.bg, 560, { zoom: meta.zoom || 1, focusY: .47 }); // 神像在平安符上方露臉
  frame(g);
  pill(g, GAME, 80, 80, { size: 30 });
  pill(g, '正殿・媽祖賜福', W - 80, 80, { size: 30, align: 'right' });

  // 大平安符：紅繩、符袋、金邊、白色內籤
  const cx = W / 2, bw = 330, bh = 430, bx = cx - bw / 2, by = 400;
  g.strokeStyle = GOLD; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 60, by + 10); g.quadraticCurveTo(cx, by - 140, cx + 60, by + 10); g.stroke();
  g.save(); g.shadowColor = 'rgba(80,30,10,.32)'; g.shadowBlur = 36; g.shadowOffsetY = 14;
  g.fillStyle = a.color; g.beginPath(); g.roundRect(bx, by, bw, bh, 70); g.fill(); g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 8; g.beginPath(); g.roundRect(bx, by, bw, bh, 70); g.stroke();
  g.strokeStyle = 'rgba(255,231,168,.6)'; g.lineWidth = 3; g.beginPath(); g.roundRect(bx + 18, by + 18, bw - 36, bh - 36, 56); g.stroke();
  // 雲紋
  g.strokeStyle = 'rgba(255,231,168,.55)'; g.lineWidth = 3;
  for (const [x, y] of [[bx + 60, by + 70], [bx + bw - 60, by + 70], [bx + 60, by + bh - 60], [bx + bw - 60, by + bh - 60]]) {
    g.beginPath(); g.arc(x, y, 16, Math.PI * .2, Math.PI * 1.7); g.stroke();
    g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.stroke();
  }
  const iw = 160, ih = 300, ix = cx - iw / 2, iy = by + 65;
  g.fillStyle = '#FFF4D8'; g.beginPath(); g.roundRect(ix, iy, iw, ih, 10); g.fill();
  g.strokeStyle = a.color; g.lineWidth = 3; g.beginPath(); g.roundRect(ix + 10, iy + 10, iw - 20, ih - 20, 6); g.stroke();
  const chars = [...a.name];
  const fs = chars.length > 4 ? 52 : 64;
  g.fillStyle = a.color; g.font = `900 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const step = (ih - 60) / chars.length;
  chars.forEach((ch, i) => g.fillText(ch, cx, iy + 30 + step * (i + .5)));
  g.textBaseline = 'alphabetic';

  // 說明
  let y = by + bh + 84;
  g.fillStyle = RED; g.font = `900 56px ${SERIF}`; g.textAlign = 'center';
  g.fillText(`「${a.name}」平安符`, cx, y);
  y += 62; g.fillStyle = INK; g.font = `36px ${UI}`;
  for (const l of clampLines(g, wrap(g, a.note, 820), 2, 820)) { g.fillText(l, cx, y); y += 50; }
  g.fillStyle = SOFT; g.font = `28px ${UI}`;
  g.fillText(`擲到聖筊、香爐過爐三圈・收集冊 ${meta.count}／${meta.total}`, cx, y + 8);

  await footer(g, { face: meta.face, name: meta.name, dateLine: `求於 ${meta.dateLine || ''}`, cta: '來跟媽祖求一個' });
  seal(g, bx + bw - 10, by + bh - 20, '媽祖', 96, 0.12);
  return c;
}

/* ---------------- 感謝卡（香油錢箱：捐了的人自己領，只有好看） ---------------- */
export async function renderThanksImage(meta) {
  await fonts('謝謝你的香油護廟香客心靈大廟一個人慢慢蓋起來的小廟有你在這裡才像廟神明記得你' + (meta.name || '') + (meta.date || ''));
  const [c, g] = canvas();
  paper(g); frame(g);
  pill(g, GAME, 80, 80, { size: 30 });
  const cx = W / 2;
  // 香油錢箱：紅木箱、金色蓋、投幣口、金幣
  const bx = cx - 230, by = 360, bw = 460, bh = 330;
  g.save(); g.shadowColor = 'rgba(80,30,10,.3)'; g.shadowBlur = 36; g.shadowOffsetY = 14;
  g.fillStyle = '#B8322A'; g.beginPath(); g.roundRect(bx, by, bw, bh, 28); g.fill(); g.restore();
  g.strokeStyle = '#7A1A10'; g.lineWidth = 8; g.beginPath(); g.roundRect(bx, by, bw, bh, 28); g.stroke();
  g.fillStyle = '#D9A04A'; g.beginPath(); g.roundRect(bx - 28, by - 54, bw + 56, 70, 18); g.fill(); g.strokeStyle = '#7A4A14'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#3A140C'; g.beginPath(); g.roundRect(cx - 80, by - 34, 160, 26, 13); g.fill();
  g.fillStyle = '#FFE7B0'; g.beginPath(); g.roundRect(cx - 130, by + 70, 260, 180, 14); g.fill(); g.strokeStyle = '#D9A04A'; g.lineWidth = 6; g.stroke();
  g.fillStyle = RED; g.font = `900 100px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('香油', cx, by + 160); g.textBaseline = 'alphabetic';
  g.fillStyle = GOLD; g.strokeStyle = '#A8761E'; g.lineWidth = 6; g.beginPath(); g.arc(cx, by - 130, 46, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#A8761E'; g.fillRect(cx - 14, by - 144, 28, 28);
  g.fillStyle = RED; g.font = `900 84px ${SERIF}`; g.fillText('謝謝你的香油', cx, by + bh + 130);
  g.fillStyle = INK; g.font = `38px ${UI}`;
  g.fillText('心靈大廟是一個人慢慢蓋起來的小廟，', cx, by + bh + 200);
  g.fillText('有你在，這裡才像廟。', cx, by + bh + 252);
  g.fillStyle = SOFT; g.font = `30px ${UI}`;
  g.fillText('護廟香客', cx, by + bh + 312);
  await footer(g, { face: meta.face, name: meta.name, dateLine: meta.date ? `添香油於 ${meta.date}` : '', cta: '一起來拜拜' });
  seal(g, bx + bw - 20, by + bh - 30, '謝', 96, 0.12);
  return c;
}

/* ---------------- 分享／存圖 ---------------- */
const toBlob = (c) => new Promise((ok) => c.toBlob(ok, 'image/png'));

export function canShareFiles() {
  try {
    const f = new File([new Blob([''], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    return !!navigator.canShare?.({ files: [f] });
  } catch { return false; }
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// 回傳 'shared' | 'saved' | 'cancel'
export async function shareCanvas(c, { filename, title, text, mode = 'share' }) {
  const blob = await toBlob(c);
  if (!blob) return 'cancel';
  const file = new File([blob], filename, { type: 'image/png' });
  const full = `${text}\n${siteUrl()}`;
  if (mode === 'share' && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title, text: full }); return 'shared'; }
    catch (e) { if (e?.name === 'AbortError') return 'cancel'; }
  }
  download(blob, filename);
  return 'saved';
}

// 晚上殿內的窗外還是大白天（背景圖都是白天畫的）：在看得到天空的圓窗上，依時段蓋一層夜空／夕陽。
// 座標是背景圖 360×645 的座標（跟 #hallBg 同一個 transform，放大過的殿也對得上）；節慶背景構圖不一定一樣，所以只用在平日背景。
// clip：窗框前面擋著柱子的那一邊不要蓋到。
import { phaseAt, nowForLight } from './light.js';

const WIN = { // c: [圓心x, 圓心y, 半徑x, 半徑y]（已經比窗洞大一點點，蓋住窗框內側那圈亮邊）；clips: 窗洞真正看得到天空的範圍（柱子、橫樑擋住的地方不蓋）
  ml: [{ c: [16, 280, 64.5, 64.5], clips: [[30, 200, 120, 360]] }, { c: [349.5, 280, 65.5, 65.5], clips: [[240, 200, 335, 360]] }],
  mu: [{ c: [26, 282, 66, 66], clips: [[28, 190, 120, 360]] }, { c: [346, 282, 66, 66], clips: [[240, 190, 332, 360]] }],
  ji: [{ c: [180, 151, 64.5, 63.5], clips: [[100, 60, 260, 209]] }],
  wen: [{ c: [181, 137, 43.5, 42.5], clips: [[120, 80, 240, 116], [120, 147, 240, 190]] }],
  jx: [{ c: [181, 186, 71, 76] }], // 後院靜心閣的圓窗（攤位）
};
const LOOK = {
  dusk: { fill: 'Dusk', op: .7, stars: false },
  night: { fill: 'Night', op: .92, stars: true },
  late: { fill: 'Night', op: 1, stars: true },
};

export function initNightWin(g, enabled) {
  let hall = '', festive = false, transform = '';
  const P = g.id || 'nw'; // 兩個 SVG 都有這層時 id 不要撞
  function paint() {
    const ph = enabled() ? phaseAt(nowForLight()) : 'off', look = LOOK[ph], wins = !festive && WIN[hall];
    if (!look || !wins) { g.innerHTML = ''; return; }
    g.setAttribute('transform', transform || '');
    g.innerHTML = `<defs>
      <linearGradient id="${P}Night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2352"/><stop offset="1" stop-color="#46508A"/></linearGradient>
      <linearGradient id="${P}Dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A4A8A"/><stop offset=".6" stop-color="#E8865A"/><stop offset="1" stop-color="#FFB870"/></linearGradient>
      ${wins.map((w, i) => (w.clips ? `<clipPath id="${P}Clip${i}">${w.clips.map(([a, b, c, d]) => `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}"/>`).join('')}</clipPath>` : '')).join('')}
    </defs>
    ${wins.map((w, i) => {
      const [cx, cy, rx, ry = rx] = w.c;
      const stars = look.stars ? [[-.4, -.5], [.3, -.6], [.5, -.1], [-.1, -.25], [-.55, .05]].map(([a, b], k) => `<circle cx="${(cx + a * rx).toFixed(1)}" cy="${(cy + b * ry).toFixed(1)}" r="${k % 2 ? .9 : 1.3}" fill="#FFF6D8" opacity=".85"/>`).join('') : '';
      return `<g${w.clips ? ` clip-path="url(#${P}Clip${i})"` : ''}><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${P}${look.fill})" opacity="${look.op}" style="mix-blend-mode:multiply"/>${stars}</g>`; // multiply：窗格、竹子、松樹還看得到，只是天變暗
    }).join('')}`;
  }
  setInterval(paint, 60 * 1000);
  return { set(h, f, t) { hall = h; festive = f; transform = t; paint(); }, paint };
}

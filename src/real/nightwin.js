// 晚上殿內的窗外還是大白天（背景圖都是白天畫的）：在看得到天空的圓窗上，依時段蓋一層夜空／夕陽。
// 座標是背景圖 360×645 的座標（跟 #hallBg 同一個 transform，放大過的殿也對得上）；節慶背景構圖不一定一樣，所以只用在平日背景。
// clip：窗框前面擋著柱子的那一邊不要蓋到。
import { phaseAt, nowForLight } from './light.js';

const WIN = {
  ml: [{ c: [17, 281, 57], clip: [12, 0, 360, 645] }, { c: [342, 281, 57], clip: [0, 0, 348, 645] }],
  mu: [{ c: [28, 280, 64], clip: [30, 0, 360, 645] }, { c: [352, 280, 64], clip: [0, 0, 330, 645] }],
  ji: [{ c: [180, 146, 57, 48] }],
  wen: [{ c: [180, 131, 41] }],
  jx: [{ c: [180, 183, 72] }], // 後院靜心閣的圓窗（攤位）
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
      ${wins.map((w, i) => (w.clip ? `<clipPath id="${P}Clip${i}"><rect x="${w.clip[0]}" y="${w.clip[1]}" width="${w.clip[2] - w.clip[0]}" height="${w.clip[3] - w.clip[1]}"/></clipPath>` : '')).join('')}
    </defs>
    ${wins.map((w, i) => {
      const [cx, cy, rx, ry = rx] = w.c;
      const stars = look.stars ? [[-.4, -.5], [.3, -.6], [.5, -.1], [-.1, -.25], [-.55, .05]].map(([a, b], k) => `<circle cx="${(cx + a * rx).toFixed(1)}" cy="${(cy + b * ry).toFixed(1)}" r="${k % 2 ? .9 : 1.3}" fill="#FFF6D8" opacity=".85"/>`).join('') : '';
      return `<g${w.clip ? ` clip-path="url(#${P}Clip${i})"` : ''}><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${P}${look.fill})" opacity="${look.op}" style="mix-blend-mode:multiply"/>${stars}</g>`; // multiply：窗格、竹子、松樹還看得到，只是天變暗
    }).join('')}`;
  }
  setInterval(paint, 60 * 1000);
  return { set(h, f, t) { hall = h; festive = f; transform = t; paint(); }, paint };
}

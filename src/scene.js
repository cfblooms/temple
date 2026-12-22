import candleUrl from './assets/candle.webp';
import candleRUrl from './assets/candle-r.webp';
import lighterUrl from './assets/lighter.webp';
import flowersUrl from './assets/offer/flowers.webp';
import flowersRUrl from './assets/offer/flowers-r.webp';
import fruitUrl from './assets/offer/fruit.webp';
import cakesUrl from './assets/offer/cakes.webp';
import teaUrl from './assets/offer/tea.webp';
import tigerAwake from './assets/tiger-awake.webp';
import tigerHappy from './assets/tiger-happy.webp';
import tubeUrl from './assets/tube.webp';
import burnerUrl from './assets/burner.webp';
import qingUrl from './assets/qing.webp';
import jiaoFlat from './assets/jiao-flat.webp';
import jiaoRound from './assets/jiao-round.webp';

// 正殿主壇場景（SVG，座標 360 × 540）。Q 版公仔＋黏土光影風格；可點的物件都帶 data-hit。

// 動漫閉眼（慈眉善目）
const calmEye = (cx, cy, flip) => `<path d="M${cx - 8} ${cy} Q${cx} ${cy + 7} ${cx + 8} ${cy}" stroke="#2A1A1A" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M${flip ? cx + 8 : cx - 8} ${cy} l${flip ? 3 : -3} -2.4" stroke="#2A1A1A" stroke-width="2" stroke-linecap="round"/>`;

// 動漫睜眼（大眼＋高光）
const animeEye = (cx, cy, irisId, rx = 5.6, ry = 7) => `
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${irisId})"/>
  <ellipse cx="${cx}" cy="${cy + 1}" rx="${rx * .48}" ry="${ry * .5}" fill="#1E1010" opacity=".75"/>
  <circle cx="${cx - rx * .35}" cy="${cy - ry * .4}" r="${rx * .42}" fill="#FFF"/>
  <circle cx="${cx + rx * .4}" cy="${cy + ry * .42}" r="${rx * .2}" fill="#FFF"/>`;

// 龍鳳燭：立在供桌上，燭芯在 (x, 345)
const candle = (x, id, url) => `
  <g id="candle${id}" class="hit" data-hit="candle" role="button" tabindex="0" aria-label="點燭">
    <circle id="glow${id}" cx="${x}" cy="336" r="32" fill="url(#glowG)" opacity="0"/>
    <image href="${url}" x="${x - 12.5}" y="343" width="25" height="40" filter="url(#lit)"/>
    <g id="flame${id}" opacity="0" transform="translate(${x} 346) scale(.65)">
      <path d="M0 -24 C10 -11 9 0 0 2 C-9 0 -10 -11 0 -24 Z" fill="url(#flameG)"/>
      <path d="M0 -13 C4 -7 4 -1 0 0 C-4 -1 -4 -7 0 -13 Z" fill="#FFFBE0"/>
    </g>
  </g>`;

// 供品（獻供之後才出現）
// 供品：底部 (y + h) 要落在供桌桌面上（場景座標 377～388），下面墊一圈接觸陰影才像真的放在桌上
const offer = (id, url, x, y, w, h) => `<g id="${id}" class="offer" style="display:none">
    <ellipse cx="${x + w / 2}" cy="${y + h - 1.5}" rx="${w * .46}" ry="2.6" fill="url(#contact)"/>
    <image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#lit)"/></g>`;

const lantern = (x, cls) => `
  <g class="lantern ${cls}" filter="url(#toy)">
    <path d="M${x} 36 v10" stroke="#C8912F" stroke-width="1.6"/>
    <rect x="${x - 10}" y="44" width="20" height="6" rx="3" fill="url(#goldG)"/>
    <ellipse cx="${x}" cy="70" rx="21" ry="22" fill="url(#lanternG)"/>
    <path d="M${x - 12} 50 q-9 20 0 40 M${x + 12} 50 q9 20 0 40" stroke="#C02A22" stroke-opacity=".35" stroke-width="1.4" fill="none"/>
    <ellipse cx="${x - 8}" cy="60" rx="5" ry="8" fill="#FFF" opacity=".4" transform="rotate(20 ${x - 8} 60)"/>
    <rect x="${x - 10}" y="89" width="20" height="6" rx="3" fill="url(#goldG)"/>
    <path d="M${x - 4} 95 v10 M${x} 95 v12 M${x + 4} 95 v10" stroke="#F2C14E" stroke-width="1.8" stroke-linecap="round"/>
    <text x="${x}" y="77" text-anchor="middle" font-family="Huninn, sans-serif" font-size="17" fill="#FFE9A0">福</text>
  </g>`;

const jiaoBlock = (id) => `
  <g id="${id}" opacity="0" filter="url(#toy)">
    <g class="face-flat"><image href="${jiaoFlat}" x="-10.3" y="-15.3" width="20.6" height="30.5" transform="rotate(90)"/></g>
    <g class="face-round" style="display:none"><image href="${jiaoRound}" x="-15.5" y="-12.2" width="31" height="24.5"/></g>
  </g>`;

export const SCENE_SVG = (bg) => `
<svg viewBox="0 0 360 645" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="心靈大廟正殿">
  <defs>
    <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F59A86"/><stop offset="1" stop-color="#D9605A"/></linearGradient>
    <radialGradient id="backLight" cx=".5" cy=".3" r=".55"><stop offset="0" stop-color="#FFF1D6" stop-opacity=".75"/><stop offset="1" stop-color="#FFF1D6" stop-opacity="0"/></radialGradient>
    <linearGradient id="roofG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ED8C0"/><stop offset="1" stop-color="#3F9E86"/></linearGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B48C"/><stop offset="1" stop-color="#CF9068"/></linearGradient>
    <radialGradient id="pool" cx=".5" cy=".7" r=".55"><stop offset="0" stop-color="#FFF4DE" stop-opacity=".7"/><stop offset="1" stop-color="#FFF4DE" stop-opacity="0"/></radialGradient>
    <linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#F4C55A"/><stop offset="1" stop-color="#D49530"/></linearGradient>
    <linearGradient id="robeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A80"/><stop offset="1" stop-color="#E0443E"/></linearGradient>
    <radialGradient id="skinG" cx=".42" cy=".38" r=".68"><stop offset="0" stop-color="#FFF6EE"/><stop offset=".7" stop-color="#FFE6D6"/><stop offset="1" stop-color="#F2C9B0"/></radialGradient>
    <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A4048"/><stop offset="1" stop-color="#22161C"/></linearGradient>
    <radialGradient id="haloG"><stop offset="0" stop-color="#FFD36A" stop-opacity="0"/><stop offset=".62" stop-color="#FFD36A" stop-opacity="0"/><stop offset=".8" stop-color="#FFE7A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD36A" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowG"><stop offset="0" stop-color="#FFE29A" stop-opacity=".95"/><stop offset="1" stop-color="#FFB850" stop-opacity="0"/></radialGradient>
    <radialGradient id="nicheG" cx=".5" cy=".45"><stop offset="0" stop-color="#B8423C"/><stop offset="1" stop-color="#7A1F22"/></radialGradient>
    <radialGradient id="lanternG" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#FF9A84"/><stop offset=".6" stop-color="#F0483C"/><stop offset="1" stop-color="#C42C26"/></radialGradient>
    <radialGradient id="candleG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFB0A0"/><stop offset=".6" stop-color="#FF6A5A"/><stop offset="1" stop-color="#E0443E"/></radialGradient>
    <linearGradient id="flameG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A3A"/><stop offset="1" stop-color="#FFD25A"/></linearGradient>
    <radialGradient id="orangeG" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFD48A"/><stop offset="1" stop-color="#F28A1E"/></radialGradient>
    <linearGradient id="jadeG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7CCFB4"/><stop offset=".4" stop-color="#4DB096"/><stop offset="1" stop-color="#2E8A72"/></linearGradient>
    <linearGradient id="clothG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0645C"/><stop offset="1" stop-color="#D2443E"/></linearGradient>
    <radialGradient id="furG" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#FFD39A"/><stop offset=".6" stop-color="#FFA048"/><stop offset="1" stop-color="#EC7E26"/></radialGradient>
    <linearGradient id="catIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3A10"/><stop offset=".55" stop-color="#C08A1E"/><stop offset="1" stop-color="#FFE08A"/></linearGradient>
    <radialGradient id="cushionG" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#FFE7A0"/><stop offset="1" stop-color="#E8A83A"/></radialGradient>
    <radialGradient id="redCushion" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#FF9A8A"/><stop offset="1" stop-color="#D84A42"/></radialGradient>
    <linearGradient id="jiaoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8564A"/><stop offset="1" stop-color="#A82A24"/></linearGradient>
    <filter id="toy" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#5A1A10" flood-opacity=".3"/></filter>
    <!-- 把亮彩的 3D 人偶/道具調成跟正殿同樣的暖色逆光 -->
    <filter id="lit" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values=".82"/>
      <feColorMatrix type="matrix" values=".93 .05 0 0 .01  .02 .82 0 0 0  0 .02 .66 0 0  0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="gamma" amplitude="1" exponent="1.08"/><feFuncG type="gamma" amplitude="1" exponent="1.1"/><feFuncB type="gamma" amplitude="1" exponent="1.12"/></feComponentTransfer>
    </filter>
    <!-- 窗光從左邊來，影子往右下拖 -->
    <filter id="cast" x="-50%" y="-50%" width="200%" height="200%"><feFlood flood-color="#1E0E05" flood-opacity=".5"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="2.2"/></filter>
    <radialGradient id="contact"><stop offset="0" stop-color="#1A0A04" stop-opacity=".7"/><stop offset="1" stop-color="#1A0A04" stop-opacity="0"/></radialGradient>
    <radialGradient id="floorShadow"><stop offset="0" stop-color="#2A1408" stop-opacity=".45"/><stop offset="1" stop-color="#2A1408" stop-opacity="0"/></radialGradient>
  </defs>

  <!-- 背景：Gemini 生成的正殿（方案一） -->
  <image id="hallBg" href="${bg}" x="0" y="0" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>
  <!-- 神明眨眼：平日背景上疊一小塊閉眼的眼睛（見 blink.js） -->
  <image id="blinkImg" x="0" y="0" width="1" height="1" preserveAspectRatio="none" style="display:none;pointer-events:none"/>
  <g id="winNight" pointer-events="none"></g>

  <!-- 神明光暈與點擊區 -->
  <g id="mainOnlyA">
  <circle class="deity-halo" id="halo" cx="182" cy="300" r="58" fill="url(#haloG)" opacity=".35" style="mix-blend-mode:screen"/>
  <rect id="deity" class="hit" data-hit="deity" role="button" tabindex="0" aria-label="向神明問安" x="150" y="255" width="65" height="100" rx="20" fill="transparent"/>
  </g>

  <!-- 供桌兩端的蠟燭 -->
  ${candle(106, 'L', candleUrl)}${candle(258, 'R', candleRUrl)}

  <g id="mainOnlyB">
  <!-- 正殿的金爐（背景圖裡沒有爐，補一個；爐口對準 main.js POTS.main，香插在這裡） -->
  <image id="mainBurner" href="${burnerUrl}" x="157" y="357" width="55" height="40" pointer-events="none"/>
  <!-- 供品：鮮花在最外側（五供：花、燭、爐、燭、花），前排水果、糕餅、清茶 -->
  <g id="offerings" class="hit" data-hit="offer" role="button" tabindex="0" aria-label="獻供">
    <rect x="120" y="355" width="125" height="40" fill="transparent"/>
    ${offer('offFlowerL', flowersUrl, 98, 345, 22, 40)}${offer('offFlowerR', flowersRUrl, 246, 345, 22, 40)}
    ${offer('offFruit', fruitUrl, 123, 354, 31, 35)}${offer('offTea', teaUrl, 164, 374, 32, 23)}${offer('offCakes', cakesUrl, 205, 357, 34, 31)}
  </g>

  </g>
  <!-- 香爐（背景圖裡的）與香 -->
  <g id="burnerG">
  <g class="hit" data-hit="incense" role="button" tabindex="0" aria-label="上香">
    <rect x="160" y="335" width="45" height="45" fill="transparent"/>
    <!-- 香插在香爐裡：香腳畫到爐口線以下，被 incClip 切掉，看起來是插進香灰；座標在換殿時依各殿香爐重算（main.js POTS） -->
    <clipPath id="incClip"><rect id="incClipR" x="100" y="0" width="160" height="360"/></clipPath>
    <g clip-path="url(#incClip)"><g id="stubs" pointer-events="none"></g><g id="incense" style="display:none">
      ${[0, 1, 2].map((i) => `<path id="foot${i}" stroke="#D03A2C" stroke-width="2" stroke-linecap="butt"/><path id="stick${i}" stroke="#7A3A26" stroke-width="2" stroke-linecap="round"/>`).join('')}
      ${[0, 1, 2].map((i) => `<circle id="tip${i}" r="1.6" fill="#FF6A3A"/>`).join('')}
    </g></g>
  </g>

  </g>
  <!-- 從供品店買來、擺上供桌的供品（每殿都有） -->
  <g id="shrine" pointer-events="none"></g>
  <g id="mainOnlyC">
  <!-- 籤筒（放在左邊地上） -->
  <use href="#tubeScene" filter="url(#cast)" pointer-events="none" aria-hidden="true" transform="translate(0 561) matrix(1 0 -1.3 .26 0 0) translate(0 -561)"/>
  <ellipse cx="46" cy="561" rx="18" ry="4" fill="url(#contact)"/>
  <g class="hit" data-hit="draw" role="button" tabindex="0" aria-label="抽籤">
    <g id="tubeScene" filter="url(#lit)"><image href="${tubeUrl}" x="27" y="479" width="38" height="82"/></g>
  </g>

  <!-- 橘貓虎爺（供桌下） -->
  <use href="#catBody" filter="url(#cast)" pointer-events="none" aria-hidden="true" transform="translate(0 472) matrix(1 0 -1.3 .26 0 0) translate(0 -472)"/>
  <ellipse cx="140" cy="469" rx="20" ry="4" fill="url(#contact)"/>
  <g id="tiger" class="hit" data-hit="tiger" role="button" tabindex="0" aria-label="摸摸虎爺">
    <g class="cat-body" id="catBody" filter="url(#lit)">
      <image id="catEyesOpen" href="${tigerAwake}" x="119" y="419" width="42" height="51"/>
      <image id="catEyesClosed" href="${tigerHappy}" x="119" y="419" width="42" height="51" style="display:none"/>
      <image id="catOutfit" x="112" y="410" width="56" height="62" preserveAspectRatio="xMidYMax meet" style="display:none"/>
    </g>
    <!-- 虎爺去旅行時：供桌下只剩一張小紙條 -->
    <g id="tripNote" style="display:none" transform="translate(140 452) rotate(-6)">
      <rect x="-24" y="-15" width="48" height="30" rx="3" fill="#FFF8E6" stroke="#C99A3A" stroke-width="1.2"/>
      <text x="0" y="-2" text-anchor="middle" font-size="9" fill="#A0281E" font-weight="700">去旅行了</text>
      <text x="0" y="10" text-anchor="middle" font-size="7.5" fill="#7A5A48">明天回來</text>
    </g>
  </g>

  <!-- 磬（右邊地上） -->
  <use href="#qingImg" filter="url(#cast)" pointer-events="none" aria-hidden="true" transform="translate(0 572) matrix(1 0 -1.3 .26 0 0) translate(0 -572)"/>
  <ellipse cx="308" cy="571" rx="30" ry="6" fill="url(#contact)"/>
  <g class="hit" data-hit="qing" role="button" tabindex="0" aria-label="敲磬">
    <g class="qing-bowl" id="qingBowl"><image id="qingImg" filter="url(#lit)" href="${qingUrl}" x="270" y="506" width="80" height="68"/></g>
  </g>

  </g>
  <!-- 殿內換季（12-22 N7-C）：上方兩側掛飾、供桌兩旁供花，照節氣自動換；main.js paintSeason 會填 -->
  <g id="seasonG" pointer-events="none"></g>
  <!-- 廟宇擺飾（桌巾、燈籠、盆栽），decor.js 會填 -->
  <g id="decorG" pointer-events="none"></g>
  <!-- 人偶跪在拜墊上 -->
  <g id="avatarG">
  <!-- 影子：短一點、淡一點，太長會像地上多一根黑棍子 -->
  <use href="#avatarImg" filter="url(#cast)" pointer-events="none" aria-hidden="true" opacity=".6" transform="translate(0 534) matrix(1 0 -.7 .2 0 0) translate(0 -534)"/>
  <ellipse cx="184" cy="533" rx="44" ry="7" fill="url(#contact)"/>
  <image id="avatarImg" filter="url(#lit)" x="117" y="396" width="130" height="142" preserveAspectRatio="xMidYMax meet"/>
  </g>

  <!-- 筊杯 -->
  <!-- 筊杯落地的接觸陰影：跟著筊杯的 x，貼在地上，筊越高越淡越大 -->
  <ellipse id="jiaoShA" class="jiao-sh" rx="14" ry="3.6" opacity="0" pointer-events="none"/>
  <ellipse id="jiaoShB" class="jiao-sh" rx="14" ry="3.6" opacity="0" pointer-events="none"/>
  <g id="jiaoLayer" filter="url(#lit)">${jiaoBlock('jiaoA')}${jiaoBlock('jiaoB')}</g>
  <!-- 拿在手上的工具：打火機／三炷香（尖端在 0,0） -->
  <!-- 點燭時兩支燭芯都畫目標圈（還沒點的才顯示） -->
  <g id="wickRings" style="display:none" pointer-events="none">
    <circle id="wickRingL" class="wick-ring" cx="106" cy="345" r="13"/>
    <circle id="wickRingR" class="wick-ring" cx="258" cy="345" r="13"/>
  </g>
  <circle id="aim" r="15" fill="none" stroke="#FFE08A" stroke-width="2" stroke-dasharray="4 4" opacity="0" pointer-events="none"/>
  <g id="tool" style="display:none" pointer-events="none" filter="url(#toy)">
    <g id="toolLighter">
      <g id="lighterFlame" style="display:none">
        <circle cx="0" cy="-4" r="13" fill="url(#glowG)" opacity=".8"/>
        <path d="M0 -15 C6 -8 6 -1 0 1 C-6 -1 -6 -8 0 -15 Z" fill="url(#flameG)"/>
        <path d="M0 -8 C2.4 -5 2.4 -1 0 0 C-2.4 -1 -2.4 -5 0 -8 Z" fill="#E8F4FF"/>
      </g>
      <image href="${lighterUrl}" x="-38" y="-1" width="40" height="40"/>
    </g>
    <g id="toolSticks" style="display:none">
      <path d="M-6 2 L-2 58 M0 -2 L0 58 M6 2 L2 58" stroke="#9A4A2E" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-4 40 L-2 60 M0 40 L0 60 M4 40 L2 60" stroke="#E0443E" stroke-width="3" stroke-linecap="round"/>
      <g id="handTips" opacity=".0">
        <circle cx="-6" cy="2" r="2.6" fill="#FF6A3A"/><circle cx="0" cy="-2" r="2.6" fill="#FF6A3A"/><circle cx="6" cy="2" r="2.6" fill="#FF6A3A"/>
        <circle cx="0" cy="0" r="9" fill="url(#glowG)" opacity=".6"/>
      </g>
    </g>
  </g>
</svg>`;

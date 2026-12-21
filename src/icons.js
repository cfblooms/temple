/* 全遊戲按鈕圖示（1205）：同一種「貼紙」風格
   - 24x24 格、深棕外框 1.5（.ic * 統一描邊）、圓角接頭
   - 只用一組配色：朱紅 r、金 g、米白 c、玉綠 j、粉 p、水藍 b、木 d、橘 o、白 w、火焰黃 y、深棕 k、銀 s
   - 每個圖示左上加一點白色反光（.hl）讓它有一點立體感
   applyIcons() 在所有按鈕建好之後跑一次：照按鈕的第一個 data-* 屬性（例如 data-act="candle"、data-yue="thread"）找圖示，換掉原本的 svg。
   新的按鈕只要在 ICONS 加一個同名 key 就會自動換上；找不到的保留原本的圖。 */
import './icons.css';

const flame = (x, y, s = 1) => `<path class="y" transform="translate(${x} ${y}) scale(${s})" d="M0-6.5c2.4 2.2 3.2 4.3 1.6 6a2.3 2.3 0 0 1-3.2 0C-3.2-2.2-2.4-4.3 0-6.5z"/>`;
const hl = (d) => `<path class="hl" d="${d}"/>`;
const book = (cover = 'r') => `<path class="${cover}" d="M4 4.5h12.5a2 2 0 0 1 2 2V21H6a2 2 0 0 1-2-2z"/><path class="c" d="M6 17.5h12.5V21H6a1.75 1.75 0 0 1 0-3.5z"/><path class="g" d="M9 4.5h4v7l-2-1.5-2 1.5z"/>${hl('M6 7v7')}`;
const scroll = (paper = 'c') => `<rect class="${paper}" x="5" y="4" width="14" height="16" rx="1"/><rect class="d" x="3.5" y="2.5" width="17" height="3" rx="1.5"/><rect class="d" x="3.5" y="18.5" width="17" height="3" rx="1.5"/><path class="l" d="M8.5 9h7M8.5 12h7M8.5 15h4.5"/>`;
const can = (body = 'j') => `<path class="${body}" d="M5 10h10l-1 10H6z"/><path class="${body}" d="M14.5 12.5l5-4 1.2 1.4-5.6 5.2"/><path class="l" d="M7 10c0-3 6-3 6 0"/>${hl('M7.3 12.5l.6 5')}`;
const drops = `<path class="b" d="M20 14.5c1 1.4 1.3 2.2.6 2.9a1 1 0 0 1-1.3 0c-.6-.7-.3-1.5.7-2.9zM18 18.5c.9 1.2 1.1 1.9.5 2.5a.9.9 0 0 1-1.2 0c-.5-.6-.2-1.3.7-2.5z"/>`;
const again = `<path class="l w3" d="M18.5 9A7 7 0 1 0 19 15"/><path class="g" d="M15.5 9.5h4.5V5z"/>`;

export const ICONS = {
  /* ---- 基本參拜 ---- */
  'act:candle': `<rect class="r" x="8" y="9.5" width="8" height="10" rx="1.5"/><rect class="g" x="5.5" y="18.5" width="13" height="3" rx="1.2"/><path class="l" d="M12 9.5V8"/>${flame(12, 8)}${hl('M9.8 11.5v5.5')}`,
  'act:incense': `<path class="l k2" d="M8 12.5L6.8 3.5M12 12.5V2.5M16 12.5l1.2-9"/><circle class="o" cx="6.8" cy="3.5" r=".9"/><circle class="o" cx="12" cy="2.5" r=".9"/><circle class="o" cx="17.2" cy="3.5" r=".9"/><rect class="g" x="3" y="12.5" width="18" height="3" rx="1.3"/><path class="g" d="M4.5 15.5h15l-1.5 4.3a2 2 0 0 1-1.9 1.4H7.9a2 2 0 0 1-1.9-1.4z"/>${hl('M6.5 14h3')}`,
  'act:jiao': `<path class="r" d="M2 13.5a5.2 5.2 0 0 1 10.4 0z"/><path class="r" d="M11.6 12.5a5.2 5.2 0 0 0 10.4 0z"/><path class="k n" d="M11.6 12.5h10.4l-.2 1H11.8z" opacity=".3"/><path class="l" d="M3 19.5h18"/>${hl("M4.5 12a3.4 3.4 0 0 1 2-2.2")}`,
  'act:draw': `<rect class="c" x="7.5" y="4" width="2.2" height="9" rx="1"/><rect class="c" x="13.8" y="5" width="2.2" height="8" rx="1"/><rect class="c" x="10.6" y="1.5" width="2.4" height="11" rx="1"/><path class="r n" d="M10.6 2.5a1 1 0 0 1 1-1h.4a1 1 0 0 1 1 1V4h-2.4z"/><rect class="r" x="6" y="10" width="12" height="11.5" rx="2"/><rect class="g" x="6" y="12.5" width="12" height="2.2"/>${hl('M8 16.5v3')}`,
  'act:offer': `<circle class="o" cx="9" cy="11.5" r="3.6"/><circle class="r" cx="15" cy="11" r="3.4"/><path class="j" d="M15 7.6c.3-1.8 1.6-2.8 3.2-2.8-.2 1.8-1.4 2.8-3.2 2.8z"/><path class="g" d="M2.5 14.5h19c-.6 3.8-4.4 6.5-9.5 6.5s-8.9-2.7-9.5-6.5z"/>${hl('M7.3 10.5a1.6 1.6 0 0 1 1.4-1.3')}`,
  'act:card': `<rect class="r" x="4.5" y="2.5" width="15" height="19" rx="2"/><rect class="c" x="7" y="5" width="10" height="14" rx="1"/><path class="g" d="M12 7.5l3.5 4.5-3.5 4.5-3.5-4.5z"/><path class="l r2" d="M10.6 12h2.8"/>`,
  'act:joss': `<rect class="c" x="3" y="7" width="13" height="10" rx="1" transform="rotate(-10 9.5 12)"/><rect class="g" x="6.5" y="9.5" width="6" height="5" transform="rotate(-10 9.5 12)"/><path class="o" d="M19 21.5c-2.4 0-3.6-1.6-3.2-3.6.3-1.4 1.6-2 1.8-3.6 1.6.8 3.8 2.6 3.8 4.6 0 1.5-1 2.6-2.4 2.6z"/><path class="y n" d="M19 21c-.9 0-1.5-.7-1.3-1.5.1-.6.6-1 .8-1.6.7.4 1.6 1.1 1.6 1.9 0 .7-.4 1.2-1.1 1.2z"/>`,
  'act:amulet': `<path class="l" d="M9.5 6c0-3 5-3 5 0"/><rect class="r" x="6" y="5.5" width="12" height="16" rx="3"/><rect class="y" x="9" y="8.5" width="6" height="10" rx="1"/><path class="l r2" d="M12 10v7M10.5 12h3M10.5 15h3"/>${hl('M8 9v4')}`,
  more: `<rect class="r" x="3" y="3" width="8" height="8" rx="2.5"/><rect class="g" x="13" y="3" width="8" height="8" rx="2.5"/><rect class="g" x="3" y="13" width="8" height="8" rx="2.5"/><rect class="j" x="13" y="13" width="8" height="8" rx="2.5"/>`,
  'real:board': `<path class="l k2" d="M6 21v-4M18 21v-4"/><rect class="d" x="2.5" y="4" width="19" height="13" rx="1.5"/><rect class="c" x="5" y="6.5" width="6" height="4.5"/><rect class="y" x="13" y="6.5" width="6" height="8"/><rect class="p" x="5" y="12" width="6" height="2.5"/><circle class="r" cx="8" cy="6.5" r="1"/><circle class="r" cx="16" cy="6.5" r="1"/>`,

  /* ---- 月老 ---- */
  'yue:thread': `<path class="r" d="M12 20.5S3.5 15.4 3.5 9.6A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 8.5 1.8c0 5.8-8.5 10.9-8.5 10.9z"/><path class="l w3" d="M12 20.5c2 1.5 5 1.5 8-1"/>${hl('M6 9a2 2 0 0 1 1.6-1.8')}`,
  'yue:plaque': `<path class="l r2" d="M9 2.5l3 3.5 3-3.5"/><path class="d" d="M5 9l7-4 7 4v11.5H5z"/><path class="r" d="M12 18s-3.6-2.1-3.6-4.6a1.8 1.8 0 0 1 3.6-.8 1.8 1.8 0 0 1 3.6.8c0 2.5-3.6 4.6-3.6 4.6z"/>`,
  'yue:match': `<circle class="c" cx="6" cy="8" r="3"/><path class="c" d="M1.5 20c0-4 2-6.5 4.5-6.5s4.5 2.5 4.5 6.5z"/><circle class="c" cx="18" cy="8" r="3"/><path class="c" d="M13.5 20c0-4 2-6.5 4.5-6.5s4.5 2.5 4.5 6.5z"/><path class="l r2" d="M8.5 15.5c2-3 5-3 7 0"/><path class="r" d="M12 13.4s-1.9-1.1-1.9-2.4a1 1 0 0 1 1.9-.4 1 1 0 0 1 1.9.4c0 1.3-1.9 2.4-1.9 2.4z"/>`,
  'yue:candy': `<path class="p" d="M7 12L2.5 8v8zM17 12l4.5-4v8z"/><ellipse class="r" cx="12" cy="12" rx="5.5" ry="4.5"/><path class="l c2" d="M10 9.5l4 5"/>${hl('M9 10.5a2.5 2.5 0 0 1 1.5-1.4')}`,

  /* ---- 土地公 ---- */
  'tudi:water': can('j') + drops,
  'tudi:tree': `<path class="d" d="M10.5 21.5l.5-7h2l.5 7z"/><circle class="j" cx="12" cy="9" r="6.5"/><circle class="g" cx="9.5" cy="8" r="1.6"/><circle class="g" cx="14.5" cy="10.5" r="1.6"/><path class="l" d="M7.5 21.5h9"/>`,
  'tudi:mochi': `<path class="g" d="M2.5 16h19c-.5 3-4.3 5-9.5 5s-9-2-9.5-5z"/><ellipse class="w" cx="7.5" cy="13" rx="4" ry="3.3"/><ellipse class="p" cx="16.5" cy="13" rx="4" ry="3.3"/><ellipse class="w" cx="12" cy="9" rx="4" ry="3.3"/>${hl('M10 8a1.6 1.6 0 0 1 1.2-1')}`,

  /* ---- 文昌 ---- */
  'wen:ticket': `<rect class="c" x="3" y="4.5" width="18" height="15" rx="2"/><rect class="b" x="5.5" y="7.5" width="5" height="6" rx=".8"/><path class="l" d="M13 8.5h5.5M13 11.5h5.5M5.5 16.5h7"/><circle class="r" cx="17" cy="16" r="2.3"/>`,
  'wen:veg': `<path class="j" d="M12 11c-3-3-5.5-7.5-4-9 2 .5 3.5 4 4 7 .5-3 2-6.5 4-7 1.5 1.5-1 6-4 9z"/><path class="w" d="M8 11.5h8c0 5-2.5 8.5-4 10-1.5-1.5-4-5-4-10z"/>${hl('M10 13.5c.1 1.6.6 3 1.2 4.2')}`,
  'wen:buns': `<path class="j" d="M3 20l5-11 5 11z"/><path class="l" d="M5.5 15.5h5"/><path class="w" d="M11 20.5c0-4.8 2.5-7.5 5.5-7.5s5.5 2.7 5.5 7.5z"/><path class="l" d="M16.5 13v2.5M14.5 14l1 2M18.5 14l-1 2"/>`,

  /* ---- 濟公 ---- */
  'ji:worry': `<path class="g" d="M12 14L4 6.5a11 11 0 0 1 16 0z"/><path class="l" d="M12 14L8 5M12 14V3.8M12 14l4-9"/><rect class="d" x="11" y="14" width="2" height="7.5" rx="1"/><path class="l b2" d="M3 13c2 1 3 1 4.5 0M17 16c1.5 1 2.5 1 4 0"/>`,
  'ji:wine': `<path class="o" d="M12 10.5c-1.8 0-3-1.2-3-2.8S10.2 5 12 5s3 1.1 3 2.7-1.2 2.8-3 2.8zM12 10.5c-4 0-6.5 2.6-6.5 5.8S8 21.5 12 21.5s6.5-2 6.5-5.2-2.5-5.8-6.5-5.8z"/><rect class="d" x="11" y="2.5" width="2" height="3" rx=".6"/><path class="r" d="M9.5 10.5h5l1 2.5-1.5-.5-1 1.5-1-1.2-1 1.2-1-1.5-1.5.5z"/>${hl('M8 15a4 4 0 0 1 1.5-2.4')}`,

  /* ---- 三太子 ---- */
  'san:wheel': `<path class="o" d="M12 1.5l1.5 2.6L16.5 3l.3 3 3 .7-1.2 2.8 2.4 2-2.4 2 1.2 2.8-3 .7-.3 3-3-1.1L12 22.5l-1.5-2.6-3 1.1-.3-3-3-.7 1.2-2.8-2.4-2 2.4-2-1.2-2.8 3-.7.3-3 3 1.1z"/><circle class="r" cx="12" cy="12" r="6"/><circle class="g" cx="12" cy="12" r="2.5"/><path class="l" d="M12 6v3.5M12 14.5V18M6 12h3.5M14.5 12H18"/>`,
  'san:snack': `<rect class="r" x="8.5" y="2.5" width="7" height="3.5" rx="1"/><path class="w" d="M8.5 6h7c0 2.5 1.5 3.5 1.5 6.5v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7C7 9.5 8.5 8.5 8.5 6z"/><rect class="r n" x="7.8" y="13" width="8.4" height="4"/>${hl('M9 9.5v9')}`,

  /* ---- 觀音 ---- */
  'gy:water': `<path class="w" d="M10 7.5h4v2c2.8 1 4.5 3.5 4.5 6.5a6.5 6.5 0 0 1-13 0c0-3 1.7-5.5 4.5-6.5z"/><path class="l j2" d="M12 7.5C12 4 15 2 19 2.5M15 4.5l1.2 2M17.5 3l.8 2"/><path class="b n" d="M12 13.5c1.4 1.8 1.8 2.8.9 3.8a1.3 1.3 0 0 1-1.8 0c-.9-1-.5-2 .9-3.8z"/>`,
  'gy:lamp': `<path class="p" d="M12 21c-5 0-9-1.8-9.5-5 3 .2 5.6 1.4 7 3.3M12 21c5 0 9-1.8 9.5-5-3 .2-5.6 1.4-7 3.3"/><path class="p" d="M12 21c-3.5-1.5-5-4.5-4.5-8 2 .7 3.7 2.5 4.5 5 .8-2.5 2.5-4.3 4.5-5 .5 3.5-1 6.5-4.5 8z"/><path class="l" d="M12 13v-1"/>${flame(12, 11.5, .9)}`,

  /* ---- 關帝 ---- */
  'gg:cut': `<path class="l k2" d="M4 21.5L16 6"/><path class="s" d="M15 7c-1-3 .5-5.5 4.5-5 1.5 3 .5 6.5-2.5 8z"/><path class="r" d="M14 7.5l2.6 2-1.3 1.3-2.4-1.6z"/><path class="y" d="M2.5 9.5l5.5 2-1 2.6-5.5-2z"/><path class="y" d="M11 13l5.5 2-1 2.6-5.5-2z"/><path class="l r2" d="M4 11l2.5.9M12.5 14.7l2.5.9"/>`,
  'gg:book': `<path class="c" d="M12 6.5C9.5 4.5 6 4 2.5 4.5v14c3.5-.5 7 0 9.5 2 2.5-2 6-2.5 9.5-2v-14C18 4 14.5 4.5 12 6.5z"/><path class="l" d="M12 6.5v14M5 8h4.5M5 11h4.5M14.5 8H19M14.5 11H19"/><path class="j n" d="M2.5 18.5c3.5-.5 7 0 9.5 2 2.5-2 6-2.5 9.5-2v1.5c-3.5-.3-7 .4-9.5 2-2.5-1.6-6-2.3-9.5-2z"/>`,

  /* ---- 註生娘娘 ---- */
  'zs:plant': `<path class="o" d="M6 14h12l-1.5 7.5h-9z"/><rect class="d" x="5" y="12.5" width="14" height="2.5" rx="1"/><path class="l j2" d="M12 12.5V8"/><path class="j" d="M12 10.5c-2.5.5-4-.5-4.5-2 2-.5 3.5 0 4.5 2z"/><circle class="r" cx="12" cy="5.5" r="3"/><circle class="y" cx="12" cy="5.5" r="1.1"/>`,
  'zs:water': `<path class="b" d="M12 2.5c3.2 4.2 4.5 6.6 4.5 8.5a4.5 4.5 0 0 1-9 0c0-1.9 1.3-4.3 4.5-8.5z"/><path class="j" d="M12 21.5c-4 0-7-1.5-8-4 3-.5 6 .5 8 2.5 2-2 5-3 8-2.5-1 2.5-4 4-8 4z"/>${hl('M10 10.5a2.4 2.4 0 0 0 .8 1.8')}`,
  'zs:shoes': `<path class="o" d="M2.5 18c0-5 3-8.5 7.5-8.5h2c4.5 0 7 2.5 9.5 5v3.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5z"/><circle class="w" cx="14" cy="13" r="1.6"/><circle class="w" cx="18" cy="14.2" r="1.6"/><circle class="k n" cx="14.2" cy="13.2" r=".7"/><circle class="k n" cx="18.2" cy="14.4" r=".7"/><path class="l r2" d="M15.5 16.8h2M3 16.5h9"/><path class="o" d="M11 9.8l1-2.6 1.6 2.4M16.2 11l1.8-2 .5 2.9"/>`,

  /* ---- 太歲 ---- */
  'ts:an': `<rect class="y" x="6" y="2.5" width="12" height="19" rx="1"/><path class="l r2" d="M12 5.5v13M9 8h6M9.5 11.5h5M9 15l3 2 3-2"/><circle class="r" cx="12" cy="19.5" r="1"/>`,
  'ts:oil': `<path class="g" d="M5 10h11c.5 5-1 9.5-5.5 11.5C6 19.5 4.5 15 5 10z"/><path class="g" d="M15.5 12l5-3 .5 1.3-4.5 4"/><rect class="d" x="6.5" y="7.5" width="8" height="3" rx="1"/><path class="o" d="M21 12.5c.9 1.3 1.2 2.1.6 2.8a.9.9 0 0 1-1.3 0c-.6-.7-.2-1.5.7-2.8z"/>${hl('M7.5 13c0 2 .5 3.6 1.4 4.8')}`,
  'ts:who': `<circle class="c" cx="12" cy="12" r="9"/><circle class="g" cx="12" cy="12" r="5"/><path class="l" d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/><path class="r" d="M13 8l-3 4.5h2.5L11 16.5l3.5-5H12z"/>`,

  /* ---- 攤位：祭改、辦桌 ---- */
  'jg:start': `<circle class="c" cx="12" cy="5.5" r="3"/><path class="c" d="M7 9.5h10l-1.5 5 1.5 6.5h-4l-1-4-1 4H7l1.5-6.5z"/><path class="l" d="M7 9.5L3.5 13M17 9.5l3.5 3.5"/><circle class="r" cx="12" cy="13" r="2"/>`,
  'bz:open': `<path class="r" d="M3 12h18v3.5c0 2.8-4 5-9 5s-9-2.2-9-5z"/><ellipse class="c" cx="12" cy="12" rx="9" ry="3.5"/><path class="w" d="M8 11.8h8a4 4 0 0 1-8 0z"/><path class="o" d="M9.5 11.8a2.5 2.5 0 0 1 5 0z"/><path class="l s2" d="M10.5 8c-.8-1 .8-1.6 0-3M13.5 8c-.8-1 .8-1.6 0-3"/>`,
  'bz:serve': `<path class="g" d="M3.5 16a8.5 8.5 0 0 1 17 0z"/><circle class="g" cx="12" cy="6.5" r="1.5"/><rect class="w" x="2" y="16" width="20" height="2.5" rx="1.2"/>${hl('M7 12a5.5 5.5 0 0 1 2.5-3')}<path class="l" d="M3 21h18"/>`,
  'bz:toast': `<path class="w" d="M3 8.5h7l-.8 9a2 2 0 0 1-2 1.8h-1.4a2 2 0 0 1-2-1.8z" transform="rotate(-12 6.5 13)"/><path class="w" d="M14 8.5h7l-.8 9a2 2 0 0 1-2 1.8h-1.4a2 2 0 0 1-2-1.8z" transform="rotate(12 17.5 13)"/><path class="y n" d="M4 11h5.6l-.5 5.5H4.6z" transform="rotate(-12 6.5 13)"/><path class="y n" d="M14.4 11H20l-.6 5.5h-4.5z" transform="rotate(12 17.5 13)"/><path class="l g2" d="M12 2.5v3M8.5 3.5l1.2 2M15.5 3.5l-1.2 2"/>`,
  'bz:pack': `<path class="w" d="M4.5 8h15l-1.5 13.5H6z"/><path class="r n" d="M5 11h14l-.3 2.5H5.3zM5.6 16h12.8l-.3 2.5H5.9z"/><path class="w" d="M8 8C7 4 9 2.5 10 2.5S11 5 10.5 8M16 8c1-4-1-5.5-2-5.5S13 5 13.5 8"/><path class="l" d="M4.5 8h15l-1.5 13.5H6z"/>`,
  'bz:menu': `<rect class="r" x="4.5" y="2.5" width="15" height="19" rx="1.5"/><rect class="c" x="7" y="5" width="10" height="14" rx=".8"/><path class="l" d="M9 8.5h6M9 11.5h6M9 14.5h4"/><circle class="g" cx="15.5" cy="16" r="1.2"/>`,
  'back:1': `<path class="g" d="M2.5 6l6-2.5 7 2.5 6-2.5v15l-6 2.5-7-2.5-6 2.5z"/><path class="l" d="M8.5 3.5v15M15.5 6v15"/><path class="j n" d="M9 7.5l6 2v6l-6-2z"/><path class="r" d="M12 15.5s-3.2-3-3.2-5.4a3.2 3.2 0 0 1 6.4 0c0 2.4-3.2 5.4-3.2 5.4z"/><circle class="w" cx="12" cy="10" r="1.2"/>`,

  /* ---- 收驚 ---- */
  'sj:start': `<path class="b" d="M8 3.5l4 2 4-2 5 3-2 4.5-2-1v12.5H7V10l-2 1-2-4.5z"/><path class="l" d="M10 3.8c.5 1.5 1.2 2 2 2s1.5-.5 2-2"/><path class="l k2" d="M12 21.5V13"/><path class="l" d="M12 12.5c-1.5-1.5 1.5-2.5 0-4.5"/><circle class="o" cx="12" cy="13" r=".9"/>`,
  'sj:cup': `<path class="w" d="M5 9.5h14l-1.5 9a2.5 2.5 0 0 1-2.5 2H9a2.5 2.5 0 0 1-2.5-2z"/><path class="c" d="M5 9.5c1-3 4-4.5 7-4.5s6 1.5 7 4.5z"/><path class="l" d="M9 7.5h.1M12 6.5h.1M14.5 7.8h.1M10.5 8.5h.1"/><path class="r n" d="M6 12.5h12l-.2 1.5H6.2z"/>${hl('M8 15l.5 3')}`,
  'sj:log': book('b'),

  /* ---- 解籤 ---- */
  'jq:ask': `<path class="c" d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-9l-5 4.5V17H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z"/><path class="l r2" d="M9.5 8.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5"/><circle class="r" cx="12" cy="14.6" r=".6"/>`,
  'jq:read': `<rect class="c" x="4" y="2" width="7" height="18" rx="1" transform="rotate(-8 7.5 11)"/><path class="l r2" d="M7 5.5l1.5 9" /><circle class="s" cx="15" cy="13" r="5"/><circle class="w" cx="15" cy="13" r="3.3"/><path class="l k2" d="M18.5 16.5l3.5 3.5"/>`,
  'jq:log': book('d'),

  /* ---- 戲台 ---- */
  'xi:start': `<rect class="d" x="2.5" y="3" width="19" height="18" rx="1.5"/><rect class="k" x="5" y="7" width="14" height="11.5"/><path class="r" d="M5 7h5c-.5 4 0 8 1 11.5H5zM19 7h-5c.5 4 0 8-1 11.5h6z"/><path class="g" d="M2.5 3h19v4h-19z"/><circle class="c" cx="12" cy="13" r="1.8"/>`,
  'xi:banner': `<path class="l k2" d="M3 3.5h18"/><path class="r" d="M5.5 3.5h13V18l-6.5-3-6.5 3z"/><path class="g n" d="M5.5 5.5h13V7h-13z"/><path class="l y2" d="M9 10h6M9 12.5h6"/>`,
  'xi:list': `<rect class="c" x="3" y="4.5" width="18" height="17" rx="2"/><path class="r" d="M3 6.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V9H3z"/><path class="l k2" d="M8 2.5v4M16 2.5v4"/><circle class="r" cx="8" cy="13" r="1.2"/><path class="l" d="M12 13h5M7 17h10"/>`,
  'xi:log': `<rect class="r" x="4.5" y="2.5" width="15" height="19" rx="1"/><path class="l y2" d="M8 6.5h8M8 10h8M8 13.5h8M8 17h5"/><circle class="g" cx="17" cy="17.5" r="1.4"/>`,

  /* ---- 夜市 ---- */
  'ys:ring': `<path class="j" d="M10 2.5h4v4c2.5 1.5 3.5 3.5 3.5 6v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7c0-2.5 1-4.5 3.5-6z"/><ellipse class="o" cx="12" cy="9" rx="7" ry="2.2" transform="rotate(-10 12 9)"/><ellipse class="j n" cx="12" cy="9" rx="3.2" ry=".7" transform="rotate(-10 12 9)"/>${hl("M8.8 13v5")}`,
  'ys:fish': `<path class="o" d="M3 12c3-4.5 8.5-5 12-1.5L20 7v10l-5-3.5C11.5 17 6 16.5 3 12z"/><circle class="k n" cx="7" cy="11" r="1"/><path class="l" d="M12 10v4"/>${hl('M5 10c1-1 2.3-1.7 3.5-1.8')}`,
  'ys:pop': `<path class="r" d="M12 15c-4 0-6.5-3.5-6.5-7A6.5 6.5 0 0 1 18.5 8c0 3.5-2.5 7-6.5 7z"/><path class="r" d="M11 15h2l.5 1.5h-3z"/><path class="l" d="M12 16.5c-1 2 1 3 0 5"/>${hl('M8.5 6.5a3.4 3.4 0 0 1 2-2.2')}`,
  'ys:snack': `<path class="l d2" d="M12 22V13"/><circle class="p" cx="12" cy="8" r="6"/><circle class="w n" cx="10" cy="6.5" r="1.6"/><circle class="w n" cx="14" cy="9" r="1.2"/>`,

  /* ---- 打小人 ---- */
  'xr:start': `<path class="b" d="M8.5 2.5c3.5 0 5.5 2.5 5.5 6.5v8a4.5 4.5 0 0 1-9 0V8c0-3.5 1-5.5 3.5-5.5z" transform="rotate(-25 9.5 12)"/><path class="w" d="M4.5 9.5c3 1 6.5.5 8.5-1.5l.5 2.6c-2.5 2-6 2.5-8.7 1.5z" transform="rotate(-25 9.5 12)"/><path class="l r2" d="M17 14l4-1M17.5 17.5l3.5 1.5M16 20.5l2 2"/>`,
  'xr:pork': `<path class="p" d="M3 13c0-4 4-7.5 9-7.5s9 3.5 9 7.5c0 3-2 5.5-5 5.5H8c-3 0-5-2.5-5-5.5z"/><path class="w n" d="M5.5 12.5c1.5-2.5 4-4 6.5-4s5 1.5 6.5 4z"/><path class="l" d="M5.5 12.5c1.5-2.5 4-4 6.5-4s5 1.5 6.5 4"/>`,
  'xr:burn': `<path class="o" d="M12 22c-4.5 0-7-2.8-6.5-6.5.4-3 3-4.5 3.5-8 1.5 1 2.5 2.3 2.8 4 .8-2.5 2.5-5 2.2-9 3.5 2.4 6.5 7 6.5 12 0 4.5-3.5 7.5-8.5 7.5z"/><path class="y n" d="M12 21c-2.2 0-3.4-1.4-3.1-3.2.2-1.5 1.5-2.2 1.7-3.9 1.5.9 2.4 2 2.6 3.2.5-1 .8-2 .7-3.3 1.7 1.2 2.6 2.8 2.6 4.4 0 1.7-1.7 2.8-4.5 2.8z"/>`,
  'xr:log': book('k'),

  /* ---- 靜心閣 ---- */
  'jx:copy': `<rect class="c" x="2.5" y="5" width="13" height="16" rx="1"/><path class="l" d="M6 9h6M6 12h6M6 15h4"/><path class="d" d="M19.5 2.5l1.8 1.8-7.6 9.4-2.3.5.5-2.3z"/><path class="k" d="M11.4 11.9l1.6 1.6-1.8.7-.5-.5z"/>`,
  'jx:muyu': `<path class="d" d="M3 15.5C3 10.5 7 7 12 7s9 3.5 9 8.5c0 3-2 5-4.5 5h-9C5 20.5 3 18.5 3 15.5z"/><path class="l" d="M6 15.5c2 1.5 10 1.5 12 0"/><circle class="k n" cx="16" cy="12" r=".9"/><path class="l d2" d="M15 2.5l-4 5"/><circle class="d" cx="10.5" cy="8" r="1.6"/>`,
  'jx:dedic': `<path class="p" d="M12 20c-3-1.8-4.3-5.2-3.5-8.8C10.4 12 11.6 14 12 16c.4-2 1.6-4 3.5-4.8.8 3.6-.5 7-3.5 8.8z"/><path class="p" d="M12 20c-3.6.6-7-1-8.5-4 2.5-.6 5 0 6.6 1.6M12 20c3.6.6 7-1 8.5-4-2.5-.6-5 0-6.6 1.6"/><path class="l g2" d="M12 3v3M6 5.5l1.8 2.2M18 5.5l-1.8 2.2"/>`,
  'jx:log': book('j'),

  /* ---- 放生池 ---- */
  'fs:feed': `<path class="o" d="M2.5 11c3-4 8-4.5 11.5-1.3L18.5 6v10L14 12.3C10.5 15.5 5.5 15 2.5 11z"/><circle class="k n" cx="6" cy="10" r=".9"/><circle class="y" cx="19.5" cy="19" r="1.2"/><circle class="y" cx="15.5" cy="20.5" r="1.2"/><circle class="y" cx="21" cy="15.5" r="1"/>`,
  'fs:turtle': `<path class="j" d="M4 15.5C4 10.5 7.5 7 12 7s8 3.5 8 8.5z"/><path class="l" d="M8 15.5l1.5-4h5l1.5 4M12 7v4.5"/><circle class="j" cx="21" cy="13" r="2"/><path class="j" d="M6 15.5l-1 3h3l.5-3M15.5 15.5l.5 3h3l-1-3"/><circle class="k n" cx="21.5" cy="12.5" r=".5"/>`,
  'fs:lamp': `<path class="l b2" d="M2 20c2-1.5 3.5-1.5 5 0s3.5 1.5 5 0 3.5-1.5 5 0 3.5 1.5 5 0"/><path class="r" d="M7 10.5h10l-1 6.5H8z"/><path class="g" d="M6 9h12v2H6zM7.5 17h9v1.5h-9z"/><path class="l" d="M12 9V7.5"/>${flame(12, 7.5, .8)}`,
  'fs:log': book('b'),

  /* ---- 自習室、熄燈室 ---- */
  'zx:light': `<rect class="r" x="4.5" y="10.5" width="6" height="9" rx="1.2"/><rect class="g" x="3" y="18.5" width="9" height="3" rx="1"/><path class="l" d="M7.5 10.5V9"/>${flame(7.5, 9, .85)}<circle class="c" cx="17" cy="14" r="5"/><path class="l r2" d="M17 11.2V14l2 1.3"/>`,
  'zx:quit': `<rect class="c" x="8" y="10.5" width="8" height="9" rx="1.5"/><rect class="g" x="5.5" y="18.5" width="13" height="3" rx="1.2"/><path class="l" d="M12 10.5V9"/><path class="l s2" d="M12 8c-1.5-1.5 1.5-2.5 0-4s1-2 1-2"/>`,
  'zx:log': book('g'),
  'xd:start': `<path class="y" d="M15 3a8.5 8.5 0 1 0 6 13.5A7 7 0 0 1 15 3z"/><path class="y" d="M6 3.5l.7 1.5 1.5.7-1.5.7L6 7.9l-.7-1.5-1.5-.7 1.5-.7zM10.5 8.5l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z"/>`,
  'xd:log': book('b'),

  /* ---- 遶境看板 ---- */
  'rj:steps': `<ellipse class="d" cx="8" cy="15" rx="2.8" ry="4.2" transform="rotate(-10 8 15)"/><ellipse class="d" cx="16" cy="9" rx="2.8" ry="4.2" transform="rotate(10 16 9)"/><circle class="d" cx="8.8" cy="20.6" r="1.2"/><circle class="d" cx="15.2" cy="14.6" r="1.2"/>`,
  'rj:route': `<path class="l w3 d2" d="M4 20c4 0 4-5 8-5s3-6 7-7"/><circle class="r" cx="4" cy="20" r="1.6"/><path class="l k2" d="M18.5 9V2.5"/><path class="r" d="M18.5 2.5l4 1.8-4 1.8z"/>`,

  /* ---- 山門、淨身 ---- */
  'sm:hall': `<path class="r" d="M1.5 9L12 3l10.5 6-1.5 1.5H3z"/><rect class="r" x="4" y="10.5" width="16" height="11" rx=".5"/><path class="k" d="M9 21.5V17a3 3 0 0 1 6 0v4.5z"/><rect class="g" x="8.5" y="11.2" width="7" height="2" rx=".5"/><path class="g n" d="M2 9.2L12 3.5l10 5.7-.6.6L12 4.6 2.6 9.8z"/>`,
  'sm:again': again,
  'sm:info': scroll('c'),
  'wa:again': `<path class="s" d="M2.5 13h19l-2 6.5a2 2 0 0 1-2 1.5h-11a2 2 0 0 1-2-1.5z"/><path class="b n" d="M4 14.5h16l-.4 1.5H4.4z"/><path class="b" d="M12 3c2.5 3.2 3.5 5 3.5 6.5a3.5 3.5 0 0 1-7 0C8.5 8 9.5 6.2 12 3z"/>${hl('M10.5 9.2a1.8 1.8 0 0 0 .7 1.4')}`,
  'wa:info': scroll('c'),

  /* ---- 母娘、彌勒、天公 ---- */
  'mu:talk': `<path class="p" d="M2 8l7.5 7h6.5L22 5.5l-5 7H9.5z"/><path class="c" d="M8.5 13.5L13.5 2l2.5 11.5z"/><path class="l" d="M9.5 15l-1 4.5h7l-1-4.5"/><path class="l" d="M22 5.5l-1.5 3"/>`,
  'mu:peach': `<path class="p" d="M12 21.5c-5 0-8-3.5-8-8 0-4 3-6.5 6-6.5 1 0 1.7.4 2 1 .3-.6 1-1 2-1 3 0 6 2.5 6 6.5 0 4.5-3 8-8 8z"/><path class="l" d="M12 8c-.5 3 0 6 1.5 9"/><path class="j" d="M12 7.5c-1-3 1-5 4-5-.3 3-2 4.8-4 5z"/>${hl('M7 12a3.6 3.6 0 0 1 1.6-2.4')}`,
  'ml:rub': `<circle class="o" cx="12" cy="12.5" r="9"/><path class="l" d="M7.2 10.5q1.3-1.6 2.6 0M14.2 10.5q1.3-1.6 2.6 0"/><path class="r" d="M7.5 14h9a4.5 4.5 0 0 1-9 0z"/><circle class="p n" cx="6.5" cy="13" r="1.2"/><circle class="p n" cx="17.5" cy="13" r="1.2"/>${hl("M6 8.5a6.5 6.5 0 0 1 3-2.6")}`,
  'ml:toss': `<path class="g" d="M7 11c-2.5 3-3.5 6-2.5 8.5.6 1.6 2.5 2 7.5 2s6.9-.4 7.5-2c1-2.5 0-5.5-2.5-8.5z"/><path class="g" d="M9 11l-1.5-2.5h9L15 11z"/><path class="l r2" d="M8.5 11h7"/><circle class="c" cx="18.5" cy="4.5" r="2.6"/><path class="l" d="M17.2 3.6l2 1.4M18.6 2.9l.3 2.6"/><path class="l k2" d="M16 6.5c-1.5 1-2.5 2.2-3 3.5"/>`,
  'tg:jing': `<path class="w" d="M6 9.5a3 3 0 0 1 .5-6 4 4 0 0 1 7.5-.5 3.2 3.2 0 0 1 4 3.2A2 2 0 0 1 18 9.5z"/><path class="l k2" d="M8.5 19V11.5M12 19V10.5M15.5 19V11.5"/><circle class="o" cx="8.5" cy="11.5" r=".8"/><circle class="o" cx="12" cy="10.5" r=".8"/><circle class="o" cx="15.5" cy="11.5" r=".8"/><rect class="g" x="4.5" y="17.5" width="15" height="2.5" rx="1"/><path class="g" d="M6 20h12l-1 2H7z"/>`,
  'tg:shu': scroll('y') + '<circle class="r" cx="15.5" cy="15.5" r="1.6"/>',

  /* ---- 財神 ---- */
  'cai:ingot': `<path class="g" d="M2.5 11c2 .5 4 .8 5.5.5L9.5 9h5l1.5 2.5c1.5.3 3.5 0 5.5-.5-.5 5.5-4.5 9-9.5 9S3 16.5 2.5 11z"/><ellipse class="y" cx="12" cy="9.5" rx="3.5" ry="2.2"/>${hl('M5.5 13.5c.8 1.6 2 2.7 3.3 3.3')}`,
  'cai:vault': `<rect class="r" x="3" y="9" width="18" height="12.5" rx="1.5"/><path class="r" d="M3 9c0-3.5 3.5-6 9-6s9 2.5 9 6z"/><path class="g n" d="M3 9h18v2H3z"/><rect class="g" x="10" y="12.5" width="4" height="4.5" rx="1"/><circle class="k n" cx="12" cy="14.3" r=".7"/>${hl('M5.5 8c.6-1.6 2-2.7 3.6-3.3')}`,
  'cai:loan': `<rect class="r" x="5" y="2.5" width="14" height="19" rx="1.5"/><path class="r" d="M5 4c3 3.5 11 3.5 14 0"/><circle class="g" cx="12" cy="13" r="3.4"/><rect class="r n" x="11.1" y="12.1" width="1.8" height="1.8"/>${hl('M7 9.5v7')}`,

  /* ---- 法會 ---- */
  'fh:signup': `<rect class="c" x="3.5" y="3" width="13" height="18" rx="1.5"/><path class="l" d="M6.5 7.5h7M6.5 11h7M6.5 14.5h4"/><path class="d" d="M19.3 6l1.8 1.8-7.4 7.6-2.4.6.6-2.4z"/>`,
  'fh:today': `<rect class="c" x="4" y="3.5" width="16" height="18" rx="1.5"/><rect class="d" x="8.5" y="2" width="7" height="3" rx="1"/><path class="l j2" d="M7 10l1.3 1.3L11 8.5M7 15l1.3 1.3L11 13.5"/><path class="l" d="M13 10h4M13 15h4"/>`,
  'fh:records': scroll('y') + '<path class="r" d="M14.5 13.5h3v3h-3z"/>',
  'fh:cal': `<rect class="c" x="3" y="4.5" width="18" height="17" rx="2"/><path class="r" d="M3 6.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V9H3z"/><path class="l k2" d="M8 2.5v4M16 2.5v4"/><path class="l" d="M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2"/><circle class="r" cx="16" cy="17" r="1.3"/>`,

  /* ---- 場景上的小膠囊 ---- */
  basket: `<path class="l d2" d="M7 10a5 5 0 0 1 10 0"/><circle class="r" cx="9" cy="9" r="2.2"/><circle class="o" cx="14.5" cy="8.6" r="2.4"/><path class="d" d="M2.5 10h19l-2 10.5h-15z"/><path class="l" d="M5.5 13.5h13M6.5 17h11"/>`,
  quest: `<path class="c" d="M5 2.5h10.5L19 6v15.5H5z"/><path class="g" d="M15.5 2.5V6H19z"/><path class="l r2" d="M8 10l1.3 1.3L12 8.5M8 15.5h8M13.5 10.5H16"/>`,
  fest: `<path class="l" d="M12 1v2.5"/><rect class="g" x="8" y="3.5" width="8" height="2.5" rx="1"/><ellipse class="r" cx="12" cy="13" rx="8" ry="7.5"/><path class="l g2" d="M12 5.5c-3 2-3 13 0 15M12 5.5c3 2 3 13 0 15"/><rect class="g" x="8" y="19.5" width="8" height="2.5" rx="1"/><path class="l r2" d="M12 22v1.5"/>${hl('M6.5 11a5.6 5.6 0 0 1 2-3')}`,
};

// 3D 皮克斯版圖示（src/assets/ui/ic/<key，冒號換成減號>.webp）：有圖就用圖，沒有才用下面的平面貼紙圖示。圖包在 svg 裡，按鈕的大小規則不用改。
const IC_ART = import.meta.glob('./assets/ui/ic/*.webp', { eager: true, import: 'default' });
const artOf = (key) => IC_ART[`./assets/ui/ic/${key.replace(':', '-')}.webp`];
const svgOf = (key) => { const u = artOf(key); return `<svg class="ic ic-3d" viewBox="0 0 24 24" aria-hidden="true">${u ? `<image href="${u}" x="0" y="0" width="24" height="24"/>` : ICONS[key]}</svg>`; };
export const icon = (key) => (ICONS[key] ? svgOf(key) : '');

const keyOf = (b) => {
  if (b.classList.contains('more-btn')) return 'more';
  for (const [k, v] of Object.entries(b.dataset)) if (ICONS[`${k}:${v}`]) return `${k}:${v}`;
  return null;
};
const swap = (el, key) => {
  const old = el?.querySelector(':scope > svg');
  if (!old || !ICONS[key] || old.classList.contains('ic')) return;
  old.outerHTML = svgOf(key);
};
/** 把所有按鈕列、更多面板、場景小膠囊的圖示換成統一風格 */
export function applyIcons(root = document) {
  if (import.meta.env.DEV && location.search.includes('oldicons')) return; // 開發時對照舊圖示用
  root.querySelectorAll('nav.bar button, .bar-pop button').forEach((b) => { const k = keyOf(b); if (k) swap(b, k); });
  swap(root.querySelector('#basketBtn'), 'basket');
  swap(root.querySelector('#questBtn'), 'quest');
  swap(root.querySelector('#festBtn'), 'fest');
}

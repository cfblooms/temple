// 英文版圖：圖上烤了中文字的幾張，另外生了英文字版，檔名 <原檔名>.en.webp（放在原圖旁邊）。
// 英文模式有 .en.webp 就用它，沒有（或繁中／簡體）一律用原圖。
import { lang } from './i18n.js';
const EN = import.meta.glob('./assets/**/*.en.webp', { eager: true, import: 'default' });
/** enArt('cai/hongbao', 原圖網址) → 英文模式回英文圖網址，否則回原圖網址 */
export const enArt = (path, fallback) => (lang === 'en' && EN[`./assets/${path}.en.webp`]) || fallback;

// 神明眨眼：平日背景上只疊一小塊「閉眼」的眼睛（Gemini 編輯同一尊神像再對齊剪下），每 5～9 秒眨一下
// 節慶背景構圖不同，不眨。新增一殿：放 assets/blink/<殿>.webp，下面填它在 720×1290 背景上的 [x, y, 寬, 高]
const IMGS = import.meta.glob('./assets/blink/*.webp', { eager: true, import: 'default' });
const POS = { main: [321, 568, 84, 40], ji: [323, 555, 81, 51], tg: [326, 582, 74, 37], ts: [318, 558, 91, 74], mu: [320, 491, 87, 29], zs: [321, 544, 83, 35], gg: [331, 569, 65, 38], gy: [338, 585, 52, 26], san: [332, 565, 66, 39], tudi: [334, 568, 59, 27], wen: [333, 574, 61, 28], yue: [318, 465, 81, 30], cai: [336, 581, 56, 25] };

export function initBlink(el) {
  let on = false, timer = 0;
  const shut = (ms) => { el.style.display = ''; setTimeout(() => { el.style.display = 'none'; }, ms); };
  const loop = () => {
    clearTimeout(timer);
    if (!on) return;
    timer = setTimeout(() => {
      if (on && !document.hidden) {
        shut(150);
        if (Math.random() < 0.25) setTimeout(() => on && shut(130), 300); // 偶爾連眨兩下
      }
      loop();
    }, 5000 + Math.random() * 4000);
  };
  return {
    // 換殿、換平日／節慶時呼叫；transform 要跟 #hallBg 一樣（有放大的殿）
    set(hall, festive, transform) {
      const src = IMGS[`./assets/blink/${hall}.webp`], p = POS[hall];
      on = !!(src && p && !festive);
      el.style.display = 'none';
      if (on) {
        new Image().src = src; // 先載好，眨眼時才不會閃白
        el.setAttribute('href', src);
        el.setAttribute('x', p[0] / 2); el.setAttribute('y', p[1] / 2);
        el.setAttribute('width', p[2] / 2); el.setAttribute('height', p[3] / 2);
        el.setAttribute('transform', transform || '');
      }
      loop();
    },
  };
}

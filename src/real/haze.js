// 煙和熱氣看得到：
//  - smokeVeil()：上香插進香爐時，一縷煙飄到鏡頭前，畫面短暫變朦朧（約 3 秒），只用 opacity / transform 動畫，手機跑得動。
//  - 金爐的熱氣：joss.js 的金爐 SVG 裡有一塊會微微扭動的「熱氣帶」（.heat-wave），這裡只負責開關。
// 設定裡關掉「煙與熱氣」或手機開了「減少動態效果」就都不做。
export function initHaze({ wrap, before, enabled, reduced }) {
  const on = () => enabled() && !reduced;
  const sync = () => document.body.classList.toggle('no-haze', !on());
  sync();
  function smokeVeil(strength = 1) {
    if (!on()) return;
    const v = document.createElement('div');
    v.className = 'rl-veil'; v.setAttribute('aria-hidden', 'true');
    v.style.setProperty('--k', String(Math.min(1.6, strength)));
    v.innerHTML = '<i></i><i></i><i></i>';
    wrap.insertBefore(v, before);
    setTimeout(() => v.remove(), 3600);
  }
  return { smokeVeil, sync };
}

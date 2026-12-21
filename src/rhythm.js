// 每天不一樣的小節奏（12-21 黏著度方案 G3 A＋B、R4 C）
//   今日小規則（G3 A）：每天抽一條「先做 A 再做 B」，照順序做完福氣幣 +12。動作本身不變，只是每天的順序不同。
//   晨鐘暮鼓（G3 B）：早上 5–9 點敲晨鐘、傍晚 16:30–20 點擊暮鼓（廟公自己敲的那段在 real/bells.js，這裡是玩家親手敲），各一天一次，福氣幣 +5。其他時間不出現。
//   虎爺今日心情（R4 C）：虎爺每天想要的不一樣（摸頭／餵魚乾），做到了心情大好，福氣幣 +8。
// 存檔：state.rule = { d, i, a, done }、state.bell = { d, m, e }、state.tmood = { d, done }
import { wallet } from './wallet.js';

const RULES = [
  ['greet', 'candle', '先向神明問安，再點燭'],
  ['incense', 'tiger', '上完香，去摸摸虎爺'],
  ['offer', 'draw', '先獻供，再抽籤'],
  ['npc', 'incense', '先跟一位香客聊聊，再上香'],
  ['candle', 'jiao', '點好燭，再擲筊問一件事'],
  ['greet', 'offer', '先問安，再獻上供品'],
];
const RULE_FU = 12, BELL_FU = 5, MOOD_FU = 8;
const WANTS = { pet: '被摸摸頭', feed: '吃一條小魚乾' };

export function createRhythm({ state, save, dayKey, toast, sfx, burst, wrap, say }) {
  const hash = (s) => { let h = 11; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  /* ---- 今日小規則 ---- */
  function rule() {
    if (state.rule?.d !== dayKey()) { state.rule = { d: dayKey(), i: hash('r' + dayKey()) % RULES.length, a: false, done: false }; save(); }
    const r = state.rule, [a, b, text] = RULES[r.i];
    return { a, b, text, done: r.done, step: r.a, fu: RULE_FU };
  }
  function hit(kind) {
    const r = rule();
    if (r.done) return;
    if (kind === r.a && !state.rule.a) { state.rule.a = true; save(); return; }
    if (kind === r.b && state.rule.a) {
      state.rule.done = true; save();
      wallet.earn(RULE_FU, '今日小規則');
      setTimeout(() => toast(`<b>今日小規則完成</b><br>${r.text}。福氣幣 +${RULE_FU}，明天換一條。`), 900);
    }
  }
  const ruleLine = () => { const r = rule(); return `今日小規則：${r.text}${r.done ? '（完成）' : r.step ? '（做到一半）' : `・福氣幣 +${RULE_FU}`}`; };

  /* ---- 晨鐘暮鼓 ---- */
  const slot = (d = new Date()) => { const m = d.getHours() * 60 + d.getMinutes(); return m >= 300 && m < 540 ? 'm' : m >= 990 && m < 1200 ? 'e' : ''; }; // 跟 real/bells.js 的廟公早晚課同一段（再放寬一點）
  let chip = null;
  function paintBell() {
    const s = slot(), b = state.bell?.d === dayKey() ? state.bell : null;
    const show = s && !(b && b[s]) && !wrap.classList.contains('festing');
    if (!show) { chip?.remove(); chip = null; return; }
    if (chip && chip.dataset.s === s) return;
    chip?.remove();
    chip = document.createElement('button'); chip.type = 'button'; chip.className = 'bell-chip'; chip.dataset.s = s;
    chip.innerHTML = s === 'm'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17c0-6 2-10 6-10s6 4 6 10z" fill="#D9A04A" stroke="#7A4A14" stroke-width="1.3"/><rect x="5" y="17" width="14" height="2.5" rx="1" fill="#7A4A14"/><circle cx="12" cy="21" r="1.6" fill="#7A4A14"/><path d="M12 4v3" stroke="#7A4A14" stroke-width="1.6"/></svg><span>敲晨鐘</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="8" rx="8" ry="3" fill="#F3DDB8" stroke="#7A2A10" stroke-width="1.3"/><path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" fill="#C2372B" stroke="#7A2A10" stroke-width="1.3"/></svg><span>擊暮鼓</span>';
    chip.addEventListener('click', () => ring(s));
    wrap.appendChild(chip);
  }
  function ring(s) {
    const b = (state.bell = state.bell?.d === dayKey() ? state.bell : { d: dayKey(), m: false, e: false });
    if (b[s]) return;
    b[s] = true; save();
    const snd = s === 'm' ? sfx?.bell : sfx?.drum;
    [0, 700, 1400].forEach((t) => setTimeout(() => snd?.(), t));
    sfx?.buzz?.([20, 60, 20]);
    chip?.classList.add('rung');
    burst?.('spark', 182, 300, 6);
    wallet.earn(BELL_FU, s === 'm' ? '晨鐘' : '暮鼓');
    say?.(s === 'm' ? '咚——咚——咚——晨鐘三響，一天開始了。福氣幣 +5。' : '咚、咚、咚——暮鼓響起，今天辛苦了。福氣幣 +5。', 'god');
    setTimeout(() => { chip?.remove(); chip = null; }, 1600);
  }

  /* ---- 虎爺今日心情 ---- */
  function mood() {
    if (state.tmood?.d !== dayKey()) { state.tmood = { d: dayKey(), done: false }; save(); }
    const want = hash('t' + dayKey()) % 2 ? 'pet' : 'feed';
    return { want, text: WANTS[want], done: state.tmood.done };
  }
  function tigerDid(kind) {
    const m = mood();
    if (m.done || kind !== m.want) return false;
    state.tmood.done = true; save();
    wallet.earn(MOOD_FU, '虎爺心情');
    setTimeout(() => toast(`<b>虎爺心情大好</b><br>今天牠就是想${m.text}！福氣幣 +${MOOD_FU}`), 1400);
    return true;
  }

  function boot() { paintBell(); setInterval(paintBell, 60000); }
  return { hit, rule, ruleLine, paintBell, boot, mood, tigerDid };
}

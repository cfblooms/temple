// 搖籤筒：玩家自己搖。手機搖一搖（devicemotion），或用手指在籤筒上左右搖；累積到 1 就跳出一支籤。
// iPhone 要在點按（使用者手勢）時才能要求動作感應權限，所以 askMotion() 要從按鈕的 click 裡呼叫。
let motionOk = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission !== 'function';
export const motionReady = () => motionOk;
export async function askMotion() {
  if (typeof DeviceMotionEvent === 'undefined') return false;
  if (typeof DeviceMotionEvent.requestPermission !== 'function') return (motionOk = true);
  try { motionOk = (await DeviceMotionEvent.requestPermission()) === 'granted'; } catch { motionOk = false; }
  return motionOk;
}

// el：籤筒（會跟著搖）；stage：接手指的區域；opts.onTick(energy 0~1, strong)
// 回傳 { done: Promise<boolean>, skip() }；沒搖完就關掉面板時 done 會是 false
// 手感（2026-12 調整）：以「來回」計次，不是累積拖曳距離。
//   手指：左右或上下來回，每換一次方向（擺幅 ≥ 12px）算一下；約 6 下就出籤。點一下籤筒也算一下。
//   搖手機：每一次明顯的甩動（加速度峰值）算一下，約 6 下（一秒多）出籤。
const SWING = 0.17, TAP = 0.17, JOLT = 0.17;
export function shakeInput({ el, stage, isOpen, onTick, need = 1 }) {
  let energy = 0, finished = false, resolve, tilt = 0;
  let p0 = null, last = null, dir = 0, swingFrom = 0, moved = 0, downAt = 0;
  let lastMag = null, lastJolt = 0, joltSign = 1, mTilt = false;
  const done = new Promise((r) => { resolve = r; });
  const stop = (ok) => {
    if (finished) return; finished = true;
    stage.removeEventListener('pointerdown', down); stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', cancel);
    removeEventListener('devicemotion', motion); clearInterval(poll);
    el.style.transition = 'transform .25s'; el.style.transform = '';
    resolve(ok);
  };
  const pose = (deg, ease) => {
    el.style.transition = ease ? 'transform .12s' : 'none';
    el.style.transform = `rotate(${Math.max(-14, Math.min(14, deg)).toFixed(1)}deg)`;
  };
  const add = (amt, strong) => {
    if (finished) return;
    energy = Math.min(need, energy + amt);
    onTick?.(energy / need, strong);
    if (energy >= need) stop(true);
  };
  function down(e) {
    p0 = last = { x: e.clientX, y: e.clientY }; dir = 0; swingFrom = 0; moved = 0; downAt = performance.now();
    try { stage.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!last) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    // 走得比較多的那個方向當主軸（左右搖、上下搖都可以）
    const d = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    last = { x: e.clientX, y: e.clientY }; moved += Math.abs(dx) + Math.abs(dy);
    tilt = Math.max(-14, Math.min(14, tilt + d * 0.5)); pose(tilt);
    if (Math.abs(d) < 1) return;
    const s = Math.sign(d);
    if (s === dir) { swingFrom += Math.abs(d); return; }
    // 換方向：剛剛那一擺夠大就算一下
    if (dir !== 0 && swingFrom >= 12) add(SWING, true);
    else if (dir !== 0) add(0.02, false);
    dir = s; swingFrom = Math.abs(d);
  }
  function up() {
    if (!last) return;
    // 只點一下（沒怎麼動）也算搖一下，給不方便拖的人
    if (moved < 10 && performance.now() - downAt < 450) {
      tilt = tilt > 0 ? -10 : 10; pose(tilt, true); add(TAP, true);
      setTimeout(() => { if (!finished && !last) { tilt = 0; pose(0, true); } }, 140);
    } else if (dir !== 0 && swingFrom >= 12) add(SWING * 0.6, true); // 最後那一擺也算
    last = null;
    if (!finished && moved >= 10) { tilt = 0; el.style.transition = 'transform .25s'; el.style.transform = ''; }
  }
  function cancel() { last = null; if (!finished) { tilt = 0; el.style.transition = 'transform .25s'; el.style.transform = ''; } }
  function motion(e) {
    const now = performance.now();
    const lin = e.acceleration;
    let m;
    if (lin && lin.x != null) m = Math.hypot(lin.x, lin.y, lin.z || 0);           // 去掉重力的加速度
    else {
      const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
      const g = Math.hypot(a.x, a.y, a.z || 0);
      m = lastMag === null ? 0 : Math.abs(g - lastMag) * 1.4; lastMag = g;          // 沒有就看變化量
    }
    if (m > 7 && now - lastJolt > 130) {
      lastJolt = now; joltSign = -joltSign;
      pose(joltSign * Math.min(14, 5 + m * 0.4), true); mTilt = true;
      add(JOLT, true);
    } else if (mTilt && now - lastJolt > 260 && !last) { mTilt = false; pose(0, true); }
  }
  stage.addEventListener('pointerdown', down); stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', cancel);
  if (motionOk) addEventListener('devicemotion', motion);
  const poll = setInterval(() => { if (!isOpen()) stop(false); }, 400);
  return { done, skip: () => stop(true) };
}

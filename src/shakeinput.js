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
export function shakeInput({ el, stage, isOpen, onTick, need = 1 }) {
  let energy = 0, finished = false, resolve, lastX = null, lastMag = null, lastEv = 0;
  const done = new Promise((r) => { resolve = r; });
  const stop = (ok) => {
    if (finished) return; finished = true;
    stage.removeEventListener('pointerdown', down); stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up);
    removeEventListener('devicemotion', motion); clearInterval(poll);
    el.style.transition = 'transform .25s'; el.style.transform = '';
    resolve(ok);
  };
  const add = (amt, tilt) => {
    if (finished) return;
    energy = Math.min(need, energy + amt);
    el.style.transition = 'none'; el.style.transform = `rotate(${Math.max(-12, Math.min(12, tilt)).toFixed(1)}deg)`;
    onTick?.(energy / need, amt > 0.005);
    if (energy >= need) stop(true);
  };
  function down(e) { lastX = e.clientX; try { stage.setPointerCapture(e.pointerId); } catch {} }
  function move(e) {
    if (lastX === null) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    add(Math.abs(dx) / 700, dx * 1.2);
  }
  function up() { lastX = null; if (!finished) { el.style.transition = 'transform .25s'; el.style.transform = ''; } }
  function motion(e) {
    const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
    const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (lastMag !== null) {
      const d = Math.abs(m - lastMag);
      if (d > 6) { add(Math.min(d, 30) * 0.0007, ((a.x || 0) / 9.8) * 12); lastEv = performance.now(); }
    }
    lastMag = m;
  }
  stage.addEventListener('pointerdown', down); stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  if (motionOk) addEventListener('devicemotion', motion);
  const poll = setInterval(() => { if (!isOpen()) stop(false); }, 400);
  return { done, skip: () => stop(true) };
}

// 轉場：從地圖進殿／攤位是「廟門關上再打開」，換殿是「一陣香煙」，回地圖是淡出。
// 動畫期間蓋一層透明罩，避免連點。系統設定「減少動態效果」時直接切換。
let el = null, busy = false, sfx = null;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initTransition(audio) {
  sfx = audio;
  el = document.createElement('div');
  el.className = 'trans'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="door l"><b></b></i><i class="door r"><b></b></i><i class="fog"></i>';
  (document.getElementById('app') || document.body).appendChild(el);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// kind: 'door' | 'smoke' | 'fade'
export async function go(kind, fn) {
  if (busy) return;
  if (!el || reduce()) { fn(); return; }
  busy = true;
  el.className = 'trans ' + kind; el.hidden = false;
  void el.offsetWidth; // 先畫出起始狀態
  el.classList.add('cover');
  if (kind === 'door') sfx?.door(true); else if (kind === 'smoke') sfx?.whoosh();
  await wait(kind === 'door' ? 300 : kind === 'smoke' ? 200 : 160);
  try { fn(); } catch (e) { console.error(e); }
  const scene = document.getElementById(kind === 'fade' ? 'mapView' : 'sceneWrap');
  scene?.classList.remove('scene-in'); void scene?.offsetWidth; scene?.classList.add('scene-in');
  await wait(kind === 'door' ? 140 : 40);
  el.classList.remove('cover'); el.classList.add('reveal');
  if (kind === 'door') sfx?.door(false);
  await wait(kind === 'door' ? 560 : 380);
  el.hidden = true; el.className = 'trans'; busy = false;
  scene?.classList.remove('scene-in');
}

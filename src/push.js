// 提醒推播（網頁推播，Android 直接可用；iPhone 要先「加入主畫面」，iOS 16.4 以上）。
// 要在 Cloudflare 設 VITE_VAPID_PUBLIC（公鑰）才會出現開關；伺服器端見 workers/push-cron/README.md。
const KEY = import.meta.env.VITE_VAPID_PUBLIC || '';
const b64 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
export const pushConfigured = () => !!KEY;
export const pushSupported = () => !!KEY && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export async function pushState() {
  if (!pushSupported()) return isIOS() && !isStandalone() ? 'need-install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try { const reg = await navigator.serviceWorker.ready; return (await reg.pushManager.getSubscription()) ? 'on' : 'off'; } catch { return 'off'; }
}
const prefs = (p) => ({ hour: Math.min(22, Math.max(6, +p?.hour || 8)), mode: p?.mode === 'daily' ? 'daily' : 'big' });
export async function enablePush(p) {
  const perm = await Notification.requestPermission(); if (perm !== 'granted') return 'denied';
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
  const r = await fetch('/api/push', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...sub.toJSON(), ...prefs(p) }) });
  if (!r.ok) { await sub.unsubscribe().catch(() => {}); return r.status === 503 ? 'no-server' : 'error'; }
  return 'on';
}
// 改提醒時間：同一個訂閱再送一次（伺服器照 endpoint 更新）
export async function savePushPrefs(p) {
  const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (!sub) return 'off';
  const r = await fetch('/api/push', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...sub.toJSON(), ...prefs(p) }) });
  return r.ok ? 'on' : 'error';
}
export async function disablePush() {
  const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
  if (sub) { await fetch('/api/push', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {}); await sub.unsubscribe().catch(() => {}); }
  return 'off';
}

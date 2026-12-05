// 晨鐘暮鼓：每天清晨 5:30–7:00、傍晚 16:30–18:00 在廟裡（殿內或廟埕），會聽到廟公敲鐘打鼓、做早晚課。
// 一個時段只會響一次，錯過就沒有。聲音在 audio.js（有錄音用錄音，沒有就合成）。
import { nowForLight } from './light.js';

const WIN = { am: [330, 420], pm: [990, 1080] };
export function bellWindow(d = nowForLight()) {
  const m = d.getHours() * 60 + d.getMinutes();
  for (const [k, [a, b]] of Object.entries(WIN)) if (m >= a && m < b) return k;
  return '';
}

export function initBells({ state, save, sfx, say, dayKey, inTemple, enabled }) {
  function check() {
    if (!enabled() || document.hidden || !inTemple()) return;
    const which = bellWindow(); if (!which) return;
    const key = `${dayKey()}|${which}`;
    if (state.bellHeard === key) return;
    const canHear = sfx.ready();
    if (!canHear && !state.muted) return; // 聲音還沒解鎖（手機要先碰一下螢幕），等一下再試
    state.bellHeard = key; save();
    if (canHear) sfx.bellsAndDrum(which);
    setTimeout(() => say(which === 'am'
      ? '噹——廟公在敲<b>晨鐘</b>，早課要開始了。這個時間來的人才聽得到。'
      : '咚咚咚——廟公在打<b>暮鼓</b>，晚課要開始了。一天辛苦了。'), 600);
  }
  setInterval(check, 20 * 1000);
  document.addEventListener('visibilitychange', () => setTimeout(check, 1500));
  addEventListener('pointerdown', () => setTimeout(check, 400), { capture: true });
  setTimeout(check, 4000);
  return { check };
}

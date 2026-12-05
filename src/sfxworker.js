// 在背景執行緒算聲音（鐘、磬、環境底這些長的），主畫面完全不卡。算好把取樣陣列直接轉交回去。
import { GEN, RATE, murmurVoice, murmurFinish, windBed, roomBed } from './sfxsynth.js';

function bed(which, lite) {
  const sr = 22050;
  if (which === 'room') return roomBed(sr, 1, 10);
  if (which === 'wind') return windBed(sr, 2, 14);
  const secs = 12, n = Math.floor((secs + 1.5) * sr), L = new Float32Array(n), R = new Float32Array(n);
  for (let v = 0; v < (lite ? 4 : 7); v++) murmurVoice(sr, 300 + v, secs, L, R);
  return murmurFinish(sr, secs, L, R);
}
self.onmessage = ({ data: { id, name, v, p, bed: which, lite } }) => {
  try {
    const r = which ? bed(which, lite) : GEN[name](RATE[name] || 44100, v, p);
    self.postMessage({ id, sr: r.sr, ch: r.ch }, r.ch.map((c) => c.buffer));
  } catch (e) { self.postMessage({ id, err: String(e) }); }
};

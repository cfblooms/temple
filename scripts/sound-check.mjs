// 把 src/sfxsynth.js 的每個合成音算成 WAV（44.1k/22.05k 原樣），給 scripts/sound-check.py 做頻譜檢查。
// 用法：node scripts/sound-check.mjs /tmp/snd
import { writeFileSync, mkdirSync } from 'node:fs';
import * as S from '../src/sfxsynth.js';
const out = process.argv[2] || 'sound-out'; mkdirSync(out, { recursive: true });
function wav(path, { sr, ch }) {
  const n = ch[0].length, c = ch.length, buf = Buffer.alloc(44 + n * c * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * c * 4, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(c, 22); buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * c * 4, 28); buf.writeUInt16LE(c * 4, 32); buf.writeUInt16LE(32, 34); buf.write('data', 36); buf.writeUInt32LE(n * c * 4, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) buf.writeFloatLE(ch[k][i], 44 + (i * c + k) * 4);
  writeFileSync(path, buf);
}
const times = {};
for (const [name, g] of Object.entries(S.GEN)) {
  const sr = S.RATE[name] || 44100, t = performance.now(), r = g(sr, 0);
  times[name] = +(performance.now() - t).toFixed(1); wav(`${out}/${name}.wav`, r);
}
let t = performance.now(); wav(`${out}/amb-wind.wav`, S.windBed(22050, 1)); times.wind = +(performance.now() - t).toFixed(1);
t = performance.now(); wav(`${out}/amb-room.wav`, S.roomBed(22050, 1)); times.room = +(performance.now() - t).toFixed(1);
t = performance.now();
{ const sr = 22050, secs = 12, n = Math.floor((secs + 1.5) * sr), L = new Float32Array(n), R = new Float32Array(n);
  for (let v = 0; v < 6; v++) S.murmurVoice(sr, 300 + v, secs, L, R);
  wav(`${out}/amb-murmur.wav`, S.murmurFinish(sr, secs, L, R)); }
times.murmur = +(performance.now() - t).toFixed(1);
t = performance.now(); wav(`${out}/reverb-ir.wav`, S.reverbIR()); times.ir = +(performance.now() - t).toFixed(1);
console.log(JSON.stringify(times));

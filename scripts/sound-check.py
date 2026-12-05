# 讀 scripts/sound-check.mjs 算出的 WAV，印出每個聲音的：峰值、削波、長度、能量重心、
# 400Hz 以上能量比例（手機小喇叭聽得到的部分）、2-5kHz 比例（刺耳區）、衰減時間、最強的幾個頻率峰。
# 用法：python3 scripts/sound-check.py /tmp/snd
import sys, glob, os, wave, struct
import numpy as np

def load(p):
    with open(p, 'rb') as f: d = f.read()
    c = struct.unpack('<H', d[22:24])[0]; sr = struct.unpack('<I', d[24:28])[0]
    x = np.frombuffer(d[44:], dtype='<f4').reshape(-1, c)
    return sr, x

def peaks(mag, freqs, k=6, lo=40):
    m = mag.copy(); m[freqs < lo] = 0; out = []
    for _ in range(k):
        i = int(np.argmax(m));
        if m[i] <= 0: break
        out.append(round(float(freqs[i]))); w = max(3, int(len(m) * 0.004)); m[max(0, i - w):i + w] = 0
    return sorted(out)

d = sys.argv[1] if len(sys.argv) > 1 else 'sound-out'
print(f"{'name':12}{'len':>6}{'peak':>6}{'clip':>5}{'cent':>7}{'>400':>6}{'2-5k':>6}{'T60':>6}  peaks(Hz)")
for p in sorted(glob.glob(os.path.join(d, '*.wav'))):
    sr, x = load(p); m = x.mean(axis=1); n = len(m)
    if not np.isfinite(x).all(): print(os.path.basename(p), 'NaN!'); continue
    pk = float(np.abs(x).max()); clip = int((np.abs(x) >= 0.999).sum())
    spec = np.abs(np.fft.rfft(m));  # 不加窗：衰減型聲音的頭最重要
    fr = np.fft.rfftfreq(n, 1 / sr); e = spec ** 2
    cent = float((fr * e).sum() / e.sum()); hi = float(e[fr > 400].sum() / e.sum()); harsh = float(e[(fr > 2000) & (fr < 5000)].sum() / e.sum())
    # 衰減：10ms 視窗的 RMS，從最大值掉 40dB 的時間 ×1.5 ≈ T60
    w = max(1, int(sr * 0.01)); rms = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, 'same') + 1e-20); db = 20 * np.log10(rms / rms.max())
    i0 = int(np.argmax(rms)); below = np.where(db[i0:] < -40)[0]; t60 = (below[0] / sr * 1.5) if len(below) else float('nan')
    print(f"{os.path.basename(p)[:-4]:12}{n / sr:6.2f}{pk:6.2f}{clip:5d}{cent:7.0f}{hi:6.2f}{harsh:6.2f}{t60:6.2f}  {peaks(spec, fr)}")

# ---- 音量平衡：套上 src/audio.js 的 GAIN 表後，每個聲音「最大聲的 0.1 秒」有多大聲 ----
# 耳機＝全頻；手機喇叭＝只算 400Hz 以上（小喇叭幾乎放不出更低的）。目標：同一類聲音落在差不多的範圍。
import re
src = open(os.path.join(os.path.dirname(__file__), '..', 'src', 'audio.js'), encoding='utf8').read()
body = re.search(r'const GAIN = \{(.*?)\};', src, re.S).group(1)
GAIN = {k: float(v) for k, v in re.findall(r'(\w+):\s*([\d.]+)', body)}
print(f"\n{'name':10}{'gain':>6}{'peak dB':>9}{'耳機 dB':>9}{'手機 dB':>9}")
for name, g in GAIN.items():
    p = os.path.join(d, name + '.wav')
    if not os.path.exists(p): continue
    sr, x = load(p); m = x.mean(axis=1) * g
    F = np.fft.rfft(m); fr = np.fft.rfftfreq(len(m), 1 / sr); F[fr < 400] = 0; ph = np.fft.irfft(F, len(m))
    w = int(sr * 0.1)
    def loud(y):
        e = np.convolve(y ** 2, np.ones(w) / w, 'valid') if len(y) > w else np.array([np.mean(y ** 2)])
        return 10 * np.log10(e.max() + 1e-12)
    print(f"{name:10}{g:6.2f}{20*np.log10(np.abs(m).max()):9.1f}{loud(m):9.1f}{loud(ph):9.1f}")

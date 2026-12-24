"""重新產生 public/fonts/hans/（簡體玩家才會載入的字型補包）。

簡體玩家的文字是繁轉簡後的字，原本的繁體字型（Huninn、Noto Serif TC）沒有那些簡體專用字。
這裡只替「簡體新出現的字」補字型，用同一個 font-family 名稱，瀏覽器會逐字挑到有的那個，
所以兩種字型混在同一句也不會破版；沒用簡體的玩家完全不會下載這個資料夾。
  - Huninn（圓體）沒有簡體 → 用 Noto Sans SC 補
  - Noto Serif TC 600/900 → 用 Noto Serif SC 補

新增文案後：先 `node scripts/i18n-extract.mjs`，再跑
    pip install fonttools brotli
    python3 scripts/build-fonts-hans.py
"""
import hashlib, os, pathlib, re, subprocess, tempfile, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'fonts' / 'hans'
FONTS = [('sans400', 'Huninn', 400, 'Noto+Sans+SC:wght@400'), ('serif600', 'Noto Serif TC', 600, 'Noto+Serif+SC:wght@600'), ('serif900', 'Noto Serif TC', 900, 'Noto+Serif+SC:wght@900')]

def ranges(chars):
    cps = sorted({ord(c) for c in chars}); out = []; a = b = cps[0]
    for c in cps[1:]:
        if c == b + 1: b = c
        else: out.append((a, b)); a = b = c
    out.append((a, b))
    return ','.join(f'U+{x:X}' if x == y else f'U+{x:X}-{y:X}' for x, y in out)

def main():
    lines = subprocess.run(['node', str(ROOT / 'scripts' / 'i18n-hans-chars.mjs')], check=True, capture_output=True, text=True).stdout.split('\n')
    boot, rest = lines[0], lines[1]
    # 第 0 包＝首屏字，其餘依常用度切 3 包
    n = len(rest); cuts = [0, 400, 1000, n]
    slices = [boot] + [rest[cuts[i]:cuts[i + 1]] for i in range(3)]
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.woff2'): old.unlink()
    css = []
    with tempfile.TemporaryDirectory() as tmp:
        for name, fam, w, q in FONTS:
            sheet = urllib.request.urlopen(f'https://fonts.googleapis.com/css2?family={q}').read().decode()
            url = re.findall(r'url\((https://[^)]+\.ttf)\)', sheet)[0]
            ttf = os.path.join(tmp, name + '.ttf'); urllib.request.urlretrieve(url, ttf)
            for i, chars in enumerate(slices):
                if not chars: continue
                tf = os.path.join(tmp, 't.txt'); open(tf, 'w', encoding='utf-8').write(chars)
                tmpw = os.path.join(tmp, 'o.woff2')
                subprocess.run(['pyftsubset', ttf, f'--text-file={tf}', '--flavor=woff2', '--layout-features=*', f'--output-file={tmpw}'], check=True)
                data = open(tmpw, 'rb').read(); fn = f'{name}-{i}.{hashlib.sha1(data).hexdigest()[:8]}.woff2'
                (OUT / fn).write_bytes(data)
                css.append(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(/fonts/hans/{fn}) format('woff2');unicode-range:{ranges(chars)}}}")
    (OUT / 'fonts.css').write_text('\n'.join(css), encoding='utf-8')
    print(f'{sum(len(s) for s in slices)} 個簡體專用字，{len(css)} 個字型檔')

if __name__ == '__main__':
    main()

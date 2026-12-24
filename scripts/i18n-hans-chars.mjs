// 印出「繁轉簡後新出現、繁體字型裡沒有」的字（依常用度排序、第一行是首屏字）。給 scripts/build-fonts-hans.py 用。
import { readFileSync } from 'node:fs';
import { Converter } from 'opencc-js/t2cn';
const conv = Converter({ from: 'twp', to: 'cn' });
const root = new URL('..', import.meta.url).pathname;
const dict = JSON.parse(readFileSync(root + 'src/i18n/en.json', 'utf8')); // 鍵＝全部要翻的中文句子
const html = readFileSync(root + 'index.html', 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
const have = new Set(Object.keys(dict).join('') + html);
const cnt = new Map();
for (const k of Object.keys(dict)) for (const c of conv(k)) if (c.charCodeAt(0) > 0x7f && !have.has(c)) cnt.set(c, (cnt.get(c) || 0) + 1);
const boot = new Set(conv(html));
const all = [...cnt].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
console.log(all.filter((c) => boot.has(c)).join(''));
console.log(all.filter((c) => !boot.has(c)).join(''));

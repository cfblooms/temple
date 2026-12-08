import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// 每殿都會用到的小道具圖：SW 安裝時先存進手機，切 App、網路不穩也不會變問號。
// 只放共用道具（約 0.3MB）；人物、神像、殿背景用到時經過 SW 自動存，不在第一次打開時多抓 2MB。
const CORE = /^(candle|candle-r|sticks|lighter|burner|furnace|jiao-flat|jiao-round|joss-sheet|joss-stack|tube|tube-front|qing|cakes|flowers|flowers-r|fruit|tea)-[\w-]{8}\.webp$/;

// build 完把這一版的檔名清單和版本號寫進 dist/sw.js
function swManifest() {
  let outDir = 'dist', files = [];
  return {
    name: 'sw-manifest',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    generateBundle(_, bundle) { files = Object.keys(bundle).filter((f) => f.startsWith('assets/')); },
    closeBundle() {
      const sw = resolve(outDir, 'sw.js');
      if (!existsSync(sw)) return;
      const all = files.map((f) => '/' + f).sort();
      const core = all.filter((f) => CORE.test(f.slice('/assets/'.length)));
      const version = Date.now().toString(36);
      const src = readFileSync(sw, 'utf8')
        .replace("const VERSION = 'dev';", `const VERSION = '${version}';`)
        .replace('const CORE = [];', `const CORE = ${JSON.stringify(core)};`)
        .replace('const ALL = [];', `const ALL = ${JSON.stringify(all)};`);
      writeFileSync(sw, src);
    },
  };
}

// 首屏加速（index.html 的 <!--BOOT--> 換成下面這些）：
// - 自架字型：public/fonts/fonts.css 直接內嵌（不用多等一個 CSS 檔），最常用那包 Huninn 先預載。
//   字型檔只含遊戲用到的字、切 5 包，畫面用到哪包才抓哪包（scripts/build-fonts.py 重建）。
// - 第一個畫面要用的殿背景：JS 還在下載時就先開始抓（記住上次停在哪一殿；第一次來是正殿）。
// 單檔試玩版（artifact）沒有 /fonts/，照舊用 Google Fonts。
const GOOGLE_FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&family=Noto+Serif+TC:wght@600;900&display=swap">`;
function bootHead(single) {
  return {
    name: 'boot-head',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (single) return html.replace('<!--BOOT-->', GOOGLE_FONTS);
        const css = readFileSync(resolve('public/fonts/fonts.css'), 'utf8').trim();
        const first = css.match(/url\((\/fonts\/huninn-0\.[\w]+\.woff2)\)/)?.[1];
        const bg = ctx.bundle ? '/' + Object.values(ctx.bundle).find((a) => a.type === 'asset' && /^assets\/hall-bg-[\w-]+\.webp$/.test(a.fileName))?.fileName : '/src/assets/hall-bg.webp';
        const boot = `<script>try{var u=localStorage.getItem('temple-boot-bg');if(!/^\\/assets\\/[\\w.-]+\\.webp$/.test(u||''))u=${JSON.stringify(bg)};var l=document.createElement('link');l.rel='preload';l.as='image';l.href=u;l.setAttribute('fetchpriority','high');document.head.appendChild(l);document.documentElement.style.setProperty('--boot-bg','url('+u+')')}catch(e){}</script>`;
        return html.replace('<!--BOOT-->', [first && `<link rel="preload" href="${first}" as="font" type="font/woff2" crossorigin>`, `<style>${css}</style>`, boot].filter(Boolean).join('\n'));
      },
    },
  };
}


// `npm run build`        -> dist/ for Cloudflare Pages (PWA, multi-file)
// `npm run build:single` -> dist-single/index.html, one self-contained file for quick sharing
export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [bootHead(true), viteSingleFile()] : [bootHead(false), swManifest()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));

import furnaceUrl from './assets/furnace.webp';
import sheetUrl from './assets/joss-sheet.webp';
import stackUrl from './assets/joss-stack.webp';

// 廟埕金爐：把金紙一張一張拖進爐口化掉。自成一格的小 SVG 場景，自己跑粒子。
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const paper = (id, x, y, r = 0, img = sheetUrl) => `<g id="${id}" transform="translate(${x} ${y}) rotate(${r})"><image href="${img}" x="-30" y="-30" width="60" height="61"/></g>`;

const flame = (x, h, w, d, cls) => `<path class="jf ${cls}" style="animation-delay:${d}s" d="M${x} 0 C${x + w} ${-h * .45} ${x + w * .4} ${-h * .8} ${x} ${-h} C${x - w * .4} ${-h * .8} ${x - w} ${-h * .45} ${x} 0 Z"/>`;

// sheet / stack 可以換成別的紙錢（例如補財庫的庫錢）
export const furnaceSvg = (sheet, stack) => { sheet = sheet || sheetUrl; stack = stack || stackUrl; return `
<svg viewBox="0 0 300 350" class="joss-svg" role="img" aria-label="廟埕金爐">
  <defs>
    <linearGradient id="foilG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3B8"/><stop offset=".5" stop-color="#F2C24E"/><stop offset="1" stop-color="#C98E22"/></linearGradient>
    <linearGradient id="brickG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2675A"/><stop offset="1" stop-color="#A9362E"/></linearGradient>
    <linearGradient id="roofJ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ED8C0"/><stop offset="1" stop-color="#3F9E86"/></linearGradient>
    <linearGradient id="goldJ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#F4C55A"/><stop offset="1" stop-color="#D49530"/></linearGradient>
    <radialGradient id="mouthG" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#FFE08A"/><stop offset=".35" stop-color="#FF7A2A"/><stop offset="1" stop-color="#3A0E08"/></radialGradient>
    <radialGradient id="heatG"><stop offset="0" stop-color="#FFB850" stop-opacity=".7"/><stop offset="1" stop-color="#FFB850" stop-opacity="0"/></radialGradient>
    <linearGradient id="jfG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE27A"/><stop offset=".6" stop-color="#FF8A2E"/><stop offset="1" stop-color="#E8452A"/></linearGradient>
    <filter id="jtoy" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#3A0E08" flood-opacity=".35"/></filter>
    <radialGradient id="hazeG" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="hazeMask" maskContentUnits="userSpaceOnUse"><rect x="84" y="92" width="132" height="128" fill="url(#hazeG)"/></mask>
    <clipPath id="mouthClip"><path d="M128 228 V200 Q150 176 172 200 V228 Z"/></clipPath>
  </defs>
  <rect width="300" height="350" rx="18" fill="#4A1E16"/>
  <ellipse cx="150" cy="318" rx="140" ry="22" fill="#2E120C"/>
  <circle id="heat" cx="150" cy="205" r="90" fill="url(#heatG)" opacity=".5"/>
  <!-- 金爐（Gemini 公仔圖），爐口在 (150, 205) -->
  <image href="${furnaceUrl}" x="40" y="8" width="220" height="280" filter="url(#jtoy)"/>
  <!-- 熱氣：爐口上方同一張圖的複本微微扭動，看起來像空氣被烤得晃（設定可關，見 real/haze.js） -->
  <g class="heat-haze" mask="url(#hazeMask)" pointer-events="none" aria-hidden="true">
    <g class="heat-wave"><image href="${furnaceUrl}" x="40" y="8" width="220" height="280"/></g>
    <g class="heat-wave b"><image href="${furnaceUrl}" x="40" y="8" width="220" height="280"/></g>
  </g>
  <g clip-path="url(#mouthClip)"><g id="fire" transform="translate(150 226)">
    ${flame(-12, 22, 9, 0, 'a')}${flame(10, 26, 9, -.2, 'b')}${flame(-1, 34, 12, -.35, 'c')}
  </g></g>
  <g id="burning"></g>
  <g id="embers" pointer-events="none"></g>
  <!-- 金紙疊 -->
  <g id="stack"><image href="${stack}" x="107" y="281" width="86" height="62" id="p3"/><g id="p2"></g><g id="p1"></g></g>
  <g id="jossTop" class="joss-top" role="button" tabindex="0" aria-label="拿一張金紙放進金爐">${paper('pTop', 150, 300, 0, sheet)}</g>
</svg>`; };
export const FURNACE_SVG = furnaceSvg();

export function bindJoss(root, { total = 5, lift = 46, onBurn, onDone }) { // lift：拿起來的紙浮在手指上方，不會被手指擋住
  const svg = root.querySelector('svg.joss-svg');
  const $ = (id) => svg.querySelector('#' + id);
  const top = $('jossTop'), embers = $('embers'), burning = $('burning'), fire = $('fire'), heat = $('heat');
  const MOUTH = { x: 150, y: 210 };
  const img = top.querySelector('image').getAttribute('href');
  let left = total, drag = null, flare = 0, parts = [], raf = 0, alive = true, flying = false;

  const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  const setTop = (x, y, r = 0) => top.setAttribute('transform', `translate(${x - 150} ${y - 300}) rotate(${r} 150 300)`);
  const paintStack = () => {
    $('p3').style.display = left > 1 ? '' : 'none';
    top.style.display = left > 0 ? '' : 'none';
  };

  function loop(now) {
    if (!alive) return;
    flare = Math.max(0, flare - 0.016 * 1.2);
    const s = 1 + flare * .7 + .04 * Math.sin(now / 90);
    fire.setAttribute('transform', `translate(150 226) scale(${(1 + flare * .25).toFixed(3)} ${s.toFixed(3)})`);
    heat.setAttribute('opacity', (.45 + flare * .5 + .05 * Math.sin(now / 200)).toFixed(3));
    if (Math.random() < .05 + flare * .5) spawn(1);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += .016;
      if (p.age > p.life) { p.el.remove(); parts.splice(i, 1); continue; }
      p.vx += Math.sin(now / 300 + p.seed) * .04; p.x += p.vx; p.y += p.vy;
      const k = p.age / p.life;
      p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
      p.el.setAttribute('opacity', (1 - k).toFixed(2));
    }
    raf = requestAnimationFrame(loop);
  }
  function spawn(n, ash) {
    if (reduce && parts.length > 6) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      const isAsh = ash && Math.random() < .4;
      el.setAttribute('r', isAsh ? (1.6 + Math.random() * 1.6).toFixed(1) : (1 + Math.random() * 1.8).toFixed(1));
      el.setAttribute('fill', isAsh ? '#7A6A60' : Math.random() < .5 ? '#FFD86B' : '#FF8A3A');
      embers.appendChild(el);
      parts.push({ el, x: 136 + Math.random() * 28, y: 200 + Math.random() * 18, vx: (Math.random() - .5) * 1.2, vy: -(1 + Math.random() * 1.8), age: 0, life: 1.2 + Math.random() * 1.4, seed: Math.random() * 9 });
    }
  }

  function burn(fromX, fromY, fromR) {
    if (left <= 0 || flying) return;
    flying = true; left--;
    // 飛進爐口的那張
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = paper('fly', 0, 0, 0, img);
    burning.appendChild(g);
    top.style.display = 'none';
    const t0 = performance.now(), dur = reduce ? 200 : 650;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) * (1 - k);
      const x = fromX + (MOUTH.x - fromX) * e, y = fromY + (MOUTH.y - fromY) * e - 30 * Math.sin(Math.PI * k);
      const sc = 1 - .7 * e, r = fromR + 40 * e;
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${sc.toFixed(3)})`);
      g.setAttribute('opacity', (1 - Math.max(0, (k - .7) / .3)).toFixed(2));
      if (k < 1) return requestAnimationFrame(step);
      g.remove(); flying = false;
      flare = 1; spawn(reduce ? 4 : 22, true);
      setTop(150, 300); paintStack();
      onBurn && onBurn(left);
      if (left === 0) onDone && onDone();
    };
    requestAnimationFrame(step);
  }

  top.addEventListener('pointerdown', (e) => {
    if (flying || left <= 0) return;
    e.preventDefault(); top.setPointerCapture(e.pointerId);
    const p = pt(e); drag = { x0: p.x, y0: p.y, moved: false, x: 150, y: 300 };
  });
  top.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pt(e);
    if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > 6) drag.moved = true;
    const up = drag.moved ? lift : 0;
    drag.x = 150 + p.x - drag.x0; drag.y = 300 + p.y - drag.y0 - up;
    setTop(drag.x, drag.y, (drag.x - 150) * .1);
  });
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null;
    // 點一下、或拖到爐子上方放手，都會送進爐口
    if (!d.moved || (Math.abs(d.x - MOUTH.x) < 70 && d.y < 250)) burn(d.x, d.y, (d.x - 150) * .1);
    else setTop(150, 300);
  };
  top.addEventListener('pointerup', end);
  top.addEventListener('pointercancel', end);
  top.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burn(150, 300, 0); } });

  paintStack();
  raf = requestAnimationFrame(loop);
  return () => { alive = false; cancelAnimationFrame(raf); };
}

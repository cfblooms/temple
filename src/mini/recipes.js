// 共用玩法積木：供桌任務（點單）、倒到刻度、畫圈、按住放手、描線、接東西、點點樂、翻牌、選擇、左右分類。
// 每個積木 (st, o, cfg, done)：畫在自己的圖層，玩完把圖層拿掉再 done(結果)。
import { clamp, rand, pick, place, shuffle, draggable, bubble, lines, esc, D, STAR, sign, setText } from './kit.js';

const layer = (st) => st.add('<g class="mini-layer"></g>');
const drop = (L, ms = 0) => L.remove();

/* ===================== 供桌任務：點單 → 挑對的東西拖給對的人 ===================== */
// cfg: targets[{id,x,y,r,svg}], asks[{t,text,ok:[key],bx,by,w}], pool[{k,name,svg,w,say?}], trayY, wrong(item,ask)->text
export function order(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  if (import.meta.env.DEV) window.__orderCfg = cfg;
  let misses = 0; const open = cfg.asks.map((a, i) => ({ ...a, i, ok: new Set(a.ok), done: false }));
  for (const t of cfg.targets) E(`<g transform="translate(${t.x} ${t.y})">${t.svg || ''}</g>`);
  if (cfg.hint) E(lines(cfg.hint, 180, cfg.hintY ?? 520));
  const bub = open.map((a) => { E(`<g id="ask${a.i}">${bubble(a.bx, a.by, a.text, { w: a.w || 170, tail: a.tail ?? 0 })}</g>`); return L.querySelector(`#ask${a.i}`); });
  const n = cfg.pool.length, gap = Math.min(80, 330 / n), x0 = 180 - gap * (n - 1) / 2, ty = cfg.trayY ?? 570;
  E(`<rect x="${x0 - gap / 2 - 6}" y="${ty - 40}" width="${gap * n + 12}" height="80" rx="16" fill="#5A3318" opacity=".55"/>`);
  const left = new Set();
  const spawn = (it, i) => {
    const item = { ...it, id: it.k, x: x0 + gap * i, y: ty, hit: gap * .55 }; left.add(item.k + i);
    item.svg = `<g transform="scale(${(it.w || 64) / 64})">${it.svg}</g>`;
    const g = draggable(st, item, {
      onStart() { st.zoom?.(180, 330, 300, 300); },
      onDrop(it2, x, y, el) {
        st.reset?.(300);
        for (const a of open) {
          if (a.done) continue; const t = cfg.targets[a.t] || cfg.targets[0];
          if (D([x, y], [t.x, t.y]) > (t.r || 70)) continue;
          if (a.ok.has(it2.k)) {
            a.done = true; el.remove(); bub[a.i].innerHTML = bubble(a.bx, a.by, '✔ ' + (a.thanks || '謝謝！'), { w: 110, tail: a.tail ?? 0 });
            st.burst('star', t.x, t.y - 20, 12); st.sfx.pop(); cfg.onOk?.(it2, a, t);
            // 還有別人要同一樣東西（例如兩匹馬都要草料）：托盤補一份新的，不然需求比道具多就永遠過不了
            if (open.some((q) => !q.done && q.ok.has(it2.k))) spawn(it, i);
            if (open.every((q) => q.done)) { st.later(500, () => { L.remove(); done({ misses }); }); }
            return true;
          }
        }
        const t0 = cfg.targets.find((t) => D([x, y], [t.x, t.y]) <= (t.r || 70));
        if (t0) { misses++; const a = open.find((q) => !q.done && (cfg.targets[q.t] || cfg.targets[0]) === t0) || open.find((q) => !q.done); const msg = cfg.wrong?.(it2, a) || '這個不對喔'; st.floatText(msg, t0.x, Math.max(90, t0.y - 70), '#FFD0B0'); st.say?.(msg, 'god'); st.sfx.pop(); }
        return false;
      },
    });
    L.appendChild(g);
  };
  cfg.pool.forEach(spawn);
  return L;
}

/* ===================== 倒到刻度 ===================== */
// cfg: x,y(杯底中心),cupW,cupH,itemSvg,itemHome[x,y],target(0~1),tol,rate,color,goal(文字),spill(true=太滿溢出)
export function pour(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const { x, y, cupW: W = 62, cupH: H = 70, color = '#C9822C' } = cfg, target = cfg.target ?? .7, tol = cfg.tol ?? .12, rate = cfg.rate ?? .38;
  E(`<g transform="translate(${x} ${y})"><clipPath id="pc${x}"><path d="M${-W / 2} ${-H} L${W / 2} ${-H} L${W / 2 - 6} 0 L${-W / 2 + 6} 0z"/></clipPath>
    <rect id="pf" x="${-W / 2}" y="0" width="${W}" height="0" fill="${color}" clip-path="url(#pc${x})" opacity=".9"/>
    <path d="M${-W / 2} ${-H} L${W / 2} ${-H} L${W / 2 - 6} 0 L${-W / 2 + 6} 0z" fill="#fff" fill-opacity=".18" stroke="#FFF4D8" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${-W / 2 - 10} ${-H * target} H${W / 2 + 10}" stroke="${STAR}" stroke-width="3" stroke-dasharray="5 4"/><text x="${W / 2 + 14}" y="${-H * target + 4}" font-size="12" font-weight="800" fill="${STAR}" stroke="#3A1A08" stroke-width="3" paint-order="stroke">${esc(cfg.goal || '剛剛好')}</text></g>`);
  const cupG = L.querySelector('g'); let cx = x; const fillEl = L.querySelector('#pf'); let fill = 0, pouring = false, tries = 0, finished = false;
  const paint = () => { const h = clamp(fill, 0, 1.2) * H; fillEl.setAttribute('y', -h); fillEl.setAttribute('height', h); };
  const item = { id: 'pour', x: cfg.itemHome[0], y: cfg.itemHome[1], svg: cfg.itemSvg, hit: 50 };
  let pos = [item.x, item.y], last = 0;
  const loop = (t) => {
    if (!st.alive || finished) return;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (cfg.wobble) { cx = x + cfg.wobble * Math.sin(t / 420); cupG.setAttribute('transform', `translate(${cx} ${y})`); }
    if (pouring) { fill += rate * dt; if (fill > 1.18) fill = 1.18; paint(); st.emit?.('spark', cx + rand(-3, 3), y - H - 6, { color, vx: 0, vy: 60, g: 200, life: .5, s0: .9, s1: .6 }); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const g = draggable(st, item, {
    onStart() { st.zoom?.(x, y - 60, 250, 300); },
    onMove(_, px, py) { const near = Math.abs(px - cx) < 46 && py < y - H - 4 && py > y - H - 150; const was = pouring; pouring = near; if (near && !was) st.sfx.pop(); g.firstElementChild?.nextSibling && 0; place(g, px, py, 1.08, near ? (cfg.tilt ?? 28) : 0); },
    onDrop() {
      pouring = false; st.reset?.(300);
      if (fill < .05) return false;
      tries++; const ok = Math.abs(fill - target) <= tol, over = fill > target + tol;
      if (ok || tries >= (cfg.maxTry ?? 3)) { finished = true; L.remove(); if (!ok) st.failed = true; done({ ok, fill, tries, over }); return true; }
      st.floatText(over ? '倒太多了，再來' : '還不夠，再來', x, y - H - 50, '#FFD0B0'); st.say?.(over ? (cfg.overSay || '倒太多溢出來了！') : (cfg.underSay || '還差一點，再多倒一些。'), 'temple');
      const f0 = fill; st.tween(450, (k) => { fill = f0 * (1 - k); paint(); });
      return false;
    },
  });
  L.appendChild(g); return L;
}

/* ===================== 手指畫圈（搓、捏、綁、轉）：手指繞著東西，不蓋在東西上 ===================== */
// cfg: cx,cy,turns,svg(中央物件),ring(畫一圈提示),onProgress(p0~1)
export function circle(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const { cx, cy, turns = 3, rMin = 28, rMax = 190 } = cfg;
  E(`${cfg.ring === false ? '' : `<ellipse cx="${cx}" cy="${cy}" rx="${(cfg.hint || 80)}" ry="${(cfg.hint || 80) * .55}" fill="none" stroke="${STAR}" stroke-width="2.5" stroke-dasharray="6 6" opacity=".7"/>`}<g id="cobj" transform="translate(${cx} ${cy})">${cfg.svg || ''}</g>${cfg.label ? lines(cfg.label, 180, cfg.ly ?? 560) : ''}`);
  const obj = L.querySelector('#cobj'); let last = null, acc = 0, fin = false, spin = 0;
  const off = st.touch({
    down(p) { last = Math.atan2(p.y - cy, p.x - cx); },
    move(p) {
      if (fin || last === null) return; const r = Math.hypot(p.x - cx, p.y - cy); if (r < rMin || r > rMax) { last = Math.atan2(p.y - cy, p.x - cx); return; }
      const a = Math.atan2(p.y - cy, p.x - cx); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a;
      acc += Math.abs(d); spin += d; const pr = clamp(acc / (turns * Math.PI * 2), 0, 1);
      obj.setAttribute('transform', `translate(${cx} ${cy}) rotate(${(cfg.rot ?? 0) * spin * 57.3}) scale(${1 + (cfg.grow ?? 0) * pr})`); cfg.onProgress?.(pr);
      if (Math.random() < .08) st.emit?.('spark', cx + rand(-20, 20), cy + rand(-10, 10), { life: .5 });
      if (pr >= 1) { fin = true; off(); st.sfx.chime?.(); st.later(300, () => { L.remove(); done({ turns }); }); }
    },
    up() { last = null; },
  });
  return L;
}

/* ===================== 按住放手：條在跑，放在綠區 ===================== */
// cfg: zone[a,b]（只當作「大概多寬」，每一輪位置都會重抽）, speed, pingpong, x,y,w, svg, label, rounds(要成功幾次，預設 2), maxTry(最多失誤幾次)
// 條的速度忽快忽慢；成功一次，綠區就變窄一點；全部成功才算 ok。失誤太多就結束，結果是 ok:false。
export function holdMeter(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const w = cfg.w || 240, x = cfg.x ?? 60, y = cfg.y ?? 520, base = cfg.zone ? (cfg.zone[1] - cfg.zone[0]) * .85 : .19, rounds = cfg.rounds ?? 3, maxMiss = cfg.maxTry ?? 5; // 12/20：綠區縮小一點、要成功 3 次，不再亂按就過
  let za = 0, zb = 0, round = 0, miss = 0, hits = 0;
  const newZone = () => { const zw = clamp(base * (round ? .72 : 1) * rand(.85, 1.1), .12, .34), c = rand(.3 + zw / 2, .9 - zw / 2); za = c - zw / 2; zb = c + zw / 2; };
  newZone();
  E(`${cfg.svg ? `<g transform="translate(${cfg.ox ?? 180} ${cfg.oy ?? 400})" id="hmobj"><g id="hmo">${cfg.svg}</g></g>` : ''}<rect x="${x}" y="${y}" width="${w}" height="16" rx="8" fill="#3A1A08" opacity=".7"/><rect id="hmz" x="${x + za * w}" y="${y}" width="${(zb - za) * w}" height="16" rx="6" fill="#6BCB77"/><rect id="hmf" x="${x}" y="${y}" width="0" height="16" rx="8" fill="#FFE29A" opacity=".9"/><g id="hmp">${Array.from({ length: rounds }, (_, i) => `<circle cx="${180 + (i - (rounds - 1) / 2) * 22}" cy="${y - 16}" r="7" fill="#3A1A08" opacity=".7" stroke="#FFE29A" stroke-width="2"/>`).join('')}</g>${lines(cfg.label || '按住，到綠色放手', 180, y + 40)}`);
  const f = L.querySelector('#hmf'), zEl = L.querySelector('#hmz'), pips = [...L.querySelectorAll('#hmp circle')], obj = L.querySelector('#hmo');
  let v = 0, down = false, dir = 1, last = 0, fin = false, tt = 0; const ph = rand(0, 6);
  const loop = (t) => { if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (down) { tt += dt; const sp = (cfg.speed ?? .5) * (1 + .55 * Math.sin(tt * 2.6 + ph)) * (1 + round * .18); v += dir * sp * dt; if (v >= 1) { v = 1; if (cfg.pingpong !== false) dir = -1; else { v = 0; } } if (v <= 0) { v = 0; dir = 1; } f.setAttribute('width', v * w); cfg.onTick?.(v, L); }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const off = st.touch({
    down() { down = true; v = 0; dir = 1; tt = 0; st.sfx.pop(); },
    up() {
      if (!down) return; down = false;
      const ok = v >= za && v <= zb;
      if (ok) {
        hits++; pips[round]?.setAttribute('fill', '#6BCB77'); st.sfx.chime?.(); st.floatText(hits >= rounds ? '成功！' : `${hits} / ${rounds}，再一次`, 180, y - 44, '#CFFFC9'); st.burst('star', x + v * w, y - 4, 8);
        cfg.onHit?.(hits, L); round++;
        if (hits >= rounds) { fin = true; off(); st.later(350, () => { L.remove(); done({ v, ok: true, tries: hits + miss, miss }); }); return; }
        newZone(); zEl.setAttribute('x', x + za * w); zEl.setAttribute('width', (zb - za) * w); f.setAttribute('width', 0); v = 0; return;
      }
      miss++;
      if (miss >= maxMiss) { fin = true; st.failed = true; off(); st.later(350, () => { L.remove(); done({ v, ok: false, tries: hits + miss, miss }); }); st.floatText('差一點，下次再來', 180, y - 44, '#FFD0B0'); return; }
      st.floatText(v < za ? '太早了' : '太晚了', 180, y - 44, '#FFD0B0'); cfg.onMiss?.(v, L, { za, zb, early: v < za }); f.setAttribute('width', 0); v = 0;
      obj?.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 });
    },
  });
  return L;
}

/* ===================== 沿點描線（毛筆、針）：筆浮在手指上方 ===================== */
// cfg: pts[[x,y]...], brushSvg(筆尖在原點), tol, color
export function trace(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const pts = cfg.pts, tol = cfg.tol ?? 24;
  E(`<path d="M${pts.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="${cfg.guide || '#FFFFFF'}" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" opacity=".7"/><path id="ink" d="" fill="none" stroke="${cfg.color || '#C8382E'}" stroke-width="${cfg.width || 6}" stroke-linecap="round" stroke-linejoin="round"/>${pts.map((p, i) => `<circle id="td${i}" cx="${p[0]}" cy="${p[1]}" r="${i === 0 ? 9 : 5}" fill="${i === 0 ? '#FFE29A' : '#fff'}" opacity="${i === 0 ? 1 : .6}"/>`).join('')}`);
  let idx = 0, path = `M${pts[0].join(' ')}`, fin = false; const wander = 0;
  const item = { id: 'brush', x: pts[0][0] + 10, y: Math.min(pts[0][1] + 95, 560), svg: cfg.brushSvg, hit: 60 };
  const g = draggable(st, item, {
    onMove(_, x, y) {
      if (fin) return; place(g, x, y, 1.2);
      while (idx < pts.length - 1 && D([x, y], pts[idx + 1]) < tol) {
        idx++; path += ` L${pts[idx].join(' ')}`; L.querySelector('#ink').setAttribute('d', path); L.querySelector(`#td${idx}`)?.setAttribute('fill', '#6BCB77');
        cfg.onStep?.(idx, pts.length);
      }
      if (idx >= pts.length - 1) { fin = true; st.sfx.chime?.(); g.remove(); st.later(250, () => { L.remove(); done({ miss: wander }); }); }
    },
    onDrop(_, x, y) { return false; },
  });
  L.appendChild(g); return L;
}

/* ===================== 接東西 ===================== */
// cfg: items[svg...], n, speed, basketSvg, by, need
export function catcher(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const by = cfg.by ?? 520; let bx = 180, caught = 0, bads = 0, dropped = 0, spawned = 0, fin = false, last = 0, since = 0; const falls = [];
  const basket = { id: 'bk', x: 180, y: by, svg: cfg.basketSvg, hit: 60 };
  const g = draggable(st, basket, { onMove(_, x) { bx = clamp(x, 40, 320); place(g, bx, by, 1); }, onDrop() { return true; } });
  L.appendChild(g); E(lines(cfg.label || '拖著籃子左右移動去接', 180, 612));
  const loop = (t) => {
    if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; since += dt;
    if (spawned < cfg.n && since > (cfg.gap ?? .9)) { since = 0; spawned++; const bad = cfg.bad?.(spawned); const el = st.add(`<g transform="translate(0 0)">${bad && cfg.badSvg ? cfg.badSvg : pick(cfg.items)}</g>`); L.appendChild(el); falls.push({ el, x: rand(50, 310), y: 60, v: (cfg.speed ?? 150) * rand(.85, 1.2), bad: !!cfg.bad?.(spawned) }); if (falls.at(-1).bad) el.setAttribute('data-bad', 1); }
    for (let i = falls.length - 1; i >= 0; i--) {
      const f = falls[i]; f.y += f.v * dt; place(f.el, f.x, f.y, 1, f.y * 1.2);
      if (f.y > by - 30 && f.y < by + 24 && Math.abs(f.x - bx) < 46) { if (f.bad) { bads++; st.floatText(cfg.badMsg || '哎呀！', f.x, by - 50, '#FFD0B0'); } else caught++; f.el.remove(); falls.splice(i, 1); st.burst('spark', f.x, by - 30, 6); st.sfx.pop(); cfg.onCatch?.(caught); }
      else if (f.y > 640) { dropped++; f.el.remove(); falls.splice(i, 1); }
    }
    if (spawned >= cfg.n && !falls.length) { fin = true; st.later(300, () => { L.remove(); done({ caught, dropped, bads, n: cfg.n }); }); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop); return L;
}

/* ===================== 點點樂：冒出來就點，會消失 ===================== */
// cfg: n, life(ms), gap(ms), area[x0,y0,x1,y1], svg(i)->string, decoy(i)->bool, decoySvg, label
export function tapRush(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  let hit = 0, bad = 0, missed = 0, i = 0, alive = 0; const [x0, y0, x1, y1] = cfg.area || [50, 200, 310, 480];
  E(`${lines(cfg.label || '冒出來就點牠', 180, 612)}${sign('rcnt', `0 / ${cfg.need ?? cfg.n}`, 150)}`);
  const spawn = () => {
    if (!st.alive) return; if (i >= cfg.n) { if (!alive) st.later(400, () => { L.remove(); done({ hit, bad, missed, n: cfg.n }); }); return; }
    const k = i++, dec = cfg.decoy?.(k) || false; alive++;
    const el = st.add(`<g class="fest-hit" data-nograb transform="translate(0 0)"><circle r="40" fill="#fff" opacity=".001"/>${dec ? cfg.decoySvg : cfg.svg(k)}</g>`); L.appendChild(el);
    const px = rand(x0, x1), py = rand(y0, y1); place(el, px, py, 0.1); let gone = false;
    const end = (good) => { if (gone) return; gone = true; alive--; if (good === true) { if (dec) { bad++; hit = Math.max(0, hit - 1); } else hit++; setText(st, 'rcnt', `${hit} / ${cfg.need ?? cfg.n}`); st.burst(dec ? 'smoke' : 'star', px, py, 8); st.sfx.pop(); if (dec) st.floatText(cfg.decoyMsg || '不是這個！', px, py - 30, '#FFD0B0'); } el.remove(); if (alive === 0 && i >= cfg.n) st.later(350, () => { L.remove(); done({ hit, bad, missed, n: cfg.n }); }); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); end(true); });
    st.tween(160, (_, e) => place(el, px, py, .1 + .9 * e));
    st.later(cfg.life ?? 1400, () => { if (!gone) { gone = true; alive--; if (!dec) missed++; el.remove(); if (i >= cfg.n && alive === 0) st.later(300, () => { L.remove(); done({ hit, bad, missed, n: cfg.n }); }); } });
    st.later(cfg.gap ?? 700, spawn);
  };
  spawn(); return L;
}

/* ===================== 選擇題：點對的 ===================== */
// cfg: q, opts[{k,label,svg,ok,hint}], y, hall
export function choose(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  let tries = 0; const t0 = performance.now(); const n = cfg.opts.length, gap = Math.min(96, 330 / n), x0 = 180 - gap * (n - 1) / 2, y = cfg.y ?? 540;
  E(bubble(180, cfg.qy ?? 200, cfg.q, { w: 250 }));
  cfg.opts.forEach((op, i) => {
    const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${x0 + gap * i} ${y})"><rect x="${-gap / 2 + 3}" y="-44" width="${gap - 6}" height="88" rx="14" fill="#FFF3D6" opacity=".9" stroke="#8A5A2B" stroke-width="2"/>${op.svg ? `<g transform="translate(0 -8)">${op.svg}</g>` : ''}<text y="${op.svg ? 36 : 6}" text-anchor="middle" font-size="${op.svg ? 12 : 14}" font-weight="800" fill="#4A2A14">${esc(op.label || '')}</text></g>`);
    L.appendChild(el);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 < 900) { st.floatText('先看看題目', 180, y - 70, '#FFF4D0'); return; } tries++; // 題目剛出現不到 1 秒的點擊不算，避免亂點就過
      if (op.ok) { st.burst('star', x0 + gap * i, y - 40, 12); st.sfx.chime?.(); op.say && st.say?.(op.say, 'god'); el.querySelector('rect').setAttribute('fill', '#BDF0BD'); st.later(600, () => { L.remove(); done({ tries, k: op.k, op }); }); }
      else { st.sfx.pop(); st.floatText(op.hint || '不是這個', x0 + gap * i, y - 60, '#FFD0B0'); op.say && st.say?.(op.say, 'temple'); el.querySelector('rect').setAttribute('fill', '#F4C4B4'); }
    });
  });
  return L;
}

/* ===================== 左右分類（也有兩顆按鈕） ===================== */
// cfg: cards[{svg,label,dir:'L'|'R'}], left, right, cy
export function sorter(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  let i = 0, miss = 0; const wrong = []; const cy = cfg.cy ?? 380;
  E(`<text x="40" y="${cy + 120}" class="fest-tip" fill="${STAR}" text-anchor="start">← ${esc(cfg.left)}</text><text x="320" y="${cy + 120}" class="fest-tip" fill="${STAR}" text-anchor="end">${esc(cfg.right)} →</text><g id="scard"></g>${sign('sc', `1 / ${cfg.cards.length}`, 130)}`);
  const holder = L.querySelector('#scard'); const show = () => { const c = cfg.cards[i]; holder.setAttribute('transform', `translate(180 ${cy})`); const lb = String(c.label || ''), two = !c.svg && lb.length > 14, cut = Math.ceil(lb.length / 2);
    holder.innerHTML = c.svg ? `<g>${c.svg}</g><text y="70" text-anchor="middle" class="fest-tip" font-size="17" font-weight="800">${esc(lb)}</text>`
      : `<rect x="-140" y="${two ? -40 : -26}" width="280" height="${two ? 80 : 52}" rx="12" fill="#FFF8E8" stroke="#8A5A2B" stroke-width="3"/>${(two ? [lb.slice(0, cut), lb.slice(cut)] : [lb]).map((t, k, a) => `<text y="${(a.length === 1 ? 6 : -6 + k * 24)}" text-anchor="middle" font-size="16" font-weight="800" fill="#4A2A14">${esc(t)}</text>`).join('')}`; setText(st, 'sc', `${i + 1} / ${cfg.cards.length}`); };
  const choose2 = (d) => {
    const c = cfg.cards[i]; if (!c) return;
    if (c.dir === d) { st.sfx.pop(); const fr = d === 'L' ? -260 : 260; st.tween(220, (k, e) => holder.setAttribute('transform', `translate(${180 + fr * e} ${cy}) rotate(${fr * e * .1})`), () => { i++; if (i >= cfg.cards.length) { st.buttons([]); L.remove(); done({ miss, wrong }); } else show(); }); }
    else { miss++; wrong.push(c); st.sfx.pop(); st.floatText(c.hint || '想一想，是另一邊', 180, cy - 90, '#FFD0B0'); st.tween(260, (k) => holder.setAttribute('transform', `translate(${180 + Math.sin(k * 24) * 8 * (1 - k)} ${cy})`)); }
  };
  show(); st.buttons([{ label: `← ${cfg.left}`, on: () => choose2('L') }, { label: `${cfg.right} →`, on: () => choose2('R') }]);
  let sx = 0;
  const off = st.touch({ down(p) { sx = p.x; }, up(p) { const dx = p.x - sx; if (Math.abs(dx) > 40) choose2(dx > 0 ? 'R' : 'L'); } });
  return L;
}

/* ===================== 翻牌找一對 ===================== */
export function matchPairs(st, o, cfg, done) {
  const L = layer(st); const E = (h) => L.insertAdjacentHTML('beforeend', h);
  const cards = shuffle(cfg.pairs.flatMap((s, k) => [{ s, k }, { s, k }])); const cols = 3, gw = 96, gh = 100, x0 = 180 - gw, y0 = 250;
  let open = [], found = 0, lock = false, flips = 0;
  cards.forEach((c, i) => {
    const px = x0 + (i % cols) * gw, py = y0 + Math.floor(i / cols) * gh;
    const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${px} ${py})"><rect x="-42" y="-44" width="84" height="88" rx="12" fill="#B8463A" stroke="#FFE29A" stroke-width="3"/><text y="12" text-anchor="middle" font-size="34" fill="#FFE29A" font-weight="900">福</text><g class="face" style="display:none"><rect x="-42" y="-44" width="84" height="88" rx="12" fill="#FFF3D6" stroke="#8A5A2B" stroke-width="3"/>${c.s}</g></g>`); L.appendChild(el); c.el = el;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (lock || c.up || c.gone) return; c.up = true; flips++; c.el.querySelector('.face').style.display = ''; st.sfx.pop(); open.push(c);
      if (open.length === 2) { lock = true; const [a, b] = open; open = []; if (a.k === b.k) { found++; a.gone = b.gone = true; st.burst('star', px, py, 8); st.later(400, () => { lock = false; if (found >= cfg.pairs.length) { L.remove(); done({ flips }); } }); } else st.later(700, () => { a.up = b.up = false; a.el.querySelector('.face').style.display = 'none'; b.el.querySelector('.face').style.display = 'none'; lock = false; }); } });
  });
  E(lines(cfg.label || '翻開兩張一樣的', 180, 612)); return L;
}

/* ===================== 小工具：依序跑好幾個步驟 ===================== */
export function chain(steps, end) {
  const res = []; let i = 0;
  const go = () => { if (i >= steps.length) return end(res); steps[i++]((r) => { res.push(r); go(); }); };
  go();
}

/* ===================== 擺到位（拖到各自的虛線框） ===================== */
// cfg: items[{svg,from:[x,y],to:[x,y],r}], slotSvg(虛線框), label
export function snap(st, o, cfg, done) {
  const L = layer(st); let left = cfg.items.length;
  for (const it of cfg.items) L.insertAdjacentHTML('beforeend', `<g transform="translate(${it.to[0]} ${it.to[1]})">${cfg.slot ? cfg.slot : `<circle r="${(it.r || 32)}" fill="none" stroke="${STAR}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".8"/>`}</g>`);
  cfg.items.forEach((it) => {
    const g = draggable(st, { id: 'sn', x: it.from[0], y: it.from[1], svg: it.svg, hit: it.hit || 46 }, {
      onDrop(_, x, y, el) { if (D([x, y], it.to) < (it.r || 36) + 14) { place(el, it.to[0], it.to[1], 1); el.style.pointerEvents = 'none'; st.sfx.pop(); st.burst('spark', it.to[0], it.to[1], 6); if (--left === 0) st.later(450, () => { L.remove(); done({}); }); return true; } return false; },
    });
    L.appendChild(g);
  });
  L.insertAdjacentHTML('beforeend', lines(cfg.label || '拖到虛線框裡', 180, 612)); return L;
}

/* ===================== 照順序點 ===================== */
export function tapSeq(st, o, cfg, done) {
  const L = layer(st); let next = 0; const n = cfg.items.length; const slots = shuffle(cfg.items.map((_, i) => i));
  cfg.items.forEach((it, i) => {
    const px = cfg.pos?.[slots[i]]?.[0] ?? (180 + (slots[i] - (n - 1) / 2) * 100), py = cfg.pos?.[slots[i]]?.[1] ?? 460;
    const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${px} ${py})"><circle r="42" fill="#FFF3D6" stroke="#8A5A2B" stroke-width="2.5" opacity=".95"/><g>${it.svg || ''}</g><text y="${it.svg ? 58 : 6}" text-anchor="middle" font-size="14" font-weight="800" fill="${it.svg ? '#FFF4D8' : '#4A2A14'}" ${it.svg ? 'stroke="#3A1A08" stroke-width="3" paint-order="stroke"' : ''}>${esc(it.label)}</text></g>`); L.appendChild(el);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (i === next) { next++; el.querySelector('circle').setAttribute('fill', '#BDF0BD'); st.sfx.pop(); st.burst('spark', px, py, 6); if (next >= n) st.later(450, () => { L.remove(); done({}); }); } else { st.floatText(cfg.hint || '順序不對喔', px, py - 60, '#FFD0B0'); st.sfx.pop(); } });
  });
  L.insertAdjacentHTML('beforeend', lines(cfg.label || '照順序一個一個點', 180, 612)); return L;
}

/* ===================== 搖一搖：手指左右快滑（或搖手機） ===================== */
export function shake(st, o, cfg, done) {
  const L = layer(st); const need = cfg.need ?? 8; let cnt = 0, lastX = null, dir = 0, travel = 0, fin = false;
  L.insertAdjacentHTML('beforeend', `<g id="shobj" transform="translate(${cfg.x ?? 180} ${cfg.y ?? 380})">${cfg.svg || ''}</g>${sign('shc', `0 / ${need}`, 150)}${lines(cfg.label || '手指左右快快滑，或搖一搖手機', 180, 566)}`);
  const obj = L.querySelector('#shobj'), end = () => { if (fin) return; fin = true; off(); removeEventListener('devicemotion', dm); st.sfx.chime?.(); st.later(350, () => { L.remove(); done({ cnt }); }); };
  const hit = () => { cnt++; setText(st, 'shc', `${cnt} / ${need}`); st.sfx.pop(); obj.setAttribute('transform', `translate(${(cfg.x ?? 180) + (cnt % 2 ? 8 : -8)} ${cfg.y ?? 380}) rotate(${cnt % 2 ? 6 : -6})`); cfg.onShake?.(cnt / need, obj); if (cnt >= need) end(); };
  const off = st.touch({ down(p) { lastX = p.x; dir = 0; travel = 0; }, move(p) { if (lastX == null) return; const dx = p.x - lastX; const d = Math.sign(dx); if (d && d !== dir) { if (Math.abs(travel) > 26 && dir) hit(); dir = d; travel = 0; } travel += dx; lastX = p.x; }, up() { lastX = null; } });
  let lastA = 0; const dm = (e) => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.abs(a.x || 0) + Math.abs(a.y || 0); if (m > 24 && performance.now() - lastA > 250) { lastA = performance.now(); hit(); } };
  addEventListener('devicemotion', dm); st.onCleanup?.(() => removeEventListener('devicemotion', dm));
  return L;
}

/* ===================== 擺動的目標，點一下停（紅點瞄準） ===================== */
// cfg: svg, dotY, w, speed, rounds, label
export function wobbleTap(st, o, cfg, done) {
  // 一共 3 下（cfg.rounds 可以更多）：一下比一下快、中間的命中範圍一下比一下窄，擺動的起點每次不同，手要抓節奏。
  const L = layer(st); const rounds = Math.max(3, cfg.rounds ?? 3); let r = 0; const scores = []; let t0 = performance.now(), fin = false, stopped = false;
  const win = (i) => Math.max(34, 74 - i * 14), amp = cfg.amp ?? 90, top = cfg.top ?? 250, bottom = cfg.bottom ?? 520;
  L.insertAdjacentHTML('beforeend', `<rect id="wbb" x="${180 - win(0)}" y="${top}" width="${win(0) * 2}" height="${bottom - top}" rx="10" fill="#6BCB77" opacity=".22"/><g id="wbo">${cfg.svg}</g><line x1="180" y1="${top}" x2="180" y2="${bottom}" stroke="${STAR}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".8"/>${sign('wbc', `1 / ${rounds}`, 150)}${lines(cfg.label || '對準中間時，點一下畫面', 180, 612)}`);
  const obj = L.querySelector('#wbo'), band = L.querySelector('#wbb'); let px = 180, ph = rand(0, 6);
  const spd = (i) => (cfg.speed ?? 1) * (1 + i * .28) * rand(.92, 1.1);
  let sp = spd(0);
  const loop = (t) => { if (!st.alive || fin) return; if (!stopped) { px = 180 + Math.sin(ph + (t - t0) / 1000 * 3 * sp) * amp; if (cfg.grow) { const k = 1 - Math.min(1, Math.abs(px - 180) / amp); place(obj, px, (cfg.oy ?? 0) + k * (cfg.arc ?? 0), 1 + k * cfg.grow); } else place(obj, px, 0, 1); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const off = st.touch({ up() {
    if (stopped) return; stopped = true;
    const w = win(r), sc = clamp(1 - Math.abs(px - 180) / w, 0, 1), hit = sc > .25; scores.push(sc); st.sfx.pop(); cfg.onTap?.(sc, px);
    st.floatText(sc > .8 ? '正中紅心！' : hit ? '差一點點' : '偏了', 180, 220, hit ? STAR : '#FFD0B0'); band.setAttribute('fill', hit ? '#6BCB77' : '#E0443E'); band.setAttribute('opacity', '.4');
    r++;
    if (r >= rounds) { fin = true; off(); st.later(750, () => { L.remove(); done({ scores, best: Math.max(...scores), avg: scores.reduce((a, b) => a + b, 0) / scores.length, hits: scores.filter((x) => x > .25).length }); }); }
    else st.later(750, () => { stopped = false; t0 = performance.now(); ph = rand(0, 6); sp = spd(r); setText(st, 'wbc', `${r + 1} / ${rounds}`); band.setAttribute('x', 180 - win(r)); band.setAttribute('width', win(r) * 2); band.setAttribute('fill', '#6BCB77'); band.setAttribute('opacity', '.22'); });
  } });
  return L;
}

/* ===================== 三個杯子猜哪個 ===================== */
export function shells(st, o, cfg, done) {
  const L = layer(st); const xs = [80, 180, 280], y = cfg.y ?? 430; let slot = [0, 1, 2], ball = Math.floor(Math.random() * 3), phase = 'show';
  const cups = xs.map((x, i) => { const g = st.add(`<g class="fest-hit" data-nograb transform="translate(${x} ${y})">${cfg.cup}</g>`); L.appendChild(g); return g; });
  const bg = st.add(`<g transform="translate(${xs[ball]} ${y + 30})">${cfg.ball}</g>`); L.appendChild(bg);
  const pos = (i) => xs[slot.indexOf(i)];
  L.insertAdjacentHTML('beforeend', lines('看好喔，酒在哪一個葫蘆？', 180, 612));
  const lift = (i, up) => place(cups[i], pos(i), y - (up ? 50 : 0));
  lift(ball, true);
  st.later(1100, () => { lift(ball, false); st.later(300, () => { bg.remove(); phase = 'swap'; let n = 0; const total = cfg.swaps ?? 6;
    const swap = () => { if (n++ >= total) { phase = 'pick'; return; } const a = Math.floor(Math.random() * 3); let b = (a + 1 + Math.floor(Math.random() * 2)) % 3; const sa = slot.indexOf(a), sb = slot.indexOf(b); [slot[sa], slot[sb]] = [slot[sb], slot[sa]]; const ta = pos(a), tb = pos(b); const fa = xs[sb], fb = xs[sa]; st.tween(cfg.ms ?? 380, (k, e) => { place(cups[a], fa + (ta - fa) * e, y); place(cups[b], fb + (tb - fb) * e, y); }, () => swap()); };
    swap(); }); });
  cups.forEach((c, i) => c.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (phase !== 'pick') return; phase = 'done'; lift(i, true); const ok = i === ball; const b2 = st.add(`<g transform="translate(${pos(ball)} ${y + 30})">${cfg.ball}</g>`); L.appendChild(b2); lift(ball, true); st.burst(ok ? 'star' : 'smoke', pos(i), y, 10); st.later(900, () => { L.remove(); done({ ok }); }); }));
  return L;
}

/* ===================== 夾娃娃：夾爪左右移，點一下放下 ===================== */
export function claw(st, o, cfg, done) {
  const L = layer(st); const prizes = cfg.prizes; const n = prizes.length, gap = 300 / n; let x = 40, dir = 1, fin = false, busy = false, last = 0;
  L.insertAdjacentHTML('beforeend', `<rect x="22" y="250" width="316" height="220" rx="14" fill="#1A2A44" opacity=".35" stroke="#FFE29A" stroke-width="3"/>${prizes.map((p, i) => `<g transform="translate(${50 + gap * i + gap / 2 - 20} 430)">${p.svg}</g>`).join('')}<g id="clw"><line id="cl" x1="0" y1="250" x2="0" y2="300" stroke="#C9C9D8" stroke-width="3"/><path d="M-14 300 q14 22 28 0" fill="none" stroke="#C9C9D8" stroke-width="5" stroke-linecap="round"/></g>${lines('爪子對準想要的，點一下放下去', 180, 612)}`);
  const cl = L.querySelector('#clw');
  const loop = (t) => { if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (!busy) { x += dir * 120 * dt; if (x > 320) dir = -1; if (x < 40) dir = 1; place(cl, x, 0); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const off = st.touch({ up() { if (busy || fin) return; busy = true; const k = prizes.map((_, i) => 50 + gap * i + gap / 2 - 20).map((px, i) => ({ i, d: Math.abs(px - x) })).sort((a, b) => a.d - b.d)[0]; const got = k.d < 30 ? prizes[k.i] : null; st.tween(500, (q, e) => cl.querySelector('#cl').setAttribute('y2', 300 + e * 120), () => { st.tween(450, (q, e) => cl.querySelector('#cl').setAttribute('y2', 420 - e * 120), () => { if (got) { fin = true; off(); st.burst('star', x, 430, 12); st.later(500, () => { L.remove(); done({ got }); }); } else { st.floatText('夾空了！再試', 180, 230, '#FFD0B0'); busy = false; } }); }); } });
  return L;
}

/* ===================== 擋風：手指放在旁邊，不蓋住燈 ===================== */
export function guard(st, o, cfg, done) {
  const L = layer(st); const { x, y } = cfg; const ZY = Math.min(556, Math.max(y + 110, 510)); /* 擋風區在地板上，不蓋住燈、蠟燭、人 */ let gusts = 0, blow = false, held = 0, need = cfg.hold ?? 2.2, fin = false, p = null, last = 0, hurt = 0;
  L.insertAdjacentHTML('beforeend', `<g id="gw" opacity="0"><path d="M0 ${y - 10} h120 m-10 -12 l12 12 -12 12" transform="translate(${x + 170} 0) scale(-1 1)" stroke="#CFE6FF" stroke-width="6" fill="none" stroke-linecap="round"/></g><rect id="gz" x="40" y="${ZY - 30}" width="280" height="60" rx="30" fill="#FFE29A" opacity=".3" stroke="#FFE29A" stroke-dasharray="6 5" stroke-width="3"/><text x="180" y="${ZY + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="#FFF3C0" stroke="#5A3A10" stroke-width="4" paint-order="stroke">手放這裡擋風</text>${lines(cfg.label || '風來了，手放在下面的框裡擋風', 180, 612)}<g id="gf" transform="translate(${x} ${y})">${cfg.svg}</g>`);
  const gw = L.querySelector('#gw'), gf = L.querySelector('#gf'), gz = L.querySelector('#gz');
  const inZ = () => p && p.x > 30 && p.x < 330 && p.y > ZY - 40 && p.y < ZY + 40;
  const off = st.touch({ down(q) { p = q; }, move(q) { p = q; }, up() { p = null; } });
  const nextGust = () => { if (fin) return; st.later(1000 + rand(0, 800), () => { blow = true; held = 0; gw.setAttribute('opacity', 1); gz.setAttribute('opacity', .8); st.sfx.pop(); st.later(cfg.dur ?? 2600, () => { if (fin) return; blow = false; gw.setAttribute('opacity', 0); gz.setAttribute('opacity', .35); gusts++; if (gusts >= (cfg.gusts ?? 3)) { fin = true; off(); st.later(400, () => { L.remove(); done({ hurt }); }); } else nextGust(); }); }); };
  nextGust();
  const loop = (t) => { if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (blow) { if (inZ()) held += dt; else { hurt += dt; place(gf, x + rand(-3, 3), y, 1 - Math.min(.35, hurt * .08)); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return L;
}

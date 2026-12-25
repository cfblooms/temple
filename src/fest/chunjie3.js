// 春節初一～初五：每天「A 固定＋B、C 跟原本的關隨機一起出現」（Sheara 2026-12-09 選的）。
// 每次玩都不一樣：抽到哪幾關、關內的障礙／題目／位置都是隨機，而且盡量不跟上一次同一組。
//  初一：碎碎平安／抓偷排小孩（隨機）→ A 搶頭香衝刺 → 插香（games-1 原本的搶頭香）
//  初二：塞紅包給外婆 → A 紅包猜猜在哪 → 隨機 1～2 關（包紅包／親戚問／國道塞車／打心臟病）
//  初三：婉拒邀約／熄燈巡房（隨機）→ 蓋被關燈（games-1 原本）→ A 老鼠娶親
//  初四：A 天庭入境櫃台 → 隨機 1～2 關（燈籠／猜供品／追垃圾車／冰箱塞剩菜）→ 灶君成績單
//  初五：掃窮氣／收假症候群（隨機）→ 點鞭炮 → 接金幣 → 推鐵捲門＋A 開市第一位客人 → 舞獅採青（隨機）
import { hasArt, artUrl, art, clamp, rand, pick, place } from './core.js';
import { playItem, withExtras } from '../mini/index.js';
import { draggable as mDrag, mi as mMi, blob as mBlob, miniUrl } from '../mini/kit.js';
import { bg, T, pill, setPill, bubble, env, chain } from './chunjie2.js';
import mazuUrl from '../assets/gods/mazu.webp';
import caishenUrl from '../assets/gods/caishen.webp';
import tudiUrl from '../assets/gods/tudigong.webp';
import guangongUrl from '../assets/gods/guangong.webp';
import guanyinUrl from '../assets/gods/guanyin.webp';
import wenchangUrl from '../assets/gods/wenchang.webp';
import tigerSleepUrl from '../assets/tiger-sleep.webp';
import burnerUrl from '../assets/burner.webp';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { /* 無痕模式 */ } return ''; };
const head = (o, id) => o.chars.byId(id)?.head;
const headImg = (o, id, w, x = 0, y = 0) => { const h = head(o, id); return h ? `<image href="${h}" x="${x - w / 2}" y="${y - w * 1.19 / 2}" width="${w}" height="${w * 1.19}" preserveAspectRatio="xMidYMid meet"/>` : `<circle cx="${x}" cy="${y}" r="${w / 2}" fill="#F2C9A0"/>`; };

/** 從「其他關」池裡隨機抽 1～2 個，盡量不跟上一次同一組。pool = [[id, fn], ...]；回傳 [[id, fn]...]（照池子順序） */
export function pickX(key, pool) {
  if (import.meta.env.DEV && window.__cjForce?.[key]) return pool.filter((x) => window.__cjForce[key].includes(x[0])); // 測試用：指定要玩哪幾關
  const last = LS('cj3-' + key);
  let ch = [];
  for (let t = 0; t < 8; t++) {
    const k = pool.length < 2 ? 1 : Math.random() < .5 ? 1 : 2;
    ch = shuffle(pool).slice(0, k).sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
    if (ch.map((x) => x[0]).join() !== last) break;
  }
  LS('cj3-' + key, ch.map((x) => x[0]).join());
  return ch;
}
// 舊的整支遊戲（games-1 的 touxiang / sleepIn / kaigong）包成一關：結束時改成呼叫 c.go()，說明文字存起來
const legacy = (fn, extra) => (st, o, c) => { const sub = { ...o, done: (m) => { o.legacyMsg = m; c.go(); } }; fn(st, sub, c, extra); };

/* ====================== 共用：左右閃躲衝刺（初一搶頭香、初二國道） ====================== */
function dodge(st, o, c, cfg) {
  const LANES = cfg.lanes || [70, 180, 290], PY = 548;
  let px = 180, tx = 180, prog = 0, stun = 0, hits = 0, assist = false, wave = 0, scroll = 0;
  const obs = [];
  st.set(`${cfg.bgSvg}<g id="scr"></g><g id="ob"></g>
    ${pill('pg', 180, 134, 230, cfg.pillText(0))}
    <g id="pl">${cfg.player(o)}</g>${cfg.top || ''}`);
  const ob = st.$('#ob'), pl = st.$('#pl'), scr = st.$('#scr');
  if (cfg.stripes) scr.innerHTML = cfg.stripes;
  st.say(cfg.say, 'temple');
  c.touch({ down: (p) => { tx = clamp(p.x, 40, 320); assist = false; }, move: (p) => { tx = clamp(p.x, 40, 320); } });
  st.buttons([{ label: '幫我衝', on: () => { assist = true; } }]);
  const spawnWave = () => {
    const n = Math.random() < .35 ? 2 : 1, lanes = shuffle(LANES.map((_, i) => i)).slice(0, n);
    lanes.forEach((li) => {
      const k = cfg.make(); const g = st.add(`<g>${k.svg}</g>`); ob.appendChild(g);
      obs.push({ g, x: LANES[li] + rand(-14, 14), y: -60, w: k.w, h: k.h });
    });
    if (wave++ === 3 && cfg.line) st.say(pick(cfg.line), 'temple');
  };
  let acc = 0.4;
  c.loop(33, (dt) => {
    acc -= dt; if (acc <= 0 && prog < .93) { acc = rand(.75, 1.05); spawnWave(); }
    const sp = cfg.speed * (stun > 0 ? .35 : 1);
    if (stun > 0) stun -= dt; else prog = Math.min(1, prog + dt / cfg.secs);
    if (assist) { // 自動閃：挑最近的、前方沒障礙的車道
      const ok = LANES.filter((lx) => !obs.some((b) => Math.abs(b.x - lx) < 46 && b.y > 330 && b.y < 600)); tx = (ok.length ? ok.sort((a, b) => Math.abs(a - px) - Math.abs(b - px))[0] : px);
    }
    px += (tx - px) * Math.min(1, dt * 10); place(pl, px, PY + (stun > 0 ? Math.sin(performance.now() / 40) * 3 : 0));
    scroll = (scroll + sp * dt) % 44; if (cfg.scrollEl) st.$('#scr')?.setAttribute('transform', `translate(0 ${scroll.toFixed(1)})`);
    for (let i = obs.length - 1; i >= 0; i--) {
      const b = obs[i]; b.y += sp * dt; place(b.g, b.x, b.y);
      if (stun <= 0 && Math.abs(b.x - px) < b.w / 2 + 16 && Math.abs(b.y - PY) < b.h / 2 + 22) { stun = .9; hits++; st.sfx.knock(); st.floatText(pick(cfg.hitText), px, PY - 60, '#FFD0B0'); b.g.remove(); obs.splice(i, 1); continue; }
      if (b.y > 700) { b.g.remove(); obs.splice(i, 1); }
    }
    setPill(st, 'pg', cfg.pillText(prog));
    if (prog >= 1) { c.on = false; st.buttons([]); st.sfx.chime(); st.burst('star', px, PY - 40, 16); st.floatText(cfg.win(hits), 180, 260, '#FFE08A'); o.dodgeHits = hits; st.later(1500, c.go); return false; }
  });
}

/* ====================== 初一 ====================== */
// B：小姪子在客廳亂跑，碗盤飛起來——用紅盤子接，破了就喊「碎碎平安」
function bowls(st, o, c) {
  const N = 9; let tx = 180, bx = 180, t = 0, spawned = 0, caught = 0, broken = 0, acc = .6, id = 0, assist = false;
  const items = [];
  st.set(`${bg('chunjie-home')}<g id="its"></g>${pill('bp', 180, 134, 240, '接住 0 / 9　碎 0')}
    <g id="kidr">${headImg(o, 'kid', 62)}<path d="M-22 40 h44" stroke="#7A4A2A" stroke-width="3" opacity=".0"/></g>
    <g id="tray">${hasArt('cj-tray') ? art('cj-tray', 124, 61, '') : '<ellipse rx="54" ry="13" fill="#C8302A" stroke="#7A1410" stroke-width="3"/><ellipse rx="42" ry="7" cy="-2" fill="#E0504A"/>'}</g>`);
  const its = st.$('#its'), tray = st.$('#tray'), kid = st.$('#kidr');
  st.say('小姪子在客廳亂跑，撞到桌子，碗盤飛起來！<b>左右滑</b>用紅盤子接住。真的破了就喊「碎碎平安」，過年不能罵人。', 'temple');
  c.touch({ down: (p) => { tx = clamp(p.x, 50, 310); assist = false; }, move: (p) => { tx = clamp(p.x, 50, 310); } });
  st.buttons([{ label: '幫我接', on: () => { assist = true; } }]);
  const sp = rand(1.1, 1.5);
  c.loop(33, (dt) => {
    t += dt; acc -= dt;
    const kx = 180 + Math.sin(t * sp) * 130; place(kid, kx, 200 + Math.abs(Math.sin(t * 6)) * -8);
    if (acc <= 0 && spawned < N) { acc = rand(.9, 1.25); spawned++; const g = st.add(`<g>${hasArt('cj-bowl') ? art('cj-bowl', 40, 34, '') : '<path d="M-18 -4 Q0 26 18 -4Z" fill="#fff" stroke="#1A4A8A" stroke-width="3"/><path d="M-12 4 H12" stroke="#1A4A8A" stroke-width="2"/>'}</g>`); its.appendChild(g); items.push({ g, x: kx, y: 230, vx: rand(-40, 40), vy: -60, r: rand(-3, 3) }); }
    if (assist) { const f = items.sort((a, b) => b.y - a.y)[0]; if (f) tx = clamp(f.x, 50, 310); }
    bx += (tx - bx) * Math.min(1, dt * 12); place(tray, bx, 572);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.vy += 300 * dt; it.x += it.vx * dt; it.y += it.vy * dt; if (it.x < 16 || it.x > 344) it.vx *= -1;
      place(it.g, it.x, it.y, 1.3, (t * it.r * 60) % 360);
      if (it.vy > 0 && it.y > 548 && it.y < 590 && Math.abs(it.x - bx) < 56) { caught++; st.sfx.pop(); it.g.remove(); items.splice(i, 1); setPill(st, 'bp', `接住 ${caught} / ${N}　碎 ${broken}`); continue; }
      if (it.y > 640) { broken++; st.sfx.knock(); st.floatText('碎碎平安！', it.x, 560, '#FFE08A'); if (hasArt('cj-shards')) { const sh = st.add(`<g>${art('cj-shards', 56, 25, '')}</g>`); its.appendChild(sh); place(sh, clamp(it.x, 30, 330), 624); st.later(1400, () => sh.remove()); } it.g.remove(); items.splice(i, 1); setPill(st, 'bp', `接住 ${caught} / ${N}　碎 ${broken}`); }
    }
    if (spawned >= N && !items.length) { c.on = false; st.buttons([]); st.sfx.chime(); st.floatText(broken ? `碎 ${broken} 個，歲歲平安！` : '一個都沒破！', 180, 300, '#FFE08A'); st.burst('heart', 180, 300, 10); st.later(1500, c.go); return false; }
  });
}

// C：一群小孩排隊拜年領紅包，有人換帽子、戴墨鏡又來排一次
function queue(st, o, c) {
  const IDS = ['kid', 'student', 'junior', 'hoodie', 'taimei', 'shorthair'].filter((id) => head(o, id));
  const N = 8; let i = 0, right = 0, left = 5, locked = false;
  const seq = []; const seen = [];
  for (let k = 0; k < N; k++) {
    const rep = seen.length >= 2 && Math.random() < .4, fresh = IDS.filter((x) => !seen.includes(x));
    const id = rep || !fresh.length ? pick(seen) : pick(fresh);
    seq.push({ id, rep: seen.includes(id), acc: pick(['hat', 'shades', 'mask', 'bow']) }); if (!seen.includes(id)) seen.push(id);
  }
  const ACC = { hat: '<path d="M-30 -22 Q0 -60 30 -22Z" fill="#2A6AC8" stroke="#123" stroke-width="2"/><rect x="-34" y="-24" width="68" height="8" rx="4" fill="#1A4A98"/>', shades: '<rect x="-30" y="-12" width="26" height="16" rx="6" fill="#111"/><rect x="4" y="-12" width="26" height="16" rx="6" fill="#111"/><path d="M-4 -6 H4" stroke="#111" stroke-width="3"/>', mask: '<path d="M-28 6 Q0 40 28 6 L24 -4 H-24Z" fill="#F4F4F4" stroke="#999" stroke-width="2"/>', bow: '<path d="M-10 -34 L-36 -46 L-36 -24Z M10 -34 L36 -46 L36 -24Z" fill="#E0443E"/><circle cx="0" cy="-34" r="7" fill="#C8302A"/>' };
  st.set(`${bg('chunjie-home')}${pill('qp', 180, 134, 250, '拜年排隊　紅包剩 5 包')}<g id="vis" transform="translate(180 330)"></g><g id="bb"></g>
    ${[0, 1, 2, 3, 4].map((k) => `<g transform="translate(${50 + k * 65} 590)">${env(.8)}</g>`).join('')}`);
  st.say('一群小孩排隊來拜年領紅包！但有人<b>換頂帽子、戴墨鏡，又來排第二次</b>。新朋友就<b>把紅包拖給他</b>，認出偷排的就<b>點他的臉</b>。', 'temple');
  const show = () => {
    if (i >= N) { st.buttons([]); st.sfx.chime(); st.floatText(`答對 ${right} / ${N}`, 180, 260, '#FFE08A'); st.burst('star', 180, 330, 14); return st.later(1500, c.go); }
    const v = seq[i]; locked = false;
    st.$('#vis').innerHTML = `${headImg(o, v.id, 150)}${v.rep ? `<g transform="translate(0 -8)">${ACC[v.acc]}</g>` : ''}`;
    st.$('#bb').innerHTML = bubble('bq', 180, 220, 230, 40, [pick(['恭喜發財，紅包拿來～', '新年快樂！', '阿姨新年好！'])], 14);
    st.progress(i, N);
    st.buttons([{ label: '幫我給紅包', on: () => ans(false) }, { label: '幫我說他來過了', on: () => ans(true) }]);
    st.$('#envDrag')?.setAttribute('transform', `translate(${ENV0[0]} ${ENV0[1]})`);
  };
  // 真的動手：把紅包拖到小孩身上＝給紅包；覺得他偷排第二次，直接點他的臉＝「他來過了」
  const ENV0 = [180, 560]; let drag = false, down0 = null;
  st.add(`<g id="envDrag" transform="translate(${ENV0[0]} ${ENV0[1]})"><circle r="40" fill="#fff" opacity=".001"/>${env(1)}</g>`);
  st.add(T(180, 528, '拖紅包給小孩；覺得他偷排第二次，點一下他的臉', 12.5, '#FFF4D8', '#4A1A0A'));
  c.touch({
    down(q) { if (locked) return; if (Math.hypot(q.x - ENV0[0], q.y - ENV0[1]) < 50) drag = true; else if (Math.abs(q.x - 180) < 90 && q.y > 240 && q.y < 420) down0 = q; },
    move(q) { if (drag) place(st.$('#envDrag'), q.x, q.y - st.lift() * .9, 1.12); },
    up(q) {
      if (drag) { drag = false; const y = q.y - st.lift() * .9; if (!locked && Math.abs(q.x - 180) < 100 && y > 230 && y < 430) { st.$('#envDrag').setAttribute('transform', 'translate(180 700)'); ans(false); } else place(st.$('#envDrag'), ENV0[0], ENV0[1], 1); return; }
      if (down0 && !locked && Math.hypot(q.x - down0.x, q.y - down0.y) < 14) ans(true);
      down0 = null;
    },
  });
  const ans = (said) => {
    if (locked) return; locked = true; const v = seq[i]; const ok = said === v.rep;
    if (ok) { right++; st.sfx.chime(); st.floatText(v.rep ? '抓到了！' : '紅包給你！', 180, 260, '#FFE08A'); } else { st.sfx.knock(); st.floatText(v.rep ? '他剛剛才領過！' : '冤枉人家了…', 180, 260, '#FFB0A0'); }
    if (!said) { left = Math.max(0, left - 1); setPill(st, 'qp', `拜年排隊　紅包剩 ${left} 包`); }
    i++; st.later(900, show);
  };
  show();
}

// A：搶頭香衝刺——左右滑鑽過人群，跳過阿嬤的拐杖
function rush(st, o, c) {
  const RUNNERS = ['pilgrim', 'farmer', 'pilgrim2'].filter((id) => hasArt('cj-run-' + id)); // 有全身跑步圖的香客，優先當人群（衣帽有字的大叔不翻）
  const CROWD = ['agong', 'ama', 'miaokou', 'worker', 'bajiu'].filter((id) => head(o, id));
  const me = o.chars.me?.()?.id || 'shades';
  dodge(st, o, c, {
    bgSvg: `${bg('chunjie', '#F2C9A0', '#D8986A', .05)}<g transform="translate(180 120)"><image href="${burnerUrl}" x="-80" y="-60" width="160" height="117"/></g>`,
    secs: 9, speed: 230,
    pillText: (p) => `衝向香爐 ${Math.round(p * 100)}%`, win: (h) => (h ? `搶到位置！撞到 ${h} 次` : '一次都沒撞到！'), hitText: ['借過借過！', '阿嬤的拐杖！', '被擠到了'],
    say: '廟門一開，人潮全衝進來！<b>左右滑</b>鑽過人縫，別被阿嬤的拐杖攔到。每次的人群都不一樣。', line: ['少年欸，借過！', '拐杖橫掃！'],
    player: () => `<ellipse cy="26" rx="26" ry="8" fill="#2A0E04" opacity=".3"/>${headImg(o, me, 64)}`,
    make: () => (Math.random() < .25 ? { w: 100, h: 24, svg: '<rect x="-50" y="-5" width="100" height="10" rx="5" fill="#8A5A2A" stroke="#4A2A10" stroke-width="2"/><text y="-9" text-anchor="middle" class="fest-small" style="font-size:12px;font-weight:900" fill="#FFF4E0" stroke="#4A2A10" stroke-width="3" paint-order="stroke">拐杖</text>' } : (() => {
      const id = pick([...CROWD, ...RUNNERS, ...RUNNERS]);
      if (RUNNERS.includes(id)) return { w: 56, h: 76, svg: `<g transform="scale(${id !== 'pilgrim' && Math.random() < .5 ? -1 : 1} 1)"><image href="${artUrl('cj-run-' + id)}" x="-28" y="-40" width="56" height="80"/></g>` };
      return { w: 56, h: 64, svg: headImg(o, id, 60) };
    })()),
  });
}

export function day1(st, o, plant) {
  const pool = pickX('d1', [['bowls', bowls], ['queue', queue]]);
  chain(st, o, [...pool.map((x) => x[1]), rush, ...(import.meta.env.DEV && window.__cjForce?.skip ? [] : [legacy(plant)])], () => {
    o.done(o.legacyMsg || '初一搶頭香完成，新年好運！');
  });
}

/* ====================== 初二 ====================== */
// A：紅包猜猜在哪（外婆偷塞回來，藏進其中一個，換位置）
function hideSeek(st, o, c) {
  const SP = [['包包', '#9A6AC8'], ['外套口袋', '#4A8AA8'], ['鞋子', '#B8793A'], ['橘子箱', '#E8942A']];
  const X = [58, 146, 234, 322], Y = 470; let found = 0, round = 0, mode = 'idle';
  const cs = SP.map(([n, col], i) => ({ n, col, slot: i, has: false }));
  st.set(`${bg('chunjie-home')}${pill('hp', 180, 134, 240, '外婆偷塞回來了！')}
    <g id="ama">${headImg(o, 'ama', 110, 0, 0)}</g><g id="bb"></g>
    ${cs.map((k, i) => `<g id="ct${i}"><rect x="-34" y="-36" width="68" height="72" rx="12" fill="${k.col}" stroke="#4A2A10" stroke-width="3"/><text y="6" text-anchor="middle" class="fest-small" style="font-size:15px;font-weight:900" fill="#fff" stroke="#3A1A08" stroke-width="3" paint-order="stroke">${k.n}</text></g>`).join('')}
    <g id="en" opacity="0">${env(.9)}</g>`);
  const place1 = (k) => place(st.$('#ct' + cs.indexOf(k)), X[k.slot], Y);
  cs.forEach(place1); place(st.$('#ama'), 180, 250);
  st.say('外婆趁你不注意，把紅包<b>偷塞回</b>你的東西裡，還換了位置！看準紅包在哪，<b>點那一個</b>找回來。', 'temple');
  const swap = (a, b, ms) => { const s = a.slot; a.slot = b.slot; b.slot = s; const ea = st.$('#ct' + cs.indexOf(a)), eb = st.$('#ct' + cs.indexOf(b)), ax = parseFloat(ea.getAttribute('transform').match(/\(([-\d.]+)/)[1]), bx = parseFloat(eb.getAttribute('transform').match(/\(([-\d.]+)/)[1]); st.tween(ms, (k, e) => { place(ea, ax + (X[a.slot] - ax) * e, Y - Math.sin(k * Math.PI) * 26); place(eb, bx + (X[b.slot] - bx) * e, Y + Math.sin(k * Math.PI) * 18); }); };
  const start = () => {
    if (round >= 2) { st.buttons([]); st.sfx.chime(); st.floatText(`找回 ${found} / 2 次`, 180, 300, '#FFE08A'); return st.later(1400, c.go); }
    mode = 'hide'; cs.forEach((k) => { k.has = false; }); const tgt = pick(cs); tgt.has = true;
    const en = st.$('#en'); en.setAttribute('opacity', 1); place(en, 180, 300);
    st.tween(700, (k, e) => place(en, 180 + (X[tgt.slot] - 180) * e, 300 + (Y - 300) * e - Math.sin(k * Math.PI) * 40, 1 - e * .6), () => {
      en.setAttribute('opacity', 0); const n = 4 + round * 3; let i = 0;
      const step = () => { if (!st.alive) return; if (i++ >= n) { mode = 'pick'; setPill(st, 'hp', '紅包在哪？點一個！'); return; } let a = pick(cs), b = pick(cs); while (b === a) b = pick(cs); swap(a, b, 380 - round * 60); st.later(420 - round * 60, step); };
      setPill(st, 'hp', '看好了…'); step();
    });
  };
  c.touch({ down: (p) => {
    if (mode !== 'pick') return;
    const hit = cs.find((k) => Math.abs(p.x - X[k.slot]) < 38 && Math.abs(p.y - Y) < 44); if (!hit) return; mode = 'done';
    const win = hit.has;
    if (win) { found++; st.sfx.chime(); st.burst('heart', X[hit.slot], Y - 30, 10); st.floatText('找到了！', X[hit.slot], Y - 70, '#FFE08A'); } else { st.sfx.knock(); st.floatText('不是這個～', X[hit.slot], Y - 70, '#FFB0A0'); const r = cs.find((k) => k.has); const en = st.$('#en'); en.setAttribute('opacity', 1); place(en, X[r.slot], Y - 50, .9); st.floatText('在這裡啦！', X[r.slot], Y - 90, '#FFE08A'); }
    round++; st.progress(round, 2); st.later(1500, () => { st.$('#en').setAttribute('opacity', 0); start(); });
  } });
  st.later(500, start);
}

// B：國道大塞車回娘家
function traffic(st, o, c) {
  const COL = ['#8AA0C8', '#E0E0E0', '#6A8A6A', '#D0B070', '#B08AC8', '#999', '#C86A6A'];
  const stripes = [0, 1].map((k) => [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => `<rect x="${125 + k * 112}" y="${i * 44}" width="6" height="26" fill="#fff" opacity=".85"/>`).join('')).join('');
  dodge(st, o, c, {
    bgSvg: hasArt('cj-road-bg') ? `<image href="${artUrl('cj-road-bg')}" width="360" height="645" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="360" height="645" fill="#6A6A70"/><rect x="0" width="16" height="645" fill="#4A8A3A"/><rect x="344" width="16" height="645" fill="#4A8A3A"/>`, stripes: hasArt('cj-road-bg') ? '' : stripes, scrollEl: !hasArt('cj-road-bg'),
    secs: 9, speed: 250, pillText: (p) => `到外婆家還有 ${Math.round((1 - p) * 12 * 10) / 10} 公里`, win: (h) => (h ? `平安到家！擦撞 ${h} 次` : '順順到外婆家！'), hitText: ['嗶～！', '差點擦撞', '煞車！'],
    say: '初二回娘家，<b>國道大塞車</b>！左右滑換車道鑽空隙，後座的小孩一直問「到了沒」。', line: ['後座：到了沒～', '外婆的菜要涼了！'],
    player: () => hasArt('cj-car-me') ? art('cj-car-me', 54, 82, '') : '<rect x="-24" y="-38" width="48" height="76" rx="12" fill="#D8352A" stroke="#7A1410" stroke-width="3"/><rect x="-16" y="-24" width="32" height="18" rx="4" fill="#BDE"/><rect x="-14" y="14" width="28" height="12" rx="3" fill="#7A1410"/>',
    make: () => (hasArt('cj-car-1') ? { w: 50, h: 78, svg: art('cj-car-' + (1 + Math.floor(Math.random() * 5)), 54, 82, '') } : { w: 50, h: 78, svg: `<rect x="-24" y="-38" width="48" height="76" rx="12" fill="${pick(COL)}" stroke="#333" stroke-width="2.5"/><rect x="-16" y="-24" width="32" height="18" rx="4" fill="#BDE" opacity=".9"/><rect x="-16" y="16" width="32" height="10" rx="3" fill="#444" opacity=".5"/>` }),
  });
}

// C：打心臟病（輪流喊 1、2、3，翻到一樣的牌就快拍）
function heart(st, o, c) {
  const CZ = ['student', 'hoodie', 'junior'].filter((id) => head(o, id)); const POS = [[60, 190], [180, 140], [300, 190]];
  const TURNS = 12; let turn = 0, win = 0, lose = 0, open = false, penalized = false, tOpen = 0, ai = 0;
  st.set(`${bg('chunjie-home')}${pill('sc', 180, 134, 250, '你 0　表兄妹 0')}
    ${hasArt('cj-card-table') ? `<image href="${artUrl('cj-card-table')}" x="0" y="296" width="360" height="204" preserveAspectRatio="xMidYMid meet"/>` : '<ellipse cx="180" cy="400" rx="168" ry="104" fill="#2E7A4A" stroke="#7A4A2A" stroke-width="8"/>'}
    ${CZ.map((id, i) => `<g transform="translate(${POS[i][0]} ${POS[i][1]})">${headImg(o, id, 64)}</g>`).join('')}
    <g id="cd" transform="translate(180 400)"></g>${pill('cl', 180, 300, 150, '喊：1', '#FFE08A')}<g id="sl"></g>`);
  st.say('輪流喊 1、2、3…，每人翻一張牌。<b>翻出來的數字跟喊的一樣就快拍</b>！點畫面任何地方拍下去，拍錯要罰。', 'temple');
  const slap = () => {
    if (!st.$('#cd').innerHTML) return;
    if (open) { open = false; win++; st.sfx.chime(); st.floatText('拍到了！', 180, 480, '#FFE08A'); st.burst('star', 180, 400, 10); score(); }
    else if (!penalized) { penalized = true; lose++; st.sfx.knock(); st.floatText('拍錯了！', 180, 480, '#FFB0A0'); score(); }
  };
  const score = () => setPill(st, 'sc', `你 ${win}　表兄妹 ${lose}`);
  c.touch({ down: slap }); st.buttons([{ label: '拍！', primary: true, on: slap }]);
  const next = () => {
    if (!st.alive) return;
    if (turn >= TURNS) { st.buttons([]); st.sfx.chime(); st.floatText(win >= lose ? '你最快！' : '表兄妹比較快', 180, 280, '#FFE08A'); return st.later(1500, c.go); }
    const call = (turn % 3) + 1, match = Math.random() < .38, num = match ? call : pick([1, 2, 3].filter((x) => x !== call));
    turn++; penalized = false; st.progress(turn, TURNS); setPill(st, 'cl', `喊：${call}`);
    st.$('#cd').innerHTML = `<rect x="-28" y="-40" width="56" height="80" rx="8" fill="#FFF" stroke="${match ? '#C8302A' : '#888'}" stroke-width="3" transform="rotate(${rand(-12, 12).toFixed(0)})"/><text y="14" text-anchor="middle" style="font-size:40px;font-weight:900;font-family:var(--font-serif)" fill="#C8302A">${num}</text>`;
    if (match) { open = true; ai = rand(.7, 1.25); st.later(ai * 1000, () => { if (open) { open = false; lose++; st.sfx.knock(); st.floatText(`${pick(['表哥', '表姊', '小表弟'])}比你快！`, 180, 480, '#FFB0A0'); score(); } }); }
    st.later(1500, next);
  };
  st.later(700, next);
}

export const POOL2 = () => [['traffic', traffic], ['heart', heart]];
export { hideSeek };

/* ====================== 初三 ====================== */
// B：赤狗日不出門，手機一直跳邀約
const INVITES = [['大學同學群組', '今晚唱歌！你來吧？'], ['阿姨', '出來吃飯啦～帶朋友'], ['主管', '明天可以先回公司嗎'], ['國中同學', '要不要出來打球？'], ['表哥', '來我家打麻將！'], ['隔壁鄰居', '一起去逛廟會！']];
const EXC = ['今天赤狗日不出門', '我在幫虎爺蓋被', '改天再約！', '想早點睡了', '過年想在家休息'];
function invites(st, o, c) {
  const N = 5, qs = shuffle(INVITES).slice(0, N); let i = 0, ok = 0, slip = 0, locked = false;
  st.set(`${bg('chunjie-living', '#3A3456', '#262040', 0)}${hasArt('bg-chunjie-living') ? '<text x="73" y="164" text-anchor="middle" class="fest-small" style="font-size:40px;font-weight:900;font-family:var(--font-serif)" fill="#F6D77A" transform="rotate(-45 73 150) rotate(45 73 150)">春</text>' : ''}${miniUrl('phone') ? `<image href="${miniUrl('phone')}" x="76" y="160" width="208" height="400" preserveAspectRatio="xMidYMid meet"/>` : '<rect x="70" y="170" width="220" height="340" rx="28" fill="#1E1E28" stroke="#555" stroke-width="4"/><rect x="82" y="196" width="196" height="290" rx="12" fill="#2C2C3C"/>'}${pill('ip', 200, 132, 170, '推掉 0 / 5')}<g id="mg"></g>`);
  st.say('赤狗日<b>不出門、避免口角</b>，偏偏手機一直跳邀約！每則邀約只有 5 秒：<b>把訊息往左滑婉拒</b>，往右滑就是答應了。', 'temple');
  const show = () => {
    if (i >= N) { st.buttons([]); st.sfx.chime(); st.floatText(`推掉 ${ok} 個邀約`, 180, 260, '#FFE08A'); return st.later(1400, c.go); }
    locked = false; const q = qs[i];
    st.$('#mg').innerHTML = `<rect x="102" y="392" width="156" height="8" rx="4" fill="#000" opacity=".25"/><rect id="itb" x="102" y="392" width="156" height="8" rx="4" fill="#E0442E"/><g transform="translate(180 330)"><rect x="-78" y="-50" width="156" height="100" rx="14" fill="#FFF" stroke="#D8D8D8" stroke-width="2"/><text y="-22" text-anchor="middle" class="fest-small" style="font-size:15px;font-weight:900" fill="#222">${q[0]}</text><text y="10" text-anchor="middle" class="fest-small" style="font-size:14px" fill="#333">${q[1]}</text><text y="36" text-anchor="middle" class="fest-small" style="font-size:12px" fill="#C8302A">未讀 · 剛剛</text></g>`;
    st.buttons([{ label: '幫我婉拒', on: () => reply(pick(EXC), true) }]); st.progress(i, N);
    // 每則邀約只有 5 秒：往左滑＝婉拒（自動回一句藉口），往右滑＝手滑答應，沒回就變成已讀不回被約出門
    t0 = performance.now(); card = st.$('#mg > g'); if (card) card.setAttribute('transform', 'translate(180 330)');
    // 新訊息：叮一聲、手機震一下、訊息卡從上面掉進來；下面一直顯示往哪邊滑
    st.sfx.chime(); try { navigator.vibrate?.([40, 40, 40]); } catch {}
    st.$('#mg').insertAdjacentHTML('beforeend', '<text x="106" y="432" class="fest-small" style="font-size:13px;font-weight:900" fill="#1F7A3A">← 滑開＝婉拒</text><text x="254" y="432" text-anchor="end" class="fest-small" style="font-size:13px;font-weight:900" fill="#B3261E">答應 →</text>');
    if (card) st.tween(380, (k) => { if (!sx && !locked) { const e = 1 - Math.pow(1 - k, 3), sh = Math.sin(k * 30) * (1 - k) * 6; card.setAttribute('transform', `translate(${180 + sh} ${330 - 90 * (1 - e)})`); } });
    c.loop(100, () => { if (locked || i >= N) return false; const k = (performance.now() - t0) / 5000; st.$('#itb')?.setAttribute('width', Math.max(0, 156 * (1 - k)).toFixed(1)); if (k >= 1) { reply('', false, true); return false; } });
  };
  let t0 = 0, card = null, sx = null;
  c.touch({
    down(q) { if (!locked && Math.abs(q.x - 180) < 120 && q.y > 240 && q.y < 460) sx = q; },
    move(q) { if (sx && card && !locked) card.setAttribute('transform', `translate(${180 + clamp(q.x - sx.x, -160, 160)} 330) rotate(${clamp(q.x - sx.x, -160, 160) / 12})`); },
    up(q) { if (!sx) return; const dx = q.x - sx.x; sx = null; if (locked) return; if (dx < -60) reply(pick(EXC), true); else if (dx > 60) reply('好啊！出門', false); else card?.setAttribute('transform', 'translate(180 330)'); },
  });
  const reply = (t, good, timeout) => {
    if (locked) return; locked = true;
    if (card && !timeout) st.tween(260, (k) => card.setAttribute('transform', `translate(${180 + (good ? -300 : 300) * k} 330) rotate(${(good ? -20 : 20) * k})`));
    if (good) { ok++; st.sfx.pop(); st.floatText(`回：「${t}」✓`, 180, 250, '#9CE89C'); } else { slip++; st.sfx.knock(); st.floatText(timeout ? '已讀不回…被約出門了' : '手滑！被約出門了…', 180, 250, '#FFB0A0'); }
    setPill(st, 'ip', `推掉 ${ok} / ${N}`); i++; st.later(900, show);
  };
  show();
}

// C：一分鐘熄燈巡房，找出還亮著的
function lightsRound(st, o, c) {
  const LT = { 電視: ['tv', 120, 92], 廁所燈: ['toilet', 112, 86], 電腦: ['pc', 120, 92], 電風扇: ['fan', 84, 110], 玄關燈: ['door', 66, 110], 音響: ['audio', 124, 100] };
  const useArt = Object.values(LT).every(([k]) => hasArt('cj-lt-' + k));
  const DEV = useArt ? Object.keys(LT).map((n) => [n, '#FFE98A']) : [['電視', '#6AC8FF'], ['廁所燈', '#FFE98A'], ['冰箱門開著', '#BFF'], ['電腦', '#9A9AFF'], ['檯燈', '#FFD08A'], ['電風扇', '#C8F0C0'], ['玄關燈', '#FFE0A0'], ['音響', '#E0A0FF']];
  const slots = [[96, 240], [264, 240], [96, 360], [264, 360], [96, 480], [264, 480]];
  const devs = shuffle(DEV).slice(0, 6).map(([n, col], i) => ({ n, col, x: slots[i][0], y: slots[i][1], on: false }));
  shuffle(devs).slice(0, 4).forEach((d) => { d.on = true; });
  const night = { n: '小夜燈', x: 180, y: 590, decoy: true };
  let t = 0, left = 4, TL = 15, over = false;
  st.set(`${bg('chunjie-night', '#3A3456', '#262040', .2)}${pill('lp', 180, 134, 250, '還亮著 4 個')}${devs.map((d, i) => useArt ? `<g id="dv${i}" transform="translate(${d.x} ${d.y})"><g class="ltimg" style="${d.on ? 'filter:drop-shadow(0 0 10px rgba(255,230,140,.9))' : 'filter:brightness(.45) saturate(.35)'}">${art('cj-lt-' + LT[d.n][0], LT[d.n][1], LT[d.n][2], '')}</g></g>` : `<g id="dv${i}" transform="translate(${d.x} ${d.y})"><rect x="-62" y="-44" width="124" height="88" rx="14" fill="${d.on ? d.col : '#3A3A4A'}" stroke="#8A7A5A" stroke-width="4"/><text y="8" text-anchor="middle" class="fest-small" style="font-size:16px;font-weight:900" fill="${d.on ? '#222' : '#aaa'}">${d.n}</text></g>`).join('')}
    <g transform="translate(180 590)">${hasArt('cj-lt-night') ? art('cj-lt-night', 52, 50, '') : '<circle r="22" fill="#FFB86A" opacity=".8"/>'}<text y="42" text-anchor="middle" class="fest-small" style="font-size:12px;font-weight:900" fill="#FFE0B0">小夜燈</text></g>
    <g id="tb" transform="translate(180 168)"><rect x="-130" y="-9" width="260" height="18" rx="9" fill="rgba(0,0,0,.4)"/><rect id="tbf" x="-128" y="-7" width="256" height="14" rx="7" fill="#E0442E"/></g>`);
  st.say('早點睡！<b>限時內巡房</b>，把還亮著的電視、燈、冰箱點一下關掉。每次亮的地方都不一樣。小夜燈要留著喔。', 'temple');
  const end = (win) => { if (over) return; over = true; c.on = false; st.buttons([]); if (win) { st.sfx.chime(); st.floatText('全部關好了！', 180, 300, '#FFE08A'); } else { st.sfx.knock(); st.floatText('時間到，剩下的明天再關', 180, 300, '#FFD0B0'); } st.later(1400, c.go); };
  c.touch({ down: (p) => {
    if (over) return;
    if (Math.hypot(p.x - night.x, p.y - night.y) < 36) { TL -= 2; st.sfx.knock(); st.floatText('小夜燈要留著！-2 秒', 180, 540, '#FFB0A0'); return; }
    devs.forEach((d, i) => { if (d.on && Math.abs(p.x - d.x) < 64 && Math.abs(p.y - d.y) < 46) { d.on = false; left--; st.sfx.pop(); const g = st.$('#dv' + i); const im = g.querySelector('.ltimg'); if (im) im.style.filter = 'brightness(.45) saturate(.35)'; else { g.querySelector('rect').setAttribute('fill', '#3A3A4A'); g.querySelector('text').setAttribute('fill', '#aaa'); } setPill(st, 'lp', `還亮著 ${left} 個`); if (!left) end(true); } });
  } });
  c.loop(100, (dt) => { t += dt; st.$('#tbf')?.setAttribute('width', Math.max(0, 256 * (1 - t / TL)).toFixed(1)); if (t >= TL) { end(false); return false; } });
}

// A：老鼠娶親——撒米鋪路，迎親隊伍經過時別吵醒虎爺
function wedding(st, o, c) {
  let phase = 'rice', dist = 0, lx = null, ly = null, meter = 0, mx = -60, wakes = 0, freeze = 0, pet = 0;
  const NEED = 360;
  st.set(`${bg('chunjie-night', '#3A3456', '#262040', .05)}<image href="${tigerSleepUrl}" x="70" y="300" width="220" height="160"/>
    <g id="rice"></g>${pill('wp', 180, 134, 270, '撒米：0%')}
    <g id="mice" opacity="0"></g>
    <g id="mt" transform="translate(180 176)" opacity="0"><rect x="-120" y="-9" width="240" height="18" rx="9" fill="rgba(0,0,0,.4)"/><rect id="mtf" x="-118" y="-7" width="0" height="14" rx="7" fill="#E0442E"/>${T(0, -16, '虎爺睡意', 12, '#FFF4E0', '#3A1A08')}</g>`);
  const mice = st.$('#mice');
  const MW = [331, 245, 234, 294];
  const mouseArt = hasArt('cj-mouse-1');
  mice.innerHTML = [0, 1, 2, 3].map((k) => { if (mouseArt) { const w = MW[k] * 64 / 256; return `<g id="ms${k}" transform="translate(${-30 - k * 60} 545)"><g transform="translate(0 -22)">${art('cj-mouse-' + (k + 1), w, 64, '')}</g></g>`; } const bride = k === 2; return `<g id="ms${k}" transform="translate(${-30 - k * 60} 545)"><ellipse rx="20" ry="13" fill="#9A9AA6"/><circle cx="14" cy="-9" r="7" fill="#B0B0BC"/><circle cx="19" cy="-2" r="2" fill="#222"/><path d="M-20 2 q-16 6 -22 -6" stroke="#777" stroke-width="2" fill="none"/>${bride ? '<rect x="-14" y="-32" width="28" height="22" fill="#D8352A" stroke="#FFD54A" stroke-width="2"/><text y="-15" text-anchor="middle" font-size="14" fill="#FFE14A" font-weight="900">囍</text>' : ''}</g>`; }).join('');
  st.say('夜深了，初三是<b>老鼠娶親</b>的日子！先用手指在地板上<b>撒米鋪路</b>，迎親隊伍才有路走。', 'temple');
  c.touch({
    down: (p) => { lx = p.x; ly = p.y; if (phase === 'march' && Math.abs(p.x - 180) < 120 && p.y > 270 && p.y < 480) { meter = Math.max(0, meter - .2); st.sfx.pop(); st.burst('heart', p.x, p.y - 10, 2); } },
    move: (p) => {
      if (phase !== 'rice' || p.y < 520) { lx = p.x; ly = p.y; return; }
      const d = Math.hypot(p.x - lx, p.y - ly); lx = p.x; ly = p.y; dist += d;
      if (Math.random() < .6) st.$('#rice').insertAdjacentHTML('beforeend', `<ellipse cx="${p.x + rand(-6, 6)}" cy="${(p.y - st.lift() * .25) + rand(-6, 6)}" rx="3.2" ry="2" fill="#FFF" opacity=".95"/>`);
      setPill(st, 'wp', `撒米：${Math.min(100, Math.round(dist / NEED * 100))}%`);
      if (dist >= NEED) go();
    },
    up: () => {},
  });
  st.buttons([{ label: '幫我撒米', on: () => { dist = NEED; st.$('#rice').innerHTML = [...Array(40)].map((_, i) => `<ellipse cx="${20 + i * 8.4}" cy="${600 + (i % 5) * 4}" rx="3.2" ry="2" fill="#FFF"/>`).join(''); go(); } }]);
  const go = () => {
    if (phase !== 'rice') return; phase = 'march'; st.sfx.chime(); setPill(st, 'wp', '迎親隊伍出發！輕輕拍拍虎爺'); mice.setAttribute('opacity', 1); st.$('#mt').setAttribute('opacity', 1);
    st.say('迎親隊伍來了！虎爺是貓，會被吵醒。<b>隊伍經過時，輕輕點虎爺</b>讓祂繼續睡，睡意條不要滿。', 'cat'); st.buttons([{ label: '輕拍虎爺', on: () => { meter = Math.max(0, meter - .16); st.sfx.pop(); } }]);
    const rate = rand(.07, .11);
    c.loop(33, (dt) => {
      if (freeze > 0) { freeze -= dt; meter = Math.max(0, meter - dt * .15); } else { mx += 58 * dt; }
      meter += dt * rate * (mx > 20 && mx < 300 ? 1.7 : .8) * (Math.random() < .5 ? 1.3 : .7);
      st.$('#mtf').setAttribute('width', (236 * clamp(meter, 0, 1)).toFixed(1)); st.$('#mtf').setAttribute('fill', meter > .75 ? '#E0442E' : meter > .45 ? '#F0C040' : '#7CCB7A');
      if (meter >= 1) { meter = .35; freeze = 1.6; wakes++; st.sfx.knock(); st.floatText('虎爺睜開眼了！老鼠們定住不動…', 180, 250, '#FFD0B0'); }
      [0, 1, 2, 3].forEach((k) => place(st.$('#ms' + k), mx - k * 60, 545 - (freeze > 0 ? 0 : Math.abs(Math.sin(mx * .15 + k)) * 6)));
      if (mx - 3 * 60 > 380) { c.on = false; st.buttons([]); st.sfx.chime(); st.burst('heart', 180, 560, 16); o.weddingWakes = wakes; st.floatText(wakes ? `吵醒虎爺 ${wakes} 次，還是順利成親！` : '悄悄成親，虎爺一覺到天亮！', 180, 280, '#FFE08A'); st.later(1800, c.go); return false; }
    });
  };
}

export function day3(st, o, sleepIn) {
  const pool = pickX('d3', [['invites', invites], ['lights', lightsRound]]);
  chain(st, o, [...pool.map((x) => x[1]), ...(import.meta.env.DEV && window.__cjForce?.skip ? [] : [Object.assign(legacy(sleepIn), { xid: 'cjquilt' })]), wedding], () => {
    const w = o.weddingWakes;
    o.done(`${o.legacyMsg ? o.legacyMsg.replace(/晚安。.*$/, '') : ''}夜裡真的有老鼠娶親，${w ? `雖然吵醒虎爺 ${w} 次，` : '虎爺睡得很熟，'}大家都平安。晚安。初三在家好好休息，把過年的元氣補回來。`);
  });
}

/* ====================== 初四 ====================== */
// A：天庭入境櫃台，抓出假扮的窮神
const GODL = [['財神爺', caishenUrl], ['土地公', tudiUrl], ['媽祖', mazuUrl], ['關公', guangongUrl], ['觀音', guanyinUrl], ['文昌', wenchangUrl]];
function checkpoint(st, o, c) {
  const N = 5; let i = 0, ok = 0, locked = false;
  const seq = shuffle(GODL).slice(0, N).map((g) => { const fake = Math.random() < .4; return { g, fake, pass: fake ? pick(GODL.filter((x) => x !== g)) : g }; });
  if (!seq.some((s) => s.fake)) { const s = pick(seq); s.fake = true; s.pass = pick(GODL.filter((x) => x !== s.g)); }
  st.set(`${bg('chunjie-jieshen', '#F4D2A8', '#E0A878', .1)}${pill('kp', 180, 134, 240, '入境 0 / 5')}<g id="gd"></g>
    <rect x="20" y="470" width="320" height="110" rx="12" fill="#8A2420" stroke="#FFD54A" stroke-width="4"/>${T(180, 500, '天庭返鄉 入境櫃台', 18, '#FFE14A', '#5A1410')}<g id="pass"></g>`);
  st.say('眾神從天庭回來了，你是<b>入境櫃台</b>！對照神像和通行證，<b>名字對得上才蓋章</b>；對不上的就是窮神假扮的，要攔下來。', 'temple');
  const show = () => {
    if (i >= N) { st.buttons([]); st.sfx.chime(); st.floatText(`抓對 ${ok} / ${N}`, 180, 300, '#FFE08A'); st.burst('star', 180, 300, 14); return st.later(1500, c.go); }
    locked = false; const s = seq[i];
    st.$('#gd').innerHTML = `<ellipse cx="180" cy="446" rx="90" ry="14" fill="#2A0E04" opacity=".25"/><image href="${s.g[1]}" x="${180 - 80}" y="196" width="160" height="250" preserveAspectRatio="xMidYMax meet"/>${s.fake ? '<rect x="150" y="380" width="22" height="16" fill="#7A6A5A" stroke="#333" stroke-width="2" transform="rotate(-12 161 388)" opacity=".0"/>' : ''}`;
    st.$('#pass').innerHTML = `<g transform="translate(180 538)"><rect x="-120" y="-24" width="240" height="46" rx="8" fill="#FFF4D0" stroke="#C9A030" stroke-width="2"/>${T(0, -2, `通行證：${s.pass[0]}`, 17, '#8E140F', '#FFF4D0')}${T(0, 16, '出發：天庭　抵達：正月初四', 11, '#6A4A2A', '#FFF4D0')}</g>`;
    st.buttons([{ label: '幫我蓋章入境 ✓', on: () => ans(false) }, { label: '幫我攔下 ✗', on: () => ans(true) }]); st.progress(i, N);
    st.$('#stampG')?.setAttribute('transform', `translate(${STAMP[0]} ${STAMP[1]})`); st.$('#pass').setAttribute('transform', '');
  };
  // 真的動手：把印章拖到通行證上蓋下去＝入境；覺得可疑，把通行證往左滑丟掉＝攔下
  const STAMP = [296, 420]; let mode = '', px0 = 0, pdx = 0;
  st.add(`<g id="stampG" transform="translate(${STAMP[0]} ${STAMP[1]})"><circle r="46" fill="#fff" opacity=".001"/>${hasArt('cj-stamp') ? art('cj-stamp', 70, 84, '') : `<rect x="-9" y="-44" width="18" height="30" rx="8" fill="#6A3A18" stroke="#3A1A08" stroke-width="2.5"/><rect x="-26" y="-16" width="52" height="30" rx="6" fill="#C8382E" stroke="#6A1410" stroke-width="3"/><text y="6" text-anchor="middle" font-size="18" font-weight="900" fill="#FFF4D0">准</text>`}</g>`);
  st.add(T(180, 612, '把印章拖到通行證上蓋章；覺得可疑，把通行證往左滑丟掉', 12.5, '#FFF4D8', '#4A1A0A'));
  c.touch({
    down(q) { if (locked || i >= N) return; if (Math.hypot(q.x - STAMP[0], q.y - STAMP[1]) < 52) mode = 'stamp'; else if (q.y > 490 && q.y < 590) { mode = 'pass'; px0 = q.x; pdx = 0; } },
    move(q) {
      if (mode === 'stamp') place(st.$('#stampG'), q.x, q.y - st.lift() * .9, 1.12);
      else if (mode === 'pass') { pdx = Math.min(0, q.x - px0); st.$('#pass').setAttribute('transform', `translate(${pdx} 0) rotate(${pdx / 14} 180 538)`); }
    },
    up(q) {
      const m = mode; mode = ''; if (!m || locked) return;
      if (m === 'stamp') {
        const g = st.$('#stampG'), y = q.y - st.lift() * .9;
        if (Math.abs(q.x - 180) < 130 && y > 470 && y < 590) { place(g, 180, 530, 1.2); st.sfx.knock(); st.$('#pass').insertAdjacentHTML('beforeend', `<g transform="translate(262 538) rotate(-12)"><circle r="26" fill="none" stroke="#C8382E" stroke-width="4"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" fill="#C8382E">准</text></g>`); ans(false); }
        else place(g, STAMP[0], STAMP[1], 1);
      } else if (pdx < -70) { st.$('#pass').setAttribute('transform', 'translate(-380 0)'); ans(true); } else st.$('#pass').setAttribute('transform', '');
    },
  });
  const ans = (block) => {
    if (locked) return; locked = true; const s = seq[i], right = block === s.fake;
    if (right) { ok++; st.sfx.chime(); st.floatText(s.fake ? `抓到窮神！祂說：「被發現了…」` : `${s.g[0]}，歡迎回來！`, 180, 250, '#FFE08A'); } else { st.sfx.knock(); st.floatText(s.fake ? '糟了，放進一個窮神！' : '冤枉真的神明了…', 180, 250, '#FFB0A0'); }
    setPill(st, 'kp', `入境 ${i + 1} / ${N}`); i++; st.later(1300, show);
  };
  show();
}

// B：追垃圾車（把年菜骨頭、紅包袋…分類丟對桶）
const TRASH = [['年菜骨頭', 2], ['紅包袋', 0], ['寶特瓶', 1], ['鞭炮屑', 0], ['橘子皮', 2], ['鋁罐', 1], ['舊報紙', 1], ['魚骨頭', 2], ['紙碗', 0], ['玻璃瓶', 1], ['剩菜', 2], ['衛生紙', 0]];
function trash(st, o, c) {
  const BIN = [['一般', '#555', 70], ['回收', '#2A7AC8', 180], ['廚餘', '#4A9A3A', 290]];
  const items = shuffle(TRASH).slice(0, 9); let i = 0, ok = 0, t = 0, drag = false, ix = 180, iy = 290; const TL = 26;
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .15)}${pill('tp', 180, 134, 250, '分對 0 / 9')}
    <g id="tr" transform="translate(262 222)">${hasArt('cj-garbage-truck') ? art('cj-garbage-truck', 140, 95, '') : ''}</g>
    ${hasArt('cj-garbage-truck') ? '' : `<g id="tr" transform="translate(300 220)"><rect x="-44" y="-30" width="88" height="52" rx="8" fill="#F0C020" stroke="#5A4A10" stroke-width="3"/><rect x="-80" y="-14" width="38" height="36" rx="6" fill="#F0C020" stroke="#5A4A10" stroke-width="3"/><circle cx="-60" cy="26" r="11" fill="#333"/><circle cx="26" cy="26" r="11" fill="#333"/></g>`}
    ${BIN.map(([n, col, x], bi) => hasArt('cj-bin-general') ? `<g transform="translate(${x} 556)">${art('cj-bin-' + ['general', 'recycle', 'food'][bi], 70, 112, '')}${T(0, 74, n, 16, '#fff', '#222')}</g>` : `<g transform="translate(${x} 560)"><rect x="-42" y="-42" width="84" height="84" rx="10" fill="${col}" stroke="#222" stroke-width="3"/>${T(0, 8, n, 18, '#fff', '#222')}</g>`).join('')}
    <g id="tb" transform="translate(180 170)"><rect x="-120" y="-8" width="240" height="16" rx="8" fill="rgba(0,0,0,.4)"/><rect id="tbf" x="-118" y="-6" width="236" height="12" rx="6" fill="#E0442E"/></g><g id="it" transform="translate(180 290)"></g>`);
  st.say('初一到初三不倒垃圾，初四<b>垃圾車</b>終於來了！音樂停之前，<b>把垃圾拖到對的桶子</b>：一般、回收、廚餘。', 'temple');
  const show = () => { if (i >= items.length) return fin(); ix = 180; iy = 290; st.$('#it').innerHTML = `<rect x="-62" y="-22" width="124" height="44" rx="10" fill="#FFF4D8" stroke="#8A5A2A" stroke-width="3"/>${T(0, 6, items[i][0], 18, '#3A1A08', '#FFF4D8')}`; place(st.$('#it'), ix, iy); st.progress(i, items.length); };
  const fin = () => { if (over) return; over = true; c.on = false; st.buttons([]); st.sfx.chime(); st.floatText(`分對 ${ok} / ${items.length}`, 180, 280, '#FFE08A'); st.later(1500, c.go); };
  let over = false;
  c.touch({
    down: (p) => { if (Math.abs(p.x - 180) < 80 && Math.abs(p.y - 290) < 60) drag = true; },
    move: (p) => { if (!drag) return; ix = p.x; iy = p.y - st.lift() * .9; place(st.$('#it'), ix, iy); },
    up: (p) => {
      if (!drag) return; drag = false;
      if (iy > 470) { const b = BIN.findIndex(([, , x]) => Math.abs(ix - x) < 55); if (b >= 0) { if (b === items[i][1]) { ok++; st.sfx.pop(); st.floatText('✓', BIN[b][2], 500, '#9CE89C'); } else { st.sfx.knock(); st.floatText(`${items[i][0]}是${BIN[items[i][1]][0]}！`, BIN[b][2], 500, '#FFB0A0'); } setPill(st, 'tp', `分對 ${ok} / ${items.length}`); i++; show(); return; } }
      place(st.$('#it'), 180, 290);
    },
  });
  show();
  c.loop(100, (dt) => { t += dt; st.$('#tbf')?.setAttribute('width', Math.max(0, 236 * (1 - t / TL)).toFixed(1)); if (t >= TL) { fin(); return false; } });
}

// C：冰箱塞不下（拖拉剩菜塞進去）
// 年菜圖（cj-food-*）：每張圖配兩個菜名，最多 9 盤剛好不重名
const DISH = [['fish', '全魚'], ['fish', '清蒸魚'], ['soup', '佛跳牆'], ['soup', '燉湯'], ['cake', '年糕'], ['cake', '紅糖年糕'], ['radish', '菜頭粿'], ['radish', '蘿蔔糕'], ['crab', '紅蟳'], ['crab', '蟹米糕']];
const FOOD_AR = { fish: 178 / 260, soup: 223 / 260, cake: 183 / 260, radish: 181 / 260, crab: 185 / 260 };
// 冰箱圖（cj-fridge）：視窗裁出中間冰箱內部，三層擺放面的 y（遊戲座標）
const FR = { x: 210, y: 60, w: 580, h: 480, sc: 360 / 580, top: 150 };
const ROWB = [270, 353, 430];
function fridge(st, o, c) {
  const CW = 70, CH = 64, FX = 40, COLS = 4, ROWS = 3, RY = (r) => ROWB[r] - 30;
  const parts = [[3, 1], [2, 2], [2, 1, 1], [4], [3], [2, 1], [1, 1, 2], [1, 3], [1, 2]];
  const names = shuffle(DISH), cols = ['#E8B05A', '#E07A5A', '#8AB86A', '#6AA8D8', '#C89AD8', '#E8D05A'];
  const pcs = []; for (let r = 0; r < ROWS; r++) pick(parts).forEach((w) => pcs.push({ w })); // 保證塞得下：每一排的和 ≤ 4
  shuffle(pcs).forEach((p, i) => { [p.k, p.n] = names[i % names.length]; p.col = cols[i % cols.length]; p.cell = null; p.tx = 0; p.ty = 0; });
  const nag = pick(pcs); let nagged = 0; // 媽媽指定：這盤不要放最下面
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  { let cx = 16, cy = 472; pcs.forEach((p) => { const pw = p.w * CW; if (cx + pw > 348) { cx = 16; cy += 66; } p.tx = cx + pw / 2; p.ty = cy; cx += pw + 8; }); }
  st.set(`${bg('chunjie-home')}${pill('fp', 180, 134, 250, `塞好 0 / ${pcs.length}`)}
    <svg x="0" y="${FR.top}" width="360" height="${FR.h * FR.sc}" viewBox="${FR.x} ${FR.y} ${FR.w} ${FR.h}" overflow="hidden"><image href="${artUrl('cj-fridge')}" width="1000" height="901"/></svg>
    ${pcs.map((p, i) => { const mw = p.w * CW - 8, ar = FOOD_AR[p.k], w = Math.min(mw, 62 / ar), h = w * ar; return `<g id="pc${i}"><rect x="${-p.w * CW / 2 + 3}" y="-34" width="${p.w * CW - 6}" height="66" rx="10" fill="rgba(255,255,255,.14)" stroke="rgba(70,40,20,.4)" stroke-width="1.5" stroke-dasharray="4 3"/><image href="${artUrl('cj-food-' + p.k)}" x="${-w / 2}" y="${30 - h}" width="${w}" height="${h}"/>${T(0, -38, p.n, 11, '#FFF6DC', '#3A1A08')}</g>`; }).join('')}`);
  pcs.forEach((p, i) => place(st.$('#pc' + i), p.tx, p.ty));
  st.say(`除夕剩一堆菜，<b>冰箱塞不下</b>！把剩菜一盤一盤<b>拖進冰箱</b>，關上門。媽媽喊：「那盤<b>${nag.n}</b>不要放最下面！」`, 'temple');
  let cur = null;
  const free = (r, c0, w, self) => c0 >= 0 && c0 + w <= COLS && r >= 0 && r < ROWS && [...Array(w)].every((_, k) => !grid[r][c0 + k] || grid[r][c0 + k] === self);
  const cnt = () => pcs.filter((p) => p.cell).length;
  c.touch({
    down: (p) => { cur = null; pcs.forEach((q, i) => { const cx = q.cell ? FX + (q.cell[1] + q.w / 2) * CW : q.tx, cy = q.cell ? RY(q.cell[0]) : q.ty; if (Math.abs(p.x - cx) < q.w * CW / 2 && Math.abs(p.y - cy) < 34) { cur = { q, i }; } });
      if (cur && cur.q.cell) { const [r, c0] = cur.q.cell; for (let k = 0; k < cur.q.w; k++) grid[r][c0 + k] = null; cur.q.cell = null; setPill(st, 'fp', `塞好 ${cnt()} / ${pcs.length}`); } },
    move: (p) => { if (cur) place(st.$('#pc' + cur.i), p.x, p.y - st.lift() * .6); },
    up: (p) => {
      if (!cur) return; const { q, i } = cur; cur = null;
      const x = p.x, y = p.y - st.lift() * .6, c0 = Math.round((x - FX) / CW - q.w / 2), r = [0, 1, 2].reduce((a, b) => (Math.abs(y - RY(b)) < Math.abs(y - RY(a)) ? b : a), 0);
      if (free(r, c0, q.w, q)) { if (q === nag && r === ROWS - 1) { nagged++; st.floatText('媽媽：不是說不要放最下面！', 180, 120, '#FFB0A0'); } for (let k = 0; k < q.w; k++) grid[r][c0 + k] = q; q.cell = [r, c0]; place(st.$('#pc' + i), FX + (c0 + q.w / 2) * CW, RY(r)); st.sfx.pop(); setPill(st, 'fp', `塞好 ${cnt()} / ${pcs.length}`); st.progress(cnt(), pcs.length);
        if (cnt() === pcs.length) { st.buttons([]); st.sfx.chime(); st.floatText(nagged ? '關上冰箱門（被唸了）' : '關上冰箱門！', 180, 380, '#FFE08A'); st.burst('star', 180, 300, 14); st.later(1500, () => playItem('fridge', st, o, () => c.go())); } }
      else { place(st.$('#pc' + i), q.tx, q.ty); if (y < ROWB[2] + 20) { st.sfx.knock(); st.floatText('放不下，換個位置', x, y - 20, '#FFB0A0'); } }
    },
  });
  st.buttons([{ label: '自動整理', on: () => { const rows = [...Array(ROWS)].map(() => 0); pcs.forEach((q, i) => { if (q.cell) return; const r = rows.findIndex((u) => u + q.w <= COLS); if (r < 0) return; const c0 = rows[r]; rows[r] += q.w; for (let k = 0; k < q.w; k++) grid[r][c0 + k] = q; q.cell = [r, c0]; place(st.$('#pc' + i), FX + (c0 + q.w / 2) * CW, RY(r)); }); st.progress(cnt(), pcs.length); if (cnt() === pcs.length) { st.buttons([]); st.sfx.chime(); st.floatText('關上冰箱門！', 180, 380, '#FFE08A'); st.later(1500, c.go); } } }]);
}

export const POOL4 = () => [['trash', trash], ['fridge', fridge]];
export { checkpoint };

/* ====================== 初五 ====================== */
const FIND = { 襪子: 'cj-find-sock', 鑰匙: 'cj-find-key', 開工紅包: 'cj-find-redenv', 手機: 'cj-find-phone', 悠遊卡: 'cj-find-ezcard', 外套: 'cj-find-coat', 拖鞋: 'cj-find-slipper', 遙控器: 'cj-find-remote' };
// B：收假症候群（鬧鐘貪睡＋找東西）
function alarm(st, o, c) {
  let snooze = 2, mins = 10, late = 0;
  const clock = () => `<g transform="translate(180 330)">${hasArt('cj-clock') ? `<g transform="translate(0 -161)"><image href="${artUrl('cj-clock')}" x="-125" width="250" height="284"/></g>` : '<circle r="92" fill="#FFF" stroke="#C8302A" stroke-width="10"/><circle cx="-64" cy="-80" r="26" fill="#C8302A"/><circle cx="64" cy="-80" r="26" fill="#C8302A"/>'}<path d="M0 0 V-58 M0 0 L40 14" stroke="#222" stroke-width="7" stroke-linecap="round"/>${T(0, 62, `07:${String(mins).padStart(2, '0')}`, 22, '#222', 'none')}</g>`;
  st.set(`${bg('chunjie-night', '#3A3456', '#262040', .1)}${pill('ap', 180, 134, 250, '貪睡剩 2 次')}<g id="ck">${clock()}</g>${T(180, 470, '鈴鈴鈴！', 36, '#FFE14A', '#8A1E14')}<g id="bb"></g>`);
  st.say('開工日<b>收假症候群</b>！鬧鐘在響，你還想睡…按「貪睡」會多睡幾分鐘，但起床後找東西的時間會變少。', 'temple');
  const wake = () => {
    st.buttons([]); st.sfx.chime(); const TL = Math.max(7, 15 - late * 3.5);
    const NAMES = shuffle(['襪子', '鑰匙', '開工紅包', '手機', '悠遊卡', '外套']), targets = NAMES.slice(0, 3), decoys = NAMES.slice(3).concat(['拖鞋', '遙控器']).slice(0, 5);
    const sl = shuffle([[70, 260], [180, 240], [290, 260], [70, 390], [180, 400], [290, 390], [70, 520], [180, 540], [290, 520]]);
    const all = shuffle([...targets, ...decoys]).map((n, i) => ({ n, x: sl[i][0], y: sl[i][1], t: targets.includes(n), got: false }));
    st.set(`${bg('chunjie-home')}${pill('ap', 180, 134, 280, `找到：${targets.join('、')}`)}
      ${all.map((d, i) => `<g id="ob${i}" transform="translate(${d.x} ${d.y})">${FIND[d.n] && hasArt(FIND[d.n]) ? `<image href="${artUrl(FIND[d.n])}" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>${T(0, 56, d.n, 13, '#FFF6DC', '#3A1A08')}` : `<circle r="38" fill="#FFF4D8" stroke="#8A5A2A" stroke-width="3"/>${T(0, 6, d.n, 14, '#3A1A08', 'none')}`}</g>`).join('')}
      <g transform="translate(180 176)"><rect x="-130" y="-8" width="260" height="16" rx="8" fill="rgba(0,0,0,.4)"/><rect id="tbf" x="-128" y="-6" width="256" height="12" rx="6" fill="#E0442E"/></g>`);
    st.say(`起床！<b>點出${targets.join('、')}</b>，不然要遲到了。${late ? `（貪睡了 ${late} 次，時間比較少）` : ''}`, 'temple');
    let left = 3, t = 0, over = false; const end = (w) => { if (over) return; over = true; c.on = false; if (w) { st.sfx.chime(); st.floatText('準時出門！', 180, 300, '#FFE08A'); } else { st.sfx.knock(); st.floatText('遲到一點點，開工大吉啦', 180, 300, '#FFD0B0'); } st.later(1400, c.go); };
    c.touch({ down: (p) => { if (over) return; all.forEach((d, i) => { if (!d.got && Math.hypot(p.x - d.x, p.y - d.y) < 40) { if (d.t) { d.got = true; left--; st.sfx.pop(); st.$('#ob' + i).setAttribute('opacity', .35); st.burst('star', d.x, d.y, 6); if (!left) end(true); } else { st.sfx.knock(); st.floatText('不是這個', d.x, d.y - 40, '#FFB0A0'); } } }); } });
    c.loop(100, (dt) => { t += dt; st.$('#tbf')?.setAttribute('width', Math.max(0, 256 * (1 - t / TL)).toFixed(1)); if (t >= TL) { end(false); return false; } });
  };
  const upd = () => { st.$('#ck').innerHTML = clock(); setPill(st, 'ap', `貪睡剩 ${snooze} 次`); };
  st.buttons([{ label: '貪睡', on: () => { if (snooze <= 0) { st.floatText('不能再睡了！', 180, 560, '#FFB0A0'); return; } snooze--; late++; mins += 10; st.sfx.pop(); upd(); st.floatText('再睡十分鐘…zzz', 180, 280, '#FFF3C0'); } }, { label: '起床！', primary: true, on: wake }]);
}

// C：舞獅採青（按住蓄力、放手大跳，高度要對）
function lion(st, o, c) {
  const R = 3; let round = 0, got = 0, charging = false, pw = 0, dir = 1, need = 0.5, jumping = false, lx = 180;
  const GY0 = 200, GY1 = 520; // 生菜高度對應蓄力 0..1
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .12)}${pill('lp', 180, 134, 250, '採青 0 / 3')}
    <path d="M300 170 V600" stroke="#7A4A2A" stroke-width="3" opacity=".4"/>
    <g id="gz"><line id="gl" x1="120" y1="150" x2="120" y2="250" stroke="#C8302A" stroke-width="3"/><g id="gv"><ellipse rx="34" ry="26" fill="#7CCB5A" stroke="#3A7A2A" stroke-width="3"/><g transform="translate(0 12)">${env(.7)}</g></g></g>
    <g id="gg" transform="translate(320 0)"><rect x="-13" y="${GY0}" width="26" height="${GY1 - GY0}" rx="13" fill="rgba(0,0,0,.4)"/><rect id="gf" x="-10" y="${GY1}" width="20" height="0" rx="10" fill="#F0C040"/><g id="gm"><path d="M-22 0 L-12 -8 V8Z" fill="#E0442E"/></g></g>
    <g id="li">${hasArt('mz-lion') ? `<image href="${artUrl('mz-lion')}" x="-100" y="-170" width="200" height="173"/>` : '<circle cy="-60" r="60" fill="#E0443E"/>'}</g>`);
  const li = st.$('#li'), gv = st.$('#gv'), gl = st.$('#gl');
  const setRound = () => { if (round >= R) return fin(); jumping = false; need = rand(.25, .9); const gy = GY1 - need * (GY1 - GY0), gx = rand(70, 220); gl.setAttribute('x1', gx); gl.setAttribute('x2', gx); gl.setAttribute('y2', gy - 26); place(gv, gx, gy); lx = gx; st.$('#gm').setAttribute('transform', `translate(0 ${gy})`); place(li, lx, 600); st.$('#gf').setAttribute('height', 0); st.$('#gf').setAttribute('y', GY1); st.progress(round, R); };
  const fin = () => { c.on = false; st.buttons([]); st.sfx.chime(); st.burst('coin', 180, 300, 18); st.floatText(`採到 ${got} / ${R}！`, 180, 280, '#FFE08A'); st.later(1500, c.go); };
  st.say('店門口來了<b>舞獅採青</b>！<b>按住畫面蓄力</b>，右邊的量表會上下跑，在<b>箭頭的高度附近放手</b>，獅子就能跳起來咬到生菜和紅包。', 'temple');
  c.touch({ down: () => { if (jumping) return; charging = true; pw = 0; dir = 1; }, up: () => {
    if (!charging) return; charging = false; jumping = true; const ok = Math.abs(pw - need) < .13, jh = 600 - (pw * 380 + 40);
    st.tween(650, (k) => { place(li, lx, 600 - Math.sin(k * Math.PI) * (600 - Math.max(150, jh))); }, () => {
      if (ok) { got++; st.sfx.chime(); st.burst('coin', lx, jh, 14); st.floatText(pick(['採到了！財氣來！', '大吉！', '生菜＋紅包！']), 180, 300, '#FFE08A'); } else { st.sfx.knock(); st.floatText(pw < need ? '跳太低了' : '跳太高了', 180, 300, '#FFB0A0'); }
      round++; setPill(st, 'lp', `採青 ${got} / ${R}`); st.later(1000, setRound);
    });
  } });
  st.buttons([{ label: '按住畫面蓄力，放手跳', on: () => st.floatText('按住畫面任何地方不放', 180, 330, '#FFF4D0') }]);
  c.loop(33, (dt) => { if (charging) { pw += dir * dt * 1.1; if (pw >= 1) { pw = 1; dir = -1; } else if (pw <= 0) { pw = 0; dir = 1; } const y = GY1 - pw * (GY1 - GY0); st.$('#gf').setAttribute('y', y); st.$('#gf').setAttribute('height', GY1 - y); } });
  setRound();
}

// A：開市第一位客人（推鐵捲門後結帳，做第一筆生意）
const SHOPS = [['雞排攤', '雞排', 70, 'finance'], ['珍奶店', '珍奶', 55, 'student'], ['水果攤', '芒果', 88, 'mama'], ['早餐店', '蛋餅', 40, 'driver'], ['滷味攤', '滷味', 65, 'worker']];
function checkout(st, o, c) {
  const shop = pick(SHOPS), guest = [c.guest, shop[3], 'boss', 'kid'].find((id) => id && (hasArt('cj-guest-' + id) || head(o, id))) || 'boss';
  // 有全身站姿圖就整個人站在攤子前面（腳踩地），沒有就用大頭
  const who = hasArt('cj-guest-' + guest) ? `<image href="${artUrl('cj-guest-' + guest)}" x="-62" y="-60" width="124" height="210" preserveAspectRatio="xMidYMax meet"/>` : headImg(o, guest, 120);
  const R = 2; let r = 0, ok = 0, locked = false;
  st.set(`${bg('chunjie-kaigong', '#F6D2A4', '#E8AC72', .1)}${pill('sp', 180, 134, 250, `今天開的是：${shop[0]}`)}<g id="gs" transform="translate(${hasArt('cj-guest-' + guest) ? 92 : 110} 340)">${who}</g><g id="bb"></g>
    <rect x="170" y="400" width="170" height="70" rx="8" fill="#C8302A" stroke="#7A1410" stroke-width="4"/>${T(255, 445, shop[0], 22, '#FFE14A', '#7A1410')}<g id="q"></g>`);
  st.say(`鐵捲門推上去了，今年<b>第一筆生意</b>上門！算對找的錢，財神整年都來。今天開的是${shop[0]}。`, 'temple');
  const show = () => {
    if (r >= R) { st.buttons([]); st.sfx.chime(); st.burst('coin', 180, 300, 18); st.floatText(ok === R ? '開市大吉！' : '開市大吉，生意興隆！', 180, 270, '#FFE08A'); return st.later(1500, c.go); }
    locked = false; const n = 2 + Math.floor(Math.random() * 2), price = n * shop[2], pay = pick([200, 500, 1000].filter((x) => x > price + 10)), change = pay - price;
    st.$('#bb').innerHTML = bubble('bq', 180, 230, 300, 50, [`老闆，${n} 份${shop[1]}！`, `（一份 ${shop[2]} 元，我給你 ${pay} 元）`], 13);
    const s = new Set([change]); while (s.size < 3) s.add(change + pick([-50, -20, -10, 10, 20, 50, 100]) );
    st.$('#q').innerHTML = T(255, 500, `共 ${price} 元，要找多少？`, 15, '#FFF4E0', '#5A2A14');
    st.buttons(shuffle([...s]).map((v) => ({ label: `找 ${v} 元`, on: () => ans(v === change, change) }))); st.progress(r, R);
  };
  const ans = (good, ch) => { if (locked) return; locked = true; if (good) { ok++; st.sfx.chime(); st.floatText(/[68]/.test(String(ch)) ? `找 ${ch}，好彩頭！` : '算得真準！', 180, 300, '#FFE08A'); } else { st.sfx.knock(); st.floatText(`其實要找 ${ch} 元`, 180, 300, '#FFB0A0'); } r++; st.later(1300, show); };
  show();
}

export function day5(st, o, sweep, light, coins, shutter) {
  const pool = pickX('d5', [['sweep', sweep], ['alarm', alarm], ['lion', lion]]);
  const before = pool.filter((x) => x[0] !== 'lion').map((x) => x[1]), after = pool.filter((x) => x[0] === 'lion').map((x) => x[1]);
  const lightRound = (s, oo, cc) => light(s, oo, cc.go);
  // 推開鐵捲門看到的那位客人，就是接下來結帳的客人
  const shutterA = (s, oo, cc) => { const c2 = { ...cc, go: () => { cc.offs.forEach((f) => f()); cc.offs = []; cc.guest = c2.guest; checkout(s, oo, cc); } }; shutter(s, oo, c2); };
  chain(st, o, [...before, ...(import.meta.env.DEV && window.__cjForce?.skip ? [(s, oo, cc) => checkout(s, oo, cc)] : [lightRound, coins, shutterA]), ...after], () => {
    st.sfx.chime(); st.floatText('開工大吉', 180, 300, '#FFE08A');
    o.done(`鞭炮響了，金幣接了 ${o.coinsGot ?? 0} 枚，第一筆生意也做成了${pool.some((x) => x[0] === 'sweep') ? '，窮神趕走了' : ''}${pool.some((x) => x[0] === 'lion') ? '，舞獅也採到青' : ''}。開工大吉，財神爺聽到鞭炮聲就會來。要不要順便去財神殿拜一下？`);
    st.later(50, () => st.buttons([{ label: '去財神殿迎財神', primary: true, on: () => o.goHall('cai') }, { label: '回到殿裡', on: () => o.goHall(null) }]));
  });
}

// 加碼玩法標記（mini/morefest.js）
Object.assign(bowls, { xid: 'cjbowls' }); Object.assign(hideSeek, { xid: 'cjhide' }); Object.assign(traffic, { xid: 'cjtraffic' }); Object.assign(invites, { xid: 'cjinvite' }); Object.assign(lightsRound, { xid: 'cjlights' }); Object.assign(trash, { xid: 'cjtrash' }); Object.assign(lion, { xid: 'cjlion' });

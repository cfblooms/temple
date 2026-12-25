// 殿裡的 15 個玩法（A 固定、B/C 隨機）。每項：scene 畫底、A/B/C = (st, o, next)。
import { BRUSH_SVG, clamp, rand, pick, place, sample, shuffle, book, mi, ai, head, faceOf, blob, bubble, lines, esc, scene, sign, setText, draggable, D, STAR, miniUrl, assetUrl, sayShort } from './kit.js';
import { lunarYear, clash } from '../taisui.js';
import { lang as curLang, t as tr } from '../i18n.js';
const wrapEn = (str, n = 34) => { const o = []; let cur = ''; for (const w of String(str).split(' ')) { if (cur && (cur + ' ' + w).length > n) { o.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } o.push(cur); return o.join('\n'); };
import { order, pour, circle, holdMeter, trace, catcher, tapRush, choose, sorter, matchPairs, snap, tapSeq, shake, wobbleTap, shells, claw, guard, chain } from './recipes.js';

const god = (file, w = 120, x = 180, y = 150) => `<g transform="translate(${x} ${y})"><ellipse cy="${w * .3}" rx="${w * .5}" ry="${w * .5}" fill="#FFE29A" opacity=".25"/>${ai(`gods/${file}`, w, w)}</g>`;
const table = (y = 470) => `<g transform="translate(180 ${y + 19})">${mi('table', 340, 69, `<g transform="translate(-180 ${-y - 19})"><rect x="20" y="${y - 16}" width="320" height="26" rx="8" fill="#B5703A" stroke="#6B3A18" stroke-width="3"/><rect x="34" y="${y + 8}" width="14" height="40" fill="#8A5326"/><rect x="312" y="${y + 8}" width="14" height="40" fill="#8A5326"/></g>`)}</g>`;
const say2 = (st, t, who = 'god') => sayShort(st, t, who);
const set = (st, hall, extra = '', tb = 470) => st.set(`${scene(hall, { table: tb + 20, dim: .12 })}${extra}`);
const tipAt = (t, y = 612) => lines(t, 180, y);
const faceH = (o, id, r = 30) => head(faceOf(o, id), r);
const randChars = (n, ex = []) => shuffle(['glam', 'hoodie', 'finance', 'shades', 'kid', 'student', 'dad', 'mom', 'senior', 'junior', 'engineer', 'taimei', 'driver', 'lawyer'].filter((c) => !ex.includes(c))).slice(0, n);

/* ====== 正殿・獻供 ====== */
const OFFER_LINES = ['媽祖笑著點頭：「擺得很用心。」', '媽祖說：「香香的，我聞到了。」', '千里眼拍拍手：「這盤好看！」', '順風耳聽見媽祖心情很好，也跟著笑了。', '媽祖：「出海的人，今天都平安。」', '媽祖輕輕說：「你有這份心就夠了。」', '媽祖：「今天的你看起來精神不錯。」', '千里眼：「我看到你這一路都很誠心。」', '順風耳：「我聽到你的心跳了，很平靜。」', '媽祖眨了眨眼：「下次我想吃糕餅。」'];
const OFFER_RARE = '（稀有）媽祖悄悄在供桌上放了一顆金色橘子：「這個給你，不要跟別人說。」';
const TABOO = { guava: ['芭樂', '芭樂籽多，傳說會「拔」走福氣，供桌上不放'], tomato: ['番茄', '番茄軟爛又多籽，老一輩不拿來拜'], sugarapple: ['釋迦', '釋迦長得像佛頭，拿來拜有點不敬'] };
const OFFER_ITEMS = {
  fruit: ['三顆橘子', '一盤水果', 'offer/fruit', '#F08A24'], flowers: ['白色的花', '一束鮮花', 'offer/flowers', '#F4EDE0'], cakes: ['一盤糕餅', '糕餅', 'offer/cakes', '#E8B060'], tea: ['清茶七分滿', '清茶', 'offer/tea', '#C9822C'],
};
export const offer = {
  id: 'offer',
  scene: (st) => set(st, 'mazu', '', 410), // 正殿背景本身就有媽祖和千里眼順風耳
  A(st, o, next) {
    const keys = sample(Object.keys(OFFER_ITEMS), 4, 'offer-asks'); const need = keys.slice(0, 2 + (Math.random() < .5 ? 1 : 0));
    const taboo = sample(Object.keys(TABOO), 2); const slots = [[72, 150], [288, 150], [180, 70]];
    const mk = (k) => ({ k, name: OFFER_ITEMS[k][1], svg: ai(OFFER_ITEMS[k][2], 64, 64, blob(OFFER_ITEMS[k][3], '')), w: 64 });
    const pool = shuffle([...keys.map(mk), ...taboo.map((k) => ({ k, name: TABOO[k][0], svg: mi(k, 64, 64, blob(k === 'guava' ? '#9ACD6B' : k === 'tomato' ? '#E0443E' : '#7BBF6A', TABOO[k][0][0])), w: 64 }))]);
    say2(st, '千里眼、順風耳頭上冒出<b>點單泡泡</b>，從下面的托盤挑對的，拖到供桌上。<b>有些東西不能拜</b>，小心。', 'temple');
    order(st, o, {
      targets: [{ id: 0, x: 180, y: 400, r: 120 }],
      asks: need.map((k, i) => ({ t: 0, text: OFFER_ITEMS[k][0], ok: [k], bx: slots[i][0], by: slots[i][1], w: 140, thanks: '好！' })),
      pool, trayY: 570,
      wrong: (it) => TABOO[it.k] ? TABOO[it.k][1] : '這個跟點單不一樣喔',
    }, () => {
      const t = need.includes('tea');
      const fin = () => { const cnt = book(o, 'offer', need.join('+')); next(`${Math.random() < .06 ? OFFER_RARE : pick(OFFER_LINES)}（供桌上的點單，你收集了 ${cnt} 種組合）`); };
      if (!t) return fin();
      say2(st, '清茶要<b>倒到七分滿</b>：按住茶壺，拿到杯子上面，到金線放手。茶壺浮在手指上方。', 'temple');
      pour(st, o, { x: 180, y: 440, cupW: 60, cupH: 64, target: .7, tol: .12, rate: .42, goal: '七分滿', itemSvg: ai('offer/tea', 70, 70, blob('#C9822C', '茶')), itemHome: [290, 540] }, (r) => { say2(st, r.ok ? '七分滿，剛剛好，「茶七酒八」。' : '茶倒得不太準，不過心意到了。', 'god'); fin(); });
    });
  },
  B(st, o, next) { // 擺盤對稱
    const xs = [70, 125, 180, 235, 290], bad = 1 + Math.floor(Math.random() * 3), y = 420; say2(st, '水果要<b>左右對稱</b>。順風耳說有一顆歪了，把它拖回虛線框。', 'god');
    const fr = (k) => ai('offer/fruit', 52, 52, blob('#F08A24', ''));
    st.add(`${xs.map((x, i) => i === bad ? '' : `<g transform="translate(${x} ${y})">${fr()}</g>`).join('')}`);
    snap(st, o, { items: [{ svg: fr(), from: [xs[bad] + pick([-18, 18]), y + 70], to: [xs[bad], y], r: 28 }], label: '把歪掉的水果拖回虛線框' }, () => next('順風耳豎起大拇指：「這下對稱了。」'));
  },
  C(st, o, next) { // 插花配色
    const taste = pick([['我喜歡紅紅火火的', 'red'], ['我喜歡素雅的白色', 'white'], ['我喜歡黃澄澄的', 'yellow']]);
    const C = { red: ['紅', '#E0443E'], white: ['白', '#F4EDE0'], yellow: ['黃', '#F3C64A'] };
    say2(st, `花瓶要插花。千里眼今天的口味：<b>${taste[0].slice(3)}</b>。`, 'god');
    choose(st, o, { q: `千里眼說：「${taste[0]}」\n選一束花`, opts: Object.entries(C).map(([k, [n, c]]) => ({ k, label: `${n}花`, svg: ai('offer/flowers', 56, 56, blob(c, '')), ok: k === taste[1], hint: '千里眼搖搖頭：我不是這個口味' })) }, () => next('千里眼看了很久：「配色高明，這束花就是我要的。」'));
  },
};

/* ====== 月老・喜糖 ====== */
const CANDY = { 'candy-red': ['草莓', '#E0443E', '我愛草莓酸酸的'], 'candy-pink': ['蜜桃', '#F7A2B4', '我喜歡粉粉的蜜桃味'], 'candy-gold': ['焦糖', '#E0A83A', '越甜越好，焦糖最棒'], 'candy-white': ['牛奶', '#F4EDE0', '我要奶香的'], 'candy-purple': ['汽水', '#9A6BCB', '我喜歡會冒泡的'] };
const LOVE = ['喜歡一個人，不是一直想見他，而是見到他以後，想把最好的自己留給他。', '緣分不是等來的，是你每次往前走一小步，剛好都遇見。', '先把自己喜歡好，再被喜歡就不慌張。', '對的人不會讓你猜，他會讓你安心。', '糖是甜的，但分給別人以後會更甜。', '好好吃飯，好好睡覺，好緣分也要吃飽才有力氣。'];
export const yuecandy = {
  id: 'yuecandy',
  scene: (st) => set(st, 'yue', table(430)),
  A(st, o, next) {
    const kinds = sample(Object.keys(CANDY), 3), who = randChars(3), xs = [62, 180, 298];
    say2(st, '三位香客頭上有話，<b>把糖拖給對的人</b>。每個人想要的口味不一樣。', 'temple');
    const pool = shuffle(Object.keys(CANDY)).map((k) => ({ k, name: CANDY[k][0], svg: mi(k, 52, 52, blob(CANDY[k][1], '糖')), w: 52 }));
    order(st, o, {
      targets: who.map((c, i) => ({ id: i, x: xs[i], y: 350, r: 62, svg: faceH(o, c, 34) })),
      asks: kinds.map((k, i) => ({ t: i, text: CANDY[k][2], ok: [k], bx: xs[i], by: 232, w: 112, tail: 0, thanks: '甜！' })),
      pool, trayY: 560, wrong: (it) => '不是我想要的口味喔',
    }, () => { const n = book(o, 'yuecandy', kinds.join('+')); next(`給對了，三位香客頭上各冒出一小段紅線，月老笑瞇瞇。（收集 ${n} 種組合）`); });
  },
  B(st, o, next) { // 搖糖盒（12-21 G2-B：按住放手→左右搖）
    say2(st, '喜糖盒卡住了，<b>手指左右快滑</b>（或搖手機）把糖搖出來。', 'god');
    shake(st, o, { need: 8, svg: mi('candy-red', 96, 96, blob('#E0443E', '糖')), label: '左右快滑，或搖一搖手機' }, () => next(`糖搖出來了，月老分你一顆：「${pick(LOVE)}」`));
  },
  C(st, o, next) { // 拆糖紙
    const msg = pick(LOVE); say2(st, '左右<b>繞圈扭開糖紙</b>，裡面藏一句戀愛小語。', 'god');
    circle(st, o, { cx: 180, cy: 400, turns: 1.6, hint: 70, svg: mi('candy-pink', 110, 110, blob('#F7A2B4', '糖')), rot: .6 }, () => { st.floatText('打開了！', 180, 300, STAR); next(`糖紙裡寫著：「${msg}」`); });
  },
};

/* ====== 土地公・麻糬 ====== */
export const mochi = {
  id: 'mochi',
  scene: (st) => set(st, 'tudi', table(480)),
  A(st, o, next) { // 搗麻糬：上滑舉杵、下滑搗；阿伯翻麵時不能搗
    let hits = 0, lifted = false, flipping = false, fin = false; const need = 7;
    st.set(`${scene('tudi', { table: 500, dim: .12 })}<g transform="translate(180 470)">${mi('mortar', 150, 110, blob('#8A5A33', '臼'))}</g><g id="pst" transform="translate(180 330)">${mi('pestle', 40, 120, (w, h) => `<rect x="-8" y="-60" width="16" height="120" rx="8" fill="#B58A5A" stroke="#6B3A18" stroke-width="3"/><rect x="-14" y="30" width="28" height="30" rx="10" fill="#9C6F42"/>`)}</g><g transform="translate(300 420)">${faceH(o, 'farmer', 34)}</g><g id="fbub">${bubble(285, 300, '準備好了！', { w: 110, tail: 0 })}</g>${sign('mc', `0 / ${need}`, 130)}${lines('往上滑舉杵，往下滑搗；阿伯翻麵時不能搗', 180, 612)}`);
    const pst = st.$('#pst'), fb = st.$('#fbub'), setB = (t) => { fb.innerHTML = bubble(285, 300, t, { w: 110 }); };
    say2(st, '<b>往上滑舉起木杵，往下滑搗</b>。阿伯伸手翻麵團的時候不能搗，他會喊「欸欸欸」！', 'temple');
    const cycle = () => { if (fin || !st.alive) return; st.later(rand(1500, 3000), () => { if (fin) return; flipping = true; setB('欸欸欸，我在翻！'); st.later(rand(900, 1300), () => { flipping = false; setB('好，搗吧！'); cycle(); }); }); };
    cycle();
    const act = (d) => {
      if (fin) return;
      if (d < 0) { lifted = true; place(pst, 180, 270); st.sfx.pop(); return; }
      if (!lifted) return; lifted = false;
      st.tween(120, (k, e) => place(pst, 180, 270 + 130 * e), () => {
        if (flipping) { st.floatText('欸欸欸！手！', 180, 220, '#FFD0B0'); st.sfx.pop(); setB('小心我的手！'); place(pst, 180, 330); return; }
        hits++; setText(st, 'mc', `${hits} / ${need}`); st.burst('spark', 180, 460, 6); st.sfx.pop(); place(pst, 180, 330);
        if (hits >= need) { fin = true; st.buttons([]); st.later(400, () => peanut()); }
      });
    };
    let y0 = 0; st.touch({ down(p) { y0 = p.y; }, up(p) { const dy = p.y - y0; if (Math.abs(dy) > 28) act(dy < 0 ? -1 : 1); } });
    st.buttons([{ label: '舉杵', on: () => act(-1) }, { label: '搗', on: () => act(1) }]);
    const peanut = () => { say2(st, '麻糬搗好了！在麻糬旁邊<b>畫圈</b>，裹上花生粉。', 'temple'); st.set(`${scene('tudi', { table: 500, dim: .12 })}`); circle(st, o, { cx: 180, cy: 420, turns: 2, hint: 80, svg: ai('tudi/mochi', 130, 100, blob('#F4EDE0', '糬')), rot: 0, grow: .08 }, () => { const n = book(o, 'mochi', pick(['花生', '芝麻'])); next('土地公笑呵呵：「黏住好財運！」'); }); };
  },
  B(st, o, next) { // 搓麻糬
    const n = 2 + Math.floor(Math.random() * 2); say2(st, `土地公要 <b>${n} 顆</b>麻糬。在麻糬旁邊畫圈搓圓。`, 'god'); let i = 0;
    const one = () => { st.floatText(`第 ${i + 1} 顆`, 180, 260, STAR); circle(st, o, { cx: 180, cy: 400, turns: 1.6, hint: 70, svg: ai('tudi/mochi', 100, 80, blob('#F4EDE0', '糬')), rot: 0, grow: .1 }, () => { i++; if (i >= n) next(`搓了 ${n} 顆，土地公一顆一顆數：「對，剛剛好。」`); else one(); }); };
    one();
  },
  C(st, o, next) { // 拉麻糬（12-21 G2-B：按住放手→沿彎彎的線往上拉）
    say2(st, '麻糬要<b>沿著虛線慢慢往上拉</b>，彎彎的才不會斷。拉越長越「長長久久」。', 'god');
    st.add(`<g transform="translate(180 500)">${ai('tudi/mochi', 120, 90, blob('#F4EDE0', '糬'))}</g>`);
    const x0 = rand(-1, 1) < 0 ? -1 : 1, pts = [[180, 470], [180 + 40 * x0, 420], [180 - 30 * x0, 360], [180 + 30 * x0, 300], [180, 240]];
    trace(st, o, { pts, brushSvg: `<circle r="16" fill="#F4EDE0" stroke="#B59A7A" stroke-width="3"/>`, color: '#F4EDE0', width: 14, tol: 24 }, () => next('麻糬拉得又細又長，土地公：「長長久久，黏住好運。」'));
  },
};

/* ====== 文昌・聰明菜 ====== */
const VEG = { 'veg-garlic': ['蒜', '#F4EDE0', '要會算數'], 'veg-celery': ['芹菜', '#7BBF6A', '要勤勞'], 'veg-scallion': ['蔥', '#9ACD6B', '要聰明'], 'veg-radish': ['菜頭', '#F4EDE0', '要有好彩頭'], 'veg-kongxin': ['空心菜', '#7BBF6A', ''], 'veg-bitter': ['苦瓜', '#7BBF6A', ''] };
export const wenveg = {
  id: 'wenveg',
  scene: (st) => set(st, 'wen', `${table(430)}${god('guangong', 0)}`),
  A(st, o, next) {
    const good = sample(['veg-garlic', 'veg-celery', 'veg-scallion', 'veg-radish'], 3, 'wenveg'), pool = shuffle(Object.keys(VEG)).map((k) => ({ k, name: VEG[k][0], svg: mi(k, 52, 52, blob(VEG[k][1], VEG[k][0][0])), w: 52 }));
    say2(st, '文昌帝君出了三張<b>考題卡</b><span>：</span><span>挑「諧音」對的菜，拖給祂。</span><span>陷阱菜小心！</span>', 'temple');
    order(st, o, { targets: [{ id: 0, x: 180, y: 300, r: 130, svg: `<g transform="translate(0 -20)">${ai('wen/ticket', 80, 80, '')}</g>` }], asks: good.map((k, i) => ({ t: 0, text: `考題：${VEG[k][2]}`, ok: [k], bx: 180, by: 110 + i * 48, w: 190, thanks: '答對！' })), pool, trayY: 560, wrong: (it) => it.k === 'veg-kongxin' ? '空心菜？考試就「空」白了！' : it.k === 'veg-bitter' ? '苦瓜？書讀得太「苦」了！' : '這個諧音不是這題的答案' }, () => { const n = book(o, 'wenveg', good.join('+')); next(`文昌帝君滿意地捻鬍子：「蒜會算、芹菜勤、蔥聰明，三題全對！」`); });
  },
  B(st, o, next) { say2(st, '菜要綁成一束，在菜旁邊<b>畫圈，用紅繩繞三圈</b>。', 'god'); circle(st, o, { cx: 180, cy: 400, turns: 3, hint: 76, svg: ai('wen/veggies', 130, 110, blob('#7BBF6A', '菜')), grow: .05 }, () => next('紅繩綁好了，一束聰明菜，帶回家煮來吃。')); },
  C(st, o, next) { say2(st, '菜上長了黃葉，<b>點掉黃葉</b>才能供。', 'god'); st.add(`<g transform="translate(180 360)">${ai('wen/veggies', 220, 190, blob('#7BBF6A', '菜'))}</g>`); tapRush(st, o, { n: 5, life: 2600, gap: 600, area: [90, 280, 270, 420], svg: () => `<path d="M0 -14 q16 10 0 28 q-16 -10 0 -28z" fill="#D9B53A" stroke="#7A5A10" stroke-width="2.5"/>`, label: '點掉黃葉子' }, (r) => next(r.hit >= 4 ? '菜葉乾乾淨淨，文昌帝君：「用心的人，運氣不會差。」' : '還有幾片黃葉，文昌帝君笑：「瑕不掩瑜。」')); },
};

/* ====== 文昌・包中 ====== */
export const wenbuns = {
  id: 'wenbuns',
  scene: (st) => set(st, 'wen', table(440)),
  A(st, o, next) {
    const subj = pick(['國文', '數學', '英文', '自然', '社會']); const goal = 12 + 2 * Math.floor(Math.random() * 4);
    say2(st, `准考證上的科目是<b>${subj}</b>。先<b>畫圈捏褶</b>把包子包起來，再用毛筆點一個紅點。`, 'temple');
    let pr = 0;
    circle(st, o, { cx: 180, cy: 400, turns: 2.6, hint: 78, svg: mi('bun-open', 130, 110, blob('#F7E6C4', '包')), grow: .06, onProgress: (p) => { pr = p; } }, () => {
      const folds = Math.round(goal * (.8 + Math.random() * .4)); say2(st, `捏了 <b>${folds}</b> 褶，包好了。現在用毛筆點紅點，點越靠中心越「中」。`, 'temple');
      st.add(`<g transform="translate(180 400)">${mi('bun-pleated', 130, 110, blob('#FFF3D6', '中'))}</g>`);
      wobbleTap(st, o, { svg: `<circle cy="400" r="9" fill="#E0443E" stroke="#8A1A10" stroke-width="2"/>`, top: 300, bottom: 480, speed: 1, label: '紅點在晃，對準中間時點一下畫面' }, (r) => { const rank = r.avg > .68 ? '狀元' : r.avg > .5 ? '榜眼' : '探花'; const c = book(o, 'wenbuns', rank); next(`${folds} 褶、${rank}！文昌帝君：「${subj}要考好，包子先包好。」`); });
    });
  },
  B(st, o, next) { say2(st, '三籠包子在蒸籠裡晃，<b>每一籠都要點中紅點</b>，越快越準。', 'god'); st.add(`<g transform="translate(180 400)">${mi('bun-pleated', 120, 100, blob('#FFF3D6', '中'))}</g>`); wobbleTap(st, o, { svg: `<circle cy="400" r="8" fill="#E0443E"/>`, rounds: 3, speed: 1.5, top: 320, bottom: 480, label: '三籠都要點，對準中間時點一下' }, (r) => next(r.avg > .7 ? '三籠都「中」，包你金榜題名。' : '有幾籠偏了，下次再來。')); },
  C(st, o, next) { say2(st, '蒸氣太多看不到包子，<b>在蒸籠外圍畫圈</b>把蒸氣搧開。', 'god'); circle(st, o, { cx: 180, cy: 420, turns: 2, hint: 90, grow: 0, svg: mi('bun-pleated', 120, 100, blob('#FFF3D6', '中')), onProgress: () => { if (Math.random() < .25) st.emit?.('steam', 180 + rand(-40, 40), 380, { vy: -60, life: .9 }); } }, () => next('蒸氣散開，白胖胖的包子露出來，一個「包中」。')); },
};

/* ====== 濟公・敬一杯 ====== */
const CUPS = { small: ['小酒杯', 44, 46, .8, 'ji/cup', 12], bamboo: ['竹杯', 50, 70, .85, 'cup-bamboo', 0], bowl: ['大碗', 92, 52, .8, 'cup-bowl', 0] };
const DRUNK = ['濟公打了個嗝：「酒肉穿腸過，佛祖心中留。」', '濟公：「天下沒有煩惱，只有想不開的人。」', '濟公晃晃扇子：「今天不練功，練睡覺。」', '濟公嘿嘿笑：「這杯我敬你，下杯你也敬自己。」'];
export const jiwine = {
  id: 'jiwine',
  scene: (st) => set(st, 'ji', table(450)),
  A(st, o, next) {
    const k = pick(Object.keys(CUPS)), [nm, W, H, tg, key] = CUPS[k]; say2(st, `濟公今天用<b>${nm}</b>，手還會晃。按住酒葫蘆往旁邊傾，酒到金線就放手。葫蘆浮在手指上方。`, 'temple');
    pour(st, o, { x: 180, y: 470, cupW: W + 20, cupH: H, target: tg, tol: .1, rate: .4, color: '#E8A23A', goal: '剛好滿', wobble: 20, itemSvg: ai('ji/gourd', 76, 76, blob('#C9822C', '酒')), itemHome: [290, 560], overSay: '倒太多，溢出來了！', underSay: '還沒滿，再倒一點。' }, (r) => { const c = book(o, 'jiwine', nm); next(r.over ? '酒溢出來，濟公低頭把桌上的酒舔乾淨：「不浪費，不浪費。」' : r.ok ? `剛剛好！濟公一口乾。${pick(DRUNK)}` : '倒得不太準，濟公：「半杯也是酒。」'); });
  },
  B(st, o, next) { say2(st, '濟公喝熱了，拿<b>扇子沿著虛線</b>幫他搧一陣「之」字風。', 'god'); const up = pick([0, 1]); trace(st, o, { pts: [[70, up ? 440 : 360], [125, up ? 360 : 440], [180, up ? 440 : 360], [235, up ? 360 : 440], [290, up ? 440 : 360]], brushSvg: ai('ji/fan', 60, 60, blob('#C9822C', '扇')), color: '#BFE3F0', width: 8, tol: 26 }, () => next(`風搧到了，濟公舒服地瞇起眼。${pick(DRUNK)}`)); },
  C(st, o, next) { say2(st, '三個葫蘆交換位置，<b>猜哪一個有酒</b>。', 'god'); shells(st, o, { cup: ai('ji/gourd', 70, 70, blob('#C9822C', '葫')), ball: `<circle r="13" fill="#E8A23A" stroke="#8A5A10" stroke-width="3"/>`, swaps: 6 }, (r) => next(r.ok ? '猜中了！濟公：「好眼力，這杯算你的。」' : '濟公樂得拍肚皮：「被我騙到了吧！」')); },
};

/* ====== 三太子・零食 ====== */
const SNACK = { 'snack-gum': ['口香糖', '#7BCFE8', '可以吹泡泡', '吹一吹會變大'], 'snack-pop': ['跳跳糖', '#E0443E', '會在嘴巴裡跳', '放進嘴巴會劈啪響'], 'snack-lolly': ['棒棒糖', '#F7A2B4', '圓圓的可以舔很久', '有一根棍子'], 'snack-noodle': ['小朋友乾脆麵', '#E8B060', '可以捏碎再吃', '是麵，但不用煮'], 'snack-corn': ['爆米花', '#F3C64A', '金黃色一粒一粒', '電影院一定有'], 'snack-plum': ['話梅', '#8A4A2A', '酸酸鹹鹹的', '小小一顆，吃了會瞇眼'] };
export const sansnack = {
  id: 'sansnack',
  scene: (st) => set(st, 'san', table(450)),
  A(st, o, next) {
    const ks = shuffle(Object.keys(SNACK)), want = ks[0]; say2(st, '三太子頭上冒出描述，<b>猜他想要哪一樣零食</b>，拖給他。', 'temple');
    order(st, o, { targets: [{ id: 0, x: 180, y: 250, r: 110, svg: '' }], asks: [{ t: 0, text: `我想要……\n${SNACK[want][2]}的！`, ok: [want], bx: 180, by: 120, w: 220, thanks: '耶！' }], pool: ks.map((k) => ({ k, name: SNACK[k][0], svg: mi(k, 56, 56, blob(SNACK[k][1], SNACK[k][0][0])), w: 56 })), trayY: 560, wrong: (it) => `三太子嘟嘴：「不是${SNACK[it.k][0]}啦！提示：${SNACK[want][3]}」` }, () => { book(o, 'sansnack', SNACK[want][0]); next(`猜對了！三太子踩著風火輪轉一圈：「${SNACK[want][0]}最棒！」`); });
  },
  B(st, o, next) { say2(st, '養樂多要<b>先搖一搖</b>再插吸管：手指左右快滑，或搖手機。', 'god'); shake(st, o, { need: 8, svg: ai('san/yogurt', 100, 100, blob('#F4EDE0', '多')) }, () => next('搖得勻勻的，吸管一插，三太子咕嚕咕嚕喝光光。')); },
  C(st, o, next) { say2(st, '廟口夾娃娃！<b>爪子對準想要的，點一下放下去</b>，夾到哪樣就獻哪樣。', 'god'); const pr = shuffle(Object.keys(SNACK)).slice(0, 4).map((k) => ({ k, svg: mi(k, 44, 44, blob(SNACK[k][1], SNACK[k][0][0])) })); claw(st, o, { prizes: pr }, (r) => next(`夾到了${SNACK[r.got.k][0]}！三太子：「廟口最好玩！」`)); },
};

/* ====== 註生娘娘・虎頭鞋 ====== */
export const zsshoes = {
  id: 'zsshoes',
  scene: (st) => set(st, 'zs', table(470)),
  A(st, o, next) {
    const hue = pick([0, 40, 300, 180]); say2(st, '鞋子做好了，只差<b>眼睛和鬍鬚</b>。針浮在手指上方，沿虛線縫過去，縫得越貼線老虎越有神。', 'temple');
    st.add(`<g transform="translate(180 370)" style="filter:hue-rotate(${hue}deg)">${mi('shoe-blank', 190, 140, blob('#E0443E', ''))}</g>`);
    const needle = `<line x1="0" y1="0" x2="0" y2="50" stroke="#D8D8E0" stroke-width="4"/><circle cy="46" r="5" fill="none" stroke="#D8D8E0" stroke-width="2"/><path d="M0 46 q-30 30 -10 70" stroke="#E0443E" stroke-width="3" fill="none"/>`;
    const eye = Array.from({ length: 9 }, (_, i) => [150 + 16 * Math.cos(i / 8 * Math.PI * 2), 340 + 16 * Math.sin(i / 8 * Math.PI * 2)]);
    const whisk = [[130, 400], [100, 392], [128, 406], [102, 414]];
    chain([(c) => trace(st, o, { pts: eye, brushSvg: needle, color: '#2A1810', width: 5, tol: 20 }, c), (c) => trace(st, o, { pts: whisk, brushSvg: needle, color: '#2A1810', width: 4, tol: 20 }, c)], () => {
      st.add(`<g transform="translate(150 340)"><circle r="9" fill="#fff" stroke="#2A1810" stroke-width="3"/><circle r="4" fill="#2A1810"/></g>`);
      choose(st, o, { q: '縫好了！寫給誰的？', opts: [{ k: 1, label: '寶寶', ok: true }, { k: 2, label: '孫子孫女', ok: true }, { k: 3, label: '朋友的孩子', ok: true }] }, (r) => { book(o, 'zsshoes', r.op.label); next(`給${r.op.label}的虎頭鞋，老虎眼睛圓圓有神，娘娘：「虎頭虎腦，平安長大。」`); });
    });
  },
  B(st, o, next) { say2(st, '一堆小鞋翻牌，<b>找出成對的虎頭鞋</b>。', 'god'); const cs = ['#E0443E', '#F3C64A', '#F7A2B4']; matchPairs(st, o, { pairs: cs.map((c) => `<g transform="translate(0 0)">${mi('shoe-blank', 60, 46, blob(c, ''))}</g>`), label: '翻開兩張一樣顏色的虎頭鞋' }, () => next('三雙都找到了，娘娘笑：「好事成雙。」')); },
  C(st, o, next) { say2(st, '鞋頭要<b>朝向神明</b>擺好，再用紅線繞一圈。', 'god'); const sh = mi('shoe-blank', 80, 60, blob('#E0443E', '')); snap(st, o, { items: [{ svg: sh, from: [100, 560], to: [130, 420], r: 30 }, { svg: sh, from: [260, 560], to: [230, 420], r: 30 }], label: '把兩隻鞋拖到虛線框，鞋頭朝上' }, () => circle(st, o, { cx: 180, cy: 420, turns: 1.2, hint: 100, ring: true, svg: `<path d="M-50 0 h100" stroke="#E0443E" stroke-width="6" stroke-linecap="round"/>` }, () => next('兩隻鞋擺得整整齊齊，紅線一繞，娘娘點點頭。'))); },
};

/* ====== 太歲・添油 ====== */
export const tsoil = {
  id: 'tsoil',
  scene: (st) => set(st, 'ts', table(460)),
  A(st, o, next) {
    const names = sample(['你', '媽媽', '爸爸', '阿公', '阿嬤', '弟弟'], 3), tg = [rand(.5, .8), rand(.5, .8), rand(.5, .8)]; let i = 0;
    say2(st, '光明燈櫃上亮著<b>家人的燈</b>，每盞油量不一樣，燈盞上有刻度線。按住油壺倒到刻度，一盞一盞添。', 'temple');
    const one = () => {
      if (i >= 3) { st.burst('star', 180, 300, 30); return next('全櫃的燈一起亮了一下，太歲星君：「一家人的燈，都亮亮的。」'); }
      st.add(`<g id="lampT" transform="translate(180 330)">${ai('ts/lamp-on', 90, 90, blob('#F3C64A', '燈'))}${lines(`${names[i]}的燈`, 0, 64)}</g>`);
      pour(st, o, { x: 180, y: 520, cupW: 58, cupH: 66, target: tg[i], tol: .12, rate: .45, color: '#F0B83A', goal: '刻度', itemSvg: ai('ts/oilpot', 80, 80, blob('#B58A5A', '油')), itemHome: [290, 580], overSay: '倒太多，油溢出來了！' }, () => { st.$('#lampT')?.remove(); st.burst('spark', 180, 330, 10); st.sfx.chime?.(); i++; one(); });
    };
    one();
  },
  B(st, o, next) { say2(st, '燈芯太長冒黑煙，<b>剪刀沿著虛線剪</b>，剪歪了燈會不亮。', 'god'); st.add(`<g transform="translate(180 430)">${ai('ts/lamp-on', 100, 100, blob('#F3C64A', '燈'))}</g>`); const y = Math.round(rand(372, 392)); trace(st, o, { pts: [[130, y], [155, y - 4], [180, y], [205, y - 4], [230, y]], brushSvg: `<g transform="rotate(-90)"><circle cx="-14" cy="-6" r="8" fill="none" stroke="#6B7280" stroke-width="4"/><circle cx="-14" cy="8" r="8" fill="none" stroke="#6B7280" stroke-width="4"/><path d="M-6 -4 L26 4 M-6 6 L26 -2" stroke="#9CA3AF" stroke-width="4" stroke-linecap="round"/></g>`, color: '#FFFFFF', width: 3, tol: 20 }, () => next('燈芯剪得剛剛好，火苗穩穩的，不再冒黑煙。')); },
  C(st, o, next) { say2(st, '殿門吹進一陣風，<b>手放在畫面下面的框裡擋風</b>（手不遮燈）。', 'god'); guard(st, o, { x: 180, y: 400, svg: ai('ts/lamp-on', 100, 100, blob('#F3C64A', '燈')), gusts: 3 }, (r) => next(r.hurt < .6 ? '三陣風都擋住了，燈火一點都沒晃。' : '燈火晃了幾下，還好沒熄。')); },
};

/* ====== 母娘・蟠桃 ====== */
export const mupeach = {
  id: 'mupeach',
  scene: (st) => set(st, 'mu', `${table(500)}`),
  A(st, o, next) {
    const need = pick([3, 5]); const states = shuffle([...Array(need + 2).fill('ripe'), 'green', 'green', 'bitten', 'bitten'].slice(0, 9)); let got = 0, stolen = false;
    st.add(`<g transform="translate(180 310)">${mi('peach-tree', 300, 320, (w, h) => `<rect x="-14" y="30" width="28" height="140" fill="#7A4A22"/><ellipse cy="-30" rx="130" ry="100" fill="#7BBF6A" opacity=".75"/>`)}</g>`);
    const pos = [[100, 230], [180, 190], [260, 235], [120, 300], [220, 290], [160, 250], [90, 360], [270, 340], [190, 345]];
    const PC = { ripe: '#F7A2B4', green: '#9ACD6B', bitten: '#E8A0A8' };
    st.add(`${sign('mp', `0 / ${need}`, 120)}<g transform="translate(180 540)"><path d="M-50 -10 h100 l-12 40 h-76z" fill="#B58A5A" stroke="#6B3A18" stroke-width="3"/></g>${lines(`只摘熟的，湊滿 ${need} 顆（粉紅熟、青的沒熟、有咬痕不要）`, 180, 612)}`);
    say2(st, curLang === 'en' ? `Mother wants <b>${need}</b> immortal peaches. Pick only <b>ripe pink peaches</b>; green ones are not ripe yet, and ones with bird pecks are no good. A crane may fly by and steal one.` : `母娘要 <b>${need} 顆</b>蟠桃。只摘<b>粉紅色的熟桃</b>，青的還沒熟，有鳥啄痕的不要。仙鶴偶爾會飛來偷一顆。`, 'temple');
    states.forEach((s, i) => {
      const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${pos[i][0]} ${pos[i][1]})"><circle r="30" fill="#fff" opacity=".001"/>${(s === 'ripe' ? ai('mu/peach', 44, 44, blob(PC[s], '')) : mi(s === 'green' ? 'peach-green' : 'peach-bitten', 40, 40, blob(PC[s], s === 'bitten' ? '咬' : '')))}</g>`);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (el.dataset.d) return;
        if (s === 'ripe') { el.dataset.d = 1; got++; st.tween(350, (k, ee) => place(el, pos[i][0] + (180 - pos[i][0]) * ee, pos[i][1] + (540 - pos[i][1]) * ee), () => el.remove()); setText(st, 'mp', `${got} / ${need}`); st.sfx.pop();
          if (!stolen && got === Math.ceil(need / 2) && Math.random() < .6) { stolen = true; st.later(500, () => { got--; setText(st, 'mp', `${got} / ${need}`); st.floatText('仙鶴偷走一顆！', 180, 480, '#FFD0B0'); say2(st, '仙鶴飛來叼走一顆，再摘一顆補上。', 'temple'); }); }
          if (got >= need) st.later(700, () => { book(o, 'mupeach', String(need)); next(`${need} 顆熟透的蟠桃，母娘：「三千年一熟，給你吃一點。」`); });
        } else { st.floatText(s === 'green' ? '還沒熟！' : '被鳥啄過了', pos[i][0], pos[i][1] - 30, '#FFD0B0'); st.sfx.pop(); }
      });
    });
  },
  B(st, o, next) { say2(st, '捏壽桃：按住<b>把白麵團拉出尖頭</b>，再點上粉紅。', 'god'); chain([(c) => holdMeter(st, o, { zone: [.5, .8], speed: .35, ox: 180, oy: 430, svg: `<ellipse rx="56" ry="48" fill="#FFF3D6" stroke="#B58A5A" stroke-width="3"/>`, onTick: (v) => st.$('#hmobj')?.setAttribute('transform', `translate(180 ${430 - v * 20}) scale(${1 - v * .1} ${1 + v * .5})`), label: '按住往上拉尖，到綠色放手' }, c), (c) => { st.add(`<g transform="translate(180 410)"><ellipse rx="54" ry="60" fill="#FFF3D6" stroke="#B58A5A" stroke-width="3"/><path d="M0 -62 l-10 20 h20z" fill="#FFF3D6" stroke="#B58A5A" stroke-width="3"/></g>`); tapRush(st, o, { n: 4, life: 1800, gap: 500, area: [140, 380, 220, 450], svg: () => `<circle r="9" fill="#F7A2B4"/>`, label: '點上粉紅色' }, c); }], () => next('壽桃捏好了，尖尖的頭、粉粉的臉，母娘笑得很開心。')); },
  C(st, o, next) { say2(st, '仙鶴飛過掉桃子，<b>拖著籃子接</b>。接到 5 顆就夠。', 'god'); catcher(st, o, { n: 8, gap: .8, speed: 170, items: [ai('mu/peach', 44, 44, blob('#F7A2B4', ''))], basketSvg: `<path d="M-46 -8 h92 l-12 36 h-68z" fill="#B58A5A" stroke="#6B3A18" stroke-width="3"/>`, by: 520 }, (r) => next(r.caught >= 5 ? `接到 ${r.caught} 顆，仙鶴得意地叫了一聲。` : `接到 ${r.caught} 顆，仙鶴說：「下次我飛慢一點。」`)); },
};

/* ====== 淨身石槽 ====== */
export const wa = {
  id: 'wa',
  scene: (st) => st.set(`<g transform="translate(180 322.5)">${ai('pl/wa-bg', 360, 645, '<rect x="-180" y="-322.5" width="360" height="645" fill="#CFE0D6"/>')}</g>`),
  A(st, o, next) {
    const n = 3 + Math.floor(Math.random() * 4); const me = o.me?.kneel || o.me?.face; let side = 0, left = n, wet = false;
    const slotsP = shuffle([[135, 250], [225, 255], [130, 330], [230, 335], [150, 410], [212, 405], [180, 300]]); const spots = Array.from({ length: n }, (_, i) => ({ side: i % 3 === 2 ? 1 : 0, x: 292 + (slotsP[i][0] - 180) * .66, y: 470 + (slotsP[i][1] - 330) * .66 })); // 人縮小站在石槽旁的地面上
    st.add(`<g id="body" transform="translate(292 470) scale(.66 .66)">${me ? `<image href="${me}" x="-110" y="-190" width="220" height="280" preserveAspectRatio="xMidYMid meet"/>` : '<circle r="60" fill="#FFE0B8"/>'}</g><g id="sp"></g><text x="122" y="452" text-anchor="middle" class="fest-tip">石槽（先沾水）</text>${sign('wc', `晦氣 ${n}`, 120)}`);
    const draw = () => { st.$('#sp').innerHTML = spots.filter((s) => s.side === side && !s.gone).map((s, i) => `<g transform="translate(${s.x} ${s.y})" data-i="${spots.indexOf(s)}">${mi(['grime', 'grime2', 'grime3'][i % 3], [46, 56, 40][i % 3], [39, 35, 34][i % 3], `<ellipse rx="22" ry="16" fill="#555" opacity=".7"/><ellipse rx="12" ry="8" cx="-6" cy="-4" fill="#333" opacity=".6"/>`)}</g>`).join(''); setText(st, 'wc', `晦氣 ${left}`); };
    draw(); say2(st, `身上有 <b>${n} 團晦氣</b>，有的在背後，按「轉身」。楊柳枝浮在手指上方，<b>先在石槽沾水</b>，再拍到晦氣上。`, 'temple');
    const g = draggable(st, { id: 'wl', x: 110, y: 585, svg: `<path d="M0 40 q-6 -60 0 -90" stroke="#7A5A2A" stroke-width="5" fill="none"/>${[-50, -34, -18].map((y, i) => `<path d="M0 ${y} q${-22 - i * 3} 24 ${-10 - i * 3} 56" stroke="#6BAA55" stroke-width="3" fill="none"/>`).join('')}`, hit: 50 }, {
      onMove(_, x, y) { place(g, x, y, 1.05); if (D([x, y], [122, 497]) < 60 && !wet) { wet = true; st.floatText('沾水了', 122, 470, '#9FD8F0'); st.sfx.pop(); }
        if (wet) for (const s of spots) if (!s.gone && s.side === side && D([x, y], [s.x, s.y]) < 28) { s.gone = true; left--; wet = false; st.burst('star', s.x, s.y, 8); st.sfx.pop(); draw(); if (left <= 0) { st.buttons([]); st.burst('star', 292, 400, 30); st.later(700, () => next('身上的晦氣都拍掉了，整個人亮晶晶的，可以進廟了。')); } } },
      onDrop() { return false; },
    });
    st.buttons([{ label: '轉身', on: () => { side = 1 - side; st.$('#body').setAttribute('transform', `translate(292 470) scale(${side ? -.66 : .66} .66)`); draw(); } }]);
  },
  B(st, o, next) { say2(st, '洗手順序：<b>先左手，再右手，最後漱口</b>。', 'god'); tapSeq(st, o, { items: [{ label: '左手' }, { label: '右手' }, { label: '漱口' }], pos: [[80, 430], [180, 430], [280, 430]], hint: '順序是左手、右手、漱口' }, () => next('洗手漱口完成，心裡也清清爽爽。')); },
  C(st, o, next) {
    say2(st, '石槽的水時大時小，<b>拖著水瓢去接</b>，接滿才能用。', 'god'); let fill = 0, sx = 180, ph = 0, fin = false, last = 0, bx = 180;
    st.add(`<g id="strm"><rect x="-8" y="60" width="16" height="360" fill="#7FB8D8" opacity=".8" rx="8"/></g><rect x="30" y="610" width="300" height="10" rx="5" fill="#3A1A08" opacity=".6"/><rect id="wf" x="30" y="610" width="0" height="10" rx="5" fill="#7FD0F0"/>`);
    const str = st.$('#strm'), g = draggable(st, { id: 'ld', x: 180, y: 520, svg: `<path d="M-30 0 a30 30 0 0 0 60 0z" fill="#B58A5A" stroke="#6B3A18" stroke-width="3"/><rect x="20" y="-4" width="60" height="8" fill="#B58A5A"/>`, hit: 60 }, { onMove(_, x) { bx = clamp(x, 40, 320); place(g, bx, 520); }, onDrop() { return true; } });
    const loop = (t) => { if (!st.alive || fin) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; ph += dt; sx = 180 + Math.sin(ph * 1.1) * 110; const wd = .4 + .6 * Math.abs(Math.sin(ph * 1.7)); str.setAttribute('transform', `translate(${sx} 0) scale(${wd} 1)`); if (Math.abs(bx - sx) < 32) { fill += dt * .3 * wd; st.$('#wf').setAttribute('width', clamp(fill, 0, 1) * 300); if (fill >= 1) { fin = true; st.later(300, () => next('水瓢接得滿滿的，用清水淨手淨面。')); return; } } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
};

/* ====== 月老・愛心木牌：甩上掛勾 ====== */
const WISH_REPLY = ['月老讀了你的願望，點點頭：「條件不高，緣分在路上。」', '月老：「這個願望很誠實，我喜歡。」', '月老摸摸鬍子：「先把自己照顧好，剩下的交給我。」', '月老：「寫得這麼細，是不是已經有人選了？」', '月老偷笑：「這個願望，我記在本子上了。」'];
const STRANGER = ['希望下班回家有人留一盞燈', '想找個會陪我走夜市的人', '期待遇到一個說話算話的人', '希望他也喜歡下雨天'];
export const plaque = {
  id: 'plaque',
  scene: (st) => set(st, 'yue', `<rect x="${60}" y="120" width="26" height="400" fill="#B8392E" opacity=".9"/><rect x="274" y="120" width="26" height="400" fill="#B8392E" opacity=".9"/>`),
  A(st, o, next) {
    const wind = pick([-1, 1]) * rand(.4, 1), hx = Math.round(rand(110, 250)); let fails = 0, hist = [];
    const text = esc(o.text || '心願'); const W = (t) => `<g transform="translate(0 0)">${ai('yue/plaque', 56, 66, `<rect x="-26" y="-30" width="52" height="60" rx="6" fill="#E8B060" stroke="#8A5A2B" stroke-width="3"/>`)}<text y="6" text-anchor="middle" font-size="11" font-weight="800" fill="#4A2A14">${t}</text><path d="M0 -30 q-20 -40 -5 -70" stroke="#E0443E" stroke-width="3" fill="none"/></g>`;
    st.add(`<g transform="translate(${hx} 230)"><path d="M-14 0 q14 -22 28 0" fill="none" stroke="#6B3A18" stroke-width="6" stroke-linecap="round"/><circle cy="-6" r="4" fill="#C9822C"/></g><g transform="translate(180 130)"><path d="M${-50 * Math.sign(wind)} 0 h${100 * Math.sign(wind)} m${-10 * Math.sign(wind)} -9 l${10 * Math.sign(wind)} 9 ${-10 * Math.sign(wind)} 9" stroke="#CFE6FF" stroke-width="5" fill="none" stroke-linecap="round"/><text y="30" text-anchor="middle" class="fest-tip">風往${wind > 0 ? '右' : '左'}吹</text></g>${lines('按住木牌，往上甩，掛到勾子上', 180, 612)}`);
    say2(st, '寫好了！木牌綁著紅線，<b>按住往上甩</b>，把它甩到柱子的掛勾上。風會把它吹偏，沒勾到會掉下來。', 'temple');
    const g = draggable(st, { id: 'pl', x: 180, y: 540, svg: W(text.slice(0, 5)), hit: 56 }, {
      onMove(_, x, y) { hist.push([x, y, performance.now()]); if (hist.length > 6) hist.shift(); place(g, x, y, 1.05); },
      onDrop(_, x, y, el) {
        const a = hist[0], b = hist.at(-1); hist = []; if (!a || !b || b[2] - a[2] < 10) return false; const dt = (b[2] - a[2]) / 1000, vy = (b[1] - a[1]) / dt, vx = (b[0] - a[0]) / dt;
        if (vy > -350) { st.floatText('要往上甩！', 180, 480, '#FFD0B0'); return false; }
        const lx = x + vx * .2 + wind * 40, ok = Math.abs(lx - hx) < 30 || fails >= 2;
        const to = ok ? [hx, 250] : [lx, 560];
        st.tween(520, (k, e) => place(el, x + (to[0] - x) * e, y + (to[1] - y) * e - Math.sin(k * Math.PI) * 120, 1), () => { if (ok) { st.burst('heart', hx, 250, 12); st.sfx.chime?.(); st.later(500, () => { el.remove(); next(`木牌穩穩掛上去了，會隨風輕輕晃。`); }); } else { fails++; st.floatText('沒勾到，掉下來了', 180, 480, '#FFD0B0'); st.tween(250, (k2, e2) => place(el, to[0] + (180 - to[0]) * e2, 560 + (540 - 560) * e2, 1)); } });
        return true;
      },
    });
  },
  B(st, o, next) { say2(st, '木牌掛好了，<b>拉紅線沿虛線</b>從你的木牌繫到月老的姻緣簿。', 'god'); trace(st, o, { pts: [[90, 470], [130, 400], [180, 380], [230, 330], [270, 250]], brushSvg: `<circle r="10" fill="#E0443E" stroke="#8A1A10" stroke-width="3"/>`, color: '#E0443E', width: 5, tol: 26 }, () => next(pick(WISH_REPLY))); },
  C(st, o, next) { const w = pick(STRANGER); say2(st, `柱子上有另一塊陌生香客的木牌：「${esc(w)}」。<b>畫圈用紅線</b>把兩塊綁在一起，互相祝福。`, 'god'); const pq = (dx) => `<g transform="translate(${dx} 0)">${ai('yue/plaque', 56, 66, `<rect x="-26" y="-30" width="52" height="60" rx="6" fill="#E8B060" stroke="#8A5A2B" stroke-width="3"/>`)}</g>`; circle(st, o, { cx: 180, cy: 400, turns: 2, hint: 90, grow: 0, svg: `${pq(-32)}${pq(32)}` }, () => next(`你的木牌和陌生人的「${w}」綁在同一條紅線上。`)); },
};

/* ====== 土地公・福德樹：搖樹、用聚寶盆接 ====== */
export const tree = {
  id: 'tree',
  scene: (st) => set(st, 'tudi', ''),
  A(st, o, next) {
    say2(st, '福德樹今天掛著金葉子、小紅包，偶爾有一隻<b>毛毛蟲</b>。<b>左右快滑</b>（或搖手機）把東西搖下來。', 'temple');
    const tr = ai('tudi/tree-3', 250, 280, blob('#7BBF6A', '樹'));
    shake(st, o, { need: 6, x: 180, y: 300, svg: tr, label: '左右快快滑，搖樹！' }, () => {
      st.add(`<g transform="translate(180 300)" opacity=".9">${tr}</g>`); say2(st, '東西掉下來了！拖著<b>聚寶盆</b>左右移動去接，毛毛蟲不要接。', 'temple');
      catcher(st, o, { n: 9, gap: .7, speed: 160, items: [mi('leaf-gold', 36, 36, blob('#F3C64A', '葉')), mi('tree-hongbao', 36, 36, blob('#E0443E', '包'))], bad: () => Math.random() < .22, badSvg: mi('caterpillar', 40, 30, blob('#7BBF6A', '蟲')), badMsg: '哎呀毛毛蟲！', basketSvg: `<path d="M-48 -10 h96 q0 44 -48 44 q-48 0 -48 -44z" fill="#E8B84A" stroke="#8A5A10" stroke-width="3"/>`, by: 540 }, (r) => next(`接到 ${r.caught} 樣好東西${r.bads ? `，接到 ${r.bads} 隻毛毛蟲` : ''}，福德樹抖一抖，開心得葉子沙沙響。`));
    });
  },
  B(st, o, next) { say2(st, '在樹下<b>挖土</b>（繞圈），把願望紙條埋進去。', 'god'); circle(st, o, { cx: 180, cy: 480, turns: 2, hint: 70, svg: `<ellipse rx="50" ry="22" fill="#6B4A2A"/>`, grow: .05 }, () => next('紙條埋好了，等樹長大的時候，它會一起開出來。')); },
  C(st, o, next) { say2(st, '麻雀來啄嫩芽！<b>輕點牠</b>趕走。', 'god'); st.add(`<g transform="translate(180 330)">${ai('tudi/tree-2', 200, 220, blob('#7BBF6A', '芽'))}</g>`); tapRush(st, o, { n: 6, life: 1500, gap: 700, area: [60, 250, 300, 430], svg: () => `<ellipse rx="18" ry="12" fill="#9A7A52"/><circle cx="14" cy="-6" r="7" fill="#9A7A52"/><path d="M20 -6 l8 2 -8 3z" fill="#E8A23A"/>`, label: '點麻雀' }, (r) => next(r.hit >= 5 ? '麻雀全趕跑了，嫩芽安然無恙。' : '有幾隻偷啄了一口，嫩芽還好。')); },
};

/* ====== 關帝・春秋：秉燭夜讀 ====== */
const CQ = [
  { t: '答應別人的事，就算沒人記得，你自己要記得。', b: '記得', o: ['記得', '忘記', '推掉'], mean: '承諾是對自己的信用', q: '這句話在說什麼？', a: '承諾是對自己的信用', w: ['答應的事可以賴帳', '別人沒記得就算了'] },
  { t: '寧可慢一點做對，也不要快一點做錯。', b: '做對', o: ['做對', '做完', '做快'], mean: '正確比速度重要', q: '這句話在說什麼？', a: '正確比速度重要', w: ['越快越好', '做錯沒關係'] },
  { t: '不貪不該拿的，晚上就睡得著。', b: '睡得著', o: ['睡得著', '睡不著', '想不通'], mean: '心安才能入睡', q: '這句話在說什麼？', a: '心安才能入睡', w: ['拿越多越好', '晚上要熬夜'] },
  { t: '跌倒不丟臉，跌倒了不敢再站起來才可惜。', b: '站起來', o: ['站起來', '躺下去', '跑開'], mean: '跌倒後要再站起來', q: '這句話在說什麼？', a: '跌倒後要再站起來', w: ['不要冒險', '跌倒很丟臉'] },
  { t: '今天守住的一個小承諾，是明天大信用的開始。', b: '小承諾', o: ['小承諾', '大錢', '好運氣'], mean: '小事累積大信用', q: '這句話在說什麼？', a: '小事累積大信用', w: ['只有大事重要', '信用靠運氣'] },
];
export const chunqiu = {
  id: 'chunqiu',
  scene: (st) => st.set(`${scene('gg', { table: 645, dim: .5 })}<rect x="26" y="130" width="308" height="380" rx="10" fill="#E8D5A8" opacity=".25" stroke="#8A6A3A" stroke-width="3"/>`),
  A(st, o, next) {
    const c = pick(CQ); const disp = c.t.replace(c.b, '＿＿'), ls = []; for (let i = 0; i < disp.length; i += 9) ls.push(disp.slice(i, i + 9));
    st.add(`<g${curLang === 'en' ? ' data-no-i18n' : ''}>${ls.map((l, i) => `<text id="cq${i}" x="180" y="${230 + i * 56}" text-anchor="middle" font-size="26" font-family="serif" font-weight="900" fill="#FFE29A" opacity="0">${esc(l)}</text>`).join('')}</g>${curLang === 'en' ? lines(wrapEn(tr(c.t), 38), 180, 480 + (ls.length - 2) * 0, { fill: '#FFE29A' }) : ''}${lines('把燭台拿到書頁上，照到的字才會出現', 180, 612)}`);
    say2(st, curLang === 'en' ? '<b>Drag the candle over the dark page</b> to reveal the words, then pick the missing word.' : '書頁是暗的。<b>把燭台拖過去照亮</b>，照到哪裡字才浮出來。句子裡有個空格，三選一填對就蓋一個「守諾」印。', 'temple');
    const seen = new Set(); let done = false;
    const g = draggable(st, { id: 'cd', x: 270, y: 540, svg: `<rect x="-8" y="0" width="16" height="50" rx="4" fill="#E8C070" stroke="#8A5A2B" stroke-width="3"/><ellipse cy="-14" rx="7" ry="13" fill="#FFB43A"/><circle cy="-10" r="46" fill="#FFE08A" opacity=".18"/>`, hit: 50 }, {
      onMove(_, x, y) { place(g, x, y, 1.05); ls.forEach((_, i) => { const e = st.$(`#cq${i}`); const d = Math.hypot(x - 180, (y - 14) - (222 + i * 56)); const op = clamp(1.25 - d / 120, 0, 1); const cur = +e.getAttribute('opacity'); if (op > cur) e.setAttribute('opacity', op.toFixed(2)); if (op > .85) seen.add(i); }); if (!done && seen.size >= ls.length) { done = true; st.later(500, () => { g.remove(); choose(st, o, { q: `空格填什麼？\n${disp}`, qy: 120, y: 500, opts: shuffle(c.o).map((w) => ({ k: w, label: w, ok: w === c.b, hint: '不太通順，再讀一次' })) }, () => { const n = book(o, 'chunqiu', c.b); st.burst('star', 180, 330, 20); next(`蓋上「守諾」印！你已經收集 ${n} 枚。這句話的意思：${c.mean}。`); }); }); } },
      onDrop() { return true; },
    });
    st.add(`<g transform="translate(0 0)"></g>`);
  },
  B(st, o, next) { say2(st, '像抄經一樣，<b>用毛筆描一遍「守」字</b>。', 'god'); const pts = [[180, 250], [180, 290], [120, 300], [120, 340], [240, 340], [240, 300], [180, 300], [120, 380], [240, 380], [180, 380], [180, 470], [160, 460]]; trace(st, o, { pts, brushSvg: BRUSH_SVG, color: '#FFE29A', guide: '#8A6A3A', width: 7, tol: 24 }, () => next('一個「守」字描好了，關公說：「守住承諾，就是守住自己。」')); },
  C(st, o, next) { const c = pick(CQ); say2(st, '關公考你一題。', 'god'); choose(st, o, { q: curLang === 'en' ? `${wrapEn(tr(c.t))}\n${tr(c.q)}` : `「${c.t}」\n${c.q}`, qy: 150, y: 500, opts: shuffle([c.a, ...c.w]).map((w) => ({ k: w, label: w, ok: w === c.a, hint: '想一想，再選一次' })) }, () => next('答對了，關公捻鬚點頭。')); },
};

/* ====== 太歲・犯太歲：轉生肖盤 ====== */
const ZOD = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
const TIPS = ['今天適合整理房間，運氣跟著乾淨起來', '今天少說氣話，多說謝謝', '今天走路慢一點，小心台階', '今天適合早點睡，明天再決定', '今天吃一碗熱湯，心也會暖', '今天打電話給想念的人'];
export const fantaisui = {
  id: 'fantaisui',
  scene: (st) => set(st, 'ts', ''),
  A(st, o, next) {
    const Y = lunarYear(), b = ((Y - 4) % 12 + 12) % 12; let rot = 0, last = null, locked = false, fin = false;
    const cx = 180, cy = 330, R = 118; const ang = (i) => i / 12 * Math.PI * 2 - Math.PI / 2;
    const ZK = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'];
    const sectors = ZOD.map((z, i) => `<g transform="translate(${(R - 34) * Math.cos(ang(i))} ${(R - 34) * Math.sin(ang(i))})">${i === b ? '<circle r="25" fill="#F3C64A" opacity=".85" stroke="#8A5A2B" stroke-width="2.5"/>' : ''}${miniUrl(`zodiac-${ZK[i]}`) ? mi(`zodiac-${ZK[i]}`, 40, 43) : `<circle r="19" fill="${i === b ? '#F3C64A' : '#FFF3D6'}" stroke="#8A5A2B" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="22" font-weight="900" fill="#4A2A14">${z}</text>`}</g>`).join('');
    st.add(`<g id="wheel" transform="translate(${cx} ${cy})">${miniUrl('zodiac-wheel') ? `<g transform="rotate(15)">${mi('zodiac-wheel', 2 * R, 2 * R)}</g>` : `<circle r="${R}" fill="#B8463A" stroke="#FFE29A" stroke-width="5"/><circle r="${R - 60}" fill="#7A2A20" stroke="#FFE29A" stroke-width="3"/>`}${sectors}</g><path d="M${cx} ${cy - R - 24} l-12 -20 h24z" fill="#FFE29A" stroke="#3A1A08" stroke-width="2"/><g id="lns"></g>${lines('用手指在轉盤外面畫圈，把亮黃色的今年轉到上面', 180, 612)}`);
    say2(st, `今年是<b>${ZOD[b]}年</b>太歲。<b>手指在轉盤外圍畫圈</b>，把亮黃色那格轉到最上面的箭頭。`, 'temple');
    const wheel = st.$('#wheel');
    const off = st.touch({
      down(p) { last = Math.atan2(p.y - cy, p.x - cx); },
      move(p) { if (locked || last == null) return; const a = Math.atan2(p.y - cy, p.x - cx); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; rot += d; wheel.setAttribute('transform', `translate(${cx} ${cy}) rotate(${rot * 57.3})`); },
      up() { last = null; if (locked) return; const cur = ((ang(b) + rot + Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); const err = Math.min(cur, 2 * Math.PI - cur); if (err < .4) { locked = true; off(); const r0 = rot, dl = cur < Math.PI ? -cur : 2 * Math.PI - cur; st.tween(350, (k, e) => { rot = r0 + dl * e; wheel.setAttribute('transform', `translate(${cx} ${cy}) rotate(${rot * 57.3})`); }, reveal); } else st.floatText('再轉一下，亮黃色要在最上面', 180, 200, '#FFD0B0'); },
    });
    function reveal() {
      const pos = (i) => [cx + (R - 30) * Math.cos(ang(i) + rot), cy + (R - 30) * Math.sin(ang(i) + rot)];
      const kinds = []; for (let i = 0; i < 12; i++) { const c = clash(i, Y); if (c.length && i !== b) kinds.push([i, c]); }
      st.$('#lns').innerHTML = kinds.map(([i, c]) => { const [x, y] = pos(i), [bx, by] = pos(b); return `<line x1="${bx}" y1="${by}" x2="${x}" y2="${y}" stroke="#FFE29A" stroke-width="3" stroke-dasharray="5 4"/><text x="${(x * 1.15 - cx * .15).toFixed(0)}" y="${(y * 1.15 - cy * .15 + 5).toFixed(0)}" text-anchor="middle" font-size="12" font-weight="900" fill="#FFB0A0" stroke="#3A1A08" stroke-width="3" paint-order="stroke">${c[0].slice(0, 1)}</text>`; }).join('');
      say2(st, `亮起的線，是今年和${ZOD[b]}年<b>沖、刑、害、破</b>的生肖。再<b>點一下下面的家人</b>，看誰被連到。`, 'god');
      const fam = randChars(3), zs = shuffle([...Array(12).keys()]).slice(0, 3); let seen = 0;
      fam.forEach((c, i) => { const px = 70 + i * 110, py = 540; const el = st.add(`<g class="fest-hit" data-nograb transform="translate(${px} ${py})">${faceH(o, c, 28)}<text y="52" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF4D8" stroke="#3A1A08" stroke-width="3" paint-order="stroke">屬${ZOD[zs[i]]}</text></g>`);
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (el.dataset.s) return; el.dataset.s = 1; const cl = clash(zs[i], Y); st.floatText(cl.length ? cl.join('、') : '平安', px, py - 50, cl.length ? '#FFB0A0' : '#BDF0BD'); st.sfx.pop(); if (++seen >= 3) st.later(900, () => next(`${ZOD[b]}年太歲，沖、刑、害、破的生肖都標出來了。接下來可以看看全部生肖，一鍵安太歲。`)); }); });
    }
  },
  B(st, o, next) { say2(st, '翻一張今年的<b>提醒卡</b>，三張選一張。', 'god'); const tips = sample(TIPS, 3); choose(st, o, { q: '三張背面朝上的卡，選一張', opts: tips.map((t, i) => ({ k: i, label: ['甲', '乙', '丙'][i], ok: true, say: `卡上寫：${t}` })) }, (r) => next(`提醒卡：${tips[r.k]}。`)); },
  C(st, o, next) { const Y = lunarYear(), b = ((Y - 4) % 12 + 12) % 12; const ans = ZOD[(b + 6) % 12]; say2(st, '先猜猜：今年是' + ZOD[b] + '年，<b>誰會和太歲對沖</b>？', 'god'); const opts = shuffle([ans, ZOD[(b + 3) % 12], ZOD[(b + 4) % 12]]); choose(st, o, { q: `${ZOD[b]}年，誰對沖？`, opts: opts.map((z) => ({ k: z, label: `屬${z}`, ok: z === ans, hint: '想想，差六個生肖' })) }, () => next(`答對了，屬${ans}的人今年和太歲對沖，更要記得安太歲、放慢腳步。`)); },
};

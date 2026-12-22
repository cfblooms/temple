// 一起拜（Cloudflare Pages Function + D1）：/api/social
// 黏著度方案第 3 批：R3 今天幾人一起拜＋選擇式祝福、好友互點燈；R7 邀請碼、全家共用一座廟。
// 跟 /api/save 用同一組匿名金鑰（x-temple-key: ID.密鑰），而且要先有雲端存檔才能用（擋亂灌）。
// 不收個資：別人只看得到你自己取的稱呼和 8 碼好友碼；祝福只能從固定選項挑，不能自由打字。
// 沒綁 D1（env.DB）時一律回 503，遊戲端會把這些功能藏起來。
const ID = /^[A-Za-z0-9_-]{16,64}$/;
const PUB = /^[A-Z0-9]{8}$/;
const FAM = /^[A-Z0-9]{6}$/;
export const WISHES = ['平安', '健康', '發財', '上岸', '脫單', '順利', '家和', '好眠'];
const LAMP_PER_DAY = 10;
const FAM_MAX = 8;
let ready = false;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const day = (t = Date.now()) => new Date(t + 8 * 3600e3).toISOString().slice(0, 10); // 台灣日期
async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const pubOf = async (id) => (await sha256('pub:' + id)).slice(0, 8).toUpperCase();
const cleanName = (s) => String(s || '').replace(/[<>&"'\u0000-\u001f]/g, '').trim().slice(0, 12) || '香客';

async function setup(DB) {
  if (ready) return;
  await DB.batch([
    DB.prepare('CREATE TABLE IF NOT EXISTS users (pub TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, name TEXT, created INTEGER)'),
    DB.prepare('CREATE TABLE IF NOT EXISTS pray (day TEXT NOT NULL, id TEXT NOT NULL, wish INTEGER, PRIMARY KEY (day, id))'),
    DB.prepare('CREATE TABLE IF NOT EXISTS gifts (gid INTEGER PRIMARY KEY AUTOINCREMENT, to_pub TEXT NOT NULL, from_pub TEXT NOT NULL, from_name TEXT, kind TEXT NOT NULL, day TEXT NOT NULL, seen INTEGER DEFAULT 0)'),
    DB.prepare('CREATE INDEX IF NOT EXISTS gifts_to ON gifts (to_pub, seen)'),
    DB.prepare('CREATE TABLE IF NOT EXISTS invites (new_id TEXT PRIMARY KEY, inviter TEXT NOT NULL, day TEXT NOT NULL, paid INTEGER DEFAULT 0)'),
    DB.prepare('CREATE TABLE IF NOT EXISTS fam (code TEXT NOT NULL, id TEXT NOT NULL, name TEXT, joined INTEGER, PRIMARY KEY (code, id))'),
    // 21 天小修行：只記「第幾個習慣」和哪天做到，不存自己打的字
    DB.prepare('CREATE TABLE IF NOT EXISTS habit (id TEXT PRIMARY KEY, h INTEGER, day TEXT)'),
    // 全體共修（N6-C）：祈福牆每週話題，一人一週一票，只能選固定選項
    DB.prepare('CREATE TABLE IF NOT EXISTS topic (week TEXT NOT NULL, id TEXT NOT NULL, opt INTEGER NOT NULL, PRIMARY KEY (week, id))'),
  ]);
  ready = true;
}

// 驗證金鑰：要跟 /api/save 的那份存檔對得上
async function auth(request, env) {
  const [id, secret] = (request.headers.get('x-temple-key') || '').split('.');
  if (!ID.test(id || '') || !ID.test(secret || '')) return { err: json({ error: 'bad-key' }, 400) };
  const row = await env.DB.prepare('SELECT key_hash, created FROM saves WHERE id = ?').bind(id).first().catch(() => null);
  if (!row) return { err: json({ error: 'no-save' }, 403) };
  if (row.key_hash !== await sha256(secret)) return { err: json({ error: 'forbidden' }, 403) };
  const pub = await pubOf(id);
  await env.DB.prepare('INSERT OR IGNORE INTO users (pub, id, created) VALUES (?, ?, ?)').bind(pub, id, Date.now()).run();
  return { id, pub, created: row.created };
}

// 全體共修（12-22 回訪新點子 N6）：每週全廟點燈（這週上香人次）、祈福牆每週話題
export const TOPICS = [
  ['這週你最想求什麼？', ['工作順利', '身體健康', '家人平安', '好好睡覺']],
  ['最近最需要哪一位神明？', ['媽祖', '財神', '月老', '文昌']],
  ['這週想對自己說什麼？', ['辛苦了', '慢慢來', '你很棒', '放輕鬆']],
  ['這週最想吃什麼供品？', ['鳳梨', '湯圓', '麻糬', '珍奶']],
  ['最近什麼事最讓你煩？', ['工作', '錢', '感情', '考試']],
  ['這週想替誰祈福？', ['爸媽', '另一半', '朋友', '自己']],
  ['週末最想做什麼？', ['睡飽', '出去走走', '陪家人', '追劇']],
  ['今年最想完成的事？', ['存到錢', '找到對的人', '換個工作', '變健康']],
];
const monday = (d) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
const plusDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const topicOf = (wk) => TOPICS[Math.floor(new Date(wk + 'T00:00:00Z').getTime() / (7 * 864e5)) % TOPICS.length];
async function weekStat(DB, id, wk) {
  const end = plusDays(wk, 6);
  const n = (await DB.prepare('SELECT COUNT(*) AS n FROM pray WHERE day BETWEEN ? AND ?').bind(wk, end).first())?.n || 0;
  const mine = (await DB.prepare('SELECT COUNT(*) AS n FROM pray WHERE id = ? AND day BETWEEN ? AND ?').bind(id, wk, end).first())?.n || 0;
  return { week: wk, n, mine };
}
// 目標跟著人數長：上週人次的 1.1 倍，最少 50 盞，取整到 10
const goalOf = (prev) => Math.max(50, Math.ceil((prev * 1.1) / 10) * 10);
async function gongxiu(DB, id) {
  const wk = monday(day()), lw = plusDays(wk, -7), llw = plusDays(wk, -14);
  const [cur, last, before] = await Promise.all([weekStat(DB, id, wk), weekStat(DB, id, lw), weekStat(DB, id, llw)]);
  cur.goal = goalOf(last.n); last.goal = goalOf(before.n);
  const [q, opts] = topicOf(wk);
  const rows = (await DB.prepare('SELECT opt, COUNT(*) AS c FROM topic WHERE week = ? GROUP BY opt').bind(wk).all()).results || [];
  const my = await DB.prepare('SELECT opt FROM topic WHERE week = ? AND id = ?').bind(wk, id).first();
  return { cur, last, topic: { week: wk, q, opts, votes: opts.map((_, i) => rows.find((r) => r.opt === i)?.c || 0), my: my ? my.opt : null } };
}

async function today(DB) {
  const d = day();
  const n = (await DB.prepare('SELECT COUNT(*) AS n FROM pray WHERE day = ?').bind(d).first())?.n || 0;
  const rows = (await DB.prepare('SELECT wish, COUNT(*) AS c FROM pray WHERE day = ? AND wish IS NOT NULL GROUP BY wish').bind(d).all()).results || [];
  return { day: d, n, wishes: rows.filter((r) => WISHES[r.wish]).map((r) => [WISHES[r.wish], r.c]) };
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'no-db' }, 503);
  await setup(env.DB);
  const op = new URL(request.url).searchParams.get('op');
  if (op === 'today') return json(await today(env.DB));
  const a = await auth(request, env); if (a.err) return a.err;
  if (op === 'me') return json({ pub: a.pub });
  if (op === 'gx') return json(await gongxiu(env.DB, a.id));
  if (op === 'inbox') {
    const rows = (await env.DB.prepare('SELECT gid, from_pub, from_name, kind, day FROM gifts WHERE to_pub = ? AND seen = 0 ORDER BY gid LIMIT 30').bind(a.pub).all()).results || [];
    return json({ pub: a.pub, gifts: rows });
  }
  if (op === 'fam') {
    const mine = await env.DB.prepare('SELECT code FROM fam WHERE id = ?').bind(a.id).first();
    if (!mine) return json({ code: '' });
    const d = day();
    const rows = (await env.DB.prepare('SELECT f.name, f.id = ? AS me, p.day IS NOT NULL AS prayed, h.h AS habit, h.day = ? AS habitDone FROM fam f LEFT JOIN pray p ON p.id = f.id AND p.day = ? LEFT JOIN habit h ON h.id = f.id WHERE f.code = ? ORDER BY f.joined').bind(a.id, d, d, mine.code).all()).results || [];
    return json({ code: mine.code, members: rows.map((r) => ({ name: r.name, me: !!r.me, prayed: !!r.prayed, habit: r.habit ?? null, habitDone: !!r.habitDone })) });
  }
  return json({ error: 'bad-op' }, 400);
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'no-db' }, 503);
  await setup(env.DB);
  const a = await auth(request, env); if (a.err) return a.err;
  let b; try { b = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
  const DB = env.DB, d = day();

  // 上香：記今天有來（一天一筆），可附一句固定選項的祝福
  if (b.op === 'pray') {
    const w = Number.isInteger(b.wish) && WISHES[b.wish] ? b.wish : null;
    await DB.prepare('INSERT INTO pray (day, id, wish) VALUES (?1, ?2, ?3) ON CONFLICT(day, id) DO UPDATE SET wish = COALESCE(?3, wish)').bind(d, a.id, w).run();
    // 被邀請的新玩家第一次上香：邀請人收到一盞「同行燈」
    const inv = await DB.prepare('SELECT inviter FROM invites WHERE new_id = ? AND paid = 0').bind(a.id).first();
    let invited = false;
    if (inv) {
      await DB.batch([
        DB.prepare('UPDATE invites SET paid = 1 WHERE new_id = ?').bind(a.id),
        DB.prepare('INSERT INTO gifts (to_pub, from_pub, from_name, kind, day) VALUES (?, ?, ?, ?, ?)').bind(inv.inviter, a.pub, cleanName(b.name), 'invite', d),
      ]);
      invited = true;
    }
    return json({ ...(await today(DB)), invited });
  }

  // 幫好友點一盞燈
  if (b.op === 'lamp') {
    const to = String(b.to || '').toUpperCase();
    if (!PUB.test(to) || to === a.pub) return json({ error: 'bad-to' }, 400);
    if (!await DB.prepare('SELECT 1 FROM users WHERE pub = ?').bind(to).first()) return json({ error: 'no-user' }, 404);
    const sent = (await DB.prepare("SELECT COUNT(*) AS n FROM gifts WHERE from_pub = ? AND day = ? AND kind = 'lamp'").bind(a.pub, d).first())?.n || 0;
    if (sent >= LAMP_PER_DAY) return json({ error: 'limit' }, 429);
    const dup = await DB.prepare("SELECT 1 FROM gifts WHERE from_pub = ? AND to_pub = ? AND day = ? AND kind = 'lamp'").bind(a.pub, to, d).first();
    if (dup) return json({ error: 'already' }, 409);
    await DB.prepare('INSERT INTO gifts (to_pub, from_pub, from_name, kind, day) VALUES (?, ?, ?, ?, ?)').bind(to, a.pub, cleanName(b.name), 'lamp', d).run();
    return json({ ok: true });
  }

  if (b.op === 'seen') {
    const ids = (Array.isArray(b.gids) ? b.gids : []).filter(Number.isInteger).slice(0, 30);
    if (ids.length) await DB.prepare(`UPDATE gifts SET seen = 1 WHERE to_pub = ? AND gid IN (${ids.map(() => '?').join(',')})`).bind(a.pub, ...ids).run();
    return json({ ok: true });
  }

  // 新玩家輸入邀請碼（存檔建立 3 天內、一個人只能被邀請一次）
  if (b.op === 'invite') {
    const code = String(b.code || '').toUpperCase();
    if (!PUB.test(code) || code === a.pub) return json({ error: 'bad-code' }, 400);
    if (Date.now() - (a.created || 0) > 3 * 864e5) return json({ error: 'too-late' }, 409);
    if (!await DB.prepare('SELECT 1 FROM users WHERE pub = ?').bind(code).first()) return json({ error: 'no-user' }, 404);
    const r = await DB.prepare('INSERT OR IGNORE INTO invites (new_id, inviter, day) VALUES (?, ?, ?)').bind(a.id, code, d).run();
    return json({ ok: !!r.meta?.changes });
  }

  // 全家共用一座廟
  if (b.op === 'famCreate' || b.op === 'famJoin') {
    if (await DB.prepare('SELECT 1 FROM fam WHERE id = ?').bind(a.id).first()) return json({ error: 'already' }, 409);
    let code = String(b.code || '').toUpperCase();
    if (b.op === 'famCreate') {
      const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      code = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => abc[x % abc.length]).join('');
    } else {
      if (!FAM.test(code)) return json({ error: 'bad-code' }, 400);
      const n = (await DB.prepare('SELECT COUNT(*) AS n FROM fam WHERE code = ?').bind(code).first())?.n || 0;
      if (!n) return json({ error: 'no-fam' }, 404);
      if (n >= FAM_MAX) return json({ error: 'full' }, 409);
    }
    await DB.prepare('INSERT INTO fam (code, id, name, joined) VALUES (?, ?, ?, ?)').bind(code, a.id, cleanName(b.name), Date.now()).run();
    return json({ ok: true, code });
  }
  // 祈福牆每週話題：投一票（一週一次，可以改）
  if (b.op === 'vote') {
    const wk = monday(d), [, opts] = topicOf(wk);
    if (!Number.isInteger(b.opt) || b.opt < 0 || b.opt >= opts.length) return json({ error: 'bad-opt' }, 400);
    await DB.prepare('INSERT INTO topic (week, id, opt) VALUES (?1, ?2, ?3) ON CONFLICT(week, id) DO UPDATE SET opt = ?3').bind(wk, a.id, b.opt).run();
    return json({ ok: true, ...(await gongxiu(DB, a.id)) });
  }
  // 21 天小修行：今天做到了（h = 習慣索引，-1 = 自訂）
  if (b.op === 'habit') {
    const h = Number.isInteger(b.h) && b.h >= -1 && b.h < 20 ? b.h : -1;
    await DB.prepare('INSERT INTO habit (id, h, day) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET h = ?2, day = ?3').bind(a.id, h, d).run();
    return json({ ok: true });
  }
  if (b.op === 'famLeave') {
    await DB.prepare('DELETE FROM fam WHERE id = ?').bind(a.id).run();
    return json({ ok: true });
  }
  return json({ error: 'bad-op' }, 400);
}

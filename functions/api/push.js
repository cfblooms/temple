// 提醒推播的訂閱名單（Cloudflare Pages Function + D1，跟存檔共用同一個資料庫 DB）。
// 只存瀏覽器給的推播網址和金鑰，不存名字、不跟存檔 ID 綁在一起。
let ready = false;
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function db(env) {
  if (!env.DB) return null;
  if (!ready) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created INTEGER NOT NULL)').run(); ready = true; }
  return env.DB;
}
export async function onRequestPost({ request, env }) {
  const d = await db(env); if (!d) return json({ error: 'no-db' }, 503);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
  const ep = b?.endpoint, p = b?.keys?.p256dh, a = b?.keys?.auth;
  if (typeof ep !== 'string' || !/^https:\/\//.test(ep) || ep.length > 600 || typeof p !== 'string' || typeof a !== 'string' || p.length > 200 || a.length > 100) return json({ error: 'bad-body' }, 400);
  await d.prepare('INSERT INTO push_subs (endpoint, p256dh, auth, created) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(endpoint) DO UPDATE SET p256dh = ?2, auth = ?3').bind(ep, p, a, Date.now()).run();
  return json({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  const d = await db(env); if (!d) return json({ error: 'no-db' }, 503);
  let b; try { b = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
  if (typeof b?.endpoint === 'string') await d.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(b.endpoint).run();
  return json({ ok: true });
}

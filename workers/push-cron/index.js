// 每天早上 8 點（台灣時間）看今天是不是初一、十五或節慶，是的話發提醒給所有訂閱的人。
// 這支是獨立的 Cloudflare Worker（排程觸發），跟遊戲網站共用同一個 D1 資料庫。
import { buildPushPayload } from '@block65/webcrypto-web-push';

const FEST = { '1-1': '春節', '1-9': '天公生', '1-15': '元宵', '3-23': '媽祖生', '5-5': '端午', '7-7': '七夕', '7-15': '中元普渡', '8-15': '中秋', '9-9': '重陽', '12-16': '尾牙', '12-24': '送神', '12-30': '除夕' };
const fmt = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' });
function today() {
  const p = fmt.formatToParts(new Date()), mon = parseInt(p.find((x) => x.type === 'month').value.replace(/\D/g, ''), 10), day = +p.find((x) => x.type === 'day').value;
  return { mon, day };
}
function message({ mon, day }) {
  const f = FEST[`${mon}-${day}`];
  if (f) return { title: `今天是${f}`, body: `廟裡有${f}的小遊戲，來蓋印章、拿福氣吧。` };
  if (day === 1 || day === 15) return { title: `今天農曆${day === 1 ? '初一' : '十五'}`, body: '初一十五香火旺，來點燭上香，抽一支籤。' };
  return null;
}
export default {
  async scheduled(_e, env) {
    const msg = message(today()); if (!msg) return;
    const vapid = { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC, privateKey: env.VAPID_PRIVATE };
    const { results } = await env.DB.prepare('SELECT endpoint, p256dh, auth FROM push_subs').all();
    for (const r of results) {
      try {
        const sub = { endpoint: r.endpoint, expirationTime: null, keys: { p256dh: r.p256dh, auth: r.auth } };
        const init = await buildPushPayload({ data: JSON.stringify({ ...msg, url: '/' }), options: { ttl: 6 * 3600 } }, sub, vapid);
        const res = await fetch(sub.endpoint, init);
        if (res.status === 404 || res.status === 410) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(r.endpoint).run(); // 已取消
      } catch { /* 單一裝置失敗不影響其他人 */ }
    }
  },
};

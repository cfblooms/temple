// 首頁：英文分享連結（/?lang=en）把分享預覽（og／twitter）換成英文版。
// LINE／Facebook／X 的爬蟲不跑 JavaScript，所以只能在伺服器端換 meta。其他請求原封不動回靜態首頁。
const EN = {
  'og:locale': 'en_US',
  'og:title': 'Temple of the Heart | A cute cyber temple',
  'og:description': 'Light candles, burn incense, toss jiao blocks, draw fortunes. Free, no download, play on your phone.',
  'og:image': '/og-en.jpg',
};
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const res = env.ASSETS ? await env.ASSETS.fetch(request) : await next();
  if (url.searchParams.get('lang') !== 'en' || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const abs = (v) => (v.startsWith('/') ? url.origin + v : v);
  return new HTMLRewriter()
    .on('html', { element: (e) => e.setAttribute('lang', 'en') })
    .on('meta[property^="og:"]', { element: (e) => { const v = EN[e.getAttribute('property')]; if (v) e.setAttribute('content', abs(v)); } })
    .on('meta[name="twitter:image"]', { element: (e) => e.setAttribute('content', abs(EN['og:image'])) })
    .on('meta[name="description"]', { element: (e) => e.setAttribute('content', EN['og:description']) })
    .on('title', { element: (e) => e.setInnerContent('Temple of the Heart') })
    .transform(res);
}

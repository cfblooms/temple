// 還沒打開的殿／攤位，先不下載它們的圖。
// 每一殿、每個攤位一開遊戲就把整張 SVG（含背景大圖）塞進隱藏的 #xxxHost，
// 手機第一次打開要一口氣抓 7MB、170 個檔案，4G 要 7 秒、3G 要半分鐘以上。
// 這裡在隱藏的 host 裡把 <image href> 先收進 data-lz，等那個 host 第一次顯示出來才放回去。
// 動到的只有「下載時機」，畫面、程式行為都一樣。
const ATTR = 'href';
const isHidden = (host) => host.hidden;

function park(img) {
  const v = img.getAttribute(ATTR);
  if (!v || v.startsWith('data:') || v.startsWith('#')) return;
  img.dataset.lz = v;
  img.removeAttribute(ATTR);
}
function wake(host) {
  host.querySelectorAll('image[data-lz]').forEach((img) => {
    const u = img.dataset.lz;
    delete img.dataset.lz; delete img.dataset.retry;
    img.style.visibility = ''; // 先前被取消下載時，破圖保護可能把它藏起來了
    if (!img.hasAttribute(ATTR)) img.setAttribute(ATTR, u);
  });
}

export function lazyHosts(hosts, { first } = {}) {
  hosts = hosts.filter(Boolean);
  let busy = false; // 自己改 href 時不要再被自己觸發
  const mo = new MutationObserver((list) => {
    if (busy) return;
    busy = true;
    for (const m of list) {
      const host = hosts.find((h) => h === m.target || h.contains(m.target));
      if (!host) continue;
      if (m.type === 'attributes' && m.attributeName === 'hidden') { if (!isHidden(host)) wake(host); continue; }
      if (!isHidden(host)) continue;
      if (m.type === 'attributes' && m.target.tagName?.toLowerCase() === 'image') park(m.target);
      else if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.tagName.toLowerCase() === 'image') park(n); n.querySelectorAll?.('image').forEach(park); });
    }
    mo.takeRecords();
    busy = false;
  });
  for (const h of hosts) mo.observe(h, { attributes: true, attributeFilter: ['hidden', ATTR], childList: true, subtree: true });
  // 第一個畫面穩定後，再趁空檔一張一張把其他殿的圖預先抓進快取，之後切殿就不會等
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  // 先抓各殿今天的背景（神明列一點就換殿，最常用到），再抓殿裡的道具和攤位圖。
  // 手機開了「省數據」或網路很慢（2G／3G）時只抓背景，不把其他殿整包抓下來。
  const warm = () => {
    const net = navigator.connection || {};
    const thrifty = net.saveData || net.type === 'cellular' || /(^|-)(2g|3g)$/.test(net.effectiveType || ''); // 用行動網路也只抓背景，要進殿再抓
    const bgs = (first?.() || []).filter((u) => typeof u === 'string' && !u.startsWith('data:'));
    const rest = thrifty ? [] : hosts.flatMap((h) => [...h.querySelectorAll('image[data-lz]')].map((i) => i.dataset.lz));
    const urls = [...new Set([...bgs, ...rest])];
    const step = () => { const u = urls.shift(); if (!u) return; const im = new Image(); im.decoding = 'async'; im.onload = im.onerror = () => idle(step); im.src = u; };
    step();
  };
  const start = () => setTimeout(() => idle(warm), 4000);
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  return mo;
}

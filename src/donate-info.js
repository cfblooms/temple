// 贊助說明頁：聯絡方式、贊助說明、退款政策、服務條款、隱私說明。
// 金流商（藍新／綠界）審核要求網站公開標示這些內容，所以放在遊戲裡一個隨時打得開的面板：
//   設定 › 關於，以及香油錢箱面板。也可以用網址直接開：?info=support（或 ?info=refund / terms / privacy / contact）。
// 這裡只有文字，沒有任何付款邏輯。文字是草稿，上線前請作者自己看過、確認每一句都屬實。
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 聯絡 Email：還沒填。填法：改下面這行，或在 Cloudflare Pages 設環境變數 VITE_CONTACT_EMAIL。
// 空的時候頁面會顯示「尚未設定」，不會出現假的信箱。
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();
const emailOk = (e) => /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(e);

const UPDATED = '2026-12-24'; // 內容最後更新日（改文字時一起改）

const contactHtml = () => (emailOk(CONTACT_EMAIL)
  ? `<p>聯絡 Email：<a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a></p>`
  : '<p>聯絡 Email：<b class="di-todo">（尚未設定，上線前由作者填入）</b></p>')
  + '<p>有問題、想退款、想刪除資料，都請寄信到這個信箱，我們會盡快回覆。</p>';

export const INFO_SECTIONS = [
  ['contact', '聯絡我們', contactHtml],
  ['support', '贊助說明', () => `
    <p>「心靈大廟」是個人開發的小遊戲，<b>免費、沒有廣告</b>。香油錢箱是玩家<b>自願</b>的「贊助營運」，不是公益捐款，也不是購買任何商品。</p>
    <p><b>用途：</b>燈油、供品、修繕與伺服器營運（主機、網域、畫神明與道具的費用）。</p>
    <p><b>不會改變遊戲內容：</b>贊助不會多一支籤、不會更靈、不會解鎖玩法，也不會得到福氣幣。贊助跟籤詩結果完全無關，我們不承諾任何改運效果。</p>
    <p><b>真錢和福氣幣是兩件事：</b>福氣幣只存在遊戲裡，不能買、不能賣、不能換現金；香油錢是真的錢，付款在外部的付款頁面完成。</p>
    <p><b>金額：</b>由你自己決定，不會自動續扣，也沒有預先勾選的每月贊助。</p>
    <p><b>收據：</b>因為是贊助營運而不是公益捐款，不開立可抵稅的捐款收據；付款憑證以金流商寄給你的為準。</p>
    <p><b>未成年：</b>未滿 18 歲請先取得家長或監護人同意再贊助。</p>`],
  ['refund', '退款政策', () => `
    <p><b>誤捐、重複扣款、金額按錯：付款後 7 日內可以申請退款。</b></p>
    <p>怎麼申請：寄信到聯絡 Email，信中寫上付款日期、金額與付款方式（不要寄卡號）。確認後會用原本的付款方式退回，實際入帳時間依金流商與銀行作業而定。</p>
    <p>超過 7 日、或是已經領了服務的情況，我們會視個別情形處理，但不保證退款。未成年人的家長可以主張退款。</p>`],
  ['terms', '服務條款', () => `
    <p>使用心靈大廟，代表你同意以下事項：</p>
    <p>1. 籤詩、運勢與神明畫面僅供娛樂與心靈安定，不代表任何宗教機構，也不保證預測結果。重要的事請找家人、朋友或專業人士。</p>
    <p>2. 遊戲進度預設存在你的手機；福氣幣與遊戲內物品沒有現金價值。</p>
    <p>3. 請不要用程式或其他方式干擾服務、破壞他人的使用。</p>
    <p>4. 遊戲內容、圖片與文字的著作權屬於作者；分享自己的籤詩卡、祈福卡很歡迎，請保留出處。</p>
    <p>5. 服務可能因維護或調整而變動、暫停；我們會盡量事先說明。條款有修改時，會更新這一頁的日期。</p>`],
  ['privacy', '隱私說明', () => `
    <p><b>我們收集什麼：</b></p>
    <p>• 遊戲進度、你取的名字：存在你自己的手機瀏覽器。若網站有開雲端備份，會用一組隨機產生的備份碼（不是你的真實身分）把進度備份起來，換手機時用「復原碼」接回。</p>
    <p>• 匿名使用統計：用來知道哪些玩法常被玩、哪裡卡住，不含姓名、Email 或電話。</p>
    <p>• 天氣功能（預設關閉）：打開時才會向手機取得約 10 公里的大概位置查天氣，不會儲存，也不會給任何人。</p>
    <p><b>付款資料：</b>贊助時會跳到外部金流商的付款頁面，卡號等付款資料只交給金流商，遊戲和我們不會看到、也不會儲存。</p>
    <p><b>不會做的事：</b>不賣你的資料、不放第三方廣告、不用你的資料做其他用途。</p>
    <p><b>你的權利：</b>想查詢、更正或刪除資料，寄信到聯絡 Email 即可。</p>`],
];

/** 打開贊助說明頁。which：要先展開哪一段（contact / support / refund / terms / privacy），沒給就全部收著。 */
export function openInfo(openSheet, which) {
  const body = openSheet('聯絡與贊助說明', `<div class="di">
    ${INFO_SECTIONS.map(([id, t, f]) => `<details class="di-sec" id="di-${id}"${id === which ? ' open' : ''}><summary>${t}</summary><div class="di-body">${f()}</div></details>`).join('')}
    <p class="hint di-date">最後更新：${UPDATED}</p></div>`);
  if (which) body.querySelector(`#di-${which}`)?.scrollIntoView?.({ block: 'start' });
  return body;
}

/** 網址帶 ?info=xxx 時開對應那一段（給金流商審核人員、或想直接連到某一段的人）。 */
export function infoFromUrl() {
  try { const w = new URLSearchParams(location.search).get('info'); return INFO_SECTIONS.some(([id]) => id === w) ? w : (w === '1' || w === 'all' ? '' : null); } catch { return null; }
}

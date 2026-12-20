// 電腦版右欄的說明卡（手機上 CSS 直接隱藏）
const app = document.getElementById('app');
if (app) {
  const url = location.origin;
  app.insertAdjacentHTML('beforeend', `<aside class="desk-side" aria-label="用手機玩更方便">
    <h3>心靈大廟</h3>
    <p>這是為手機做的小廟：擲筊要用手指甩、搖籤可以搖手機。</p>
    <p><b>用手機打開會更好玩</b>，用手機瀏覽器開下面網址，再「加入主畫面」就像 App。</p>
    <span class="desk-url">${url}</span>
  </aside>`);
}

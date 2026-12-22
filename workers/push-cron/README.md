# 提醒推播（每個人自己選時間：只在初一十五節慶，或每天）

遊戲這邊已經做好：設定裡的「提醒」開關、訂閱名單 API（`functions/api/push.js`）、通知處理（`public/sw.js`）。
下面是需要在 Cloudflare 做的設定（我沒辦法替你登入 Cloudflare，也沒辦法在這邊測試真的送出）：

1. **產生 VAPID 金鑰**：在電腦終端機執行 `npx web-push generate-vapid-keys`，會印出公鑰和私鑰。
2. **遊戲網站**（Cloudflare Pages 專案 › 設定 › 環境變數，正式和預覽都加）：`VITE_VAPID_PUBLIC` = 公鑰。存檔重新部署後，設定裡就會出現提醒開關。
3. **D1 要綁在 Pages 專案**（存檔功能也要用，變數名 `DB`）。
4. **部署排程 Worker**：
   ```
   cd workers/push-cron
   npm install
   # 把 wrangler.toml 的 database_id 換成你的 D1 id
   npx wrangler secret put VAPID_PUBLIC     # 貼公鑰
   npx wrangler secret put VAPID_PRIVATE    # 貼私鑰
   npx wrangler secret put VAPID_SUBJECT    # 例如 mailto:你的信箱
   npx wrangler deploy
   ```
5. 測試：Cloudflare 後台 › Workers › temple-push-cron › 觸發排程。每小時整點跑，只送給「選了這個小時」的人；選「每天」的人每天都送，選「只在大日子」的人只有初一、十五和節慶才送。

沒設推播也沒關係：遊戲裡「提醒我回來」有「加到行事曆」，下載 .ics 檔就能用手機行事曆提醒。

注意：iPhone 要先「加入主畫面」才能開提醒（iOS 16.4 以上），遊戲裡會提示。

# 特務積分系統 · Mission Score Console

課堂發牌計分的數位版。講師不用再走到每組發撲克牌，改成在自己電腦上操作「指揮官控制台」，用兩種方式即時給分：

- **加分**：點一下加一分，點幾下給幾分，對應原本「一張一張發牌」的手感。
- **隨機給分**：按一下隨機骰出 1 ~ N 點（N 可調整），對應原本「隨機發幾張牌」的機制，但用擲骰呈現更有戲劇效果。

學員只要掃描 QR code，就能在自己的手機上打開「任務面板」，面板底部有選單可以切換：**首頁（任務手冊）／積分排行榜／常見QA／教室路線**。整體視覺走復古 007 / 冷戰諜報風（深色底、金色鑲邊、機密戳章、牛皮紙檔案卡）。

---

## 檔案說明

```
spy-score-app/
├── index.html          學員看的「任務面板」（QR code 掃描後打開的頁面，底部有選單）
├── admin.html          講師用的「指揮官控制台」（操作給分）
├── style.css           共用視覺樣式
├── common.js           共用工具函式
├── content-data.js     常見QA、教室路線的內容資料（之後新增內容只要改這個檔案）
├── panel.js            index.html 選單切換 + QA/路線渲染邏輯
├── leaderboard.js       index.html 裡「積分排行榜」分頁的邏輯
├── admin.js            admin.html 的邏輯
├── firebase-config.js  Firebase 連線設定（部署前一定要改）
├── database.rules.json 建議的 Firebase 資料庫安全規則
├── assets/handbook-2026.pdf   2026 新人活力營任務手冊（首頁分頁內嵌顯示的 PDF）
└── .nojekyll            讓 GitHub Pages 正常讀取檔案用
```

因為要讓「講師按下去分數」跟「學員手機上看到的分數」在不同裝置間即時同步，需要一個雲端資料庫，這裡使用 **Firebase Realtime Database**（Google 提供，有免費額度，課堂使用完全夠用）。

---

## 第一步：建立免費 Firebase 專案（約 5 分鐘）

1. 前往 [https://console.firebase.google.com](https://console.firebase.google.com)，用 Google 帳號登入。
2. 點「新增專案」，輸入專案名稱（例如 `spy-score`），一路下一步建立完成。
3. 左側選單找到 **Build → Realtime Database**，點「建立資料庫」。
   - 地區可選離台灣近的（如 Singapore）。
   - 安全性規則先選「測試模式」即可，之後我們會換成下面提供的規則。
4. 建立完成後，回到專案總覽頁，點左上角「Project Overview」旁的齒輪 → **專案設定**。
5. 往下捲到「你的應用程式」，點 `</>`（網頁）圖示，輸入應用程式名稱（例如 `spy-web`），註冊應用程式。
6. 註冊後會出現一段 `firebaseConfig = {...}` 的程式碼，把裡面的值複製下來。

## 第二步：填入設定檔

打開 `firebase-config.js`，把裡面的每一項換成你剛剛複製的值，例如：

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "spy-score-xxxxx.firebaseapp.com",
  databaseURL: "https://spy-score-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "spy-score-xxxxx",
  storageBucket: "spy-score-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

同一個檔案裡還有兩個你可以自訂的設定：

```js
const ADMIN_PASSCODE = "007007";   // 講師進入控制台的密碼，自己改一個
const DEFAULT_DICE_MAX = 6;         // 隨機給分預設上限（1~6點）
const DEFAULT_GROUP_COUNT = 8;      // 第一次開場時自動建立幾個小隊
```

> 這個密碼只是「前端擋一下」，防止學員亂點進控制台，**不是嚴格的資安機制**。如果班上人數多、擔心有人惡搞，請務必完成下面「第三步：設定資料庫安全規則」，並考慮把任務代號（session）設成一個不容易被猜到的字串。

## 第三步：設定資料庫安全規則

1. 回到 Firebase Console → Realtime Database → 點「規則」分頁。
2. 把內容換成本專案 `database.rules.json` 的內容（貼上、發布）。
3. 這組規則允許任何知道「任務代號」網址的人讀寫該場次的資料——對課堂情境來說已經足夠，因為學員的網址通常只有排行榜可看、沒有操作按鈕。若想要更嚴格，可以進一步限制 `.write` 只允許透過 App Check 或帳號驗證，但這超出課堂應用的必要範圍。

---

## 第四步：部署到 GitHub Pages

1. 在 GitHub 建立一個新的 repository（公開或私有都可以），例如 `spy-score-app`。
2. 把 `spy-score-app` 資料夾裡的所有檔案（含 `.nojekyll`）上傳到這個 repository 的根目錄。
   - 用網頁上傳：進 repo 頁面 → Add file → Upload files，把檔案拖進去、commit。
   - 或用 Git 指令：
     ```
     git init
     git add .
     git commit -m "特務積分系統"
     git branch -M main
     git remote add origin https://github.com/你的帳號/spy-score-app.git
     git push -u origin main
     ```
3. 進 repo 的 **Settings → Pages**，「Source」選 `Deploy from a branch`，Branch 選 `main` / `root`，儲存。
4. 等 1~2 分鐘，頁面會顯示網址，通常是：
   `https://你的帳號.github.io/spy-score-app/`
5. 講師控制台網址是：
   `https://你的帳號.github.io/spy-score-app/admin.html`
   學員排行榜網址是：
   `https://你的帳號.github.io/spy-score-app/index.html`

---

## 怎麼用

1. 開課前，講師打開 **admin.html**，輸入密碼進入控制台。
2. 控制台上方「任務代號」可以自訂這一堂課的代號（例如班級名稱），不同代號的資料是分開的，方便同一個 Firebase 專案同時給不同班級使用，也可以直接用預設的 `default`。
3. 點「學員 QR Code」，會彈出這場任務對應的 QR code 跟連結，投影或印出來讓學員掃描（掃描後會打開 index.html，並自動帶對應的任務代號）。
4. 每一組會有一張卡片：
   - 點「**加分**」，點幾下就加幾分（模擬原本一張一張發牌）。
   - 點「**隨機給分**」，畫面會跳動幾下數字模擬擲骰動畫，最後隨機落在 1 ~ N 點加給該組（模擬原本隨機發一疊牌）。
   - 小隊名稱可以直接點擊修改成你們班上習慣的隊名。
5. 工具列還有：
   - **新增小隊 / 移除小隊**（卡片右上角垃圾桶圖示）
   - **撤銷上一步**：取消最近一次的加分操作（本機記錄，重新整理頁面後會清空記錄，僅供臨場修正誤觸）
   - **全部歸零**：整場重置，適合下一輪任務重新開始
   - **隨機給分上限**：切換骰子點數範圍（1~6 / 1~10 / 1~12 / 1~20），可依課程需求讓分數落差更明顯或更平均
6. 學員畫面（index.html）會依分數高低自動排序，前三名有金/銀/銅的強調樣式，分數變動時會有微微的「新情報」動畫提示。

---

## 學員任務面板（index.html）的選單

底部有四個分頁，點一下切換，不會重新整理頁面：

- **首頁**：內嵌顯示 `assets/handbook-2026.pdf`（2026 新人活力營任務手冊），也有「開新視窗查看」跟「下載 PDF」按鈕，避免手機瀏覽器不支援內嵌 PDF 時看不到內容。
- **積分排行榜**：就是原本的即時排行榜。
- **常見QA**：頂部有提醒小卡跟引言，底下是可展開收合的問答列表。
- **教室路線**：頂部有引言，底下是路線卡片列表。

### 之後怎麼新增或修改「常見QA」「教室路線」內容

打開 `content-data.js`，裡面幾個常數直接編輯就好，不用動 HTML：

```js
const FAQ_NOTICE = "小提醒：EIP（Enterprise Information Portal）需要連接公司內網才能開啟喔！"; // 頂部提醒小卡，不需要時設成空字串 ""
const FAQ_INTRO = "建議大家養成「先問 AI、自己找資源」的習慣..."; // 引言，不需要時設成空字串 ""

const FAQ_ITEMS = [
  { q: "手冊要去哪裡下載？", a: "在「首頁」分頁裡就可以直接查看或下載。" },
  { q: "忘記密碼怎麼辦？", a: "請洽小隊輔導員或工作人員協助重設。" },
];

const ROUTE_INTRO = "立德 3F 訓練教室有兩條路線..."; // 引言，不需要時設成空字串 ""

const ROUTE_OPTIONS = [
  { label: "從關渡捷運站出發", desc: "從關渡捷運站 1 號出口出站...", image: "" },
  { label: "從立功大樓出發", desc: "出立功大樓大門後過馬路...", image: "assets/route-2.jpg" },
];
```

`image` 欄位可以留空字串（不顯示圖片），也可以放一張路線示意圖的檔案路徑（記得把圖片檔案一起放進 `assets/` 資料夾）。存檔後 push 到 GitHub，重新整理頁面就會看到新內容。

### 更換任務手冊

如果之後手冊有新版本，把新的 PDF 檔案取名為 `handbook-2026.pdf` 覆蓋掉 `assets/` 資料夾裡的舊檔即可，不用改任何程式碼；如果檔名不同，記得同步修改 `index.html` 裡兩處 `assets/handbook-2026.pdf` 的路徑。

---

## 想要更有創意可以怎麼延伸

- 幫每組取代號時，預設用北約字母（Alpha、Bravo、Charlie...），也可以改成任務代號、動物代號等更貼近課程主題的名字。
- `DEFAULT_DICE_MAX` 可以依課程節奏調整，例如緊張刺激的環節用 1~20，讓分差更懸殊。
- 之後如果想加入「扣分」「特殊任務卡」「限時加倍」等機制，都可以在 `admin.js` 的 `doScore()` 函式基礎上擴充,資料結構已經預留 `log` 節點方便記錄任何自訂事件。

---

## 常見問題

**Q: 學員頁面顯示「指揮官尚未建立本場任務的小隊資料」？**
A: 代表這個任務代號底下還沒有小隊資料，先打開 admin.html 用同一個任務代號登入一次即可（會自動建立預設小隊）。

**Q: 密碼會不會被學員從網頁原始碼看到？**
A: 技術上，只要打開瀏覽器「檢視原始碼」就能看到 `firebase-config.js` 裡的密碼，這是所有純前端網站都有的限制。對一般課堂情境影響不大；如果特別在意，可以把控制台網址設定成不公開分享、只有講師自己知道，並定期更換密碼與任務代號。

**Q: Firebase 免費額度夠用嗎？**
A: Realtime Database 免費層是每月 1GB 傳輸量，課堂這種小量的分數同步用量非常小，一般班級規模完全夠用。

// ==========================================================
// 特務積分系統 · 設定檔
// 請依照 README.md 的步驟，把下面的 firebaseConfig 換成你自己
// Firebase 專案的設定值。這些值本身不是機密，Firebase 的資料
// 安全是靠「資料庫規則(database.rules.json)」把關，不是靠隱藏
// 這組設定。
// ==========================================================

const firebaseConfig = {
  apiKey: "請貼上你的 apiKey",
  authDomain: "請貼上你的 authDomain",
  databaseURL: "https://spy-score-default-rtdb.asia-southeast1.firebasedatabase.app", // 例如 https://xxxx-default-rtdb.asia-southeast1.firebasedatabase.app
  projectId: "請貼上你的 projectId",
  storageBucket: "請貼上你的 storageBucket",
  messagingSenderId: "請貼上你的 messagingSenderId",
  appId: "請貼上你的 appId"
};

// 講師控制台的通關密碼(進入 admin.html 時需要輸入)。
// 這只是「前端擋一下」，不是真正的資料庫安全機制，
// 請務必也設定好 database.rules.json，見 README。
const ADMIN_PASSCODE = "1234";

// 骰子預設可選的點數上限（按「隨機給分」時，會從 1 ~ 這個數字之間隨機給分）
const DEFAULT_DICE_MAX = 6;

// 預設小隊數量（第一次開啟某個場次、資料庫還是空的時候會自動建立）
const DEFAULT_GROUP_COUNT = 8;

// 講師控制台「快速加分」按鈕要顯示哪些數字，可依搶分活動的需求自行增減，
// 例如活動比較刺激時可以加一個 30 或 50 進去。
const QUICK_ADD_AMOUNTS = [1, 5, 10, 20];

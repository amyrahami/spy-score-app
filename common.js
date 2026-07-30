// ==========================================================
// 特務積分系統 · 共用工具
// ==========================================================

// 小隊代號：預設用英文字母 A、B、C...（取代原本的北約拼音），
// 現有小隊也可以在講師控制台直接點擊代號欄位改成自己想要的名稱。
const CODENAME_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function codenameForIndex(i) {
  const letter = CODENAME_LETTERS[i % CODENAME_LETTERS.length];
  const round = Math.floor(i / CODENAME_LETTERS.length);
  return round === 0 ? letter : `${letter}${round + 1}`;
}

function getSessionId() {
  const url = new URL(window.location.href);
  const s = url.searchParams.get("s");
  return (s && s.trim()) ? s.trim() : "default";
}

function getStudentUrlForSession(sessionId) {
  const url = new URL(window.location.href);
  url.pathname = url.pathname.replace(/admin\.html$/, "index.html");
  url.searchParams.set("s", sessionId);
  return url.toString();
}

function initFirebase() {
  if (!window.firebase.apps || !window.firebase.apps.length) {
    window.firebase.initializeApp(firebaseConfig);
  }
  return window.firebase.database();
}

function firebaseConfigLooksReal() {
  return firebaseConfig && firebaseConfig.databaseURL &&
    !firebaseConfig.databaseURL.includes("請貼上");
}

function showToast(msg, ms) {
  let el = document.getElementById("global-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "global-toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => el.classList.remove("show"), ms || 2200);
}

function formatTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

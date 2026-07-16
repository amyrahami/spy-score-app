// ==========================================================
// 特務積分系統 · 共用工具
// ==========================================================

const NATO = [
  "Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel",
  "India", "Juliett", "Kilo", "Lima", "Mike", "November", "Oscar", "Papa",
  "Quebec", "Romeo", "Sierra", "Tango", "Uniform", "Victor", "Whiskey",
  "X-ray", "Yankee", "Zulu"
];

function codenameForIndex(i) {
  const letter = NATO[i % NATO.length];
  const round = Math.floor(i / NATO.length);
  return round === 0 ? letter : `${letter}-${round + 1}`;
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

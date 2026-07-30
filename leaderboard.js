// ==========================================================
// 特務積分系統 · 學員排行榜頁面邏輯
// ==========================================================

(function () {
  const sessionId = getSessionId();
  document.getElementById("session-label").textContent = sessionId;

  if (!firebaseConfigLooksReal()) {
    document.getElementById("leaderboard").innerHTML =
      '<div class="dossier"><div></div><div class="group-info"><div class="codename">系統通知</div>' +
      '<div class="gname">尚未設定 Firebase，請講師先完成 firebase-config.js 的設定</div></div><div></div></div>';
    return;
  }

  const LOCK_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  const db = initFirebase();
  const groupsRef = db.ref(`sessions/${sessionId}/groups`);
  const metaRef = db.ref(`sessions/${sessionId}/meta`);
  const connectedRef = db.ref(".info/connected");

  const dotEl = document.getElementById("status-dot");
  const statusText = document.getElementById("status-text");

  connectedRef.on("value", (snap) => {
    const ok = snap.val() === true;
    dotEl.classList.toggle("off", !ok);
    statusText.textContent = ok ? "通訊連線中" : "連線中斷 · 嘗試重新連接";
  });

  let prevScores = {};
  let scoreHidden = false;
  let lastData = null;
  const listEl = document.getElementById("leaderboard");
  const emptyEl = document.getElementById("empty-state");
  const bannerEl = document.getElementById("hidden-banner");

  function render() {
    const data = lastData;
    if (!data) {
      listEl.innerHTML = "";
      emptyEl.style.display = "block";
      return;
    }
    emptyEl.style.display = "none";

    if (bannerEl) bannerEl.hidden = !scoreHidden;

    const groups = Object.keys(data).map((id) => ({ id, ...data[id] }));
    if (scoreHidden) {
      groups.sort((a, b) => (a.order || 0) - (b.order || 0));
    } else {
      groups.sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    listEl.innerHTML = groups.map((g, idx) => {
      const rank = idx + 1;
      const rankClass = (!scoreHidden && rank <= 3) ? `rank-${rank}` : "";
      const changed = prevScores[g.id] !== undefined && prevScores[g.id] !== (g.score || 0);
      const rankContent = scoreHidden ? LOCK_ICON : rank;
      const scoreContent = scoreHidden
        ? `<span class="score-classified">${LOCK_ICON}機密</span>`
        : (g.score || 0);
      return `<div class="dossier ${rankClass} ${changed ? "flash" : ""}" data-id="${g.id}">
        <div class="rank-num">${rankContent}</div>
        <div class="group-info">
          <div class="codename">${escapeHtml(g.codename || "")}</div>
          <div class="gname">${escapeHtml(g.name || "未命名小隊")}</div>
        </div>
        <div class="score-num">${scoreContent}</div>
      </div>`;
    }).join("");

    groups.forEach((g) => { prevScores[g.id] = g.score || 0; });

    setTimeout(() => {
      listEl.querySelectorAll(".dossier.flash").forEach((el) => el.classList.remove("flash"));
    }, 900);
  }

  groupsRef.on("value", (snap) => {
    lastData = snap.val();
    render();
  });

  metaRef.on("value", (snap) => {
    const meta = snap.val() || {};
    scoreHidden = !!meta.scoreHidden;
    render();
  });
})();

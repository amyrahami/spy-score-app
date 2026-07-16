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

  const db = initFirebase();
  const groupsRef = db.ref(`sessions/${sessionId}/groups`);
  const connectedRef = db.ref(".info/connected");

  const dotEl = document.getElementById("status-dot");
  const statusText = document.getElementById("status-text");

  connectedRef.on("value", (snap) => {
    const ok = snap.val() === true;
    dotEl.classList.toggle("off", !ok);
    statusText.textContent = ok ? "通訊連線中" : "連線中斷 · 嘗試重新連接";
  });

  let prevScores = {};
  const listEl = document.getElementById("leaderboard");
  const emptyEl = document.getElementById("empty-state");

  groupsRef.on("value", (snap) => {
    const data = snap.val();
    if (!data) {
      listEl.innerHTML = "";
      emptyEl.style.display = "block";
      return;
    }
    emptyEl.style.display = "none";

    const groups = Object.keys(data).map((id) => ({ id, ...data[id] }));
    groups.sort((a, b) => (b.score || 0) - (a.score || 0));

    listEl.innerHTML = groups.map((g, idx) => {
      const rank = idx + 1;
      const rankClass = rank <= 3 ? `rank-${rank}` : "";
      const changed = prevScores[g.id] !== undefined && prevScores[g.id] !== (g.score || 0);
      return `<div class="dossier ${rankClass} ${changed ? "flash" : ""}" data-id="${g.id}">
        <div class="rank-num">${rank}</div>
        <div class="group-info">
          <div class="codename">${escapeHtml(g.codename || "")}</div>
          <div class="gname">${escapeHtml(g.name || "未命名小隊")}</div>
        </div>
        <div class="score-num">${g.score || 0}</div>
      </div>`;
    }).join("");

    groups.forEach((g) => { prevScores[g.id] = g.score || 0; });

    setTimeout(() => {
      listEl.querySelectorAll(".dossier.flash").forEach((el) => el.classList.remove("flash"));
    }, 900);
  });
})();

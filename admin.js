// ==========================================================
// 特務積分系統 · 講師控制台邏輯
// ==========================================================

(function () {
  const sessionId = getSessionId();
  let diceMax = DEFAULT_DICE_MAX;
  let scoreHidden = false;
  let db, groupsRef, metaRef, logRef;
  const actionStack = []; // 本機操作紀錄，用於「撤銷上一步」
  const quickAmounts = (typeof QUICK_ADD_AMOUNTS !== "undefined" && QUICK_ADD_AMOUNTS.length)
    ? QUICK_ADD_AMOUNTS
    : [1, 5, 10, 20];

  // ---------- 密碼閘門 ----------
  const gateOverlay = document.getElementById("gate-overlay");
  const gateInput = document.getElementById("gate-input");
  const gateError = document.getElementById("gate-error");
  const gateForm = document.getElementById("gate-form");

  function unlock() {
    gateOverlay.style.display = "none";
    boot();
  }

  if (sessionStorage.getItem("spy_admin_unlocked") === "yes") {
    unlock();
  } else {
    gateOverlay.style.display = "flex";
  }

  gateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (gateInput.value === ADMIN_PASSCODE) {
      sessionStorage.setItem("spy_admin_unlocked", "yes");
      unlock();
    } else {
      gateError.textContent = "密碼錯誤，請再試一次";
      gateInput.value = "";
      gateInput.focus();
    }
  });

  // ---------- 啟動 ----------
  function boot() {
    document.getElementById("session-input").value = sessionId;

    if (!firebaseConfigLooksReal()) {
      document.getElementById("groups-grid").innerHTML =
        '<div class="card">尚未設定 firebase-config.js，請依照 README 完成設定後重新整理。</div>';
      return;
    }

    db = initFirebase();
    groupsRef = db.ref(`sessions/${sessionId}/groups`);
    metaRef = db.ref(`sessions/${sessionId}/meta`);
    logRef = db.ref(`sessions/${sessionId}/log`);

    const connectedRef = db.ref(".info/connected");
    const dotEl = document.getElementById("status-dot");
    const statusText = document.getElementById("status-text");
    connectedRef.on("value", (snap) => {
      const ok = snap.val() === true;
      dotEl.classList.toggle("off", !ok);
      statusText.textContent = ok ? "通訊連線中" : "連線中斷 · 嘗試重新連接";
    });

    metaRef.once("value").then((snap) => {
      const meta = snap.val();
      if (meta && meta.diceMax) {
        diceMax = meta.diceMax;
      } else {
        metaRef.update({ diceMax: DEFAULT_DICE_MAX });
      }
      document.getElementById("dice-max-select").value = String(diceMax);

      scoreHidden = !!(meta && meta.scoreHidden);
      updateHideScoreUI();
    });

    groupsRef.once("value").then((snap) => {
      if (!snap.val()) {
        seedDefaultGroups();
      }
    });

    groupsRef.on("value", renderGroups);

    logRef.orderByChild("ts").limitToLast(15).on("value", renderLog);

    bindToolbar();
  }

  function seedDefaultGroups() {
    const updates = {};
    for (let i = 0; i < DEFAULT_GROUP_COUNT; i++) {
      const id = groupsRef.push().key;
      updates[id] = {
        name: `第 ${i + 1} 小隊`,
        codename: codenameForIndex(i),
        score: 0,
        order: i
      };
    }
    groupsRef.update(updates);
  }

  // ---------- 渲染小隊卡片 ----------
  let currentGroups = {};

  function renderGroups(snap) {
    const data = snap.val() || {};
    currentGroups = data;
    const groups = Object.keys(data).map((id) => ({ id, ...data[id] }));
    groups.sort((a, b) => (a.order || 0) - (b.order || 0));

    const grid = document.getElementById("groups-grid");
    grid.innerHTML = groups.map((g) => `
      <div class="group-card" data-id="${g.id}">
        <button class="icon-btn" style="position:absolute; top:10px; right:10px;" data-action="delete" data-id="${g.id}" title="移除小隊" aria-label="移除小隊">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M7 7l1 12.5A1.5 1.5 0 0 0 9.5 21h5a1.5 1.5 0 0 0 1.5-1.5L17 7"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
        <div class="top-row">
          <div style="flex:1;">
            <input class="codename-input" data-id="${g.id}" value="${escapeHtml(g.codename || "")}" placeholder="代號" maxlength="12" />
            <input class="gname-input" data-id="${g.id}" value="${escapeHtml(g.name || "")}" />
          </div>
        </div>
        <div class="score-display">${g.score || 0}</div>
        <div class="roll-flash" data-flash="${g.id}"></div>

        <div class="quick-row">
          ${quickAmounts.map((amt) => `<button class="chip" data-action="quick-add" data-amt="${amt}" data-id="${g.id}">+${amt}</button>`).join("")}
        </div>

        <div class="action-row">
          <div class="custom-add">
            <input type="number" inputmode="numeric" min="1" class="custom-amt-input" data-id="${g.id}" placeholder="自訂分數" />
            <button class="btn btn-gold btn-lg btn-icon-only" data-action="custom-add" data-id="${g.id}" title="自訂加分" aria-label="自訂加分">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            </button>
          </div>
          <button class="btn btn-lg" data-action="dice" data-id="${g.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="16" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="1" fill="currentColor" stroke="none"/></svg>
            隨機給分
          </button>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll("input.gname-input").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const id = e.target.getAttribute("data-id");
        groupsRef.child(id).update({ name: e.target.value.trim() || "未命名小隊" });
      });
    });

    grid.querySelectorAll("input.codename-input").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const id = e.target.getAttribute("data-id");
        groupsRef.child(id).update({ codename: e.target.value.trim() });
      });
    });

    grid.querySelectorAll('[data-action="quick-add"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const amt = parseInt(btn.getAttribute("data-amt"), 10) || 0;
        if (amt > 0) doScore(btn.getAttribute("data-id"), amt, "tap");
      });
    });

    grid.querySelectorAll('[data-action="custom-add"]').forEach((btn) => {
      btn.addEventListener("click", () => submitCustomAdd(btn.getAttribute("data-id")));
    });

    grid.querySelectorAll(".custom-amt-input").forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitCustomAdd(inp.getAttribute("data-id"));
        }
      });
    });

    grid.querySelectorAll('[data-action="dice"]').forEach((btn) => {
      btn.addEventListener("click", () => rollDice(btn.getAttribute("data-id"), btn));
    });

    grid.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const g = currentGroups[id];
        if (confirm(`確定要移除「${g ? g.name : "此小隊"}」嗎？此動作無法復原。`)) {
          groupsRef.child(id).remove();
        }
      });
    });
  }

  function submitCustomAdd(groupId) {
    const inp = document.querySelector(`.custom-amt-input[data-id="${groupId}"]`);
    if (!inp) return;
    const val = parseInt(inp.value, 10);
    if (!val || val <= 0) {
      showToast("請輸入大於 0 的加分數字");
      return;
    }
    doScore(groupId, val, "custom");
    inp.value = "";
  }

  function doScore(groupId, delta, type, extra) {
    groupsRef.child(groupId).child("score").transaction((cur) => (cur || 0) + delta);
    const g = currentGroups[groupId];
    const entry = { groupId, name: g ? g.name : "", type, delta, ts: Date.now() };
    logRef.push(entry);
    actionStack.push({ groupId, delta });
    if (actionStack.length > 30) actionStack.shift();
    showToast(`${g ? g.name : "小隊"} ${delta >= 0 ? "+" : ""}${delta} 分`);
  }

  function rollDice(groupId, btnEl) {
    const flashEl = document.querySelector(`[data-flash="${groupId}"]`);
    btnEl.disabled = true;
    let ticks = 0;
    flashEl.classList.add("show");
    const iv = setInterval(() => {
      flashEl.textContent = "擲出 " + (1 + Math.floor(Math.random() * diceMax));
      ticks++;
      if (ticks > 6) {
        clearInterval(iv);
        const finalVal = 1 + Math.floor(Math.random() * diceMax);
        flashEl.textContent = "+" + finalVal + " 情報！";
        doScore(groupId, finalVal, "dice", { value: finalVal });
        btnEl.disabled = false;
        setTimeout(() => flashEl.classList.remove("show"), 1600);
      }
    }, 90);
  }

  function renderLog(snap) {
    const data = snap.val() || {};
    const entries = Object.values(data).sort((a, b) => b.ts - a.ts);
    const listEl = document.getElementById("log-list");
    listEl.innerHTML = entries.map((e) => {
      let label;
      if (e.type === "dice") label = `隨機給分 +${e.delta}`;
      else if (e.type === "custom") label = `自訂加分 +${e.delta}`;
      else label = `加分 +${e.delta}`;
      return `<div class="log-item"><span>${escapeHtml(e.name)} · ${label}</span><span class="t">${formatTime(e.ts)}</span></div>`;
    }).join("") || '<div class="log-item"><span>尚無行動紀錄</span></div>';
  }

  // ---------- 隱藏學員分數 ----------
  function updateHideScoreUI() {
    const btn = document.getElementById("hide-score-btn");
    const label = document.getElementById("hide-score-label");
    if (!btn || !label) return;
    btn.classList.toggle("is-active", scoreHidden);
    label.textContent = scoreHidden ? "恢復學員分數顯示" : "隱藏學員分數";
  }

  // ---------- 工具列 ----------
  function bindToolbar() {
    document.getElementById("session-apply").addEventListener("click", () => {
      const val = document.getElementById("session-input").value.trim() || "default";
      const url = new URL(window.location.href);
      url.searchParams.set("s", val);
      window.location.href = url.toString();
    });

    document.getElementById("dice-max-select").addEventListener("change", (e) => {
      diceMax = parseInt(e.target.value, 10);
      metaRef.update({ diceMax });
    });

    document.getElementById("hide-score-btn").addEventListener("click", () => {
      scoreHidden = !scoreHidden;
      metaRef.update({ scoreHidden });
      updateHideScoreUI();
      showToast(scoreHidden ? "學員端分數已隱藏" : "學員端分數已恢復顯示");
    });

    document.getElementById("add-group-btn").addEventListener("click", () => {
      const count = Object.keys(currentGroups).length;
      const id = groupsRef.push().key;
      groupsRef.child(id).set({
        name: `第 ${count + 1} 小隊`,
        codename: codenameForIndex(count),
        score: 0,
        order: count
      });
    });

    document.getElementById("reset-all-btn").addEventListener("click", () => {
      if (!confirm("確定要將所有小隊分數歸零嗎？此動作無法復原。")) return;
      const updates = {};
      Object.keys(currentGroups).forEach((id) => { updates[`${id}/score`] = 0; });
      groupsRef.update(updates);
      logRef.remove();
      actionStack.length = 0;
      showToast("已重置所有分數");
    });

    document.getElementById("undo-btn").addEventListener("click", () => {
      const last = actionStack.pop();
      if (!last) { showToast("沒有可撤銷的動作"); return; }
      groupsRef.child(last.groupId).child("score").transaction((cur) => (cur || 0) - last.delta);
      showToast("已撤銷上一步");
    });

    document.getElementById("qr-btn").addEventListener("click", openQrModal);
    document.getElementById("modal-close").addEventListener("click", closeQrModal);
    document.getElementById("qr-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "qr-backdrop") closeQrModal();
    });
    document.getElementById("copy-link-btn").addEventListener("click", () => {
      const link = document.getElementById("student-link").textContent;
      navigator.clipboard.writeText(link).then(() => showToast("連結已複製"));
    });
  }

  function openQrModal() {
    const link = getStudentUrlForSession(sessionId);
    document.getElementById("student-link").textContent = link;
    document.getElementById("qr-backdrop").classList.add("open");
    const wrap = document.getElementById("qr-canvas-wrap");
    wrap.innerHTML = "";
    if (window.QRCode) {
      new window.QRCode(wrap, { text: link, width: 200, height: 200, colorDark: "#2b2116", colorLight: "#ffffff" });
    } else {
      wrap.textContent = "QR Code 產生器載入失敗，請直接複製連結";
    }
  }

  function closeQrModal() {
    document.getElementById("qr-backdrop").classList.remove("open");
  }
})();

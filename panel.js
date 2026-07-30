// ==========================================================
// 特務任務面板 · 分頁切換與 FAQ / 路線內容渲染
// ==========================================================

(function () {
  const TAB_META = {
    home: { title: "任務面板", subtitle: "特務養成課程 · 任務手冊", showStatus: false },
    leaderboard: { title: "特務排行榜", subtitle: null, showStatus: true },
    faq: { title: "常見問題", subtitle: "任務情報 Q&amp;A", showStatus: false },
    route: { title: "教室路線", subtitle: "立德 3F 訓練教室", showStatus: false }
  };

  const sessionId = getSessionId();
  document.getElementById("session-label").textContent = sessionId;

  function setTab(name) {
    document.querySelectorAll(".tab-panel").forEach((el) => {
      const isTarget = el.id === `tab-${name}`;
      el.hidden = !isTarget;
      if (isTarget) {
        el.classList.remove("tab-anim-in");
        // 強制重新觸發動畫（即使切回同一個分頁也會有淡入效果）
        void el.offsetWidth;
        el.classList.add("tab-anim-in");
      }
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === name);
    });

    const meta = TAB_META[name] || TAB_META.home;
    document.getElementById("page-title").textContent = meta.title;
    const subtitleEl = document.getElementById("page-subtitle");
    if (meta.subtitle) {
      subtitleEl.innerHTML = meta.subtitle;
    } else {
      subtitleEl.innerHTML = `任務代號：<span id="session-label">${escapeHtml(sessionId)}</span> ・ 情報即時更新中`;
    }
    document.getElementById("status-row").hidden = !meta.showStatus;

    try { localStorage.setItem("spy_panel_last_tab", name); } catch (e) {}
  }

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.getAttribute("data-tab")));
  });

  let initialTab = "home";
  try {
    const saved = localStorage.getItem("spy_panel_last_tab");
    if (saved && TAB_META[saved]) initialTab = saved;
  } catch (e) {}
  setTab(initialTab);

  // ---------- 常見問題 ----------
  const faqListEl = document.getElementById("faq-list");
  {
    let html = "";
    if (typeof FAQ_NOTICE !== "undefined" && FAQ_NOTICE) {
      html += `<div class="notice-box">${escapeHtml(FAQ_NOTICE)}</div>`;
    }
    if (typeof FAQ_INTRO !== "undefined" && FAQ_INTRO) {
      html += `<p class="section-desc">${escapeHtml(FAQ_INTRO)}</p>`;
    }
    if (!FAQ_ITEMS.length) {
      html += '<div class="placeholder-note">情報整理中，如有疑問請洽小隊輔導員或工作人員。</div>';
      faqListEl.innerHTML = html;
    } else {
      html += FAQ_ITEMS.map((item, i) => `
        <div class="faq-item">
          <button class="faq-q" data-idx="${i}">
            <span>${escapeHtml(item.q)}</span>
            <span class="faq-caret">&#9662;</span>
          </button>
          <div class="faq-a" id="faq-a-${i}">${escapeHtml(item.a)}</div>
        </div>
      `).join("");
      faqListEl.innerHTML = html;

      faqListEl.querySelectorAll(".faq-q").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = btn.getAttribute("data-idx");
          const ansEl = document.getElementById(`faq-a-${idx}`);
          const open = ansEl.classList.toggle("open");
          btn.classList.toggle("open", open);
        });
      });
    }
  }

  // ---------- 教室路線 ----------
  const routeListEl = document.getElementById("route-list");
  {
    let html = "";
    if (typeof ROUTE_INTRO !== "undefined" && ROUTE_INTRO) {
      html += `<p class="section-desc">${escapeHtml(ROUTE_INTRO)}</p>`;
    }
    if (!ROUTE_OPTIONS.length) {
      html += '<div class="placeholder-note">路線資訊準備中，現場將有工作人員協助指引。</div>';
    } else {
      html += ROUTE_OPTIONS.map((step) => `
        <div class="route-step">
          <div class="route-step-num">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-6-6.5-11A6.5 6.5 0 0 1 12 3.5 6.5 6.5 0 0 1 18.5 10c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.2"/></svg>
          </div>
          <div class="route-step-body">
            <div class="route-step-title">${escapeHtml(step.label)}</div>
            <div class="route-step-desc">${escapeHtml(step.desc)}</div>
            ${step.image ? `<img class="route-step-img" src="${escapeHtml(step.image)}" alt="${escapeHtml(step.label)}">` : ""}
          </div>
        </div>
      `).join("");
    }
    routeListEl.innerHTML = html;
  }
})();

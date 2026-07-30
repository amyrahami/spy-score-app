// ==========================================================
// 特務任務面板 · 觸控小星星特效（手機上點擊畫面任何地方都會有反饋）
// ==========================================================

(function () {
  const STAR_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.8 1.4 6.8L12 17.5 5.9 20.7l1.4-6.8L2.2 9.1l6.9-.8L12 2Z"/></svg>';
  let lastSpawn = 0;
  const MIN_INTERVAL = 90; // 避免連續觸控時產生太多元素影響效能

  function spawnSpark(x, y) {
    const now = Date.now();
    if (now - lastSpawn < MIN_INTERVAL) return;
    lastSpawn = now;

    const el = document.createElement("div");
    el.className = "tap-spark";
    el.style.left = x + "px";
    el.style.top = y + "px";
    // 隨機小幅度偏移旋轉角度，讓每次的星星看起來不完全一樣
    el.style.setProperty("--spark-rot", (Math.random() * 24 - 12) + "deg");
    el.innerHTML = STAR_SVG;
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }

  function handlePointer(e) {
    // 避免在輸入框、下拉選單等元件上也噴星星，干擾操作
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    const point = (e.touches && e.touches[0]) ? e.touches[0] : e;
    spawnSpark(point.clientX, point.clientY);
  }

  document.addEventListener("pointerdown", handlePointer, { passive: true });
})();

document.documentElement.classList.add("js-ready");

(function () {
  "use strict";
  const canvas = document.getElementById("matrix-canvas");
  const tabs = document.querySelectorAll("[data-game-target]");
  if (canvas && window.matchMedia("(prefers-reduced-motion: reduce)").matches === false) {
    const context = canvas.getContext("2d");
    const fontSize = 14;
    let drops = [];
    let animationId = null;
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drops = Array(Math.ceil(canvas.width / fontSize)).fill(1);
    }
    function draw() {
      context.fillStyle = "rgba(5, 8, 5, .14)";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#51ff78";
      context.font = fontSize + "px monospace";
      drops.forEach((y, index) => {
        const glyph = String.fromCharCode(0x30a0 + Math.random() * 96);
        context.fillText(glyph, index * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > .975) drops[index] = 0;
        drops[index] += 1;
      });
      animationId = window.requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    animationId = window.requestAnimationFrame(draw);
    window.addEventListener("pagehide", () => window.cancelAnimationFrame(animationId), { once: true });
  }
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    const target = tab.dataset.gameTarget;
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".game-view").forEach((view) => { view.hidden = view.id !== "game-" + target; });
    window.dispatchEvent(new CustomEvent("game:viewchange", { detail: { target } }));
  }));
}());

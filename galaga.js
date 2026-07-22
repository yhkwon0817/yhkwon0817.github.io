(function () {
  "use strict";
  const canvas = document.getElementById("galaga-canvas");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  const status = document.getElementById("galaga-status");
  const scoreLabel = document.getElementById("galaga-score");
  const livesLabel = document.getElementById("galaga-lives");
  const start = document.getElementById("galaga-start");
  const pause = document.getElementById("galaga-pause");
  const restart = document.getElementById("galaga-restart");
  let player; let bullets; let enemies; let score; let lives; let running; let paused; let timer = null; let enemyTimer = null;
  function reset() { clearTimers(); player = { x: canvas.width / 2 - 12, y: canvas.height - 34, width: 24, height: 16 }; bullets = []; enemies = []; score = 0; lives = 3; running = false; paused = false; scoreLabel.textContent = "0"; livesLabel.textContent = "3"; status.textContent = "READY"; start.disabled = false; pause.disabled = true; draw(); }
  function clearTimers() { window.clearInterval(timer); window.clearInterval(enemyTimer); timer = null; enemyTimer = null; }
  function begin() { if (running && !paused) return; running = true; paused = false; status.textContent = "RUNNING"; start.disabled = true; pause.disabled = false; clearTimers(); timer = window.setInterval(tick, 50); enemyTimer = window.setInterval(spawn, 900); }
  function togglePause() { if (!running) return; paused = !paused; status.textContent = paused ? "PAUSED" : "RUNNING"; if (paused) clearTimers(); else begin(); }
  function spawn() { enemies.push({ x: Math.random() * (canvas.width - 22), y: -20, width: 22, height: 14, speed: 1 + Math.random() * 1.5 }); }
  function fire() { if (running && !paused) bullets.push({ x: player.x + player.width / 2 - 2, y: player.y - 8, width: 4, height: 8 }); }
  function overlap(a, b) { return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }
  function tick() { bullets.forEach((bullet) => { bullet.y -= 6; }); enemies.forEach((enemy) => { enemy.y += enemy.speed; }); bullets = bullets.filter((bullet) => bullet.y > -10); enemies = enemies.filter((enemy) => { const hit = bullets.some((bullet) => overlap(bullet, enemy)); if (hit) { bullets = bullets.filter((bullet) => !overlap(bullet, enemy)); score += 10; scoreLabel.textContent = String(score); } if (enemy.y > canvas.height || overlap(enemy, player)) { lives -= 1; livesLabel.textContent = String(lives); } return !hit && enemy.y <= canvas.height && !overlap(enemy, player); }); if (lives <= 0) gameOver(); draw(); }
  function gameOver() { clearTimers(); running = false; status.textContent = "GAME OVER"; start.disabled = false; pause.disabled = true; }
  function move(amount) { if (running && !paused) player.x = Math.max(0, Math.min(canvas.width - player.width, player.x + amount)); }
  function draw() { context.fillStyle = "#020412"; context.fillRect(0, 0, canvas.width, canvas.height); context.fillStyle = "#71f7ff"; context.fillRect(player.x, player.y, player.width, player.height); context.fillStyle = "#ff75e6"; enemies.forEach((enemy) => context.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)); context.fillStyle = "#ffef66"; bullets.forEach((bullet) => context.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)); }
  document.addEventListener("keydown", (event) => { if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") { event.preventDefault(); move(-18); } if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") { event.preventDefault(); move(18); } if (event.key === " ") { event.preventDefault(); fire(); } });
  document.querySelectorAll("[data-galaga]").forEach((button) => button.addEventListener("click", () => { const action = button.dataset.galaga; if (action === "left") move(-22); if (action === "right") move(22); if (action === "fire") fire(); }));
  start.addEventListener("click", begin); pause.addEventListener("click", togglePause); restart.addEventListener("click", reset); window.addEventListener("game:viewchange", (event) => { if (event.detail.target === "galaga") draw(); }); reset();
}());

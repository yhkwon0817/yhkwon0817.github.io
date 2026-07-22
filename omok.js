(function () {
  "use strict";
  const canvas = document.getElementById("omok-canvas");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  const size = 15;
  const padding = 24;
  const step = (canvas.width - padding * 2) / (size - 1);
  const status = document.getElementById("omok-status");
  const turnLabel = document.getElementById("omok-turn");
  const restart = document.getElementById("omok-restart");
  let board;
  let turn;
  let finished;
  function reset() { board = Array.from({ length: size }, () => Array(size).fill(0)); turn = 1; finished = false; status.textContent = "RUNNING"; turnLabel.textContent = "BLACK"; draw(); }
  function draw() {
    context.fillStyle = "#c89453"; context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#3c2412"; context.lineWidth = 1;
    for (let i = 0; i < size; i += 1) { const p = padding + i * step; context.beginPath(); context.moveTo(p, padding); context.lineTo(p, canvas.height - padding); context.stroke(); context.beginPath(); context.moveTo(padding, p); context.lineTo(canvas.width - padding, p); context.stroke(); }
    board.forEach((row, y) => row.forEach((value, x) => { if (!value) return; context.beginPath(); context.fillStyle = value === 1 ? "#111" : "#f2f2f2"; context.arc(padding + x * step, padding + y * step, step * .4, 0, Math.PI * 2); context.fill(); context.strokeStyle = "#111"; context.stroke(); }));
  }
  function winner(x, y) { const vectors = [[1, 0], [0, 1], [1, 1], [1, -1]]; return vectors.some(([dx, dy]) => 1 + count(x, y, dx, dy) + count(x, y, -dx, -dy) >= 5); }
  function count(x, y, dx, dy) { let total = 0; let nx = x + dx; let ny = y + dy; while (nx >= 0 && nx < size && ny >= 0 && ny < size && board[ny][nx] === turn) { total += 1; nx += dx; ny += dy; } return total; }
  function place(event) { if (finished) return; const rect = canvas.getBoundingClientRect(); const x = Math.round((event.clientX - rect.left - padding) / (rect.width - padding * 2) * (size - 1)); const y = Math.round((event.clientY - rect.top - padding) / (rect.height - padding * 2) * (size - 1)); if (x < 0 || x >= size || y < 0 || y >= size || board[y][x]) return; board[y][x] = turn; if (winner(x, y)) { finished = true; status.textContent = turn === 1 ? "BLACK WINS" : "WHITE WINS"; } else if (board.every((row) => row.every(Boolean))) { finished = true; status.textContent = "DRAW"; } else { turn = turn === 1 ? 2 : 1; turnLabel.textContent = turn === 1 ? "BLACK" : "WHITE"; } draw(); }
  canvas.addEventListener("click", place); restart.addEventListener("click", reset); window.addEventListener("game:viewchange", (event) => { if (event.detail.target === "omok") draw(); }); reset();
}());

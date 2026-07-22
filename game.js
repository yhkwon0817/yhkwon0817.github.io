(function () {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  const status = document.getElementById("game-status");
  const scoreElement = document.getElementById("score");
  const highScoreElement = document.getElementById("high-score");
  const itemStatus = document.getElementById("item-status");
  const startButton = document.getElementById("start-game");
  const pauseButton = document.getElementById("pause-game");
  const restartButton = document.getElementById("restart-game");
  const grid = 20;
  const columns = canvas.width / grid;
  const rows = canvas.height / grid;
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  let snake;
  let direction;
  let nextDirection;
  let food;
  let item;
  let score = 0;
  let highScore = Number(localStorage.getItem("snake-high-score") || 0);
  let gameTimer = null;
  let itemTimer = null;
  let itemEffectTimer = null;
  let running = false;
  let paused = false;

  highScoreElement.textContent = String(highScore);

  function resetState() {
    snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    direction = directions.right;
    nextDirection = direction;
    food = createFood();
    item = null;
    score = 0;
    scoreElement.textContent = "0";
    itemStatus.textContent = "Item scan: every 10s / effect: 3s";
    draw();
  }

  function createFood() {
    let candidate;
    do {
      candidate = { x: Math.floor(Math.random() * columns), y: Math.floor(Math.random() * rows) };
    } while (snake && snake.some((part) => part.x === candidate.x && part.y === candidate.y));
    return candidate;
  }

  function createItem() {
    const types = ["BOOST", "BONUS"];
    item = {
      x: Math.floor(Math.random() * columns),
      y: Math.floor(Math.random() * rows),
      type: types[Math.floor(Math.random() * types.length)]
    };
    itemStatus.textContent = "ITEM DETECTED: " + item.type + " / effect 3s";
  }

  function startTimers() {
    clearTimers();
    gameTimer = window.setInterval(tick, 140);
    itemTimer = window.setInterval(createItem, 10000);
  }

  function clearTimers() {
    window.clearInterval(gameTimer);
    window.clearInterval(itemTimer);
    window.clearTimeout(itemEffectTimer);
    gameTimer = null;
    itemTimer = null;
    itemEffectTimer = null;
  }

  function startGame() {
    if (running && !paused) return;
    if (!running) resetState();
    running = true;
    paused = false;
    status.textContent = "RUNNING";
    pauseButton.disabled = false;
    startButton.disabled = true;
    startTimers();
  }

  function pauseGame() {
    if (!running) return;
    paused = !paused;
    status.textContent = paused ? "PAUSED" : "RUNNING";
    if (paused) clearTimers();
    else startTimers();
  }

  function restartGame() {
    clearTimers();
    running = false;
    paused = false;
    status.textContent = "READY";
    startButton.disabled = false;
    pauseButton.disabled = true;
    resetState();
  }

  function setDirection(candidate) {
    const next = directions[candidate];
    if (!next || (next.x + direction.x === 0 && next.y + direction.y === 0)) return;
    nextDirection = next;
  }

  function tick() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const hitWall = head.x < 0 || head.x >= columns || head.y < 0 || head.y >= rows;
    const hitSelf = snake.some((part) => part.x === head.x && part.y === head.y);
    if (hitWall || hitSelf) return gameOver();

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += item && item.type === "BONUS" ? 5 : 1;
      food = createFood();
      updateScore();
    } else {
      snake.pop();
    }

    if (item && head.x === item.x && head.y === item.y) collectItem();
    draw();
  }

  function collectItem() {
    const collected = item.type;
    item = null;
    itemStatus.textContent = collected + " ACTIVE / 3s";
    if (collected === "BOOST") {
      clearInterval(gameTimer);
      gameTimer = window.setInterval(tick, 80);
    } else {
      score += 3;
      updateScore();
    }
    window.clearTimeout(itemEffectTimer);
    itemEffectTimer = window.setTimeout(() => {
      itemStatus.textContent = "Item effect ended / next scan in 10s";
      if (running && !paused) {
        clearInterval(gameTimer);
        gameTimer = window.setInterval(tick, 140);
      }
    }, 3000);
  }

  function updateScore() {
    scoreElement.textContent = String(score);
    if (score > highScore) {
      highScore = score;
      highScoreElement.textContent = String(highScore);
      localStorage.setItem("snake-high-score", String(highScore));
    }
  }

  function gameOver() {
    clearTimers();
    running = false;
    paused = false;
    status.textContent = "GAME OVER";
    startButton.disabled = false;
    pauseButton.disabled = true;
    draw();
  }

  function drawCell(cell, color) {
    context.fillStyle = color;
    context.fillRect(cell.x * grid + 1, cell.y * grid + 1, grid - 2, grid - 2);
  }

  function draw() {
    context.fillStyle = "#020402";
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawCell(food, "#ffef66");
    if (item) drawCell(item, item.type === "BOOST" ? "#71f7ff" : "#ff75e6");
    snake.forEach((part, index) => drawCell(part, index === 0 ? "#ffffff" : "#51ff78"));
  }

  document.addEventListener("keydown", (event) => {
    const keyMap = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    if (keyMap[event.key]) {
      event.preventDefault();
      setDirection(keyMap[event.key]);
    }
    if (event.key === " " && running) pauseGame();
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => setDirection(button.dataset.direction));
  });
  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", pauseGame);
  restartButton.addEventListener("click", restartGame);
  resetState();
}());

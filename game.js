const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("highScore");
const livesElement = document.getElementById("lives");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const pauseButton = document.getElementById("pauseButton");
const catalogView = document.getElementById("catalogView");
const gameView = document.getElementById("gameView");
const pixelView = document.getElementById("pixelView");
const orbitView = document.getElementById("orbitView");

const size = canvas.width;
const gridSize = 24;
let animationId = 0;
let running = false;
let paused = false;
let lastTime = 0;
let score = 0;
let elapsedTime = 0;
let lives = 3;
let spawnTimer = 0;
let invulnerableTimer = 0;
let shake = 0;
let highScore = Number(localStorage.getItem("neon-drift-high-score") || 0);

const player = {
  x: size / 2,
  y: size / 2,
  radius: 15,
  speed: 280,
  angle: 0
};

let enemies = [];
let particles = [];
let keys = new Set();

function formatScore(value) {
  return String(value).padStart(5, "0");
}

function resetGame() {
  score = 0;
  elapsedTime = 0;
  lives = 3;
  spawnTimer = 0;
  invulnerableTimer = 0;
  shake = 0;
  enemies = [];
  particles = [];
  player.x = size / 2;
  player.y = size / 2;
  updateHud();
}

function startGame() {
  resetGame();
  running = true;
  paused = false;
  lastTime = performance.now();
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  pauseButton.textContent = "PAUSAR";
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(loop);
}

function endGame() {
  running = false;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("neon-drift-high-score", String(highScore));
  }
  updateHud();
  finalScore.textContent = `Pontuação: ${score}`;
  gameOverScreen.classList.remove("hidden");
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  pauseButton.textContent = paused ? "CONTINUAR" : "PAUSAR";
  if (!paused) {
    lastTime = performance.now();
    animationId = requestAnimationFrame(loop);
  }
}

function updateHud() {
  scoreElement.textContent = formatScore(score);
  highScoreElement.textContent = formatScore(highScore);
  livesElement.textContent = "◆".repeat(lives) + "◇".repeat(3 - lives);
  livesElement.setAttribute("aria-label", `${lives} vidas`);
}

function getMoveVector() {
  let x = 0;
  let y = 0;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (x && y) {
    x *= Math.SQRT1_2;
    y *= Math.SQRT1_2;
  }
  return { x, y };
}

function spawnEnemy() {
  const side = Math.floor(Math.random() * 4);
  let x;
  let y;
  if (side === 0) { x = Math.random() * size; y = -30; }
  if (side === 1) { x = size + 30; y = Math.random() * size; }
  if (side === 2) { x = Math.random() * size; y = size + 30; }
  if (side === 3) { x = -30; y = Math.random() * size; }

  const difficulty = Math.min(score / 1500, 1.5);
  enemies.push({
    x,
    y,
    radius: 10 + Math.random() * 9,
    speed: 75 + Math.random() * 55 + difficulty * 50,
    angle: 0,
    spin: (Math.random() - 0.5) * 3
  });
}

function createBurst(x, y, color, amount = 18) {
  for (let i = 0; i < amount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 180;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.5,
      maxLife: 1,
      color
    });
  }
}

function update(delta) {
  const movement = getMoveVector();
  player.x += movement.x * player.speed * delta;
  player.y += movement.y * player.speed * delta;
  player.angle = Math.atan2(movement.y, movement.x);
  player.x = Math.max(player.radius, Math.min(size - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(size - player.radius, player.y));

  elapsedTime += delta;
  score = Math.floor(elapsedTime * 10);
  invulnerableTimer = Math.max(0, invulnerableTimer - delta);
  shake = Math.max(0, shake - delta * 18);

  spawnTimer -= delta;
  if (spawnTimer <= 0) {
    spawnEnemy();
    const interval = Math.max(0.22, 0.82 - score / 5000);
    spawnTimer = interval;
  }

  for (const enemy of enemies) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1;
    enemy.x += (dx / distance) * enemy.speed * delta;
    enemy.y += (dy / distance) * enemy.speed * delta;
    enemy.angle += enemy.spin * delta;

    if (distance < player.radius + enemy.radius && invulnerableTimer <= 0) {
      lives -= 1;
      invulnerableTimer = 1.5;
      shake = 10;
      createBurst(player.x, player.y, "#ff4fc8");
      enemy.x = -100;
      enemy.y = -100;
      updateHud();
      if (lives <= 0) {
        endGame();
        return;
      }
    }
  }

  enemies = enemies.filter((enemy) => (
    enemy.x > -80 && enemy.x < size + 80 &&
    enemy.y > -80 && enemy.y < size + 80
  ));

  for (const particle of particles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vx *= 0.98;
    particle.vy *= 0.98;
    particle.life -= delta;
  }
  particles = particles.filter((particle) => particle.life > 0);
  updateHud();
}

function drawGrid() {
  ctx.fillStyle = "#090b14";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "rgba(102, 246, 255, 0.055)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= size; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
}

function drawPlayer() {
  if (invulnerableTimer > 0 && Math.floor(invulnerableTimer * 10) % 2 === 0) return;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  ctx.shadowBlur = 24;
  ctx.shadowColor = "#66f6ff";
  ctx.fillStyle = "#66f6ff";
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEnemies() {
  for (const enemy of enemies) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle);
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#ff4fc8";
    ctx.strokeStyle = "#ff4fc8";
    ctx.fillStyle = "rgba(255, 79, 200, 0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(enemy.radius, 0);
    ctx.lineTo(0, enemy.radius);
    ctx.lineTo(-enemy.radius, 0);
    ctx.lineTo(0, -enemy.radius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles() {
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  }
  drawGrid();
  drawParticles();
  drawEnemies();
  drawPlayer();
  ctx.restore();
}

function loop(time) {
  if (!running) {
    draw();
    return;
  }
  if (paused) {
    draw();
    return;
  }

  const delta = Math.min((time - lastTime) / 1000, 0.034);
  lastTime = time;
  update(delta);
  draw();
  if (running) animationId = requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
  }
  if (key === " " || key === "escape") {
    event.preventDefault();
    togglePause();
  }
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

for (const button of document.querySelectorAll("[data-direction]")) {
  const directionKeys = {
    up: "w",
    down: "s",
    left: "a",
    right: "d"
  };
  const key = directionKeys[button.dataset.direction];

  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    keys.add(key);
  });
  button.addEventListener("pointerup", () => keys.delete(key));
  button.addEventListener("pointercancel", () => keys.delete(key));
  button.addEventListener("pointerleave", () => keys.delete(key));
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);

function updateView() {
  const route = window.location.hash;
  const isNeonView = route === "#neon-drift";
  const isPixelView = route === "#pixel-break";
  const isOrbitView = route === "#orbit-runner";
  const hasGameView = isNeonView || isPixelView || isOrbitView;
  catalogView.classList.toggle("view-hidden", hasGameView);
  gameView.classList.toggle("view-hidden", !isNeonView);
  pixelView.classList.toggle("view-hidden", !isPixelView);
  orbitView.classList.toggle("view-hidden", !isOrbitView);

  if (!isNeonView) {
    running = false;
    paused = false;
    keys.clear();
    cancelAnimationFrame(animationId);
    pauseButton.textContent = "PAUSAR";
    if (gameOverScreen.classList.contains("hidden")) {
      startScreen.classList.remove("hidden");
    }
    return;
  }

  draw();
}

window.addEventListener("hashchange", updateView);
highScoreElement.textContent = formatScore(highScore);
updateView();
draw();

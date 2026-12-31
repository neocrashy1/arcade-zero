const pixelCanvas = document.getElementById("pixelCanvas");
const pixelContext = pixelCanvas.getContext("2d");
const pixelScoreElement = document.getElementById("pixelScore");
const pixelHighScoreElement = document.getElementById("pixelHighScore");
const pixelLivesElement = document.getElementById("pixelLives");
const pixelStartScreen = document.getElementById("pixelStartScreen");
const pixelPauseScreen = document.getElementById("pixelPauseScreen");
const pixelEndScreen = document.getElementById("pixelEndScreen");
const pixelEndKicker = document.getElementById("pixelEndKicker");
const pixelEndTitle = document.getElementById("pixelEndTitle");
const pixelFinalScore = document.getElementById("pixelFinalScore");
const pixelInput = new Set();
const pixelSize = pixelCanvas.width;
const pixelPaddle = { x: pixelSize / 2, width: 112, height: 13, y: pixelSize - 66, speed: 500 };

let pixelBricks = [];
let pixelParticles = [];
let pixelBall = { x: pixelSize / 2, y: pixelPaddle.y - 20, radius: 9, vx: 225, vy: -290 };
let pixelScore = 0;
let pixelLives = 3;
let pixelHighScore = Number(localStorage.getItem("pixel-break-high-score") || 0);
let pixelRunning = false;
let pixelPaused = false;
let pixelLastTime = 0;
let pixelAnimationId = 0;

function pixelFormatScore(value) {
  return String(value).padStart(5, "0");
}

function pixelCreateBricks() {
  const rows = 6;
  const columns = 8;
  const brickWidth = 72;
  const brickHeight = 22;
  const gap = 10;
  const left = (pixelSize - columns * brickWidth - (columns - 1) * gap) / 2;
  const colors = ["#66f6ff", "#66f6ff", "#84a8ff", "#b384ff", "#ff72d6", "#ff4fc8"];
  pixelBricks = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      pixelBricks.push({
        x: left + column * (brickWidth + gap),
        y: 102 + row * (brickHeight + gap),
        width: brickWidth,
        height: brickHeight,
        color: colors[row],
        active: true
      });
    }
  }
}

function pixelUpdateHud() {
  pixelScoreElement.textContent = pixelFormatScore(pixelScore);
  pixelHighScoreElement.textContent = pixelFormatScore(pixelHighScore);
  pixelLivesElement.textContent = "◆".repeat(pixelLives) + "◇".repeat(3 - pixelLives);
  pixelLivesElement.setAttribute("aria-label", `${pixelLives} vidas`);
}

function pixelResetGame() {
  pixelScore = 0;
  pixelLives = 3;
  pixelPaddle.x = pixelSize / 2;
  pixelBall = { x: pixelSize / 2, y: pixelPaddle.y - 20, radius: 9, vx: 225, vy: -290 };
  pixelParticles = [];
  pixelCreateBricks();
  pixelUpdateHud();
}

function pixelStartGame() {
  pixelResetGame();
  pixelRunning = true;
  pixelPaused = false;
  pixelLastTime = performance.now();
  pixelStartScreen.classList.add("hidden");
  pixelPauseScreen.classList.add("hidden");
  pixelEndScreen.classList.add("hidden");
  document.getElementById("pixelPauseButton").textContent = "PAUSAR";
  cancelAnimationFrame(pixelAnimationId);
  pixelAnimationId = requestAnimationFrame(pixelLoop);
}

function pixelFinishGame(won) {
  pixelRunning = false;
  pixelPaused = false;
  if (pixelScore > pixelHighScore) {
    pixelHighScore = pixelScore;
    localStorage.setItem("pixel-break-high-score", String(pixelHighScore));
  }
  pixelEndKicker.textContent = won ? "FASE COMPLETA" : "FIM DE JOGO";
  pixelEndTitle.textContent = won ? "VOCÊ VENCEU!" : "GAME OVER";
  pixelFinalScore.textContent = `Pontuação: ${pixelScore}`;
  pixelUpdateHud();
  pixelEndScreen.classList.remove("hidden");
}

function pixelTogglePause() {
  if (!pixelRunning) return;
  pixelPaused = !pixelPaused;
  document.getElementById("pixelPauseButton").textContent = pixelPaused ? "CONTINUAR" : "PAUSAR";
  pixelPauseScreen.classList.toggle("hidden", !pixelPaused);
  if (!pixelPaused) {
    pixelLastTime = performance.now();
    pixelAnimationId = requestAnimationFrame(pixelLoop);
  }
}

function pixelCreateBurst(x, y, color) {
  for (let index = 0; index < 10; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 45 + Math.random() * 120;
    pixelParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.35,
      color
    });
  }
}

function pixelUpdate(delta) {
  const direction = Number(pixelInput.has("right")) - Number(pixelInput.has("left"));
  pixelPaddle.x += direction * pixelPaddle.speed * delta;
  pixelPaddle.x = Math.max(pixelPaddle.width / 2 + 12, Math.min(pixelSize - pixelPaddle.width / 2 - 12, pixelPaddle.x));

  const previousX = pixelBall.x;
  const previousY = pixelBall.y;
  pixelBall.x += pixelBall.vx * delta;
  pixelBall.y += pixelBall.vy * delta;

  if (pixelBall.x - pixelBall.radius < 0 || pixelBall.x + pixelBall.radius > pixelSize) {
    pixelBall.vx *= -1;
    pixelBall.x = Math.max(pixelBall.radius, Math.min(pixelSize - pixelBall.radius, pixelBall.x));
  }
  if (pixelBall.y - pixelBall.radius < 0) {
    pixelBall.vy = Math.abs(pixelBall.vy);
    pixelBall.y = pixelBall.radius;
  }

  const paddleLeft = pixelPaddle.x - pixelPaddle.width / 2;
  const paddleRight = pixelPaddle.x + pixelPaddle.width / 2;
  if (
    pixelBall.vy > 0 &&
    previousY + pixelBall.radius <= pixelPaddle.y &&
    pixelBall.y + pixelBall.radius >= pixelPaddle.y &&
    pixelBall.x >= paddleLeft - pixelBall.radius &&
    pixelBall.x <= paddleRight + pixelBall.radius
  ) {
    const hitPosition = (pixelBall.x - pixelPaddle.x) / (pixelPaddle.width / 2);
    const speed = Math.min(520, Math.hypot(pixelBall.vx, pixelBall.vy) + 10);
    pixelBall.vx = hitPosition * speed * 0.82;
    pixelBall.vy = -Math.sqrt(speed * speed - pixelBall.vx * pixelBall.vx);
    pixelBall.y = pixelPaddle.y - pixelBall.radius;
  }

  for (const brick of pixelBricks) {
    if (!brick.active) continue;
    const overlaps = pixelBall.x + pixelBall.radius > brick.x &&
      pixelBall.x - pixelBall.radius < brick.x + brick.width &&
      pixelBall.y + pixelBall.radius > brick.y &&
      pixelBall.y - pixelBall.radius < brick.y + brick.height;
    if (!overlaps) continue;

    brick.active = false;
    pixelScore += 100;
    pixelCreateBurst(pixelBall.x, pixelBall.y, brick.color);
    if (previousY + pixelBall.radius <= brick.y || previousY - pixelBall.radius >= brick.y + brick.height) {
      pixelBall.vy *= -1;
    } else {
      pixelBall.vx *= -1;
    }
    break;
  }

  if (pixelBall.y - pixelBall.radius > pixelSize) {
    pixelLives -= 1;
    if (pixelLives <= 0) {
      pixelFinishGame(false);
      return;
    }
    pixelBall = { x: pixelSize / 2, y: pixelPaddle.y - 20, radius: 9, vx: 225, vy: -290 };
  }

  for (const particle of pixelParticles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.life -= delta;
  }
  pixelParticles = pixelParticles.filter((particle) => particle.life > 0);

  if (pixelBricks.every((brick) => !brick.active)) {
    pixelFinishGame(true);
    return;
  }

  if (pixelScore > pixelHighScore) {
    pixelHighScore = pixelScore;
    localStorage.setItem("pixel-break-high-score", String(pixelHighScore));
  }
  pixelUpdateHud();
}

function pixelDraw() {
  const context = pixelContext;
  context.fillStyle = "#090b14";
  context.fillRect(0, 0, pixelSize, pixelSize);

  context.strokeStyle = "rgba(102, 246, 255, 0.045)";
  context.lineWidth = 1;
  for (let position = 24; position < pixelSize; position += 24) {
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, pixelSize);
    context.stroke();
  }

  for (const brick of pixelBricks) {
    if (!brick.active) continue;
    context.shadowBlur = 12;
    context.shadowColor = brick.color;
    context.fillStyle = brick.color;
    context.fillRect(brick.x, brick.y, brick.width, brick.height);
    context.shadowBlur = 0;
    context.fillStyle = "rgba(7, 8, 16, 0.22)";
    context.fillRect(brick.x + 3, brick.y + 4, brick.width - 6, 3);
  }

  context.shadowBlur = 22;
  context.shadowColor = "#66f6ff";
  context.fillStyle = "#66f6ff";
  context.fillRect(pixelPaddle.x - pixelPaddle.width / 2, pixelPaddle.y, pixelPaddle.width, pixelPaddle.height);
  context.shadowBlur = 18;
  context.shadowColor = "#ffe56a";
  context.fillStyle = "#ffe56a";
  context.beginPath();
  context.arc(pixelBall.x, pixelBall.y, pixelBall.radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  for (const particle of pixelParticles) {
    context.globalAlpha = Math.min(1, particle.life / 0.4);
    context.fillStyle = particle.color;
    context.fillRect(particle.x, particle.y, 3, 3);
  }
  context.globalAlpha = 1;
}

function pixelLoop(time) {
  if (!pixelRunning || pixelPaused || window.location.hash !== "#pixel-break") {
    pixelDraw();
    return;
  }
  const delta = Math.min((time - pixelLastTime) / 1000, 0.034);
  pixelLastTime = time;
  pixelUpdate(delta);
  pixelDraw();
  if (pixelRunning) pixelAnimationId = requestAnimationFrame(pixelLoop);
}

function pixelSetDirection(event, isDown) {
  if (window.location.hash !== "#pixel-break") return;
  const key = event.key.toLowerCase();
  if (["a", "d", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
    if (isDown) pixelInput.add(key === "a" || key === "arrowleft" ? "left" : "right");
    else {
      if (key === "a" || key === "arrowleft") pixelInput.delete("left");
      if (key === "d" || key === "arrowright") pixelInput.delete("right");
    }
  }
}

window.addEventListener("keydown", (event) => {
  if (window.location.hash !== "#pixel-break") return;
  pixelSetDirection(event, true);
  if (event.key === "Escape") {
    event.preventDefault();
    pixelTogglePause();
  }
});

window.addEventListener("keyup", (event) => pixelSetDirection(event, false));
pixelCanvas.addEventListener("pointermove", (event) => {
  if (window.location.hash !== "#pixel-break" || !pixelRunning) return;
  const bounds = pixelCanvas.getBoundingClientRect();
  pixelPaddle.x = (event.clientX - bounds.left) * pixelSize / bounds.width;
});

for (const button of document.querySelectorAll("[data-pixel-move]")) {
  const direction = button.dataset.pixelMove;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pixelInput.add(direction);
  });
  const release = () => pixelInput.delete(direction);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
}

document.getElementById("pixelStartButton").addEventListener("click", pixelStartGame);
document.getElementById("pixelRestartButton").addEventListener("click", pixelStartGame);
document.getElementById("pixelPauseButton").addEventListener("click", pixelTogglePause);
document.getElementById("pixelResumeButton").addEventListener("click", pixelTogglePause);
window.addEventListener("hashchange", () => {
  if (window.location.hash !== "#pixel-break") {
    pixelRunning = false;
    pixelPaused = false;
    pixelInput.clear();
    cancelAnimationFrame(pixelAnimationId);
    pixelPauseScreen.classList.add("hidden");
    if (pixelEndScreen.classList.contains("hidden")) pixelStartScreen.classList.remove("hidden");
    document.getElementById("pixelPauseButton").textContent = "PAUSAR";
  }
  pixelDraw();
});

pixelHighScoreElement.textContent = pixelFormatScore(pixelHighScore);
pixelCreateBricks();
pixelDraw();

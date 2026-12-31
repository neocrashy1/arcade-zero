const orbitCanvas = document.getElementById("orbitCanvas");
const orbitContext = orbitCanvas.getContext("2d");
const orbitScoreElement = document.getElementById("orbitScore");
const orbitHighScoreElement = document.getElementById("orbitHighScore");
const orbitLivesElement = document.getElementById("orbitLives");
const orbitStartScreen = document.getElementById("orbitStartScreen");
const orbitPauseScreen = document.getElementById("orbitPauseScreen");
const orbitEndScreen = document.getElementById("orbitEndScreen");
const orbitFinalScore = document.getElementById("orbitFinalScore");
const orbitCenter = orbitCanvas.width / 2;
const orbitLanes = [132, 198];

let orbitAngle = -Math.PI / 2;
let orbitLane = 0;
let orbitLaneVisual = 0;
let orbitObjects = [];
let orbitParticles = [];
let orbitScore = 0;
let orbitBonusScore = 0;
let orbitLives = 3;
let orbitHighScore = Number(localStorage.getItem("orbit-runner-high-score") || 0);
let orbitElapsed = 0;
let orbitSpawnTimer = 0;
let orbitInvulnerability = 0;
let orbitRunning = false;
let orbitPaused = false;
let orbitLastTime = 0;
let orbitAnimationId = 0;

function orbitFormatScore(value) {
  return String(value).padStart(5, "0");
}

function orbitUpdateHud() {
  orbitScoreElement.textContent = orbitFormatScore(orbitScore);
  orbitHighScoreElement.textContent = orbitFormatScore(orbitHighScore);
  orbitLivesElement.textContent = "◆".repeat(orbitLives) + "◇".repeat(3 - orbitLives);
  orbitLivesElement.setAttribute("aria-label", `${orbitLives} vidas`);
}

function orbitResetGame() {
  orbitAngle = -Math.PI / 2;
  orbitLane = 0;
  orbitLaneVisual = 0;
  orbitObjects = [];
  orbitParticles = [];
  orbitScore = 0;
  orbitBonusScore = 0;
  orbitLives = 3;
  orbitElapsed = 0;
  orbitSpawnTimer = 0.55;
  orbitInvulnerability = 0;
  orbitUpdateHud();
}

function orbitStartGame() {
  orbitResetGame();
  orbitRunning = true;
  orbitPaused = false;
  orbitLastTime = performance.now();
  orbitStartScreen.classList.add("hidden");
  orbitPauseScreen.classList.add("hidden");
  orbitEndScreen.classList.add("hidden");
  document.getElementById("orbitPauseButton").textContent = "PAUSAR";
  cancelAnimationFrame(orbitAnimationId);
  orbitAnimationId = requestAnimationFrame(orbitLoop);
}

function orbitFinishGame() {
  orbitRunning = false;
  orbitPaused = false;
  if (orbitScore > orbitHighScore) {
    orbitHighScore = orbitScore;
    localStorage.setItem("orbit-runner-high-score", String(orbitHighScore));
  }
  orbitFinalScore.textContent = `Pontuação: ${orbitScore}`;
  orbitUpdateHud();
  orbitEndScreen.classList.remove("hidden");
}

function orbitTogglePause() {
  if (!orbitRunning) return;
  orbitPaused = !orbitPaused;
  document.getElementById("orbitPauseButton").textContent = orbitPaused ? "CONTINUAR" : "PAUSAR";
  orbitPauseScreen.classList.toggle("hidden", !orbitPaused);
  if (!orbitPaused) {
    orbitLastTime = performance.now();
    orbitAnimationId = requestAnimationFrame(orbitLoop);
  }
}

function orbitNormalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function orbitSpawnObject() {
  const isBonus = Math.random() < 0.22;
  orbitObjects.push({
    angle: orbitAngle + 1.05 + Math.random() * 0.35,
    lane: Math.random() < 0.5 ? 0 : 1,
    type: isBonus ? "bonus" : "hazard",
    used: false
  });
}

function orbitBurst(x, y, color) {
  for (let index = 0; index < 14; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 135;
    orbitParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.35,
      color
    });
  }
}

function orbitUpdate(delta) {
  orbitElapsed += delta;
  orbitScore = Math.floor(orbitElapsed * 10) + orbitBonusScore;
  const angularSpeed = 1.85 + Math.min(orbitElapsed / 42, 0.8);
  orbitAngle += angularSpeed * delta;
  orbitLaneVisual += (orbitLane - orbitLaneVisual) * Math.min(1, delta * 11);
  orbitInvulnerability = Math.max(0, orbitInvulnerability - delta);

  orbitSpawnTimer -= delta;
  if (orbitSpawnTimer <= 0) {
    orbitSpawnObject();
    orbitSpawnTimer = Math.max(0.62, 1.08 - orbitElapsed / 70);
  }

  for (const object of orbitObjects) {
    if (object.used) continue;
    const difference = orbitNormalizeAngle(object.angle - orbitAngle);
    if (difference < -0.22) {
      object.used = true;
      continue;
    }

    const sameLane = Math.abs(object.lane - orbitLaneVisual) < 0.34;
    const closeToPlayer = Math.abs(difference) < 0.13;
    if (!sameLane || !closeToPlayer || orbitInvulnerability > 0) continue;

    const radius = orbitLanes[object.lane];
    const x = orbitCenter + Math.cos(orbitAngle) * radius;
    const y = orbitCenter + Math.sin(orbitAngle) * radius;
    object.used = true;

    if (object.type === "bonus") {
      orbitBonusScore += 250;
      orbitBurst(x, y, "#ffe56a");
    } else {
      orbitLives -= 1;
      orbitInvulnerability = 1.1;
      orbitBurst(x, y, "#ff4fc8");
      if (orbitLives <= 0) {
        orbitFinishGame();
        return;
      }
    }
  }

  orbitObjects = orbitObjects.filter((object) => !object.used);
  for (const particle of orbitParticles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.life -= delta;
  }
  orbitParticles = orbitParticles.filter((particle) => particle.life > 0);

  if (orbitScore > orbitHighScore) {
    orbitHighScore = orbitScore;
    localStorage.setItem("orbit-runner-high-score", String(orbitHighScore));
  }
  orbitUpdateHud();
}

function orbitDrawStarfield() {
  orbitContext.fillStyle = "#090b14";
  orbitContext.fillRect(0, 0, orbitCanvas.width, orbitCanvas.height);
  for (let index = 0; index < 60; index += 1) {
    const x = (index * 157 + 47) % orbitCanvas.width;
    const y = (index * 241 + 89) % orbitCanvas.height;
    orbitContext.globalAlpha = 0.18 + (index % 4) * 0.09;
    orbitContext.fillStyle = index % 5 === 0 ? "#ff4fc8" : "#b9dfff";
    orbitContext.fillRect(x, y, index % 7 === 0 ? 2 : 1, index % 7 === 0 ? 2 : 1);
  }
  orbitContext.globalAlpha = 1;
}

function orbitDraw() {
  const context = orbitContext;
  orbitDrawStarfield();

  for (const radius of orbitLanes) {
    context.beginPath();
    context.arc(orbitCenter, orbitCenter, radius, 0, Math.PI * 2);
    context.strokeStyle = "rgba(102, 246, 255, 0.24)";
    context.lineWidth = 2;
    context.setLineDash([5, 12]);
    context.stroke();
  }
  context.setLineDash([]);

  const planet = context.createRadialGradient(orbitCenter - 52, orbitCenter - 62, 12, orbitCenter, orbitCenter, 100);
  planet.addColorStop(0, "#ff8be0");
  planet.addColorStop(0.5, "#a149d5");
  planet.addColorStop(1, "#372b70");
  context.shadowBlur = 35;
  context.shadowColor = "rgba(255, 79, 200, 0.55)";
  context.fillStyle = planet;
  context.beginPath();
  context.arc(orbitCenter, orbitCenter, 78, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  for (const object of orbitObjects) {
    const radius = orbitLanes[object.lane];
    const x = orbitCenter + Math.cos(object.angle) * radius;
    const y = orbitCenter + Math.sin(object.angle) * radius;
    context.save();
    context.translate(x, y);
    if (object.type === "bonus") {
      context.shadowBlur = 20;
      context.shadowColor = "#ffe56a";
      context.fillStyle = "#ffe56a";
      context.rotate(Math.PI / 4);
      context.fillRect(-8, -8, 16, 16);
    } else {
      context.shadowBlur = 18;
      context.shadowColor = "#ff4fc8";
      context.fillStyle = "#ff4fc8";
      context.beginPath();
      context.moveTo(0, -14);
      context.lineTo(13, 11);
      context.lineTo(-13, 11);
      context.closePath();
      context.fill();
    }
    context.restore();
  }

  const playerRadius = orbitLanes[orbitLaneVisual];
  const playerX = orbitCenter + Math.cos(orbitAngle) * playerRadius;
  const playerY = orbitCenter + Math.sin(orbitAngle) * playerRadius;
  if (orbitInvulnerability <= 0 || Math.floor(orbitInvulnerability * 12) % 2 === 0) {
    context.shadowBlur = 24;
    context.shadowColor = "#66f6ff";
    context.fillStyle = "#66f6ff";
    context.beginPath();
    context.arc(playerX, playerY, 12, 0, Math.PI * 2);
    context.fill();
  }
  context.shadowBlur = 0;

  for (const particle of orbitParticles) {
    context.globalAlpha = Math.min(1, particle.life / 0.45);
    context.fillStyle = particle.color;
    context.fillRect(particle.x, particle.y, 3, 3);
  }
  context.globalAlpha = 1;
}

function orbitLoop(time) {
  if (!orbitRunning || orbitPaused || window.location.hash !== "#orbit-runner") {
    orbitDraw();
    return;
  }
  const delta = Math.min((time - orbitLastTime) / 1000, 0.034);
  orbitLastTime = time;
  orbitUpdate(delta);
  orbitDraw();
  if (orbitRunning) orbitAnimationId = requestAnimationFrame(orbitLoop);
}

function orbitSelectLane(lane) {
  orbitLane = lane;
}

window.addEventListener("keydown", (event) => {
  if (window.location.hash !== "#orbit-runner") return;
  const key = event.key.toLowerCase();
  if (["w", "s", "arrowup", "arrowdown"].includes(key)) {
    event.preventDefault();
    orbitSelectLane(key === "w" || key === "arrowup" ? 0 : 1);
  }
  if (event.key === "Escape") {
    event.preventDefault();
    orbitTogglePause();
  }
});

for (const button of document.querySelectorAll("[data-orbit-lane]")) {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    orbitSelectLane(button.dataset.orbitLane === "inner" ? 0 : 1);
  });
}

document.getElementById("orbitStartButton").addEventListener("click", orbitStartGame);
document.getElementById("orbitRestartButton").addEventListener("click", orbitStartGame);
document.getElementById("orbitPauseButton").addEventListener("click", orbitTogglePause);
document.getElementById("orbitResumeButton").addEventListener("click", orbitTogglePause);
window.addEventListener("hashchange", () => {
  if (window.location.hash !== "#orbit-runner") {
    orbitRunning = false;
    orbitPaused = false;
    cancelAnimationFrame(orbitAnimationId);
    orbitPauseScreen.classList.add("hidden");
    if (orbitEndScreen.classList.contains("hidden")) orbitStartScreen.classList.remove("hidden");
    document.getElementById("orbitPauseButton").textContent = "PAUSAR";
  }
  orbitDraw();
});

orbitHighScoreElement.textContent = orbitFormatScore(orbitHighScore);
orbitDraw();

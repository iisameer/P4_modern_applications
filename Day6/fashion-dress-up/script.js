const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const distanceDisplay = document.querySelector("#distance");
const speedDisplay = document.querySelector("#speed");
const fuelDisplay = document.querySelector("#fuel");
const healthDisplay = document.querySelector("#health");
const fuelBar = document.querySelector("#fuel-bar");
const healthBar = document.querySelector("#health-bar");
const pauseButton = document.querySelector("#pause");
const overlay = document.querySelector("#overlay");
const status = document.querySelector("#status");
const controlButtons = document.querySelectorAll("[data-control]");

const ROAD_LEFT = 64;
const ROAD_RIGHT = 356;
const CAR_WIDTH = 44;
const CAR_HEIGHT = 72;
const PLAYER_Y = 450;
const GOAL = 400;
const COLORS = ["#f1a187", "#d9c38b", "#9eb2e1", "#e7d8c6"];
const keys = new Set();
const pointers = new Map();
let state = "ready";
let playerX = 188;
let speed = 0;
let distance = 0;
let fuel = 100;
let health = 100;
let traffic = [];
let roadOffset = 0;
let spawnTimer = 1.5;
let lastTime = null;
let frameId = null;

function isPressed(control) {
  return [...keys].some((key) => keyControls[key] === control) || [...pointers.values()].includes(control);
}

function clearControls() {
  keys.clear();
  pointers.clear();
  controlButtons.forEach((button) => button.classList.remove("active"));
}

function drawCar(x, y, color, player = false) {
  ctx.fillStyle = "#18293050";
  ctx.fillRect(x + 4, y + 5, CAR_WIDTH, CAR_HEIGHT);
  ctx.fillStyle = "#26343b";
  ctx.fillRect(x - 3, y + 11, 5, 16);
  ctx.fillRect(x + CAR_WIDTH - 2, y + 11, 5, 16);
  ctx.fillRect(x - 3, y + 48, 5, 16);
  ctx.fillRect(x + CAR_WIDTH - 2, y + 48, 5, 16);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, CAR_WIDTH, CAR_HEIGHT, 9);
  ctx.fill();
  ctx.fillStyle = "#3b5964";
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 17, CAR_WIDTH - 12, 19, 4);
  ctx.fill();
  ctx.fillStyle = "#ffffff55";
  ctx.fillRect(x + 9, y + 20, CAR_WIDTH - 18, 3);
  ctx.fillStyle = player ? "#f5ffdd" : "#ffebca";
  ctx.fillRect(x + 5, y + 5, 8, 4);
  ctx.fillRect(x + CAR_WIDTH - 13, y + 5, 8, 4);
  ctx.fillStyle = "#ee7e73";
  ctx.fillRect(x + 5, y + CAR_HEIGHT - 8, 8, 4);
  ctx.fillRect(x + CAR_WIDTH - 13, y + CAR_HEIGHT - 8, 8, 4);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#749d8e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#93b8a4";
  for (let y = -80 + roadOffset % 110; y < canvas.height; y += 110) {
    ctx.beginPath(); ctx.arc(30, y + 25, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(390, y + 75, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#d4d7ca";
  ctx.fillRect(ROAD_LEFT - 7, 0, ROAD_RIGHT - ROAD_LEFT + 14, canvas.height);
  ctx.fillStyle = "#586a70";
  ctx.fillRect(ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, canvas.height);
  ctx.fillStyle = "#eceddd";
  ctx.fillRect(ROAD_LEFT + 5, 0, 3, canvas.height);
  ctx.fillRect(ROAD_RIGHT - 8, 0, 3, canvas.height);
  ctx.fillStyle = "#e9e9d1bb";
  for (let lane = 1; lane < 3; lane++) {
    for (let y = -60 + roadOffset % 90; y < canvas.height; y += 90) {
      ctx.fillRect(ROAD_LEFT + (ROAD_RIGHT - ROAD_LEFT) * lane / 3 - 2, y, 4, 42);
    }
  }
  traffic.forEach((car) => drawCar(car.x, car.y, car.color));
  drawCar(playerX, PLAYER_Y, "#82e0c2", true);
}

function updateDashboard() {
  distanceDisplay.textContent = Math.floor(distance);
  speedDisplay.textContent = Math.floor(speed);
  fuelDisplay.textContent = `${Math.ceil(fuel)}%`;
  healthDisplay.textContent = `${health}%`;
  fuelBar.style.width = `${fuel}%`;
  healthBar.style.width = `${health}%`;
}

function showOverlay(label, title, text, button) {
  document.querySelector("#overlay-label").textContent = label;
  document.querySelector("#overlay-title").textContent = title;
  document.querySelector("#overlay-text").textContent = text;
  document.querySelector("#start-label").textContent = button;
  overlay.hidden = false;
}

function startGame() {
  if (state !== "paused") {
    playerX = 188;
    speed = 0;
    distance = 0;
    fuel = 100;
    health = 100;
    traffic = [];
    roadOffset = 0;
    spawnTimer = 1.5;
  }
  clearControls();
  state = "playing";
  lastTime = null;
  overlay.hidden = true;
  pauseButton.disabled = false;
  pauseButton.textContent = "Ⅱ";
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.focus();
  status.textContent = "Hold accelerate to drive. Watch out for traffic!";
  updateDashboard();
  draw();
  if (frameId === null) frameId = requestAnimationFrame(tick);
}

function pauseGame() {
  if (state !== "playing") return;
  state = "paused";
  clearControls();
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  pauseButton.textContent = "▶";
  pauseButton.setAttribute("aria-label", "Resume game");
  status.textContent = "Drive paused.";
  showOverlay("TAKE A BREAK", "Pit stop.", "Your drive is paused.", "RESUME DRIVE");
}

function endGame(won) {
  state = "finished";
  clearControls();
  pauseButton.disabled = true;
  status.textContent = won ? "Destination reached! You completed the drive." : `Drive ended at ${Math.floor(distance)} meters.`;
  showOverlay(won ? "MISSION COMPLETE" : "TRIP ENDED", won ? "You made it!" : "Better luck next time.",
    won ? "Great driving! You reached your destination." : (health <= 0 ? "Your car needs repairs. Try again!" : "You ran out of fuel. Try again!"), "DRIVE AGAIN");
}

function update(delta) {
  if (isPressed("accelerate")) speed += 35 * delta;
  else speed -= 12 * delta;
  if (isPressed("brake")) speed -= 75 * delta;
  speed = Math.max(0, Math.min(120, speed));
  if (speed > 0) {
    fuel = Math.max(0, fuel - 0.6 * delta);
    distance = Math.min(GOAL, distance + speed * delta / 3.6);
    const movement = 150 * (speed / 120) * delta;
    if (isPressed("left")) playerX -= movement;
    if (isPressed("right")) playerX += movement;
    playerX = Math.max(ROAD_LEFT + 9, Math.min(ROAD_RIGHT - CAR_WIDTH - 9, playerX));
    const roadSpeed = speed * 2.4;
    roadOffset += roadSpeed * delta;
    spawnTimer -= delta;
    if (spawnTimer <= 0) {
      const lane = Math.floor(Math.random() * 3);
      traffic.push({ x: ROAD_LEFT + (ROAD_RIGHT - ROAD_LEFT) * (lane + 0.5) / 3 - CAR_WIDTH / 2, y: -CAR_HEIGHT, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
      spawnTimer = 1.6;
    }
    for (const car of traffic) car.y += roadSpeed * delta;
  }
  traffic = traffic.filter((car) => {
    const hit = playerX + CAR_WIDTH - 6 > car.x + 6 && playerX + 6 < car.x + CAR_WIDTH - 6 &&
      PLAYER_Y + CAR_HEIGHT - 6 > car.y + 6 && PLAYER_Y + 6 < car.y + CAR_HEIGHT - 6;
    if (hit) {
      health = Math.max(0, health - 25);
      speed *= 0.6;
      status.textContent = `Bump! Car health is ${health}%.`;
    }
    return !hit && car.y < canvas.height + CAR_HEIGHT;
  });
  if (health <= 0 || fuel <= 0) endGame(false);
  else if (distance >= GOAL) endGame(true);
  updateDashboard();
}

function tick(time) {
  frameId = null;
  if (state !== "playing") return;
  if (lastTime !== null) update(Math.min((time - lastTime) / 1000, 0.05));
  lastTime = time;
  draw();
  if (state === "playing") frameId = requestAnimationFrame(tick);
}

document.querySelector("#start").addEventListener("click", startGame);
pauseButton.addEventListener("click", () => {
  if (state === "paused") startGame();
  else pauseGame();
});
const keyControls = { ArrowUp: "accelerate", w: "accelerate", ArrowDown: "brake", s: "brake", ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
function keyName(event) {
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const control = keyControls[keyName(event)];
  if (control) {
    if (state === "playing") keys.add(keyName(event));
    event.preventDefault();
  } else if (event.code === "Space" && !event.repeat && event.target !== pauseButton && event.target.id !== "start") {
    if (state === "playing") pauseGame();
    else if (state === "paused") startGame();
    event.preventDefault();
  }
});
document.addEventListener("keyup", (event) => {
  const control = keyControls[keyName(event)];
  if (control) keys.delete(keyName(event));
});
controlButtons.forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (state !== "playing") return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.control);
    button.classList.add("active");
  });
  function release(event) {
    pointers.delete(event.pointerId);
    if (![...pointers.values()].includes(button.dataset.control)) button.classList.remove("active");
  }
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame();
});
window.addEventListener("blur", pauseGame);

draw();

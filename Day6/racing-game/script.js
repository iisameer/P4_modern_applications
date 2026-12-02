const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const distanceDisplay = document.querySelector("#distance");
const speedDisplay = document.querySelector("#speed");
const pauseButton = document.querySelector("#pause");
const overlay = document.querySelector("#overlay");
const overlayLabel = document.querySelector("#overlay-label");
const overlayTitle = document.querySelector("#overlay-title");
const overlayText = document.querySelector("#overlay-text");
const startButton = document.querySelector("#start");
const status = document.querySelector("#status");

const ROAD_LEFT = 70;
const ROAD_WIDTH = 280;
const LANE_WIDTH = ROAD_WIDTH / 3;
const CAR_WIDTH = 48;
const CAR_HEIGHT = 80;
const PLAYER_Y = 490;
const TRAFFIC_COLORS = ["#f68777", "#91bdf1", "#c5a4ec", "#f7c276"];
let state = "ready";
let lane = 1;
let playerX = laneX(lane);
let traffic = [];
let distance = 0;
let speed = 120;
let roadOffset = 0;
let spawnTimer = 0;
let lastTime = null;
let frameId = null;

function laneX(index) {
  return ROAD_LEFT + LANE_WIDTH * (index + 0.5) - CAR_WIDTH / 2;
}

function drawCar(x, y, color, player = false) {
  ctx.fillStyle = "#10182088";
  ctx.fillRect(x + 5, y + 6, CAR_WIDTH, CAR_HEIGHT);
  ctx.fillStyle = "#10151c";
  ctx.fillRect(x - 4, y + 12, 6, 19);
  ctx.fillRect(x + CAR_WIDTH - 2, y + 12, 6, 19);
  ctx.fillRect(x - 4, y + 52, 6, 19);
  ctx.fillRect(x + CAR_WIDTH - 2, y + 52, 6, 19);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, CAR_WIDTH, CAR_HEIGHT, 10);
  ctx.fill();
  ctx.fillStyle = "#263948";
  ctx.beginPath();
  ctx.roundRect(x + 7, y + 19, CAR_WIDTH - 14, 20, 5);
  ctx.fill();
  ctx.fillStyle = "#ffffff38";
  ctx.fillRect(x + 10, y + 22, CAR_WIDTH - 20, 3);
  ctx.fillStyle = player ? "#f8ffd2" : "#ffdfb3";
  ctx.fillRect(x + 5, y + 5, 9, 4);
  ctx.fillRect(x + CAR_WIDTH - 14, y + 5, 9, 4);
  ctx.fillStyle = "#ef7370";
  ctx.fillRect(x + 5, y + CAR_HEIGHT - 8, 9, 4);
  ctx.fillRect(x + CAR_WIDTH - 14, y + CAR_HEIGHT - 8, 9, 4);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1c3439";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#283c41";
  for (let y = -80 + roadOffset % 90; y < canvas.height; y += 90) {
    ctx.fillRect(16, y, 24, 35);
    ctx.fillRect(380, y + 35, 24, 35);
  }
  ctx.fillStyle = "#343e47";
  ctx.fillRect(ROAD_LEFT, 0, ROAD_WIDTH, canvas.height);
  ctx.fillStyle = "#e7e9d8";
  ctx.fillRect(ROAD_LEFT + 5, 0, 3, canvas.height);
  ctx.fillRect(ROAD_LEFT + ROAD_WIDTH - 8, 0, 3, canvas.height);
  ctx.fillStyle = "#c0c8c0aa";
  for (let i = 1; i < 3; i++) {
    for (let y = -70 + roadOffset % 95; y < canvas.height; y += 95) {
      ctx.fillRect(ROAD_LEFT + LANE_WIDTH * i - 2, y, 4, 45);
    }
  }
  for (const car of traffic) drawCar(laneX(car.lane), car.y, car.color);
  drawCar(playerX, PLAYER_Y, "#d8f774", true);
}

function updateDashboard() {
  distanceDisplay.innerHTML = `${Math.floor(distance)} <small>m</small>`;
  speedDisplay.innerHTML = `${Math.floor(speed)} <small>km/h</small>`;
}

function showOverlay(label, title, text, button) {
  overlayLabel.textContent = label;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startButton.firstChild.textContent = `${button} `;
  overlay.hidden = false;
}

function startGame() {
  if (state !== "paused") {
    lane = 1;
    playerX = laneX(lane);
    traffic = [];
    distance = 0;
    speed = 120;
    roadOffset = 0;
    spawnTimer = 0.7;
  }
  state = "playing";
  lastTime = null;
  overlay.hidden = true;
  pauseButton.disabled = false;
  pauseButton.textContent = "Ⅱ";
  pauseButton.setAttribute("aria-label", "Pause game");
  status.textContent = "Race in progress. Avoid the other cars.";
  updateDashboard();
  if (frameId === null) frameId = requestAnimationFrame(tick);
}

function pauseGame() {
  if (state !== "playing") return;
  state = "paused";
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  pauseButton.textContent = "▶";
  pauseButton.setAttribute("aria-label", "Resume game");
  status.textContent = "Game paused.";
  showOverlay("TAKE A BREATHER", "Pit stop.", "Your race is paused.", "RESUME RACE");
}

function endGame() {
  state = "gameover";
  pauseButton.disabled = true;
  status.textContent = `Race over. You traveled ${Math.floor(distance)} meters.`;
  showOverlay("THE RIDE IS OVER", "Nice run.", `You made it ${Math.floor(distance)} meters. Ready for another go?`, "RACE AGAIN");
}

function move(direction) {
  if (state !== "playing") return;
  lane = Math.max(0, Math.min(2, lane + direction));
}

function update(delta) {
  distance += speed * delta / 3.6;
  speed = Math.min(240, 120 + distance / 25);
  const roadSpeed = speed * 2.2;
  roadOffset += roadSpeed * delta;
  playerX += (laneX(lane) - playerX) * Math.min(1, delta * 12);
  spawnTimer -= delta;
  if (spawnTimer <= 0) {
    const trafficLane = Math.floor(Math.random() * 3);
    traffic.push({ lane: trafficLane, y: -CAR_HEIGHT, color: TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)] });
    spawnTimer = Math.max(0.7, 1.25 - distance / 4000);
  }
  for (const car of traffic) car.y += roadSpeed * delta;
  traffic = traffic.filter((car) => car.y < canvas.height + CAR_HEIGHT);
  for (const car of traffic) {
    const x = laneX(car.lane);
    if (playerX + CAR_WIDTH - 6 > x + 6 && playerX + 6 < x + CAR_WIDTH - 6 &&
        PLAYER_Y + CAR_HEIGHT - 6 > car.y + 6 && PLAYER_Y + 6 < car.y + CAR_HEIGHT - 6) {
      endGame();
      break;
    }
  }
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

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", () => {
  if (state === "paused") startGame();
  else pauseGame();
});
document.querySelector("#left").addEventListener("click", () => move(-1));
document.querySelector("#right").addEventListener("click", () => move(1));
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") move(-1);
  else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") move(1);
  else if (event.code === "Space" && (state === "playing" || state === "paused")) {
    if (state === "playing") pauseGame();
    else startGame();
  } else return;
  event.preventDefault();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame();
});
window.addEventListener("blur", pauseGame);

draw();

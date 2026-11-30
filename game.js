const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const CELL = 20, SIZE = canvas.width / CELL, TICK_MS = 110;

let snake, dir, nextDir, food, score, running, over;
let best = Number(localStorage.getItem("snake-best") || 0);
document.getElementById("best").textContent = best;

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = nextDir = { x: 1, y: 0 };
  score = 0; over = false; running = true;
  placeFood(); updateScore(); draw();
}

function placeFood() {
  do {
    food = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function updateScore() {
  document.getElementById("score").textContent = score;
  if (score > best) {
    best = score;
    localStorage.setItem("snake-best", best);
    document.getElementById("best").textContent = best;
  }
}

function step() {
  if (!running || over) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
  if (hitWall || snake.some(s => s.x === head.x && s.y === head.y)) {
    over = true; draw(); return;
  }
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) { score++; updateScore(); placeFood(); }
  else snake.pop();
  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ff6b6b";
  ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? "#7bdff2" : "#b2f7ef";
    ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
  });
  if (over || !running) {
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 24px system-ui";
    ctx.fillText(over ? "Game over" : "Paused", canvas.width / 2, canvas.height / 2 - 6);
    ctx.font = "14px system-ui";
    ctx.fillText("Press Space", canvas.width / 2, canvas.height / 2 + 18);
  }
}

function turn(x, y) {
  if (x === -dir.x && y === -dir.y) return; // no reversing
  nextDir = { x, y };
}

const keys = {
  ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1],
  ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0],
};
addEventListener("keydown", e => {
  if (e.code === "Space") {
    e.preventDefault();
    if (over) reset(); else { running = !running; draw(); }
  } else if (keys[e.key]) {
    e.preventDefault(); turn(...keys[e.key]);
  }
});

let touch = null;
canvas.addEventListener("touchstart", e => { touch = e.touches[0]; });
canvas.addEventListener("touchend", e => {
  if (!touch) return;
  const t = e.changedTouches[0], dx = t.clientX - touch.clientX, dy = t.clientY - touch.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (over) reset(); return; }
  if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
  touch = null;
});

reset();
setInterval(step, TICK_MS);

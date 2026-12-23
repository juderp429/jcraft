// Things to do in town: instruments, the arcade game and the theater movie.

// ---------- Instruments, radios and headphones ----------
let audio = null, tuneEnds = 0;
export const getAudio = () => (audio ??= new AudioContext());
const MELODY = [0, 4, 7, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19, 14, 11, 12, null, 7, null, 12]; // steps above middle C
export function playTune(sound) {
  getAudio();
  audio.resume();
  if (audio.currentTime < tuneEnds) return; // one at a time
  const beat = 0.19, start = audio.currentTime + 0.05;
  MELODY.forEach((note, i) => {
    if (note === null) return;
    const tone = audio.createOscillator(), volume = audio.createGain(), at = start + i * beat;
    tone.type = sound;
    tone.frequency.value = 261.6 * 2 ** (note / 12);
    volume.gain.setValueAtTime(sound === "triangle" ? 0.14 : 0.045, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + beat * 1.8);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + beat * 2);
  });
  tuneEnds = start + MELODY.length * beat;
}
export const tunePlaying = () => !!audio && audio.currentTime < tuneEnds;

// ---------- Arcade: bounce the ball and clear the blocks ----------
const COLORS = ["#e5484d", "#f0b429", "#5fae4b", "#3f9dd8", "#a06be0"];
const SPEED = 190, PADDLE = 64, BALL = 8;
const held = new Set();
let running = null; // the animation frame, while a game is open

export function startArcade(canvas) {
  stopArcade();
  const ctx = canvas.getContext("2d"), { width, height } = canvas;
  let best = 0;
  try { best = Number(localStorage.getItem("jcraft-arcade-best")) || 0; } catch { /* scores just aren't kept */ }
  let paddle, ball, bricks, score, lives, level, message;

  const setBricks = () => {
    bricks = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) bricks.push({ x: 8 + i * 40, y: 34 + row * 16, color: COLORS[row] });
  };
  const rest = text => { ball = null; message = text; };
  const restart = () => {
    paddle = width / 2;
    score = 0;
    lives = 3;
    level = 1;
    setBricks();
    rest("Press Space to start");
  };
  const add = points => {
    score += points;
    if (score <= best) return;
    best = score;
    try { localStorage.setItem("jcraft-arcade-best", best); } catch { /* as above */ }
  };

  const step = dt => {
    const move = (held.has("KeyD") || held.has("ArrowRight")) - (held.has("KeyA") || held.has("ArrowLeft"));
    paddle = Math.max(PADDLE / 2, Math.min(width - PADDLE / 2, paddle + move * 300 * dt));
    if (!ball) {
      if (!held.has("Space")) return;
      if (lives === 0) restart();
      ball = { x: paddle, y: height - 30, dx: 0.5, dy: -0.87 };
      message = "";
    }
    const speed = SPEED + level * 25;
    ball.x += ball.dx * speed * dt;
    ball.y += ball.dy * speed * dt;
    if (ball.x < BALL / 2 && ball.dx < 0 || ball.x > width - BALL / 2 && ball.dx > 0) ball.dx *= -1;
    if (ball.y < 24 + BALL / 2 && ball.dy < 0) ball.dy *= -1;
    if (ball.dy > 0 && ball.y > height - 22 && ball.y < height - 10 && Math.abs(ball.x - paddle) < PADDLE / 2 + BALL / 2) {
      const angle = (ball.x - paddle) / PADDLE * 2; // where it lands on the paddle steers it
      ball.dx = Math.sin(angle);
      ball.dy = -Math.cos(angle);
    }
    const hit = bricks.findIndex(b => ball.x > b.x - 3 && ball.x < b.x + 39 && ball.y > b.y - 4 && ball.y < b.y + 17);
    if (hit >= 0) {
      const b = bricks[hit], fromSide = ball.x < b.x || ball.x > b.x + 36;
      if (fromSide) ball.dx = Math.abs(ball.dx) * (ball.x < b.x ? -1 : 1);
      else ball.dy = Math.abs(ball.dy) * (ball.y < b.y + 6 ? -1 : 1);
      bricks.splice(hit, 1);
      add(10);
      if (!bricks.length) {
        level++;
        setBricks();
        rest(`Level ${level}! Press Space`);
      }
    } else if (ball.y > height + 10) {
      lives--;
      rest(lives ? "Missed! Press Space" : `Game over. You scored ${score}. Press Space`);
    }
  };

  const draw = () => {
    ctx.fillStyle = "#10142c";
    ctx.fillRect(0, 0, width, height);
    for (const { x, y, color } of bricks) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 36, 12);
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(paddle - PADDLE / 2, height - 20, PADDLE, 8);
    ctx.fillRect((ball?.x ?? paddle) - BALL / 2, (ball?.y ?? height - 26) - BALL / 2, BALL, BALL);
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Score ${score}   Best ${best}`, 8, 17);
    ctx.textAlign = "right";
    ctx.fillText(`Balls ${lives}`, width - 8, 17);
    ctx.textAlign = "center";
    ctx.fillText(message, width / 2, 170);
  };

  restart();
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
    last = now;
    for (let i = 0; i < 4; i++) step(dt / 4);
    draw();
    running = requestAnimationFrame(frame);
  };
  running = requestAnimationFrame(frame);
}

export function stopArcade() {
  if (running !== null) cancelAnimationFrame(running);
  running = null;
  held.clear();
}

addEventListener("keydown", e => {
  if (running === null) return;
  if (["Space", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); // no scrolling or button presses
  held.add(e.code);
});
addEventListener("keyup", e => {
  if (running !== null && e.code === "Space") e.preventDefault();
  held.delete(e.code);
});
addEventListener("blur", () => held.clear());

// ---------- Theater: a short film, over and over ----------
export function drawMovie(ctx, seconds) {
  const { width: w, height: h } = ctx.canvas, t = seconds % 32;
  const rect = (color, x, y, a, b) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), a, b); };
  const title = (...lines) => {
    rect("#1a1030", 0, 0, w, h);
    ctx.fillStyle = "#ffd98a";
    ctx.textAlign = "center";
    ctx.font = "bold 14px system-ui, sans-serif";
    lines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 + 5 + (i - (lines.length - 1) / 2) * 20));
  };
  const person = (x, y, shirt, skin) => {
    const leg = Math.sin(t * 12) * 3;
    rect("#2b3a67", x + leg, y - 7, 4, 7);
    rect("#2b3a67", x + 4 - leg, y - 7, 4, 7);
    rect(shirt, x, y - 17, 8, 10);
    rect(skin, x, y - 25, 8, 8);
  };
  if (t < 3) return title("THE FIFTH NIGHT");
  if (t > 29) return title("THE END");

  const night = t > 10 && t < 22;
  rect(night ? "#141a3c" : "#8fc7ea", 0, 0, w, h);
  rect(night ? "#e8ecf4" : "#ffd23e", night ? 110 : 20, 12, 12, 12);
  for (let i = -1; i < 5; i++) { // hills and trees slide past
    const x = i * 40 - (t * 18) % 40;
    rect(night ? "#1f3a2a" : "#4f9440", x, 58, 36, 16);
    rect("#5b4028", x + 16, 44, 4, 14);
    rect(night ? "#27502f" : "#3e7c32", x + 9, 32, 18, 14);
  }
  rect(night ? "#2c5a34" : "#68a848", 0, 70, w, h - 70);
  if (t < 10) person(-10 + (t - 3) * 11, 82, "#d8433b", "#e0a878"); // the hero sets out
  else if (t < 17) { // chased
    person(80 + Math.sin(t * 2) * 6, 82, "#d8433b", "#e0a878");
    for (let i = 0; i < 3; i++) person(-30 + (t - 10) * 9 + i * 14 - 14, 82, "#4a3d5e", "#7d6b96");
  } else if (t < 22) { // the guardian arrives
    person(100, 82, "#d8433b", "#e0a878");
    const x = 80 - (t - 17) * 4;
    rect("#b9c0c7", x, 50, 16, 32);
    rect("#3f7fbf", x, 64, 16, 3);
    rect("#7fe3ff", x + 3, 54, 3, 2);
    for (let i = 0; i < 3; i++) person(30 - (t - 17) * 16 - i * 14, 82, "#4a3d5e", "#7d6b96");
  } else { // home by car
    const x = (t - 22) * 22 - 20;
    rect("#d8433b", x, 70, 34, 9);
    rect("#9fd3e8", x + 9, 62, 16, 8);
    rect("#26282c", x + 4, 77, 7, 7);
    rect("#26282c", x + 23, 77, 7, 7);
  }
}

// Things to do in town: instruments and the arcade game.

import { Player } from "./instruments.js";

// ---------- Instruments, radios and headphones ----------
let audio = null, tuneEnds = 0;
export const getAudio = () => (audio ??= new AudioContext());
const MELODY = [0, 4, 7, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19, 14, 11, 12, null, 7, null, 12]; // steps above middle C
let player = null, playing = -1; // the instrument that's playing
// Plays instrument number i, or stops it if it's the one that's playing. Returns whether it plays now.
export function playInstrument(i) {
  getAudio();
  audio.resume();
  const stop = playing === i && tunePlaying();
  player?.stop();
  player = null;
  tuneEnds = 0;
  if (stop) return false;
  player = new Player(audio, audio.destination);
  playing = i;
  const start = audio.currentTime + 0.08;
  tuneEnds = start + player.play(i, start);
  return true;
}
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

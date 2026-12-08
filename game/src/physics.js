// physics.js — Street Five-a-Side: ball movement, wall bounces, goal-mouth detection and player separation.
import { PITCH, GOAL_MOUTH, BALL_R } from './config.js';

export function makeBall() {
  return { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2, vx: 0, vy: 0, spin: 0, carrier: null, lastTouch: null, trail: [], shield: 0, intended: null, noPickup: 0 };
}
export function resetBall(ball) {
  ball.x = PITCH.x + PITCH.w / 2; ball.y = PITCH.y + PITCH.h / 2;
  ball.vx = 0; ball.vy = 0; ball.spin = 0; ball.carrier = null; ball.trail.length = 0; ball.shield = 0; ball.intended = null; ball.noPickup = 0;
}
export function ballSpeed(ball) { return Math.hypot(ball.vx, ball.vy); }

// Returns 'home' when the ball crosses into the right goal (home scores), 'away' for the left goal, else null.
export function stepBall(ball, dt) {
  if (ball.carrier) {
    const c = ball.carrier;
    ball.x = c.x + c.faceX * 20;
    ball.y = c.y + c.faceY * 20;
    ball.vx = c.vx; ball.vy = c.vy;
    ball.trail.length = 0;
    return null;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt + ball.spin * dt * 14;
  ball.vx *= Math.pow(0.28, dt);
  ball.vy *= Math.pow(0.28, dt);
  if (ballSpeed(ball) < 6) { ball.vx = 0; ball.vy = 0; }
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 12) ball.trail.shift();
  const midY = PITCH.y + PITCH.h / 2;
  const inMouth = Math.abs(ball.y - midY) < GOAL_MOUTH / 2;
  if (ball.x - BALL_R <= PITCH.x) {
    if (inMouth) return 'away';
    ball.x = PITCH.x + BALL_R; ball.vx = Math.abs(ball.vx) * 0.62; ball.spin = 0;
  }
  if (ball.x + BALL_R >= PITCH.x + PITCH.w) {
    if (inMouth) return 'home';
    ball.x = PITCH.x + PITCH.w - BALL_R; ball.vx = -Math.abs(ball.vx) * 0.62; ball.spin = 0;
  }
  if (ball.y - BALL_R <= PITCH.y) { ball.y = PITCH.y + BALL_R; ball.vy = Math.abs(ball.vy) * 0.62; }
  if (ball.y + BALL_R >= PITCH.y + PITCH.h) { ball.y = PITCH.y + PITCH.h - BALL_R; ball.vy = -Math.abs(ball.vy) * 0.62; }
  return null;
}
export function clampToPitch(p, pad = 16) {
  p.x = Math.min(PITCH.x + PITCH.w - pad, Math.max(PITCH.x + pad, p.x));
  p.y = Math.min(PITCH.y + PITCH.h - pad, Math.max(PITCH.y + pad, p.y));
}
export function separatePlayers(players, carrierRef = null) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.01;
      const min = 30;
      if (d < min) {
        // The carrier shoulders through: a body check moves the challenger far more than the player on the ball.
        const aShare = a === carrierRef ? 0.18 : b === carrierRef ? 0.82 : 0.5;
        const push = min - d;
        const nx = dx / d, ny = dy / d;
        a.x -= nx * push * aShare; a.y -= ny * push * aShare;
        b.x += nx * push * (1 - aShare); b.y += ny * push * (1 - aShare);
      }
    }
  }
}
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) { p.vx = 0; p.vy = 0; return true; }
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  p.vx = (dx / d) * s; p.vy = (dy / d) * s;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.faceX = dx / d; p.faceY = dy / d;
  return false;
}

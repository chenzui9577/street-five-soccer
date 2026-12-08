// ai.js — Street Five-a-Side: teammate runs, opponent pressing, goalkeeper positioning and AI decisions.
import { PITCH } from './config.js';
import { dist, moveToward } from './physics.js';

export function homeSpot(p) {
  return { x: PITCH.x + p.homePos[0] * PITCH.w, y: PITCH.y + p.homePos[1] * PITCH.h };
}
export function goalTarget(teamId) {
  const midY = PITCH.y + PITCH.h / 2;
  return teamId === 'home' ? { x: PITCH.x + PITCH.w + 10, y: midY } : { x: PITCH.x - 10, y: midY };
}
export function ownGoal(teamId) {
  const midY = PITCH.y + PITCH.h / 2;
  return teamId === 'home' ? { x: PITCH.x - 4, y: midY } : { x: PITCH.x + PITCH.w + 4, y: midY };
}

// One AI brain tick for a non-controlled player. Returns an action the match can execute: {type:'shoot'|'pass'} or null.
export function aiTick(p, match, dt) {
  const ball = match.ball;
  const myGoal = ownGoal(p.team);
  if (p.role === 'gk') {
    const gx = p.team === 'home' ? PITCH.x + 26 : PITCH.x + PITCH.w - 26;
    const gy = PITCH.y + PITCH.h / 2 + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.55;
    moveToward(p, gx, Math.min(PITCH.y + PITCH.h - 40, Math.max(PITCH.y + 40, gy)), 210, dt);
    if (ball.carrier === p) return aiDistribute(p, match);
    return null;
  }
  if (ball.carrier === p) {
    const target = goalTarget(p.team);
    const dGoal = dist(p, target);
    moveToward(p, target.x, target.y + Math.sin(match.time * 2 + p.no) * 30, p.speed * 0.94, dt);
    if (dGoal < 215 && Math.random() < 0.035) return { type: 'shoot', power: 0.72 + Math.random() * 0.28 };
    const presser = match.nearestOpponent(p);
    if (presser && dist(p, presser) < 52 && Math.random() < 0.05) return { type: 'pass' };
    return null;
  }
  const ourBall = ball.carrier && ball.carrier.team === p.team;
  const loose = !ball.carrier;
  if (ourBall) {
    // Support run: drift to a passing lane ahead of the carrier, keeping shape.
    const spot = homeSpot(p);
    const lane = { x: spot.x * 0.55 + ball.x * 0.45 + (p.team === 'home' ? 36 : -36), y: spot.y * 0.6 + ball.y * 0.4 };
    moveToward(p, lane.x, lane.y, p.speed * 0.72, dt);
    return null;
  }
  if (loose) {
    const chaser = match.nearestOfTeam(p.team, ball);
    if (chaser === p) moveToward(p, ball.x, ball.y, p.speed, dt);
    else { const s = homeSpot(p); moveToward(p, s.x, s.y, p.speed * 0.6, dt); }
    return null;
  }
  // Defending: the closest two press, the rest fall back between ball and goal.
  const pressers = match.pressersFor(p.team);
  if (pressers.includes(p)) {
    moveToward(p, ball.carrier.x, ball.carrier.y, p.speed * 1.02, dt);
    if (dist(p, ball.carrier) < 34 && match.tackleReady(p)) return { type: 'tackle' };
  } else {
    const spot = homeSpot(p);
    const gx = spot.x * 0.45 + myGoal.x * 0.2 + ball.x * 0.35;
    const gy = spot.y * 0.55 + ball.y * 0.45;
    moveToward(p, gx, gy, p.speed * 0.78, dt);
  }
  return null;
}
function aiDistribute(p, match) {
  p.holdTimer = (p.holdTimer || 0) + 1;
  if (p.holdTimer > 26) { p.holdTimer = 0; return { type: 'pass', long: true }; }
  return null;
}

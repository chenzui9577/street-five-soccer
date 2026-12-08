// shots.js — Street Five-a-Side: deterministic scenes for the maker's screenshots (?shot=start|play|goal|end).
import { PITCH } from './config.js';

function place(match, team, role, fx, fy) {
  const p = match.players.find((o) => o.team === team && o.role === role);
  if (p) { p.x = PITCH.x + fx * PITCH.w; p.y = PITCH.y + fy * PITCH.h; }
  return p;
}
function placeNo(match, team, no, fx, fy) {
  const p = match.players.find((o) => o.team === team && o.no === no);
  if (p) { p.x = PITCH.x + fx * PITCH.w; p.y = PITCH.y + fy * PITCH.h; }
  return p;
}
function ballAtFeet(match, p) {
  match.ball.carrier = p;
  match.ball.x = p.x + p.faceX * 20;
  match.ball.y = p.y + p.faceY * 20;
}
export function applyShot(match, name) {
  match.sound.muted = true;
  if (name === 'start') {
    match.state = 'play';
    match.clock = 90; match.score = { home: 0, away: 0 };
    match.voice.set('开球！红巷队 vs 蓝桥队，黄昏最后一场——街坊们都围过来了。');
    const fw = place(match, 'home', 'fw', 0.485, 0.5);
    match.controlled = fw;
    ballAtFeet(match, fw);
  } else if (name === 'play') {
    match.state = 'play';
    match.clock = 47; match.score = { home: 1, away: 1 };
    match.stats.homeShots = 3; match.stats.awayShots = 2;
    const fw = placeNo(match, 'home', 9, 0.66, 0.44);
    placeNo(match, 'home', 7, 0.52, 0.68);
    placeNo(match, 'away', 6, 0.73, 0.55);
    placeNo(match, 'away', 5, 0.82, 0.34);
    fw.faceX = 1; fw.faceY = 0.1;
    match.controlled = fw;
    ballAtFeet(match, fw);
    match.charging = true; match.charge = 0.62;
    match.voice.set('阿锋带球突进，前面只剩铁塔一个——起脚的空间出来了！');
  } else if (name === 'goal') {
    match.state = 'goal';
    match.clock = 23; match.score = { home: 2, away: 1 };
    match.pendingKickoff = 'away';
    match.goalTimer = 2.4;
    const fw = place(match, 'home', 'fw', 0.9, 0.5);
    fw.goals = 1; fw.celebrate = 2.2;
    for (const p of match.players) if (p.team === 'home') p.celebrate = 2.2;
    match.ball.x = PITCH.x + PITCH.w; match.ball.y = PITCH.y + PITCH.h / 2;
    match.particles.burst(PITCH.x + PITCH.w - 20, PITCH.y + PITCH.h / 2, 130, 420);
    match.particles.burst(PITCH.x + PITCH.w * 0.7, PITCH.y + PITCH.h * 0.4, 70, 320);
    match.voice.set('漂亮！这球直挂死角——红巷队 2 比 1 反超！');
  } else if (name === 'end') {
    match.score = { home: 3, away: 2 };
    match.clock = 0;
    match.stats = { homeShots: 7, awayShots: 5, homePoss: 52, awayPoss: 38 };
    const fw = match.players.find((p) => p.team === 'home' && p.role === 'fw');
    fw.goals = 2; fw.shots = 4;
    match.best = { home: 3, away: 2, date: '2026-12-08' };
    match.state = 'end';
    match.voice.say('fulltimeHome');
  }
}

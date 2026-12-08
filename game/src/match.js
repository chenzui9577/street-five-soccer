// match.js — Street Five-a-Side: the match state machine — kickoff, play, goals, full time, stats and the player you control.
import { PITCH, MATCH_SECONDS, HOME, AWAY, STORAGE_KEY } from './config.js';
import { HOME_SQUAD, AWAY_SQUAD } from './roster.js';
import { makeBall, resetBall, stepBall, clampToPitch, separatePlayers, dist, moveToward, ballSpeed } from './physics.js';
import { aiTick, goalTarget } from './ai.js';
import { Commentator } from './commentary.js';
import { Particles } from './particles.js';

function makePlayer(def, team) {
  return {
    ...def, team: team.id, teamDef: team,
    x: 0, y: 0, vx: 0, vy: 0, faceX: team.id === 'home' ? 1 : -1, faceY: 0,
    homePos: def.home, speed: def.role === 'gk' ? 205 : 218 + ((def.no * 7) % 26),
    stamina: 1, tackleCd: 0, holdTimer: 0, goals: 0, shots: 0, celebrate: 0,
  };
}
export class Match {
  constructor(sound) {
    this.sound = sound;
    this.players = [...HOME_SQUAD.map((d) => makePlayer(d, HOME)), ...AWAY_SQUAD.map((d) => makePlayer(d, AWAY))];
    this.ball = makeBall();
    this.particles = new Particles();
    this.voice = new Commentator();
    this.state = 'title'; // title | play | goal | end
    this.time = 0;
    this.clock = MATCH_SECONDS;
    this.score = { home: 0, away: 0 };
    this.stats = { homeShots: 0, awayShots: 0, homePoss: 0, awayPoss: 0 };
    this.controlled = this.players.find((p) => p.team === 'home' && p.role === 'fw');
    this.charge = 0;
    this.charging = false;
    this.goalTimer = 0;
    this.shake = 0;
    this.paused = false;
    this.lateWarned = false;
    this.best = this.loadBest();
    this.kickoff();
  }
  loadBest() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch { return null; }
  }
  saveBest() {
    const rec = { home: this.score.home, away: this.score.away, date: new Date().toISOString().slice(0, 10) };
    if (!this.best || this.score.home - this.score.away > this.best.home - this.best.away) {
      this.best = rec;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch { /* private mode */ }
    }
  }
  kickoff(concededTeam = null) {
    for (const p of this.players) {
      p.x = PITCH.x + p.homePos[0] * PITCH.w;
      p.y = PITCH.y + p.homePos[1] * PITCH.h;
      p.vx = 0; p.vy = 0; p.celebrate = 0;
      p.faceX = p.team === 'home' ? 1 : -1; p.faceY = 0;
    }
    resetBall(this.ball);
    const taker = this.players.find((p) => p.team === (concededTeam === 'home' ? 'away' : 'home') && p.role === 'fw')
      || this.players.find((p) => p.role === 'fw');
    if (concededTeam) { this.ball.carrier = taker; taker.x = this.ball.x - taker.faceX * 20; }
  }
  start() {
    this.score = { home: 0, away: 0 };
    this.stats = { homeShots: 0, awayShots: 0, homePoss: 0, awayPoss: 0 };
    this.clock = MATCH_SECONDS;
    this.time = 0; this.lateWarned = false;
    for (const p of this.players) { p.goals = 0; p.shots = 0; p.stamina = 1; }
    this.kickoff();
    this.state = 'play';
    this.voice.say('kickoff');
    this.sound.whistle();
  }
  nearestOpponent(p) {
    let best = null, bd = 1e9;
    for (const o of this.players) { if (o.team !== p.team) { const d = dist(p, o); if (d < bd) { bd = d; best = o; } } }
    return best;
  }
  nearestOfTeam(team, point) {
    let best = null, bd = 1e9;
    for (const o of this.players) { if (o.team === team && o.role !== 'gk') { const d = dist(point, o); if (d < bd) { bd = d; best = o; } } }
    return best;
  }
  pressersFor(team) {
    return this.players.filter((p) => p.team === team && p.role !== 'gk')
      .sort((a, b) => dist(a, this.ball) - dist(b, this.ball)).slice(0, 2);
  }
  tackleReady(p) { return p.tackleCd <= 0; }
  tryTackle(p) {
    p.tackleCd = 0.9;
    const carrier = this.ball.carrier;
    if (!carrier || carrier.team === p.team) return;
    if (this.ball.shield > 0) return; // a fresh touch cannot be robbed instantly — dribbling needs breathing room
    if (dist(p, carrier) < 40 && Math.random() < 0.38) {
      this.ball.carrier = p;
      this.voice.say('tackle');
      this.sound.kick(0.4);
      this.particles.puff(carrier.x, carrier.y, 8);
    }
  }
  doPass(p, long = false) {
    const mates = this.players.filter((o) => o.team === p.team && o !== p && o.role !== 'gk');
    const dir = p.team === 'home' ? 1 : -1;
    mates.sort((a, b) => ((b.x - p.x) * dir - Math.abs(b.y - p.y) * 0.4) - ((a.x - p.x) * dir - Math.abs(a.y - p.y) * 0.4));
    const target = mates[0];
    if (!target) return;
    this.ball.carrier = null;
    const d = dist(p, target);
    const lead = 0.24;
    const tx = target.x + target.vx * lead, ty = target.y + target.vy * lead;
    const dx = tx - this.ball.x, dy = ty - this.ball.y;
    const dd = Math.hypot(dx, dy) || 1;
    const speed = Math.min(680, Math.max(360, d * (long ? 3.4 : 2.9)));
    this.ball.vx = (dx / dd) * speed; this.ball.vy = (dy / dd) * speed;
    this.ball.lastTouch = p;
    this.ball.intended = target;
    this.ball.noPickup = 0.35; // the passer must not instantly re-collect his own pass
    this.sound.kick(0.55);
    if (Math.random() < 0.3) this.voice.say('pass');
  }
  doShoot(p, power) {
    const target = goalTarget(p.team);
    this.ball.carrier = null;
    const aimY = target.y + (Math.random() - 0.5) * 74;
    const dx = target.x - this.ball.x, dy = aimY - this.ball.y;
    const dd = Math.hypot(dx, dy) || 1;
    const speed = 520 + power * 430;
    this.ball.vx = (dx / dd) * speed;
    this.ball.vy = (dy / dd) * speed;
    this.ball.spin = (Math.random() - 0.5) * 2.2;
    this.ball.lastTouch = p;
    this.ball.intended = null;
    p.shots++;
    if (p.team === 'home') this.stats.homeShots++; else this.stats.awayShots++;
    this.sound.kick(0.7 + power * 0.5);
    this.voice.say('shot');
  }
  onGoal(team) {
    this.score[team]++;
    const scorer = this.ball.lastTouch && this.ball.lastTouch.team === team ? this.ball.lastTouch : this.players.find((p) => p.team === team && p.role === 'fw');
    if (scorer) scorer.goals++;
    this.state = 'goal';
    this.goalTimer = 2.4;
    this.shake = 9;
    const gx = team === 'home' ? PITCH.x + PITCH.w : PITCH.x;
    this.particles.burst(gx, PITCH.y + PITCH.h / 2, 130, 420);
    this.particles.burst(this.ball.x, this.ball.y, 60, 300);
    for (const p of this.players) if (p.team === team) p.celebrate = 2.2;
    this.voice.say(team === 'home' ? 'homeGoal' : 'awayGoal');
    this.sound.cheer(true); this.sound.horn();
    resetBall(this.ball);
    this.ball.x = gx; this.ball.y = PITCH.y + PITCH.h / 2;
    this.pendingKickoff = team === 'home' ? 'away' : 'home';
  }
  fullTime() {
    this.state = 'end';
    this.sound.whistle(true); this.sound.cheer(this.score.home >= this.score.away);
    if (this.score.home > this.score.away) this.voice.say('fulltimeHome');
    else if (this.score.away > this.score.home) this.voice.say('fulltimeAway');
    else this.voice.say('fulltimeDraw');
    this.saveBest();
  }
  mvp() {
    return [...this.players].sort((a, b) => (b.goals * 3 + b.shots) - (a.goals * 3 + a.shots))[0];
  }
  update(dt, input) {
    this.particles.update(dt);
    this.voice.update(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 16);
    for (const p of this.players) {
      p.tackleCd = Math.max(0, p.tackleCd - dt);
      if (p.celebrate > 0) p.celebrate -= dt;
    }
    if (this.state === 'title') {
      if (input.hit('enter') || input.click) { this.sound.ensure(); this.start(); }
      return;
    }
    if (this.state === 'end') {
      if (input.hit('enter', 'r')) this.start();
      return;
    }
    if (input.hit('p')) { this.paused = !this.paused; this.sound.click(); }
    if (input.hit('r')) { this.start(); return; }
    if (this.paused) return;
    if (this.state === 'goal') {
      this.goalTimer -= dt;
      if (this.goalTimer <= 0) { this.kickoff(this.pendingKickoff); this.state = 'play'; }
      return;
    }
    // play state
    this.time += dt;
    if (this.ball.shield > 0) this.ball.shield -= dt;
    if (this.ball.noPickup > 0) this.ball.noPickup -= dt;
    this.clock -= dt;
    if (this.clock <= 10.5 && !this.lateWarned && this.clock > 0) { this.lateWarned = true; this.voice.say('late'); }
    if (this.clock <= 0) { this.clock = 0; this.fullTime(); return; }
    if (this.ball.carrier) {
      if (this.ball.carrier.team === 'home') this.stats.homePoss += dt; else this.stats.awayPoss += dt;
    }
    this.updateControlled(dt, input);
    for (const p of this.players) {
      if (p === this.controlled && this.state === 'play') continue;
      const action = aiTick(p, this, dt);
      if (!action) continue;
      if (action.type === 'shoot') this.doShoot(p, action.power);
      else if (action.type === 'pass') this.doPass(p, action.long);
      else if (action.type === 'tackle') this.tryTackle(p);
    }
    // Pickups: a loose slow ball is collected; a fast shot can be saved by the keeper.
    const scorer = stepBall(this.ball, dt);
    if (!this.ball.carrier && ballSpeed(this.ball) < 330) {
      for (const p of this.players) {
        if (this.ball.noPickup > 0 && p !== this.ball.intended) continue;
        if (dist(p, this.ball) < 24) {
          if (p.role === 'gk' && this.ball.lastTouch && this.ball.lastTouch.team !== p.team && ballSpeed(this.ball) > 120) {
            this.voice.say('save'); this.sound.kick(0.8);
            this.ball.vx = (p.team === 'home' ? 1 : -1) * 300; this.ball.vy = (Math.random() - 0.5) * 320;
            this.ball.lastTouch = p;
          } else {
            this.ball.carrier = p; this.ball.intended = null; this.ball.shield = 0.8;
          }
          break;
        }
      }
    }
    if (this.ball.intended && this.ball.carrier === this.ball.intended) this.ball.intended = null;
    separatePlayers(this.players, this.ball.carrier);
    for (const p of this.players) clampToPitch(p);
    if (scorer) this.onGoal(scorer);
  }
  updateControlled(dt, input) {
    const p = this.controlled;
    if (input.hit('q', 'tab')) {
      const near = this.nearestOfTeam('home', this.ball);
      if (near && near !== p) { this.controlled = near; this.sound.click(); return; }
    }
    let mx = 0, my = 0;
    if (input.held('a', 'arrowleft')) mx -= 1;
    if (input.held('d', 'arrowright')) mx += 1;
    if (input.held('w', 'arrowup')) my -= 1;
    if (input.held('s', 'arrowdown')) my += 1;
    const sprint = input.held('shift') ? 1.32 : 1;
    const len = Math.hypot(mx, my) || 1;
    if (mx || my) {
      p.faceX = mx / len; p.faceY = my / len;
      p.x += (mx / len) * p.speed * sprint * dt;
      p.y += (my / len) * p.speed * sprint * dt;
      p.vx = (mx / len) * p.speed * sprint; p.vy = (my / len) * p.speed * sprint;
      if (this.ball.carrier === p && Math.random() < dt * 6) this.particles.puff(p.x, p.y + 12, 1);
    } else { p.vx = 0; p.vy = 0; }
    clampToPitch(p);
    if (this.ball.carrier === p) {
      if (input.held(' ')) { this.charging = true; this.charge = Math.min(1, this.charge + dt * 1.5); }
      if (this.charging && !input.held(' ')) {
        this.doShoot(p, 0.35 + this.charge * 0.65);
        this.charging = false; this.charge = 0;
      }
      if (input.hit('j', 'k')) { this.doPass(p); this.charging = false; this.charge = 0; }
    } else {
      this.charging = false; this.charge = 0;
      if (input.hit(' ', 'j')) this.tryTackle(p);
    }
  }
}

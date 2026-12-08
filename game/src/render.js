// render.js — Street Five-a-Side: hand-drawn dusk street court, crowd, floodlights, players, HUD and overlays.
import { CANVAS_W, CANVAS_H, PITCH, GOAL_MOUTH, HOME, AWAY, MATCH_SECONDS } from './config.js';
import { squadLine, HOME_SQUAD, AWAY_SQUAD } from './roster.js';
import { verdictLine } from './commentary.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
export class Renderer {
  constructor(ctx) { this.ctx = ctx; this.crowdSeed = Array.from({ length: 90 }, (_, i) => ({ x: (i * 67) % 1024, bob: (i * 37) % 10, c: ['#2b2f45', '#3a2f3f', '#24343f', '#40382a'][i % 4] })); }
  draw(match) {
    const ctx = this.ctx;
    ctx.save();
    if (match.shake > 0) ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
    this.drawBackdrop(match);
    this.drawPitch(match);
    this.drawGoals(match);
    this.drawBall(match);
    const sorted = [...match.players].sort((a, b) => a.y - b.y);
    for (const p of sorted) this.drawPlayer(match, p);
    match.particles.draw(ctx);
    this.drawHud(match);
    if (match.state === 'title') this.drawTitle(match);
    if (match.state === 'goal') this.drawGoalBanner(match);
    if (match.state === 'end') this.drawEnd(match);
    if (match.paused && match.state === 'play') this.drawPaused(match);
    ctx.restore();
  }
  drawBackdrop(match) {
    const ctx = this.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, PITCH.y);
    sky.addColorStop(0, '#1d2340'); sky.addColorStop(0.6, '#4a3560'); sky.addColorStop(1, '#b45a41');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, CANVAS_W, PITCH.y + 6);
    // Graffiti wall behind the court.
    ctx.fillStyle = '#33304a'; ctx.fillRect(PITCH.x - 18, 74, PITCH.w + 36, 58);
    ctx.font = 'bold 30px "Comic Sans MS", "Segoe Print", cursive';
    ctx.fillStyle = 'rgba(255,211,77,0.75)'; ctx.fillText('STREET FIVE', PITCH.x + 22, 112);
    ctx.fillStyle = 'rgba(95,214,138,0.65)'; ctx.fillText('巷口球场', PITCH.x + 300, 112);
    ctx.fillStyle = 'rgba(227,63,78,0.6)'; ctx.fillText('NO FEAR', PITCH.x + 520, 112);
    ctx.fillStyle = 'rgba(63,127,227,0.65)'; ctx.fillText('黄昏联赛', PITCH.x + 730, 112);
    // Crowd silhouettes standing on the wall line.
    for (const c of this.crowdSeed) {
      const bob = Math.sin(match.time * 2 + c.bob) * (match.state === 'goal' ? 4 : 1.2);
      ctx.fillStyle = c.c;
      ctx.beginPath(); ctx.arc(PITCH.x + c.x, 60 + bob, 7.5, 0, 6.29); ctx.fill();
      ctx.fillRect(PITCH.x + c.x - 7, 66 + bob, 14, 10);
    }
    // Floodlight glows.
    for (const fx of [PITCH.x + 60, PITCH.x + PITCH.w - 60]) {
      const g = ctx.createRadialGradient(fx, 96, 6, fx, 200, 260);
      g.addColorStop(0, 'rgba(255,236,170,0.30)'); g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g; ctx.fillRect(fx - 260, 60, 520, 420);
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(fx, 96, 7, 0, 6.29); ctx.fill();
    }
  }
  drawPitch(match) {
    const ctx = this.ctx;
    ctx.fillStyle = '#3f7a44'; ctx.fillRect(0, PITCH.y - 8, CANVAS_W, CANVAS_H - PITCH.y + 8);
    // Mowing stripes.
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#458550' : '#3a7340';
      ctx.fillRect(PITCH.x + (PITCH.w / 8) * i, PITCH.y, PITCH.w / 8, PITCH.h);
    }
    // Worn street-court patches and texture speckle.
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let i = 0; i < 40; i++) {
      const x = PITCH.x + ((i * 197) % PITCH.w), y = PITCH.y + ((i * 131) % PITCH.h);
      ctx.beginPath(); ctx.ellipse(x, y, 22 + (i % 5) * 7, 9 + (i % 3) * 4, i, 0, 6.29); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
    ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
    ctx.beginPath(); ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y); ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h); ctx.stroke();
    ctx.beginPath(); ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 62, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, 6.29); ctx.fill();
    // Boxes.
    for (const side of [0, 1]) {
      const bx = side === 0 ? PITCH.x : PITCH.x + PITCH.w - 128;
      ctx.strokeRect(bx, PITCH.y + PITCH.h / 2 - 110, 128, 220);
      const sx = side === 0 ? PITCH.x : PITCH.x + PITCH.w - 52;
      ctx.strokeRect(sx, PITCH.y + PITCH.h / 2 - 58, 52, 116);
      const px = side === 0 ? PITCH.x + 88 : PITCH.x + PITCH.w - 88;
      ctx.beginPath(); ctx.arc(px, PITCH.y + PITCH.h / 2, 4, 0, 6.29); ctx.fill();
    }
    // Chain-link fence hint along the touchlines.
    ctx.strokeStyle = 'rgba(220,230,255,0.20)'; ctx.lineWidth = 1;
    for (let x = PITCH.x; x < PITCH.x + PITCH.w; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, PITCH.y - 8); ctx.lineTo(x + 8, PITCH.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, PITCH.y + PITCH.h + 8); ctx.lineTo(x + 8, PITCH.y + PITCH.h); ctx.stroke();
    }
  }
  drawGoals(match) {
    const ctx = this.ctx;
    const midY = PITCH.y + PITCH.h / 2;
    for (const side of [0, 1]) {
      const gx = side === 0 ? PITCH.x - 24 : PITCH.x + PITCH.w;
      ctx.fillStyle = 'rgba(240,246,255,0.30)';
      ctx.fillRect(gx, midY - GOAL_MOUTH / 2, 24, GOAL_MOUTH);
      ctx.strokeStyle = '#f5f7fa'; ctx.lineWidth = 4;
      ctx.strokeRect(gx, midY - GOAL_MOUTH / 2, 24, GOAL_MOUTH);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(gx, midY - GOAL_MOUTH / 2 + (GOAL_MOUTH / 5) * i); ctx.lineTo(gx + 24, midY - GOAL_MOUTH / 2 + (GOAL_MOUTH / 5) * i); ctx.stroke();
      }
    }
  }
  drawBall(match) {
    const ctx = this.ctx, b = match.ball;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 9, 10, 4, 0, 0, 6.29); ctx.fill();
    if (b.trail.length > 2) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b.trail[0].x, b.trail[0].y);
      for (const t of b.trail) ctx.lineTo(t.x, t.y);
      ctx.stroke();
    }
    ctx.fillStyle = '#f8f9fb'; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#22242e';
    const spin = match.time * 4 + b.spin * 3;
    for (let i = 0; i < 3; i++) {
      const a = spin + i * 2.1;
      ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 4.4, b.y + Math.sin(a) * 4.4, 2.1, 0, 6.29); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 6.29); ctx.stroke();
  }
  drawPlayer(match, p) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 15, 5, 0, 0, 6.29); ctx.fill();
    const bounce = (p.vx || p.vy) ? Math.abs(Math.sin(match.time * 11 + p.no * 2)) * 2.4 : 0;
    const y = p.y - bounce;
    const celebrate = p.celebrate > 0;
    // Legs and shorts.
    ctx.fillStyle = p.teamDef.shorts;
    ctx.fillRect(p.x - 9, y + 4, 18, 9);
    ctx.strokeStyle = '#26262e'; ctx.lineWidth = 3.4;
    const stride = (p.vx || p.vy) ? Math.sin(match.time * 11 + p.no * 2) * 6 : 2;
    ctx.beginPath(); ctx.moveTo(p.x - 4, y + 12); ctx.lineTo(p.x - 4 + stride, y + 19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x + 4, y + 12); ctx.lineTo(p.x + 4 - stride, y + 19); ctx.stroke();
    // Arms (raised when celebrating).
    ctx.strokeStyle = p.teamDef.dark; ctx.lineWidth = 4;
    if (celebrate) {
      ctx.beginPath(); ctx.moveTo(p.x - 8, y - 2); ctx.lineTo(p.x - 14, y - 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + 8, y - 2); ctx.lineTo(p.x + 14, y - 15); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(p.x - 8, y - 2); ctx.lineTo(p.x - 13, y + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + 8, y - 2); ctx.lineTo(p.x + 13, y + 6); ctx.stroke();
    }
    // Jersey torso.
    ctx.fillStyle = p.teamDef.color;
    rr(ctx, p.x - 10, y - 9, 20, 15, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(p.no), p.x, y + 3);
    // Head.
    ctx.fillStyle = p.teamDef.skin;
    ctx.beginPath(); ctx.arc(p.x, y - 15, 6.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#22242e';
    ctx.beginPath(); ctx.arc(p.x, y - 18.4, 6.2, 3.4, 6.1); ctx.fill();
    ctx.textAlign = 'left';
    // Controlled marker and carrier glow.
    if (match.controlled === p && match.state === 'play') {
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 17, 6, 0, 0, 6.29); ctx.stroke();
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath(); ctx.moveTo(p.x - 5, p.y - 34); ctx.lineTo(p.x + 5, p.y - 34); ctx.lineTo(p.x, p.y - 27); ctx.closePath(); ctx.fill();
    }
    if (match.ball.carrier === p) {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, 21, 0, 6.29); ctx.stroke();
    }
    if (match.controlled === p || match.ball.carrier === p) {
      ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = 'rgba(10,12,20,0.55)';
      const label = `${p.name}「${p.nick}」`;
      const w = ctx.measureText(label).width + 10;
      ctx.fillRect(p.x - w / 2, p.y + 22, w, 15);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, p.x, p.y + 33); ctx.textAlign = 'left';
    }
  }
  drawHud(match) {
    const ctx = this.ctx;
    // Top bar.
    ctx.fillStyle = 'rgba(12,14,24,0.88)'; ctx.fillRect(0, 0, CANVAS_W, 56);
    // Scoreboard pill.
    rr(ctx, CANVAS_W / 2 - 218, 7, 436, 42, 12);
    ctx.fillStyle = '#171a29'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = 'bold 21px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = HOME.color; ctx.fillText(HOME.name, CANVAS_W / 2 - 128, 36);
    ctx.fillStyle = AWAY.color; ctx.fillText(AWAY.name, CANVAS_W / 2 + 128, 36);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px ui-monospace, monospace';
    ctx.fillText(`${match.score.home}  -  ${match.score.away}`, CANVAS_W / 2, 37);
    // Clock.
    rr(ctx, CANVAS_W / 2 + 246, 9, 104, 38, 9);
    ctx.fillStyle = match.clock <= 10 && match.state === 'play' ? '#5a1f24' : '#101320'; ctx.fill();
    ctx.fillStyle = match.clock <= 10 && match.state === 'play' ? '#ff8a94' : '#ffd34d';
    ctx.font = 'bold 24px ui-monospace, monospace';
    ctx.fillText(fmtClock(match.clock), CANVAS_W / 2 + 298, 37);
    // Match length label and sound state.
    ctx.textAlign = 'left'; ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#c8cede';
    ctx.fillText(`街头五人制 · 全场 ${MATCH_SECONDS} 秒`, 16, 24);
    ctx.fillStyle = '#8d95a9';
    ctx.fillText(match.sound.muted ? '静音中（M 开声）' : '音效开（M 静音） · P 暂停 · R 重开', 16, 44);
    // Charge bar.
    if (match.charging) {
      rr(ctx, CANVAS_W / 2 - 110, 60, 220, 12, 6); ctx.fillStyle = 'rgba(10,12,20,0.7)'; ctx.fill();
      rr(ctx, CANVAS_W / 2 - 107, 62, 214 * match.charge, 8, 4);
      ctx.fillStyle = match.charge > 0.8 ? '#ff5a3d' : '#ffd34d'; ctx.fill();
      ctx.font = 'bold 11px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText('射门蓄力', CANVAS_W / 2, 84); ctx.textAlign = 'left';
    }
    // Commentary ticker.
    rr(ctx, 116, CANVAS_H - 34, CANVAS_W - 232, 26, 13);
    ctx.fillStyle = 'rgba(10,12,20,0.78)'; ctx.fill();
    ctx.font = '14px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
    ctx.fillText(`📣 老球迷解说：${match.voice.text}`, CANVAS_W / 2, CANVAS_H - 16);
    ctx.textAlign = 'left';
    // Controls hint.
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('WASD/方向键 移动 · Shift 疾跑 · 按住空格蓄力射门（松开出脚） · J/K 传球 · 空格 抢断 · Q 换人', 14, CANVAS_H - 40);
  }
  drawTitle(match) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8,10,18,0.55)'; ctx.fillRect(0, 56, CANVAS_W, CANVAS_H - 56);
    rr(ctx, CANVAS_W / 2 - 330, 196, 660, 300, 20);
    ctx.fillStyle = 'rgba(18,20,34,0.96)'; ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('街头五人制', CANVAS_W / 2, 268);
    ctx.fillStyle = '#f2f4f8'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('STREET FIVE-A-SIDE · 黄昏巷口球场', CANVAS_W / 2, 300);
    ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#c8cede';
    ctx.fillText(`${HOME.name}：${squadLine(HOME.short, HOME_SQUAD)}`, CANVAS_W / 2, 338);
    ctx.fillText(`${AWAY.name}：${squadLine(AWAY.short, AWAY_SQUAD)}`, CANVAS_W / 2, 364);
    ctx.fillStyle = '#9fe8b4';
    ctx.fillText(`90 秒一局，先声夺人。进球有彩带，终场有评语${match.best ? ` · 上次最佳战绩 ${match.best.home} - ${match.best.away}` : ''}`, CANVAS_W / 2, 396);
    rr(ctx, CANVAS_W / 2 - 120, 418, 240, 46, 12); ctx.fillStyle = '#e33f4e'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('按 Enter 或点这里开球', CANVAS_W / 2, 448);
    ctx.textAlign = 'left';
  }
  drawGoalBanner(match) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = 'bold 74px system-ui, sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(10,10,16,0.65)';
    const team = match.score.home + match.score.away > 0 && match.pendingKickoff === 'away' ? HOME : AWAY;
    ctx.strokeText('GOAL!', CANVAS_W / 2, 300);
    ctx.fillStyle = team.color === HOME.color ? '#ff5a68' : '#6ea8ff';
    ctx.fillText('GOAL!', CANVAS_W / 2, 300);
    ctx.font = 'bold 26px system-ui, sans-serif'; ctx.fillStyle = '#ffd34d';
    ctx.fillText(match.pendingKickoff === 'away' ? '红巷队进球——漂亮！' : '蓝桥队进球——稳住，追回来！', CANVAS_W / 2, 340);
    ctx.textAlign = 'left';
  }
  drawEnd(match) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8,10,18,0.62)'; ctx.fillRect(0, 56, CANVAS_W, CANVAS_H - 56);
    rr(ctx, CANVAS_W / 2 - 300, 178, 600, 330, 20);
    ctx.fillStyle = 'rgba(18,20,34,0.97)'; ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('终场哨响 · 全场比赛结束', CANVAS_W / 2, 232);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 54px ui-monospace, monospace';
    ctx.fillText(`${match.score.home}  -  ${match.score.away}`, CANVAS_W / 2, 302);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = HOME.color; ctx.fillText(HOME.name, CANVAS_W / 2 - 150, 302);
    ctx.fillStyle = AWAY.color; ctx.fillText(AWAY.name, CANVAS_W / 2 + 150, 302);
    const mvp = match.mvp();
    const totalPoss = match.stats.homePoss + match.stats.awayPoss || 1;
    ctx.font = '16px system-ui, sans-serif'; ctx.fillStyle = '#e6eaf2';
    ctx.fillText(`射门  红巷 ${match.stats.homeShots} : ${match.stats.awayShots} 蓝桥    ·    控球率 ${Math.round((match.stats.homePoss / totalPoss) * 100)}% : ${Math.round((match.stats.awayPoss / totalPoss) * 100)}%`, CANVAS_W / 2, 344);
    ctx.fillStyle = '#ffd34d';
    ctx.fillText(`最佳球员：${mvp.no}号 ${mvp.name}「${mvp.nick}」（${mvp.team === 'home' ? HOME.name : AWAY.name} · ${mvp.goals} 球 ${mvp.shots} 射）`, CANVAS_W / 2, 376);
    ctx.fillStyle = '#c8cede'; ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(verdictLine(match.score.home, match.score.away), CANVAS_W / 2, 408);
    if (match.best) ctx.fillText(`本地最佳战绩：${match.best.home} - ${match.best.away}（${match.best.date}）`, CANVAS_W / 2, 434);
    rr(ctx, CANVAS_W / 2 - 110, 452, 220, 40, 11); ctx.fillStyle = '#e33f4e'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('按 Enter 再来一局', CANVAS_W / 2, 478);
    ctx.textAlign = 'left';
  }
  drawPaused(match) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8,10,18,0.5)'; ctx.fillRect(0, 56, CANVAS_W, CANVAS_H - 56);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('暂停中', CANVAS_W / 2, CANVAS_H / 2);
    ctx.font = '16px system-ui, sans-serif'; ctx.fillText('按 P 继续 · 按 R 重新开球', CANVAS_W / 2, CANVAS_H / 2 + 34);
    ctx.textAlign = 'left';
  }
}
export { fmtClock };

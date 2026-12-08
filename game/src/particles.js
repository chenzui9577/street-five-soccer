// particles.js — Street Five-a-Side: confetti, dust puffs and goal bursts drawn on the canvas.
const COLORS = ['#ffd34d', '#e33f4e', '#3f7fe3', '#5fd68a', '#ffffff', '#ff9a3d'];
export class Particles {
  constructor() { this.items = []; }
  burst(x, y, n = 70, spread = 340) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * spread;
      this.items.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130,
        life: 0, ttl: 0.9 + Math.random() * 1.1, size: 3 + Math.random() * 5,
        color: COLORS[(Math.random() * COLORS.length) | 0], rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9,
        shape: Math.random() < 0.6 ? 'rect' : 'dot',
      });
    }
  }
  puff(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      this.items.push({
        x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 30, vy: -12 - Math.random() * 22,
        life: 0, ttl: 0.4 + Math.random() * 0.3, size: 3 + Math.random() * 4,
        color: 'rgba(210,220,200,0.5)', rot: 0, vr: 0, shape: 'dot',
      });
    }
  }
  update(dt) {
    for (const p of this.items) {
      p.life += dt;
      p.vy += 300 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    this.items = this.items.filter((p) => p.life < p.ttl);
  }
  draw(ctx) {
    for (const p of this.items) {
      const a = 1 - p.life / p.ttl;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, 6.29); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

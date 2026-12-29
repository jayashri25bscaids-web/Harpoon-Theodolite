import { PALETTE } from "../ui/Theme.js";

/**
 * Pre-allocated pooled particle system for debris, sparks, and aether dust.
 */
export class ParticlePool {
  constructor(capacity = 240) {
    this.capacity = capacity;
    this.pool = Array.from({ length: capacity }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      color: PALETTE.aetherCyan,
      gravity: 0,
    }));
  }

  spawn({ x, y, vx = 0, vy = 0, life = 0.6, size = 3, color = PALETTE.aetherCyan, gravity = 0 }) {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.life = life;
        p.maxLife = life;
        p.size = size;
        p.color = color;
        p.gravity = gravity;
        return p;
      }
    }
    return null;
  }

  burst(x, y, count = 12, { speed = 160, color = PALETTE.brassGold, gravity = 320, size = 3 } = {}) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.5 + Math.random() * 0.7);
      this.spawn({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.35 + Math.random() * 0.35,
        size: size * (0.7 + Math.random() * 0.6),
        color,
        gravity,
      });
    }
  }

  update(dt) {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  render(ctx) {
    ctx.save();
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.restore();
  }
}

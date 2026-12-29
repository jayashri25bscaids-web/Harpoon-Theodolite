import { PALETTE, applyGlow, clearGlow } from "../ui/Theme.js";

/**
 * Walkable pulsed laser viaduct bridge compatible with CollisionManager.laserBridges.
 */
export class LaserViaduct {
  constructor({
    x = 0,
    y = 0,
    w = 180,
    h = 12,
    pulsePeriod = 3.0,
    dutyCycle = 0.65,
    alwaysOn = false,
  } = {}) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.pulsePeriod = pulsePeriod;
    this.dutyCycle = dutyCycle;
    this.alwaysOn = alwaysOn;
    this.time = 0;
    this.active = true;
  }

  update(dt) {
    this.time += dt;
    if (this.alwaysOn) {
      this.active = true;
      return;
    }
    const phase = (this.time % this.pulsePeriod) / this.pulsePeriod;
    this.active = phase < this.dutyCycle;
  }

  render(ctx) {
    ctx.save();
    // Emitter caps
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillRect(this.x - 6, this.y - 4, 8, this.h + 8);
    ctx.fillRect(this.x + this.w - 2, this.y - 4, 8, this.h + 8);

    if (this.active) {
      applyGlow(ctx, PALETTE.aetherCyan, 14);
      ctx.fillStyle = PALETTE.aetherCyan;
      ctx.fillRect(this.x, this.y, this.w, this.h);
      clearGlow(ctx);

      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillRect(this.x, this.y + this.h * 0.3, this.w, this.h * 0.4);
    } else {
      ctx.strokeStyle = "rgba(98, 232, 255, 0.25)";
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + this.h * 0.5);
      ctx.lineTo(this.x + this.w, this.y + this.h * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }
}

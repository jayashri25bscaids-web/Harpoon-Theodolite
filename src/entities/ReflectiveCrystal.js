import { PALETTE, drawBrassGear, drawGlowOrb } from "../ui/Theme.js";

const STEP_RAD = (15 * Math.PI) / 180; // 15-degree steps

/**
 * Rotatable optical crystal that reflects an incoming ray using R = I - 2(I . N)N
 * in 15-degree steps.
 */
export class ReflectiveCrystal {
  constructor({ x = 0, y = 0, angleDeg = 45, label = "C1" } = {}) {
    this.x = x;
    this.y = y;
    this.radius = 24;
    this.angle = Math.round((angleDeg * Math.PI) / 180 / STEP_RAD) * STEP_RAD;
    this.label = label;
    this.lit = false;
  }

  rotateStep(dir = 1) {
    this.angle += dir * STEP_RAD;
  }

  /**
   * Compute reflected unit vector R = I - 2(I . N)N.
   */
  reflectRay(ix, iy) {
    const len = Math.hypot(ix, iy) || 1;
    const ux = ix / len;
    const uy = iy / len;

    const nx = Math.cos(this.angle);
    const ny = Math.sin(this.angle);
    const dot = ux * nx + uy * ny;

    return {
      x: ux - 2 * dot * nx,
      y: uy - 2 * dot * ny,
    };
  }

  render(ctx) {
    ctx.save();
    if (this.lit) {
      drawGlowOrb(ctx, this.x, this.y, 38, PALETTE.aetherCyan, 0.5);
    }

    drawBrassGear(ctx, this.x, this.y, 20, { teeth: 10, rotation: this.angle, drawRivets: false });

    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Crystal mirror facet (perpendicular to normal N)
    ctx.fillStyle = this.lit ? PALETTE.aetherCyan : PALETTE.skyCerulean;
    ctx.strokeStyle = PALETTE.cloudMist;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4, -18, 8, 36, 3);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    ctx.save();
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.textAlign = "center";
    ctx.fillText(this.label, this.x, this.y - 28);
    ctx.restore();
  }
}

import { PALETTE, drawBrassGear, drawGlowOrb } from "./Theme.js";

/**
 * Animated floating sky-island backdrop shared across menu and navigation screens.
 */
export class SkyBackdrop {
  constructor() {
    this.time = 0;
    this.clouds = [
      { x: 140, y: 130, w: 180, speed: 12, alpha: 0.22 },
      { x: 540, y: 95, w: 240, speed: 8, alpha: 0.18 },
      { x: 980, y: 165, w: 210, speed: 14, alpha: 0.2 },
      { x: 340, y: 240, w: 150, speed: 10, alpha: 0.14 },
    ];
    this.islands = [
      { x: 210, y: 470, r: 95, bobOffset: 0, gearRadius: 34, gearSpeed: 0.4 },
      { x: 1040, y: 420, r: 120, bobOffset: 1.8, gearRadius: 42, gearSpeed: -0.32 },
      { x: 640, y: 560, r: 155, bobOffset: 3.1, gearRadius: 50, gearSpeed: 0.25 },
    ];
  }

  update(dt) {
    this.time += dt;
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x - c.w > 1280) {
        c.x = -c.w;
      }
    }
  }

  render(ctx, width = 1280, height = 720) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, PALETTE.skyDeep);
    sky.addColorStop(0.65, "#19365E");
    sky.addColorStop(1, PALETTE.skyCerulean);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Subtle aether horizon glow
    drawGlowOrb(ctx, width * 0.5, height * 0.78, 420, PALETTE.aetherCyan, 0.16);

    // Drifting clouds
    for (const c of this.clouds) {
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.w * 0.5, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - c.w * 0.22, c.y + 8, c.w * 0.3, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.w * 0.24, c.y + 6, c.w * 0.32, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating sky-islands with brass gears
    for (const isl of this.islands) {
      const bobY = isl.y + Math.sin(this.time * 1.1 + isl.bobOffset) * 8;
      drawBrassGear(ctx, isl.x + isl.r * 0.45, bobY + 12, isl.gearRadius, {
        teeth: 12,
        rotation: this.time * isl.gearSpeed,
      });
      this._drawIsland(ctx, isl.x, bobY, isl.r);
    }
  }

  _drawIsland(ctx, x, y, r) {
    ctx.save();
    // Underside rock spire
    const rockGrad = ctx.createLinearGradient(x, y, x, y + r * 0.9);
    rockGrad.addColorStop(0, PALETTE.copperBronze);
    rockGrad.addColorStop(1, PALETTE.skyDeep);
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.35, y + r * 0.72);
    ctx.lineTo(x, y + r * 0.95);
    ctx.lineTo(x - r * 0.4, y + r * 0.65);
    ctx.closePath();
    ctx.fill();

    // Brass rim deck
    ctx.fillStyle = PALETTE.brassGold;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.skyDeep;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

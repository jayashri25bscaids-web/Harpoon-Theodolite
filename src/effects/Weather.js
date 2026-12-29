import { PALETTE } from "../ui/Theme.js";

/**
 * Dynamic weather system: storm gusts, lightning flashes, and progressive/returning fog.
 */
export class Weather {
  constructor() {
    this.time = 0;
    this.windX = 0;
    this.baseWind = 25;
    this.gustAmplitude = 95;

    this.fogDensity = 0.08;
    this.targetFogDensity = 0.08;

    this.lightningTimer = 6;
    this.flashAlpha = 0;
    this.boltPoints = [];
  }

  setFog(targetDensity = 0.08) {
    this.targetFogDensity = Math.max(0, Math.min(0.65, targetDensity));
  }

  triggerLightning(width = 1280, height = 720) {
    this.flashAlpha = 0.65;
    const startX = 180 + Math.random() * (width - 360);
    this.boltPoints = [{ x: startX, y: 0 }];
    let cx = startX;
    let cy = 0;
    while (cy < height * 0.65) {
      cx += (Math.random() - 0.5) * 60;
      cy += 35 + Math.random() * 45;
      this.boltPoints.push({ x: cx, y: cy });
    }
  }

  update(dt, width = 1280, height = 720) {
    this.time += dt;

    // Storm gusts
    this.windX =
      this.baseWind +
      Math.sin(this.time * 0.7) * this.gustAmplitude * 0.6 +
      Math.sin(this.time * 2.1) * this.gustAmplitude * 0.4;

    // Progressive / returning fog visibility
    this.fogDensity += (this.targetFogDensity - this.fogDensity) * Math.min(1, dt * 0.8);

    // Lightning
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
    }
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = 7 + Math.random() * 9;
      this.triggerLightning(width, height);
    }
  }

  render(ctx, width = 1280, height = 720) {
    ctx.save();

    // Progressive fog overlay
    if (this.fogDensity > 0.01) {
      ctx.fillStyle = `rgba(234, 245, 255, ${this.fogDensity.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Lightning bolt & flash
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(234, 245, 255, ${(this.flashAlpha * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      if (this.boltPoints.length > 1) {
        ctx.strokeStyle = PALETTE.aetherCyan;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.boltPoints[0].x, this.boltPoints[0].y);
        for (let i = 1; i < this.boltPoints.length; i++) {
          ctx.lineTo(this.boltPoints[i].x, this.boltPoints[i].y);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

import { TRACKED_KEYS } from "../game/InputManager.js";
import { PALETTE, applyGlow, clearGlow, drawBrassGear, drawGlowOrb } from "../ui/Theme.js";

/**
 * Brass surveying Theodolite with rotating sighting telescope (atan2),
 * degree dial telemetry, distance readout, target reticle locking,
 * wind compensation preview, and projected trajectory sightline.
 */
export class Theodolite {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.angle = -Math.PI * 0.25;
    this.launchSpeed = 760;
    this.gravity = 980;
    this.windX = 0;

    this.targetX = x + 160;
    this.targetY = y - 160;
    this.distance = 0;
    this.lockedTarget = null;
    this.lockRadius = 36;
  }

  setWind(windX = 0) {
    this.windX = windX;
  }

  /**
   * Update aim from mouse world coordinates (atan2) or Q/E fine-tuning,
   * and check for target reticle locking against candidate targets.
   */
  update(dt, input, targets = []) {
    if (input) {
      if (input.isDown(TRACKED_KEYS.ROTATE_CCW)) {
        this.angle -= 1.6 * dt;
      } else if (input.isDown(TRACKED_KEYS.ROTATE_CW)) {
        this.angle += 1.6 * dt;
      } else {
        const mx = input.mouse.worldX;
        const my = input.mouse.worldY;
        this.angle = Math.atan2(my - this.y, mx - this.x);
        this.targetX = mx;
        this.targetY = my;
      }
    }

    // Target reticle locking
    this.lockedTarget = null;
    let bestDist = this.lockRadius;
    for (const t of targets) {
      const dx = t.x - this.targetX;
      const dy = t.y - this.targetY;
      const d = Math.hypot(dx, dy);
      if (d <= bestDist) {
        bestDist = d;
        this.lockedTarget = t;
      }
    }

    if (this.lockedTarget) {
      this.targetX = this.lockedTarget.x;
      this.targetY = this.lockedTarget.y;
      this.angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
    }

    this.distance = Math.hypot(this.targetX - this.x, this.targetY - this.y);
  }

  /**
   * Compute projected trajectory points with wind compensation.
   */
  getTrajectoryPoints(steps = 18, stepDt = 0.045) {
    const points = [];
    const vx = Math.cos(this.angle) * this.launchSpeed;
    const vy = Math.sin(this.angle) * this.launchSpeed;

    for (let i = 1; i <= steps; i++) {
      const t = i * stepDt;
      const px = this.x + vx * t + 0.5 * this.windX * t * t;
      const py = this.y + vy * t + 0.5 * this.gravity * t * t;
      points.push({ x: px, y: py });
    }
    return points;
  }

  render(ctx) {
    ctx.save();

    // Projected trajectory sightline (with wind compensation)
    const points = this.getTrajectoryPoints();
    ctx.strokeStyle = this.lockedTarget ? PALETTE.aetherCyan : "rgba(234, 245, 255, 0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    for (const pt of points) {
      ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Degree dial base
    drawBrassGear(ctx, this.x, this.y, 24, { teeth: 12, rotation: this.angle * 0.5, drawRivets: false });
    ctx.beginPath();
    ctx.arc(this.x, this.y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(216, 166, 74, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Rotating sighting telescope
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = PALETTE.copperBronze;
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -5, 36, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Aether lens tip
    applyGlow(ctx, PALETTE.aetherCyan, 10);
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.beginPath();
    ctx.arc(28, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    clearGlow(ctx);
    ctx.restore();

    // Target reticle
    const rx = this.targetX;
    const ry = this.targetY;
    const locked = Boolean(this.lockedTarget);
    if (locked) {
      drawGlowOrb(ctx, rx, ry, 24, PALETTE.aetherCyan, 0.35);
    }
    ctx.strokeStyle = locked ? PALETTE.aetherCyan : PALETTE.brassGold;
    ctx.lineWidth = locked ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(rx, ry, locked ? 14 : 10, 0, Math.PI * 2);
    ctx.moveTo(rx - 18, ry);
    ctx.lineTo(rx - 8, ry);
    ctx.moveTo(rx + 8, ry);
    ctx.lineTo(rx + 18, ry);
    ctx.moveTo(rx, ry - 18);
    ctx.lineTo(rx, ry - 8);
    ctx.moveTo(rx, ry + 8);
    ctx.lineTo(rx, ry + 18);
    ctx.stroke();

    // Telemetry readout near reticle
    const deg = ((this.angle * 180) / Math.PI).toFixed(1);
    const dist = Math.round(this.distance);
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.textAlign = "left";
    ctx.fillText(`${deg}° | ${dist}m${locked ? " [LOCK]" : ""}`, rx + 18, ry - 12);

    ctx.restore();
  }
}

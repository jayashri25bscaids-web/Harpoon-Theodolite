import { PALETTE, applyGlow, clearGlow } from "../ui/Theme.js";

export const TETHER_STATES = Object.freeze({
  IDLE: "IDLE",
  FLYING: "FLYING",
  LATCHED: "LATCHED",
  RETRACTING: "RETRACTING",
  SNAPPED: "SNAPPED",
});

/**
 * Harpoon projectile and physical cable with Hooke's law tension T = k * max(0, L - L0),
 * overload warnings, cable snapping, and visual sag.
 */
export class Tether {
  constructor({ k = 18, maxTension = 2400, maxLength = 520, gravity = 980 } = {}) {
    this.k = k;
    this.maxTension = maxTension;
    this.maxLength = maxLength;
    this.gravity = gravity;

    this.state = TETHER_STATES.IDLE;
    this.originX = 0;
    this.originY = 0;
    this.tipX = 0;
    this.tipY = 0;
    this.vx = 0;
    this.vy = 0;

    this.restLength = 0; // L0
    this.length = 0; // L
    this.tension = 0; // T
    this.latchedAnchor = null;
    this.snapTimer = 0;
  }

  get overloadRatio() {
    return Math.min(1, this.tension / this.maxTension);
  }

  get isOverloaded() {
    return this.overloadRatio >= 0.75;
  }

  launch(originX, originY, angle, speed = 780) {
    this.originX = originX;
    this.originY = originY;
    this.tipX = originX;
    this.tipY = originY;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.restLength = 40;
    this.length = 0;
    this.tension = 0;
    this.latchedAnchor = null;
    this.state = TETHER_STATES.FLYING;
  }

  retract() {
    if (this.state === TETHER_STATES.IDLE) return;
    this.latchedAnchor = null;
    this.tension = 0;
    this.state = TETHER_STATES.RETRACTING;
  }

  latch(anchor = null) {
    this.state = TETHER_STATES.LATCHED;
    this.vx = 0;
    this.vy = 0;
    this.latchedAnchor = anchor;
    if (anchor) {
      this.tipX = anchor.x;
      this.tipY = anchor.y;
    }
    this.length = Math.hypot(this.tipX - this.originX, this.tipY - this.originY);
    this.restLength = Math.max(24, this.length);
  }

  update(dt, originX, originY, anchors = [], windX = 0) {
    this.originX = originX;
    this.originY = originY;

    if (this.state === TETHER_STATES.SNAPPED) {
      this.snapTimer -= dt;
      if (this.snapTimer <= 0) {
        this.state = TETHER_STATES.IDLE;
      }
      return;
    }

    if (this.state === TETHER_STATES.IDLE) return;

    if (this.state === TETHER_STATES.FLYING) {
      this.vx += windX * dt;
      this.vy += this.gravity * dt;
      this.tipX += this.vx * dt;
      this.tipY += this.vy * dt;

      this.length = Math.hypot(this.tipX - this.originX, this.tipY - this.originY);

      // Check anchor latching
      for (const anchor of anchors) {
        const r = anchor.radius ?? 18;
        if (Math.hypot(this.tipX - anchor.x, this.tipY - anchor.y) <= r) {
          this.latch(anchor);
          return;
        }
      }

      if (this.length >= this.maxLength) {
        this.retract();
      }
      return;
    }

    if (this.state === TETHER_STATES.RETRACTING) {
      const dx = this.originX - this.tipX;
      const dy = this.originY - this.tipY;
      const dist = Math.hypot(dx, dy);
      const retractSpeed = 1100;
      if (dist <= retractSpeed * dt || dist < 12) {
        this.state = TETHER_STATES.IDLE;
        this.tension = 0;
        return;
      }
      this.tipX += (dx / dist) * retractSpeed * dt;
      this.tipY += (dy / dist) * retractSpeed * dt;
      this.length = dist;
      return;
    }

    if (this.state === TETHER_STATES.LATCHED) {
      if (this.latchedAnchor) {
        this.tipX = this.latchedAnchor.x;
        this.tipY = this.latchedAnchor.y;
      }
      this.length = Math.hypot(this.tipX - this.originX, this.tipY - this.originY);
      // T = k * max(0, L - L0)
      this.tension = this.k * Math.max(0, this.length - this.restLength);

      if (this.tension >= this.maxTension) {
        this.state = TETHER_STATES.SNAPPED;
        this.snapTimer = 0.45;
        this.latchedAnchor = null;
        this.tension = 0;
      }
    }
  }

  render(ctx) {
    if (this.state === TETHER_STATES.IDLE) return;

    ctx.save();
    if (this.state === TETHER_STATES.SNAPPED) {
      ctx.strokeStyle = PALETTE.emberCrimson;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(this.originX, this.originY);
      ctx.lineTo((this.originX + this.tipX) * 0.5, (this.originY + this.tipY) * 0.5 + 24);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const ratio = this.overloadRatio;
    const cableColor =
      ratio >= 0.75 ? PALETTE.emberCrimson : ratio >= 0.4 ? PALETTE.aetherCyan : PALETTE.brassGold;

    if (ratio >= 0.75) {
      applyGlow(ctx, PALETTE.emberCrimson, 12);
    }

    // Visual sag when cable is slack (L < L0)
    const slack = Math.max(0, this.restLength - this.length);
    const sag = this.state === TETHER_STATES.LATCHED ? Math.min(48, slack * 0.45) : 6;
    const midX = (this.originX + this.tipX) * 0.5;
    const midY = (this.originY + this.tipY) * 0.5 + sag;

    ctx.strokeStyle = cableColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(this.originX, this.originY);
    ctx.quadraticCurveTo(midX, midY, this.tipX, this.tipY);
    ctx.stroke();

    if (ratio >= 0.75) {
      clearGlow(ctx);
    }

    // Harpoon head
    const angle = Math.atan2(this.tipY - midY, this.tipX - midX);
    ctx.translate(this.tipX, this.tipY);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

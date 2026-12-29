import { PALETTE, drawBrassGear, drawGlowOrb } from "../ui/Theme.js";

export const ANCHOR_TYPES = Object.freeze({
  FIXED: "fixed",
  MOVING: "moving",
  TEMPORARY: "temporary",
  CRYSTAL: "crystal",
  REINFORCED: "reinforced",
});

function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const checks = [
    [-dx, x1 - rect.x],
    [dx, rect.x + rect.w - x1],
    [-dy, y1 - rect.y],
    [dy, rect.y + rect.h - y1],
  ];

  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

/**
 * Validate that two anchors are within maxDistance (<= 520m) and have
 * an unobstructed line of sight against solid AABBs.
 */
export function validateAnchorPair(anchorA, anchorB, solids = [], maxDistance = 520) {
  const dist = Math.hypot(anchorB.x - anchorA.x, anchorB.y - anchorA.y);
  if (dist > maxDistance) {
    return { valid: false, distance: dist, reason: "distance_exceeded" };
  }

  for (const solid of solids) {
    if (segmentIntersectsRect(anchorA.x, anchorA.y, anchorB.x, anchorB.y, solid)) {
      return { valid: false, distance: dist, reason: "obstructed" };
    }
  }

  return { valid: true, distance: dist, reason: null };
}

/**
 * Harpoon Anchor supporting five types: fixed, moving, temporary, crystal, reinforced.
 */
export class Anchor {
  constructor({
    x = 0,
    y = 0,
    type = ANCHOR_TYPES.FIXED,
    radius = 18,
    moveX = 0,
    moveY = 0,
    speed = 1.4,
    duration = 2.5,
    respawnTime = 3.0,
  } = {}) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = radius;

    this.moveX = moveX;
    this.moveY = moveY;
    this.speed = speed;
    this.time = 0;

    this.duration = duration;
    this.respawnTime = respawnTime;
    this.latched = false;
    this.collapseTimer = 0;
    this.broken = false;
    this.respawnTimer = 0;
    this.activated = false;
  }

  get tensionMultiplier() {
    return this.type === ANCHOR_TYPES.REINFORCED ? 1.6 : 1.0;
  }

  update(dt) {
    this.time += dt;

    if (this.type === ANCHOR_TYPES.MOVING) {
      const s = Math.sin(this.time * this.speed);
      this.x = this.baseX + this.moveX * s;
      this.y = this.baseY + this.moveY * s;
    }

    if (this.type === ANCHOR_TYPES.TEMPORARY) {
      if (this.broken) {
        this.respawnTimer -= dt;
        if (this.respawnTimer <= 0) {
          this.broken = false;
          this.collapseTimer = 0;
        }
      } else if (this.latched) {
        this.collapseTimer += dt;
        if (this.collapseTimer >= this.duration) {
          this.broken = true;
          this.latched = false;
          this.respawnTimer = this.respawnTime;
        }
      }
    }
  }

  render(ctx) {
    if (this.broken) return;

    ctx.save();
    if (this.type === ANCHOR_TYPES.CRYSTAL) {
      drawGlowOrb(ctx, this.x, this.y, 32, PALETTE.aetherCyan, this.activated ? 0.55 : 0.3);
      ctx.fillStyle = PALETTE.aetherCyan;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - 16);
      ctx.lineTo(this.x + 12, this.y);
      ctx.lineTo(this.x, this.y + 16);
      ctx.lineTo(this.x - 12, this.y);
      ctx.closePath();
      ctx.fill();
    } else {
      const outer = this.type === ANCHOR_TYPES.REINFORCED ? 22 : 16;
      drawBrassGear(ctx, this.x, this.y, outer, {
        teeth: this.type === ANCHOR_TYPES.REINFORCED ? 16 : 10,
        rotation: this.type === ANCHOR_TYPES.MOVING ? this.time * 0.8 : 0,
        fill: this.type === ANCHOR_TYPES.TEMPORARY ? PALETTE.emberCrimson : PALETTE.brassGold,
        drawRivets: false,
      });
    }

    ctx.strokeStyle = this.latched ? PALETTE.aetherCyan : PALETTE.cloudMist;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

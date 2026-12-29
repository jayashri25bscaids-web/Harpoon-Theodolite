/**
 * Fantasy-Steampunk Skyboard Theme
 * Palette and reusable Canvas 2D drawing helpers for brass gears, rivets, and glow effects.
 */

export const PALETTE = Object.freeze({
  skyDeep: "#101C35",
  skyCerulean: "#56B9E8",
  cloudMist: "#EAF5FF",
  brassGold: "#D8A64A",
  copperBronze: "#B66B45",
  aetherCyan: "#62E8FF",
  emberCrimson: "#FF5C68",
});

/**
 * Apply a radial/shadow glow around subsequent canvas draw calls.
 * Call `clearGlow(ctx)` when finished.
 */
export function applyGlow(ctx, color = PALETTE.aetherCyan, blur = 14) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

/**
 * Restore canvas state after `applyGlow`.
 */
export function clearGlow(ctx) {
  ctx.restore();
}

/**
 * Draw a glowing radial aura at (x, y).
 */
export function drawGlowOrb(ctx, x, y, radius, color = PALETTE.aetherCyan, alpha = 0.45) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw a metallic brass/copper rivet at (x, y).
 */
export function drawRivet(ctx, x, y, radius = 3.5, { highlight = PALETTE.cloudMist, base = PALETTE.brassGold, rim = PALETTE.copperBronze } = {}) {
  ctx.save();
  const grad = ctx.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.35,
    radius * 0.1,
    x,
    y,
    radius
  );
  grad.addColorStop(0, highlight);
  grad.addColorStop(0.45, base);
  grad.addColorStop(1, rim);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.skyDeep;
  ctx.lineWidth = Math.max(0.75, radius * 0.25);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a steampunk brass gear centered at (x, y).
 */
export function drawBrassGear(
  ctx,
  x,
  y,
  outerRadius,
  {
    teeth = 12,
    rotation = 0,
    innerRadius = outerRadius * 0.78,
    hubRadius = outerRadius * 0.28,
    fill = PALETTE.brassGold,
    stroke = PALETTE.copperBronze,
    drawRivets = true,
  } = {}
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const step = (Math.PI * 2) / teeth;
  const toothHalf = step * 0.24;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const angle = i * step;
    const a0 = angle - toothHalf;
    const a1 = angle + toothHalf;
    const a2 = angle + step * 0.5 - toothHalf * 0.5;
    const a3 = angle + step * 0.5 + toothHalf * 0.5;

    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * outerRadius, Math.sin(a0) * outerRadius);
    } else {
      ctx.lineTo(Math.cos(a0) * outerRadius, Math.sin(a0) * outerRadius);
    }
    ctx.lineTo(Math.cos(a1) * outerRadius, Math.sin(a1) * outerRadius);
    ctx.lineTo(Math.cos(a2) * innerRadius, Math.sin(a2) * innerRadius);
    ctx.lineTo(Math.cos(a3) * innerRadius, Math.sin(a3) * innerRadius);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(-outerRadius, -outerRadius, outerRadius, outerRadius);
  grad.addColorStop(0, PALETTE.cloudMist);
  grad.addColorStop(0.25, fill);
  grad.addColorStop(1, stroke);

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.skyDeep;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner cutout ring
  ctx.beginPath();
  ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.skyDeep;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (drawRivets && outerRadius >= 20) {
    const rivetRing = (innerRadius + hubRadius) * 0.5;
    const rivetCount = Math.min(6, Math.max(3, Math.floor(teeth / 2)));
    for (let i = 0; i < rivetCount; i++) {
      const a = (i * Math.PI * 2) / rivetCount;
      drawRivet(ctx, Math.cos(a) * rivetRing, Math.sin(a) * rivetRing, Math.max(2, outerRadius * 0.07));
    }
  }

  ctx.restore();
}

export const Theme = {
  PALETTE,
  applyGlow,
  clearGlow,
  drawGlowOrb,
  drawRivet,
  drawBrassGear,
};

export default Theme;

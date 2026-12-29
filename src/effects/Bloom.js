import { PALETTE } from "../ui/Theme.js";

/**
 * Additive laser and crystal bloom effect using 'lighter' composite blending.
 */
export function drawAdditiveBloom(ctx, x, y, radius, color = PALETTE.aetherCyan, intensity = 0.55) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = intensity;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

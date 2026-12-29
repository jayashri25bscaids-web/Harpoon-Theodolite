import { PALETTE, drawBrassGear, drawGlowOrb } from "./Theme.js";
import { formatTime } from "../levels/LevelData.js";

/**
 * Draw a procedural level thumbnail card.
 */
export function drawLevelThumbnail(ctx, level, rect, { hovered = false, time = 0 } = {}) {
  const { x, y, w, h } = rect;
  const locked = !level.unlocked;

  ctx.save();

  // Card background
  ctx.fillStyle = hovered && !locked ? "rgba(25, 54, 94, 0.95)" : "rgba(16, 28, 53, 0.9)";
  ctx.strokeStyle = locked
    ? "rgba(234, 245, 255, 0.25)"
    : hovered
      ? PALETTE.aetherCyan
      : PALETTE.brassGold;
  ctx.lineWidth = hovered && !locked ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Procedural preview window
  const prevX = x + 12;
  const prevY = y + 12;
  const prevW = w - 24;
  const prevH = 88;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(prevX, prevY, prevW, prevH, 6);
  ctx.clip();

  const sky = ctx.createLinearGradient(prevX, prevY, prevX, prevY + prevH);
  sky.addColorStop(0, PALETTE.skyDeep);
  sky.addColorStop(1, PALETTE.skyCerulean);
  ctx.fillStyle = sky;
  ctx.fillRect(prevX, prevY, prevW, prevH);

  // Seeded procedural islands & gear
  const offset = (level.seed % 5) * 14;
  drawGlowOrb(ctx, prevX + prevW * 0.72, prevY + 34, 42, PALETTE.aetherCyan, 0.3);
  drawBrassGear(ctx, prevX + 46 + offset * 0.4, prevY + 52, 22, {
    teeth: 10,
    rotation: locked ? 0 : time * 0.4,
    drawRivets: false,
  });

  ctx.fillStyle = PALETTE.copperBronze;
  ctx.beginPath();
  ctx.ellipse(prevX + prevW * 0.55, prevY + 68, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassGold;
  ctx.fillRect(prevX + prevW * 0.55 - 40, prevY + 58, 80, 5);
  ctx.restore();

  // Level number & difficulty badge
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillStyle = PALETTE.aetherCyan;
  ctx.fillText(`LVL ${level.number}`, x + 14, y + 118);

  ctx.textAlign = "right";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.fillStyle =
    level.difficulty === "Master"
      ? PALETTE.emberCrimson
      : level.difficulty === "Surveyor"
        ? PALETTE.brassGold
        : PALETTE.skyCerulean;
  ctx.fillText(level.difficulty.toUpperCase(), x + w - 14, y + 118);

  // Level name
  ctx.textAlign = "left";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillStyle = PALETTE.cloudMist;
  ctx.fillText(level.name, x + 14, y + 144);

  // Description (truncated to fit)
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = "rgba(234, 245, 255, 0.78)";
  ctx.fillText(level.description.slice(0, 40) + (level.description.length > 40 ? "..." : ""), x + 14, y + 168);

  // Stars & Best Time
  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = s < level.stars ? PALETTE.brassGold : "rgba(234, 245, 255, 0.2)";
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillText("★", x + 14 + s * 20, y + h - 18);
  }

  ctx.textAlign = "right";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillStyle = PALETTE.cloudMist;
  const timeText = level.bestTime !== null ? `BEST ${formatTime(level.bestTime)}` : "NEW";
  ctx.fillText(timeText, x + w - 14, y + h - 18);

  // Lock overlay
  if (locked) {
    ctx.fillStyle = "rgba(16, 28, 53, 0.68)";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("LOCKED", x + w * 0.5, y + h * 0.5);
  }

  ctx.restore();
}

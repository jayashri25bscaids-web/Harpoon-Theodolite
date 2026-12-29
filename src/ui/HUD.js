import { PALETTE } from "./Theme.js";
import { formatTime } from "../levels/LevelData.js";

/**
 * Non-intrusive steampunk skyboard HUD.
 */
export class HUD {
  constructor() {
    this.warningText = "";
    this.warningTimer = 0;
    this.hintText = "A/D Move • Space Jump • Mouse Aim & Click Harpoon • W/S Reel • Esc Pause";
    this._diffCache = {
      timeKey: -1,
      timeStr: "00:00.0",
      degKey: "",
      degStr: "0.0°",
      windKey: "",
      windStr: "0 kt →",
      visKey: -1,
      visStr: "92%",
    };
  }

  showWarning(text, duration = 2.0) {
    this.warningText = text;
    this.warningTimer = duration;
  }

  setHint(text) {
    this.hintText = text;
  }

  update(dt) {
    if (this.warningTimer > 0) {
      this.warningTimer = Math.max(0, this.warningTimer - dt);
      if (this.warningTimer === 0) this.warningText = "";
    }
  }

  render(
    ctx,
    {
      levelNumber = "01",
      levelName = "Aether Pier",
      objective = "Reach the Survey Beacon",
      progress = 0,
      elapsedTime = 0,
      stars = 3,
      theodoliteAngle = 0,
      tensionRatio = 0,
      isOverloaded = false,
      fogDensity = 0.08,
      windX = 0,
      showHints = true,
    } = {}
  ) {
    ctx.save();

    // Top-left: Level, Objective & Progress Bar
    ctx.fillStyle = "rgba(16, 28, 53, 0.72)";
    ctx.strokeStyle = "rgba(216, 166, 74, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(18, 16, 300, 74, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText(`LVL ${levelNumber} — ${levelName}`, 30, 34);

    ctx.font = "12px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText(objective, 30, 54);

    // Progress bar
    ctx.fillStyle = "rgba(234, 245, 255, 0.15)";
    ctx.fillRect(30, 68, 274, 8);
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.fillRect(30, 68, 274 * Math.max(0, Math.min(1, progress)), 8);

    // Top-center: Timer & Stars
    ctx.fillStyle = "rgba(16, 28, 53, 0.72)";
    ctx.beginPath();
    ctx.roundRect(540, 16, 200, 56, 8);
    ctx.fill();
    ctx.stroke();

    const timeKey = Math.floor(elapsedTime * 10);
    if (timeKey !== this._diffCache.timeKey) {
      this._diffCache.timeKey = timeKey;
      this._diffCache.timeStr = formatTime(elapsedTime);
    }

    ctx.textAlign = "center";
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText(this._diffCache.timeStr, 640, 35);

    ctx.font = "15px system-ui, sans-serif";
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < stars ? PALETTE.brassGold : "rgba(234, 245, 255, 0.2)";
      ctx.fillText("★", 616 + i * 24, 56);
    }

    // Top-right: Theodolite Angle, Wind Knots, Fog Visibility
    ctx.fillStyle = "rgba(16, 28, 53, 0.72)";
    ctx.beginPath();
    ctx.roundRect(962, 16, 300, 74, 8);
    ctx.fill();
    ctx.stroke();

    const degKey = Math.round((theodoliteAngle * 1800) / Math.PI);
    if (degKey !== this._diffCache.degKey) {
      this._diffCache.degKey = degKey;
      this._diffCache.degStr = `${(degKey / 10).toFixed(1)}°`;
    }
    const knots = Math.round(Math.abs(windX) * 0.25);
    const windDir = windX >= 0 ? "→" : "←";
    const windKey = `${knots}${windDir}`;
    if (windKey !== this._diffCache.windKey) {
      this._diffCache.windKey = windKey;
      this._diffCache.windStr = `${knots} kt ${windDir}`;
    }
    const visKey = Math.round((1 - fogDensity) * 100);
    if (visKey !== this._diffCache.visKey) {
      this._diffCache.visKey = visKey;
      this._diffCache.visStr = `${visKey}%`;
    }

    ctx.textAlign = "left";
    ctx.font = "bold 12px monospace";
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.fillText(`ANGLE: ${this._diffCache.degStr}`, 976, 34);
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText(`WIND: ${this._diffCache.windStr}`, 976, 54);
    ctx.fillText(`VISIBILITY: ${this._diffCache.visStr}`, 976, 74);

    // Bottom-left: Tension Meter
    ctx.fillStyle = "rgba(16, 28, 53, 0.72)";
    ctx.beginPath();
    ctx.roundRect(18, 654, 250, 48, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillStyle = isOverloaded ? PALETTE.emberCrimson : PALETTE.brassGold;
    ctx.fillText(isOverloaded ? "TENSION OVERLOAD!" : "CABLE TENSION", 30, 670);

    ctx.fillStyle = "rgba(234, 245, 255, 0.15)";
    ctx.fillRect(30, 682, 224, 10);
    ctx.fillStyle = isOverloaded ? PALETTE.emberCrimson : PALETTE.aetherCyan;
    ctx.fillRect(30, 682, 224 * Math.max(0, Math.min(1, tensionRatio)), 10);

    // Center Warning Banner
    if (this.warningText) {
      ctx.fillStyle = "rgba(255, 92, 104, 0.88)";
      ctx.beginPath();
      ctx.roundRect(440, 92, 400, 34, 6);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillText(this.warningText, 640, 109);
    }

    // Bottom-right: Contextual Hints & Quick Controls
    if (showHints && this.hintText) {
      ctx.fillStyle = "rgba(16, 28, 53, 0.68)";
      ctx.beginPath();
      ctx.roundRect(690, 666, 572, 36, 8);
      ctx.fill();
      ctx.textAlign = "right";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillStyle = "rgba(234, 245, 255, 0.85)";
      ctx.fillText(this.hintText, 1248, 684);
    }

    ctx.restore();
  }
}

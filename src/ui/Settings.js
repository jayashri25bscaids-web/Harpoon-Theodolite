import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { PALETTE, drawRivet } from "./Theme.js";

/**
 * Settings screen with persisted audio/display toggles.
 */
export class Settings {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.options = this.game.save
      ? { ...this.game.save.data.settings }
      : {
          screenShake: true,
          showHudHints: true,
          soundEnabled: true,
        };
    this.hoveredIndex = -1;
    this.backHovered = false;
    this.backBtn = { x: 520, y: 600, w: 240, h: 46 };
  }

  update(dt) {
    this.backdrop.update(dt);
    if (this.game.input.wasPressed(TRACKED_KEYS.PAUSE)) {
      this.game.state.transition(GAME_STATES.MENU);
      return;
    }

    const mx = this.game.input.mouse.screenX;
    const my = this.game.input.mouse.screenY;

    const rows = [
      { key: "soundEnabled", y: 260 },
      { key: "screenShake", y: 340 },
      { key: "showHudHints", y: 420 },
    ];

    this.hoveredIndex = -1;
    rows.forEach((row, idx) => {
      if (mx >= 360 && mx <= 920 && my >= row.y - 24 && my <= row.y + 24) {
        this.hoveredIndex = idx;
        if (this.game.input.wasMousePressed(0)) {
          this.options[row.key] = !this.options[row.key];
          if (this.game.save) {
            this.game.save.updateSettings(this.options);
          }
        }
      }
    });

    const b = this.backBtn;
    this.backHovered = mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
    if (this.backHovered && this.game.input.wasMousePressed(0)) {
      this.game.state.transition(GAME_STATES.MENU);
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    ctx.save();
    ctx.fillStyle = "rgba(16, 28, 53, 0.88)";
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(260, 110, 760, 440, 12);
    ctx.fill();
    ctx.stroke();

    drawRivet(ctx, 280, 130, 5);
    drawRivet(ctx, 1000, 130, 5);
    drawRivet(ctx, 280, 530, 5);
    drawRivet(ctx, 1000, 530, 5);

    ctx.textAlign = "center";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("SETTINGS", 640, 170);

    const rows = [
      { label: "Aether Audio", key: "soundEnabled", y: 260 },
      { label: "Camera Screen Shake", key: "screenShake", y: 340 },
      { label: "HUD Control Hints", key: "showHudHints", y: 420 },
    ];

    rows.forEach((row, idx) => {
      const hovered = idx === this.hoveredIndex;
      const enabled = this.options[row.key];
      ctx.fillStyle = hovered ? "rgba(86, 185, 232, 0.18)" : "rgba(255, 255, 255, 0.04)";
      ctx.beginPath();
      ctx.roundRect(360, row.y - 24, 560, 48, 8);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillText(row.label, 390, row.y);

      ctx.textAlign = "right";
      ctx.fillStyle = enabled ? PALETTE.aetherCyan : PALETTE.emberCrimson;
      ctx.fillText(enabled ? "ON" : "OFF", 890, row.y);
    });

    const b = this.backBtn;
    ctx.fillStyle = this.backHovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = this.backHovered ? PALETTE.aetherCyan : PALETTE.brassGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("BACK TO MENU", b.x + b.w * 0.5, b.y + b.h * 0.5);
    ctx.restore();
  }
}

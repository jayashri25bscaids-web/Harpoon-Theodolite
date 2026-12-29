import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { PALETTE, drawRivet } from "./Theme.js";

/**
 * Tutorial / Help screen showing controls and expedition basics.
 */
export class Tutorial {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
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
    const b = this.backBtn;
    this.backHovered = mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
    if (this.backHovered && this.game.input.wasMousePressed(0)) {
      this.game.state.transition(GAME_STATES.MENU);
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    ctx.save();
    // Panel
    ctx.fillStyle = "rgba(16, 28, 53, 0.88)";
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(220, 90, 840, 480, 12);
    ctx.fill();
    ctx.stroke();

    drawRivet(ctx, 240, 110, 5);
    drawRivet(ctx, 1040, 110, 5);
    drawRivet(ctx, 240, 550, 5);
    drawRivet(ctx, 1040, 550, 5);

    ctx.textAlign = "center";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("EXPEDITION TUTORIAL", 640, 150);

    const lines = [
      ["A / D or ← / →", "Move across sky-island decks"],
      ["SPACE / W / S or ↑ / ↓", "Jump or reel cable in / out"],
      ["Q / E", "Rotate theodolite survey lens"],
      ["MOUSE AIM + CLICK", "Aim and fire aether harpoon"],
      ["F / G / R", "Interact, grapple-boost, or reset"],
      ["ESC / M / H", "Pause, map, or toggle help"],
    ];

    ctx.textAlign = "left";
    ctx.font = "bold 18px system-ui, sans-serif";
    lines.forEach(([key, desc], idx) => {
      const y = 225 + idx * 50;
      ctx.fillStyle = PALETTE.aetherCyan;
      ctx.fillText(key, 300, y);
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillText(desc, 540, y);
    });

    // Back button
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

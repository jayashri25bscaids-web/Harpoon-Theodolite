import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { PALETTE, drawRivet } from "./Theme.js";

/**
 * Credits screen.
 */
export class Credits {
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
    ctx.fillStyle = "rgba(16, 28, 53, 0.88)";
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(280, 120, 720, 420, 12);
    ctx.fill();
    ctx.stroke();

    drawRivet(ctx, 300, 140, 5);
    drawRivet(ctx, 980, 140, 5);
    drawRivet(ctx, 300, 520, 5);
    drawRivet(ctx, 980, 520, 5);

    ctx.textAlign = "center";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("CREDITS", 640, 185);

    ctx.font = "20px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.fillText("HARPOON THEODOLITE", 640, 250);

    ctx.font = "18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("Design, Engine & Skyboard Art", 640, 310);
    ctx.fillText("Built with HTML5 Canvas & Vanilla ES Modules", 640, 355);
    ctx.fillText("Thank you for surveying the skies!", 640, 420);

    const b = this.backBtn;
    ctx.fillStyle = this.backHovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = this.backHovered ? PALETTE.aetherCyan : PALETTE.brassGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textBaseline = "middle";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("BACK TO MENU", b.x + b.w * 0.5, b.y + b.h * 0.5);
    ctx.restore();
  }
}

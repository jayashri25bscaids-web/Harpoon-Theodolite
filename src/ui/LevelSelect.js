import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { LEVELS } from "../levels/LevelData.js";
import { drawLevelThumbnail } from "./LevelThumbnail.js";
import { PALETTE } from "./Theme.js";

/**
 * Level Selection screen with procedural level thumbnail cards and replay support.
 */
export class LevelSelect {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.time = 0;
    this.hoveredIndex = -1;
    this.backHovered = false;
    this.backBtn = { x: 520, y: 630, w: 240, h: 46 };
  }

  _getCardRect(index) {
    const cols = 3;
    const cardW = 320;
    const cardH = 210;
    const gapX = 32;
    const gapY = 24;
    const startX = (1280 - (cols * cardW + (cols - 1) * gapX)) * 0.5;
    const startY = 120;

    const col = index % cols;
    const row = Math.floor(index / cols);
    return {
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH,
    };
  }

  update(dt) {
    this.time += dt;
    this.backdrop.update(dt);

    if (this.game.input.wasPressed(TRACKED_KEYS.PAUSE)) {
      this.game.state.transition(GAME_STATES.MENU);
      return;
    }

    const mx = this.game.input.mouse.screenX;
    const my = this.game.input.mouse.screenY;

    this.hoveredIndex = -1;
    for (let i = 0; i < LEVELS.length; i++) {
      const r = this._getCardRect(i);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
        this.hoveredIndex = i;
        if (this.game.input.wasMousePressed(0) && LEVELS[i].unlocked) {
          this.game.state.transition(GAME_STATES.PLAYING, { levelId: LEVELS[i].id, replay: LEVELS[i].stars > 0 });
        }
        break;
      }
    }

    const b = this.backBtn;
    this.backHovered = mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
    if (this.backHovered && this.game.input.wasMousePressed(0)) {
      this.game.state.transition(GAME_STATES.MENU);
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("SELECT EXPEDITION", 640, 65);

    for (let i = 0; i < LEVELS.length; i++) {
      drawLevelThumbnail(ctx, LEVELS[i], this._getCardRect(i), {
        hovered: i === this.hoveredIndex,
        time: this.time,
      });
    }

    const b = this.backBtn;
    ctx.fillStyle = this.backHovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = this.backHovered ? PALETTE.aetherCyan : PALETTE.brassGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("BACK TO MENU", b.x + b.w * 0.5, b.y + b.h * 0.5);
    ctx.restore();
  }
}

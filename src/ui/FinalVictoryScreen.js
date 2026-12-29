import { GAME_STATES } from "../game/GameState.js";
import { PALETTE, drawGlowOrb, drawRivet } from "./Theme.js";

/**
 * Final Victory Screen celebrating expedition completion.
 */
export class FinalVictoryScreen {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.summary = { totalScore: 0, totalStars: 0, maxStars: 15 };
    this.menuHovered = false;
    this.menuBtn = { x: 520, y: 560, w: 240, h: 48 };
  }

  enter(_prev, payload) {
    if (payload) {
      this.summary = { ...this.summary, ...payload };
    } else if (this.game.save) {
      const stages = Object.values(this.game.save.data.completedStages);
      const totalStars = stages.reduce((acc, s) => acc + (s.stars || 0), 0);
      this.summary.totalScore = this.game.save.data.totalScore;
      this.summary.totalStars = totalStars;
    }
  }

  update(dt) {
    this.backdrop.update(dt);
    const mx = this.game.input.mouse.screenX;
    const my = this.game.input.mouse.screenY;
    const b = this.menuBtn;
    this.menuHovered = mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
    if (this.menuHovered && this.game.input.wasMousePressed(0)) {
      this.game.state.transition(GAME_STATES.MENU);
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);
    drawGlowOrb(ctx, 640, 260, 260, PALETTE.aetherCyan, 0.22);

    ctx.save();
    ctx.fillStyle = "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(280, 110, 720, 410, 12);
    ctx.fill();
    ctx.stroke();

    drawRivet(ctx, 300, 130, 5);
    drawRivet(ctx, 980, 130, 5);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 40px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("EXPEDITION COMPLETE!", 640, 180);

    ctx.font = "20px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("All sky-islands charted and beacons aligned.", 640, 240);

    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.fillText(`STARS: ${this.summary.totalStars} / ${this.summary.maxStars}`, 640, 320);
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText(`GRAND SCORE: ${this.summary.totalScore}`, 640, 375);

    const b = this.menuBtn;
    ctx.fillStyle = this.menuHovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = this.menuHovered ? PALETTE.aetherCyan : PALETTE.brassGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("MAIN MENU", b.x + b.w * 0.5, b.y + b.h * 0.5);
    ctx.restore();
  }
}

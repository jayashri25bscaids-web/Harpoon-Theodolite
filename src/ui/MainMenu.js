import { GAME_STATES } from "../game/GameState.js";
import { PALETTE, drawBrassGear, drawGlowOrb } from "./Theme.js";

/**
 * Animated Main Menu with Play, Level Select, Tutorial, Settings, and Credits transitions.
 */
export class MainMenu {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.time = 0;
    this.hoveredIndex = -1;
    this.buttons = [
      { label: "PLAY", state: GAME_STATES.PLAYING },
      { label: "LEVEL SELECT", state: GAME_STATES.LEVEL_SELECTION },
      { label: "TUTORIAL", state: GAME_STATES.TUTORIAL },
      { label: "SETTINGS", state: GAME_STATES.SETTINGS },
      { label: "CREDITS", state: GAME_STATES.CREDITS },
    ];
  }

  enter() {
    this.hoveredIndex = -1;
  }

  update(dt) {
    this.time += dt;
    this.backdrop.update(dt);

    const mx = this.game.input.mouse.screenX;
    const my = this.game.input.mouse.screenY;
    this.hoveredIndex = -1;

    const startY = 300;
    const btnW = 280;
    const btnH = 48;
    const gap = 16;
    const btnX = (1280 - btnW) * 0.5;

    for (let i = 0; i < this.buttons.length; i++) {
      const btnY = startY + i * (btnH + gap);
      if (mx >= btnX && mx <= btnX + btnW && my >= btnY && my <= btnY + btnH) {
        this.hoveredIndex = i;
        if (this.game.input.wasMousePressed(0)) {
          this.game.state.transition(this.buttons[i].state);
        }
        break;
      }
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    // Decorative rotating gears behind title
    drawBrassGear(ctx, 410, 150, 54, { teeth: 14, rotation: this.time * 0.35 });
    drawBrassGear(ctx, 870, 150, 54, { teeth: 14, rotation: -this.time * 0.35 });

    // Title
    drawGlowOrb(ctx, 640, 150, 180, PALETTE.aetherCyan, 0.18);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 54px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("HARPOON THEODOLITE", 640, 145);

    ctx.font = "18px system-ui, sans-serif";
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.fillText("SKYBOARD SURVEY & AETHER EXPEDITION", 640, 195);

    // Buttons
    const startY = 300;
    const btnW = 280;
    const btnH = 48;
    const gap = 16;
    const btnX = (1280 - btnW) * 0.5;

    for (let i = 0; i < this.buttons.length; i++) {
      const btnY = startY + i * (btnH + gap);
      const hovered = i === this.hoveredIndex;

      ctx.fillStyle = hovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.85)";
      ctx.strokeStyle = hovered ? PALETTE.aetherCyan : PALETTE.brassGold;
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnW, btnH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillStyle = hovered ? PALETTE.cloudMist : PALETTE.brassGold;
      ctx.fillText(this.buttons[i].label, 640, btnY + btnH * 0.5);
    }
    ctx.restore();
  }
}

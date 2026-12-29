import { GAME_STATES } from "../game/GameState.js";
import { PALETTE, drawRivet } from "./Theme.js";

/**
 * Victory Screen displaying 1-3 stars and detailed score breakdown.
 */
export class VictoryScreen {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.result = {
      levelId: 1,
      stars: 3,
      totalScore: 1200,
      breakdown: { accuracy: 300, efficiency: 250, noSnap: 250, speed: 280, crystals: 120 },
    };
    this.hoveredIndex = -1;
    this.buttons = [
      { label: "NEXT LEVEL", action: "next" },
      { label: "REPLAY", action: "replay" },
      { label: "MENU", action: "menu" },
    ];
  }

  enter(_prev, payload) {
    if (payload) {
      this.result = { ...this.result, ...payload };
    }
    this.hoveredIndex = -1;
  }

  update(dt) {
    this.backdrop.update(dt);
    const mx = this.game.input.mouse.screenX;
    const my = this.game.input.mouse.screenY;

    this.hoveredIndex = -1;
    for (let i = 0; i < this.buttons.length; i++) {
      const bx = 310 + i * 230;
      const by = 560;
      if (mx >= bx && mx <= bx + 200 && my >= by && my <= by + 46) {
        this.hoveredIndex = i;
        if (this.game.input.wasMousePressed(0)) {
          const act = this.buttons[i].action;
          if (act === "next") {
            this.game.state.transition(GAME_STATES.PLAYING, { levelId: (this.result.levelId || 1) + 1 });
          } else if (act === "replay") {
            this.game.state.transition(GAME_STATES.PLAYING, { levelId: this.result.levelId || 1, replay: true });
          } else {
            this.game.state.transition(GAME_STATES.MENU);
          }
        }
        break;
      }
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    ctx.save();
    ctx.fillStyle = "rgba(16, 28, 53, 0.9)";
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(280, 90, 720, 440, 12);
    ctx.fill();
    ctx.stroke();

    drawRivet(ctx, 300, 110, 5);
    drawRivet(ctx, 980, 110, 5);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("SURVEY COMPLETE", 640, 145);

    // Stars
    ctx.font = "38px system-ui, sans-serif";
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < this.result.stars ? PALETTE.brassGold : "rgba(234, 245, 255, 0.2)";
      ctx.fillText("★", 580 + i * 60, 200);
    }

    // Score Breakdown
    const b = this.result.breakdown || {};
    const rows = [
      ["Accuracy", b.accuracy ?? 0],
      ["Efficiency", b.efficiency ?? 0],
      ["No-Snap Bonus", b.noSnap ?? 0],
      ["Speed Bonus", b.speed ?? 0],
      ["Crystals", b.crystals ?? 0],
    ];

    ctx.font = "18px system-ui, sans-serif";
    rows.forEach(([label, val], idx) => {
      const y = 265 + idx * 38;
      ctx.textAlign = "left";
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillText(label, 390, y);
      ctx.textAlign = "right";
      ctx.fillStyle = PALETTE.aetherCyan;
      ctx.fillText(`+${val}`, 890, y);
    });

    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillText("TOTAL SCORE", 390, 475);
    ctx.textAlign = "right";
    ctx.fillText(String(this.result.totalScore ?? 0), 890, 475);

    // Buttons
    for (let i = 0; i < this.buttons.length; i++) {
      const bx = 310 + i * 230;
      const by = 560;
      const hovered = i === this.hoveredIndex;
      ctx.fillStyle = hovered ? PALETTE.copperBronze : "rgba(16, 28, 53, 0.9)";
      ctx.strokeStyle = hovered ? PALETTE.aetherCyan : PALETTE.brassGold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 200, 46, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillStyle = PALETTE.cloudMist;
      ctx.fillText(this.buttons[i].label, bx + 100, by + 23);
    }

    ctx.restore();
  }
}

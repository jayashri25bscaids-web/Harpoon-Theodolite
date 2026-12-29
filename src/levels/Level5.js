import { BaseLevel } from "./BaseLevel.js";
import { CollisionManager } from "../game/CollisionManager.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Tether } from "../entities/Tether.js";
import { Winch } from "../entities/Winch.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { PALETTE } from "../ui/index.js";

/**
 * Level 05: "Cinder Foundry" — disappearing platforms, expiring anchors,
 * tether limits, checkpoints, and ordered stages.
 */
export class Level5 extends BaseLevel {
  constructor(game, backdrop) {
    super(game, backdrop, {
      id: 5,
      number: "05",
      name: "Cinder Foundry",
      objective: "Advance through ordered stages & checkpoints",
      parTime: 80,
      maxTension: 1950,
    });
  }

  setupStage() {
    this.tether = new Tether({ maxTension: 1950, maxLength: 380 });
    this.winch = new Winch(this.tether);

    this.player = new Player(80, 440);
    this.player.setCheckpoint(80, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    this.disappearingPlatforms = [
      { x: 270, y: 480, w: 120, h: 20, period: 3.4, phase: 0, solid: true },
      { x: 740, y: 440, w: 120, h: 20, period: 3.4, phase: 1.7, solid: true },
    ];

    this.world = {
      platforms: [
        { x: 20, y: 500, w: 200, h: 36 },
        { x: 470, y: 460, w: 190, h: 32 },
        { x: 960, y: 410, w: 260, h: 36 },
      ],
      movingPlatforms: [],
      laserBridges: [],
      hazards: [{ x: 380, y: 660, w: 500, h: 30 }],
      crystals: [
        { x: 320, y: 430, w: 22, h: 28, collected: false },
        { x: 560, y: 410, w: 22, h: 28, collected: false },
        { x: 790, y: 390, w: 22, h: 28, collected: false },
      ],
    };

    this.checkpoints = [{ x: 540, y: 410, w: 24, h: 50, reached: false }];

    this.anchors = [
      new Anchor({ x: 330, y: 310, type: ANCHOR_TYPES.TEMPORARY, duration: 2.0 }),
      new Anchor({ x: 640, y: 290, type: ANCHOR_TYPES.TEMPORARY, duration: 2.0 }),
      new Anchor({ x: 890, y: 270, type: ANCHOR_TYPES.REINFORCED }),
    ];

    this.beacon = { x: 1150, y: 354, w: 40, h: 56 };
    this.hud.setHint("Tether limited to 380m! Reach the mid-stage checkpoint before Stage 2.");
  }

  updateStage() {
    // Update disappearing platforms
    this.world.laserBridges = this.disappearingPlatforms.map((dp) => {
      const t = ((this.elapsedTime + dp.phase) % dp.period) / dp.period;
      dp.solid = t < 0.65;
      return { ...dp, active: dp.solid, render: () => {}, update: () => {} };
    });

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (!cp.reached && CollisionManager.overlaps(this.player, cp)) {
        cp.reached = true;
        this.player.setCheckpoint(cp.x, cp.y - 10);
        if (this.game.audio) this.game.audio.playSfx("checkpoint");
        this.hud.showWarning("CHECKPOINT REACHED — Stage 2", 1.8);
      }
    }
  }

  render(ctx) {
    super.render(ctx);
    ctx.save();
    for (const dp of this.disappearingPlatforms) {
      ctx.globalAlpha = dp.solid ? 1 : 0.22;
      ctx.fillStyle = PALETTE.emberCrimson;
      ctx.fillRect(dp.x, dp.y, dp.w, dp.h);
    }
    ctx.globalAlpha = 1;
    for (const cp of this.checkpoints) {
      ctx.fillStyle = cp.reached ? PALETTE.aetherCyan : PALETTE.brassGold;
      ctx.fillRect(cp.x, cp.y, 6, cp.h);
    }
    ctx.restore();
  }
}

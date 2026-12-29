import { BaseLevel } from "./BaseLevel.js";
import { GAME_STATES } from "../game/GameState.js";
import { CollisionManager } from "../game/CollisionManager.js";
import { evaluateLevelScore } from "../game/ScoreEvaluator.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { LaserViaduct } from "../entities/LaserViaduct.js";

/**
 * Level 06: "Crown of Aether" — unites all mechanics to ignite the final Sky Whale Beacon.
 */
export class Level6 extends BaseLevel {
  constructor(game, backdrop) {
    super(game, backdrop, {
      id: 6,
      number: "06",
      name: "Crown of Aether",
      objective: "Ignite the Final Sky Whale Beacon",
      parTime: 90,
      maxTension: 2200,
    });
  }

  setupStage() {
    this.weather.baseWind = 55;
    this.weather.gustAmplitude = 110;
    this.weather.setFog(0.16);

    this.player = new Player(80, 440);
    this.player.setCheckpoint(80, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    this.world = {
      platforms: [
        { x: 20, y: 500, w: 200, h: 36 },
        { x: 1030, y: 380, w: 220, h: 36 },
      ],
      movingPlatforms: [
        { x: 320, y: 470, w: 140, h: 20, baseX: 320, rangeX: 80, speed: 1.2, dx: 0, dy: 0, isMovingPlatform: true },
      ],
      laserBridges: [
        new LaserViaduct({ x: 560, y: 430, w: 200, h: 12, pulsePeriod: 3.0, dutyCycle: 0.65 }),
        new LaserViaduct({ x: 810, y: 400, w: 190, h: 12, pulsePeriod: 2.6, dutyCycle: 0.65 }),
      ],
      hazards: [],
      crystals: [
        { x: 380, y: 415, w: 22, h: 28, collected: false },
        { x: 650, y: 380, w: 22, h: 28, collected: false },
        { x: 900, y: 350, w: 22, h: 28, collected: false },
      ],
    };

    this.anchors = [
      new Anchor({ x: 340, y: 290, type: ANCHOR_TYPES.MOVING, moveX: 50, speed: 1.1 }),
      new Anchor({ x: 600, y: 270, type: ANCHOR_TYPES.TEMPORARY, duration: 2.5 }),
      new Anchor({ x: 880, y: 250, type: ANCHOR_TYPES.REINFORCED }),
    ];

    this.beacon = { x: 1140, y: 324, w: 40, h: 56 };
    this.hud.setHint("Final Ascent: Unite all skills to ignite the Sky Whale Beacon!");
  }

  updateStage() {
    for (const mp of this.world.movingPlatforms) {
      const prevX = mp.x;
      mp.x = mp.baseX + Math.sin(this.elapsedTime * mp.speed) * mp.rangeX;
      mp.dx = mp.x - prevX;
      mp.dy = 0;
    }

    // Override final beacon arrival to trigger FINAL_VICTORY
    if (CollisionManager.overlaps(this.player, this.beacon)) {
      this.player.triggerVictory();
      if (this.game.audio) this.game.audio.playSfx("victory");

      const result = evaluateLevelScore({
        elapsedTime: this.elapsedTime,
        parTime: this.config.parTime,
        shotsFired: Math.max(1, this.shotsFired),
        shotsHit: Math.max(1, this.shotsHit),
        snaps: this.snaps,
        crystalsCollected: this.crystalsCollected,
        totalCrystals: this.world.crystals.length,
      });

      if (this.game.save) {
        this.game.save.recordStageCompletion(6, {
          stars: result.stars,
          time: this.elapsedTime,
          score: result.totalScore,
        });
      }

      this.game.state.transition(GAME_STATES.FINAL_VICTORY);
    }
  }
}

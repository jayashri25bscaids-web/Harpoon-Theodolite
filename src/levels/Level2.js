import { BaseLevel } from "./BaseLevel.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { LaserViaduct } from "../entities/LaserViaduct.js";

/**
 * Level 02: "The Challenge" — progressive drifting fog, multi-node viaducts,
 * and active cable snapping.
 */
export class Level2 extends BaseLevel {
  constructor(game, backdrop) {
    super(game, backdrop, {
      id: 2,
      number: "02",
      name: "The Challenge",
      objective: "Cross multi-node viaducts through drifting fog",
      parTime: 65,
      maxTension: 2100,
    });
  }

  setupStage() {
    this.player = new Player(90, 440);
    this.player.setCheckpoint(90, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    this.world = {
      platforms: [
        { x: 30, y: 500, w: 220, h: 36 },
        { x: 470, y: 460, w: 160, h: 32 },
        { x: 840, y: 420, w: 150, h: 32 },
        { x: 1080, y: 400, w: 170, h: 36 },
      ],
      movingPlatforms: [],
      laserBridges: [
        new LaserViaduct({ x: 250, y: 480, w: 220, h: 12, pulsePeriod: 3.2, dutyCycle: 0.65 }),
        new LaserViaduct({ x: 630, y: 440, w: 210, h: 12, pulsePeriod: 2.8, dutyCycle: 0.6 }),
      ],
      hazards: [],
      crystals: [
        { x: 350, y: 430, w: 22, h: 28, collected: false },
        { x: 720, y: 390, w: 22, h: 28, collected: false },
        { x: 910, y: 370, w: 22, h: 28, collected: false },
      ],
    };

    this.anchors = [
      new Anchor({ x: 340, y: 300, type: ANCHOR_TYPES.FIXED }),
      new Anchor({ x: 560, y: 280, type: ANCHOR_TYPES.CRYSTAL }),
      new Anchor({ x: 740, y: 270, type: ANCHOR_TYPES.TEMPORARY, duration: 2.4 }),
      new Anchor({ x: 960, y: 260, type: ANCHOR_TYPES.REINFORCED }),
    ];

    this.beacon = { x: 1160, y: 344, w: 40, h: 56 };
    this.hud.setHint("Watch cable tension! Fog thickens and thins across the viaducts.");
  }

  updateStage() {
    // Progressive drifting fog
    const fogWave = 0.14 + (Math.sin(this.elapsedTime * 0.45) * 0.5 + 0.5) * 0.28;
    this.weather.setFog(fogWave);
  }
}

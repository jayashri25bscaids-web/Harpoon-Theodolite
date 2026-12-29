import { BaseLevel } from "./BaseLevel.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { LaserViaduct } from "../entities/LaserViaduct.js";

/**
 * Level 03: "Stormwind Crossing" — directional wind gusts and moving platforms.
 */
export class Level3 extends BaseLevel {
  constructor(game, backdrop) {
    super(game, backdrop, {
      id: 3,
      number: "03",
      name: "Stormwind Crossing",
      objective: "Ride moving sky-barges against storm gusts",
      parTime: 70,
      maxTension: 2300,
    });
  }

  setupStage() {
    this.weather.baseWind = -90;
    this.weather.gustAmplitude = 140;
    this.weather.setFog(0.12);

    this.player = new Player(90, 440);
    this.player.setCheckpoint(90, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    this.world = {
      platforms: [
        { x: 30, y: 500, w: 200, h: 36 },
        { x: 1050, y: 410, w: 200, h: 36 },
      ],
      movingPlatforms: [
        { x: 320, y: 470, w: 140, h: 20, baseX: 320, baseY: 470, rangeX: 90, speed: 1.3, dx: 0, dy: 0, isMovingPlatform: true },
        { x: 660, y: 430, w: 140, h: 20, baseX: 660, baseY: 430, rangeX: 110, speed: -1.1, dx: 0, dy: 0, isMovingPlatform: true },
      ],
      laserBridges: [
        new LaserViaduct({ x: 860, y: 420, w: 190, h: 12, pulsePeriod: 3.0, dutyCycle: 0.7 }),
      ],
      hazards: [],
      crystals: [
        { x: 380, y: 415, w: 22, h: 28, collected: false },
        { x: 720, y: 375, w: 22, h: 28, collected: false },
        { x: 940, y: 370, w: 22, h: 28, collected: false },
      ],
    };

    this.anchors = [
      new Anchor({ x: 360, y: 290, type: ANCHOR_TYPES.MOVING, moveX: 60, speed: 1.2 }),
      new Anchor({ x: 650, y: 270, type: ANCHOR_TYPES.REINFORCED }),
      new Anchor({ x: 910, y: 260, type: ANCHOR_TYPES.CRYSTAL }),
    ];

    this.beacon = { x: 1140, y: 354, w: 40, h: 56 };
    this.hud.setHint("Compensate for storm gusts! Ride the moving platforms across the chasm.");
  }

  updateStage() {
    for (const mp of this.world.movingPlatforms) {
      const prevX = mp.x;
      mp.x = mp.baseX + Math.sin(this.elapsedTime * mp.speed) * mp.rangeX;
      mp.dx = mp.x - prevX;
      mp.dy = 0;
    }
  }
}

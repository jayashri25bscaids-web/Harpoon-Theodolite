import { BaseLevel } from "./BaseLevel.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { LaserViaduct } from "../entities/LaserViaduct.js";
import { ReflectiveCrystal } from "../entities/ReflectiveCrystal.js";
import { PALETTE, applyGlow, clearGlow, drawGlowOrb } from "../ui/index.js";

/**
 * Level 04: "Sunken Astrolabe" — aligning the C1-C2-C3-Core optical chain
 * awakens dormant crystal bridges.
 */
export class Level4 extends BaseLevel {
  constructor(game, backdrop) {
    super(game, backdrop, {
      id: 4,
      number: "04",
      name: "Sunken Astrolabe",
      objective: "Align C1-C2-C3-Core optical chain to awaken bridges",
      parTime: 75,
      maxTension: 2200,
    });
  }

  setupStage() {
    this.player = new Player(80, 440);
    this.player.setCheckpoint(80, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    this.world = {
      platforms: [
        { x: 20, y: 500, w: 300, h: 36 },
        { x: 520, y: 460, w: 180, h: 32 },
        { x: 960, y: 420, w: 280, h: 36 },
      ],
      movingPlatforms: [],
      laserBridges: [
        new LaserViaduct({ x: 320, y: 480, w: 200, h: 12, alwaysOn: false, dutyCycle: 0 }),
        new LaserViaduct({ x: 700, y: 440, w: 260, h: 12, alwaysOn: false, dutyCycle: 0 }),
      ],
      hazards: [],
      crystals: [
        { x: 410, y: 430, w: 22, h: 28, collected: false },
        { x: 820, y: 390, w: 22, h: 28, collected: false },
        { x: 1020, y: 370, w: 22, h: 28, collected: false },
      ],
    };

    this.anchors = [
      new Anchor({ x: 280, y: 320, type: ANCHOR_TYPES.FIXED }),
      new Anchor({ x: 610, y: 300, type: ANCHOR_TYPES.CRYSTAL }),
      new Anchor({ x: 940, y: 290, type: ANCHOR_TYPES.REINFORCED }),
    ];

    this.emitter = { x: 120, y: 220, dirX: 1, dirY: 0 };
    this.opticalCrystals = [
      new ReflectiveCrystal({ x: 340, y: 220, angleDeg: 135, label: "C1" }),
      new ReflectiveCrystal({ x: 340, y: 350, angleDeg: -45, label: "C2" }),
      new ReflectiveCrystal({ x: 620, y: 350, angleDeg: 120, label: "C3" }),
    ];
    this.core = { x: 620, y: 200, radius: 24, awakened: false };
    this.beamSegments = [];

    this.beacon = { x: 1160, y: 364, w: 40, h: 56 };
    this.hud.setHint("Click C1/C2/C3 (or press F nearby) to rotate crystals in 15° steps and align the Core!");
    this._traceOpticalChain();
  }

  _traceOpticalChain() {
    this.beamSegments = [];
    for (const c of this.opticalCrystals) c.lit = false;
    this.core.awakened = false;

    let ox = this.emitter.x;
    let oy = this.emitter.y;
    let dx = this.emitter.dirX;
    let dy = this.emitter.dirY;

    for (const crystal of this.opticalCrystals) {
      const toX = crystal.x - ox;
      const toY = crystal.y - oy;
      const dist = Math.hypot(toX, toY);
      const dot = (toX / dist) * dx + (toY / dist) * dy;
      if (dot > 0.96) {
        crystal.lit = true;
        this.beamSegments.push({ x1: ox, y1: oy, x2: crystal.x, y2: crystal.y });
        const refl = crystal.reflectRay(dx, dy);
        ox = crystal.x;
        oy = crystal.y;
        dx = refl.x;
        dy = refl.y;
      } else {
        this.beamSegments.push({ x1: ox, y1: oy, x2: ox + dx * 220, y2: oy + dy * 220 });
        return;
      }
    }

    // Check Core alignment
    const toCoreX = this.core.x - ox;
    const toCoreY = this.core.y - oy;
    const coreDist = Math.hypot(toCoreX, toCoreY);
    if ((toCoreX / coreDist) * dx + (toCoreY / coreDist) * dy > 0.96) {
      this.core.awakened = true;
      this.beamSegments.push({ x1: ox, y1: oy, x2: this.core.x, y2: this.core.y });
      for (const b of this.world.laserBridges) {
        b.alwaysOn = true;
        b.active = true;
      }
    } else {
      this.beamSegments.push({ x1: ox, y1: oy, x2: ox + dx * 220, y2: oy + dy * 220 });
    }
  }

  updateStage() {
    // Allow clicking directly on C1/C2/C3 to rotate by 15°
    if (this.game.input.wasMousePressed(0)) {
      const mx = this.game.input.mouse.worldX;
      const my = this.game.input.mouse.worldY;
      for (const c of this.opticalCrystals) {
        if (Math.hypot(c.x - mx, c.y - my) <= 34) {
          c.rotateStep(1);
          if (this.game.audio) this.game.audio.playSfx("laserActivate");
          this._traceOpticalChain();
          return;
        }
      }
    }

    // Or press F near a crystal to rotate it by 15°
    if (this.game.input.wasPressed(TRACKED_KEYS.ACTION_F)) {
      const px = this.player.x + this.player.w * 0.5;
      const py = this.player.y + this.player.h * 0.5;
      let nearest = null;
      let bestDist = 280;
      for (const c of this.opticalCrystals) {
        const d = Math.hypot(c.x - px, c.y - py);
        if (d < bestDist) {
          bestDist = d;
          nearest = c;
        }
      }
      if (nearest) {
        nearest.rotateStep(1);
        if (this.game.audio) this.game.audio.playSfx("laserActivate");
        this._traceOpticalChain();
      }
    }
  }

  render(ctx) {
    super.render(ctx);

    ctx.save();
    applyGlow(ctx, PALETTE.aetherCyan, 12);
    ctx.strokeStyle = PALETTE.aetherCyan;
    ctx.lineWidth = 3;
    for (const seg of this.beamSegments) {
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    clearGlow(ctx);

    for (const c of this.opticalCrystals) c.render(ctx);

    drawGlowOrb(ctx, this.core.x, this.core.y, 34, this.core.awakened ? PALETTE.aetherCyan : PALETTE.brassGold, 0.45);
    ctx.fillStyle = this.core.awakened ? PALETTE.aetherCyan : PALETTE.copperBronze;
    ctx.beginPath();
    ctx.arc(this.core.x, this.core.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

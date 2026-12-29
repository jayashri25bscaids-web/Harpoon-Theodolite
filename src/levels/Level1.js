import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { PhysicsEngine } from "../game/PhysicsEngine.js";
import { CollisionManager } from "../game/CollisionManager.js";
import { evaluateLevelScore } from "../game/ScoreEvaluator.js";
import { Player } from "../entities/Player.js";
import { Theodolite } from "../entities/Theodolite.js";
import { Tether, TETHER_STATES } from "../entities/Tether.js";
import { Winch } from "../entities/Winch.js";
import { Anchor, ANCHOR_TYPES } from "../entities/Anchor.js";
import { LaserViaduct } from "../entities/LaserViaduct.js";
import { ParticlePool, Weather, drawAdditiveBloom } from "../effects/index.js";
import { HUD, PALETTE, drawBrassGear } from "../ui/index.js";

/**
 * Level 01: Calm sky-whale cloud dock tutorial stage.
 * Features no-snap tether, step-by-step hints, bridge pairing, and beacon arrival.
 */
export class Level1 {
  constructor(game, backdrop) {
    this.game = game;
    this.backdrop = backdrop;
    this.physics = new PhysicsEngine();
    this.collision = new CollisionManager();
    this.hud = new HUD();
    this.particles = new ParticlePool();
    this.weather = new Weather();
  }

  enter() {
    this.elapsedTime = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.crystalsCollected = 0;
    this.hintStep = 0;

    this.weather.baseWind = 8;
    this.weather.gustAmplitude = 10;
    this.weather.setFog(0.04);

    this.player = new Player(110, 440);
    this.player.setCheckpoint(110, 440);
    this.theodolite = new Theodolite(this.player.x + 14, this.player.y + 18);

    // No-snap enabled for tutorial
    this.tether = new Tether({ maxTension: Number.POSITIVE_INFINITY });
    this.winch = new Winch(this.tether);

    this.world = {
      platforms: [
        { x: 40, y: 500, w: 320, h: 36 },
        { x: 460, y: 450, w: 220, h: 32 },
        { x: 920, y: 450, w: 300, h: 36 },
      ],
      movingPlatforms: [],
      laserBridges: [new LaserViaduct({ x: 680, y: 450, w: 240, h: 12, alwaysOn: true })],
      hazards: [],
      crystals: [
        { x: 560, y: 400, w: 22, h: 28, collected: false },
        { x: 790, y: 400, w: 22, h: 28, collected: false },
        { x: 1020, y: 400, w: 22, h: 28, collected: false },
      ],
    };

    this.anchors = [
      new Anchor({ x: 410, y: 310, type: ANCHOR_TYPES.FIXED }),
      new Anchor({ x: 680, y: 320, type: ANCHOR_TYPES.CRYSTAL }),
      new Anchor({ x: 920, y: 320, type: ANCHOR_TYPES.CRYSTAL }),
    ];

    this.beacon = { x: 1130, y: 394, w: 40, h: 56 };
    this.hud.setHint("Step 1: Aim the theodolite with Mouse (or Q/E) toward the brass anchor.");

    if (this.game.audio) {
      this.game.audio.playTheme("level1");
    }
  }

  update(dt) {
    this.elapsedTime += dt;
    this.backdrop.update(dt);
    this.weather.update(dt, 1280, 720);
    this.particles.update(dt);
    this.hud.update(dt);

    if (this.game.input.wasPressed(TRACKED_KEYS.PAUSE)) {
      this.game.state.transition(GAME_STATES.MENU);
      return;
    }

    if (this.game.input.wasPressed(TRACKED_KEYS.RESET)) {
      this.enter();
      return;
    }

    for (const a of this.anchors) a.update(dt);
    for (const b of this.world.laserBridges) b.update(dt);

    const prevState = this.tether.state;
    this.theodolite.x = this.player.x + this.player.w * 0.5;
    this.theodolite.y = this.player.y + this.player.h * 0.35;
    this.theodolite.setWind(this.weather.windX);
    this.theodolite.update(dt, this.game.input, this.anchors);

    this.winch.update(dt, this.player, this.game.input, this.theodolite, this.anchors, this.weather.windX);

    if (prevState === TETHER_STATES.IDLE && this.tether.state === TETHER_STATES.FLYING) {
      this.shotsFired++;
      if (this.game.audio) this.game.audio.playSfx("harpoonFire");
    }
    if (prevState === TETHER_STATES.FLYING && this.tether.state === TETHER_STATES.LATCHED) {
      this.shotsHit++;
      if (this.game.audio) this.game.audio.playSfx("harpoonLatch");
      this.particles.burst(this.tether.tipX, this.tether.tipY, 10, { color: PALETTE.aetherCyan });
    }

    this.player.update(dt, this.game.input, this.physics, this.collision, this.world);

    this.collision.checkTriggers(this.player, this.world, {
      onCrystal: (crystal) => {
        this.crystalsCollected++;
        if (this.game.audio) this.game.audio.playSfx("crystalCollect");
        this.particles.burst(crystal.x + 11, crystal.y + 14, 14, { color: PALETTE.aetherCyan });
      },
    });

    // Step-by-step tutorial hints
    if (this.hintStep === 0 && this.theodolite.lockedTarget) {
      this.hintStep = 1;
      this.hud.setHint("Step 2: Left-click to fire & latch the harpoon (No-Snap active).");
    } else if (this.hintStep === 1 && this.tether.state === TETHER_STATES.LATCHED) {
      this.hintStep = 2;
      this.hud.setHint("Step 3: Use W/S to reel cable, A/D & Space to swing onto the dock.");
    } else if (this.hintStep === 2 && this.player.x > 460) {
      this.hintStep = 3;
      this.hud.setHint("Step 4: Cross the paired Aether Laser Viaduct to reach the Survey Beacon.");
    }

    // Destination arrival
    if (CollisionManager.overlaps(this.player, this.beacon)) {
      this.player.triggerVictory();
      if (this.game.audio) this.game.audio.playSfx("victory");

      const result = evaluateLevelScore({
        elapsedTime: this.elapsedTime,
        parTime: 55,
        shotsFired: Math.max(1, this.shotsFired),
        shotsHit: Math.max(1, this.shotsHit),
        snaps: 0,
        crystalsCollected: this.crystalsCollected,
        totalCrystals: this.world.crystals.length,
      });

      if (this.game.save) {
        this.game.save.recordStageCompletion(1, {
          stars: result.stars,
          time: this.elapsedTime,
          score: result.totalScore,
        });
      }

      this.game.state.transition(GAME_STATES.VICTORY, { levelId: 1, ...result });
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    // Platforms
    for (const p of this.world.platforms) {
      ctx.fillStyle = PALETTE.copperBronze;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = PALETTE.brassGold;
      ctx.fillRect(p.x, p.y, p.w, 6);
    }

    // Laser Viaduct
    for (const b of this.world.laserBridges) b.render(ctx);

    // Crystals
    for (const c of this.world.crystals) {
      if (c.collected) continue;
      drawAdditiveBloom(ctx, c.x + 11, c.y + 14, 24, PALETTE.aetherCyan, 0.4);
      ctx.fillStyle = PALETTE.aetherCyan;
      ctx.beginPath();
      ctx.moveTo(c.x + 11, c.y);
      ctx.lineTo(c.x + 22, c.y + 14);
      ctx.lineTo(c.x + 11, c.y + 28);
      ctx.lineTo(c.x, c.y + 14);
      ctx.closePath();
      ctx.fill();
    }

    // Survey Beacon
    drawAdditiveBloom(ctx, this.beacon.x + 20, this.beacon.y + 20, 48, PALETTE.brassGold, 0.45);
    drawBrassGear(ctx, this.beacon.x + 20, this.beacon.y + 28, 22, { teeth: 12, rotation: this.elapsedTime });

    // Anchors, Tether, Theodolite, Player, Particles
    for (const a of this.anchors) a.render(ctx);
    this.winch.render(ctx);
    this.theodolite.render(ctx);
    this.player.render(ctx);
    this.particles.render(ctx);
    this.weather.render(ctx, 1280, 720);

    const progress = Math.max(0, Math.min(1, (this.player.x - 110) / (this.beacon.x - 110)));
    this.hud.render(ctx, {
      levelNumber: "01",
      levelName: "Aether Pier",
      objective: "Reach the Survey Beacon",
      progress,
      elapsedTime: this.elapsedTime,
      stars: 3,
      theodoliteAngle: this.theodolite.angle,
      tensionRatio: this.tether.overloadRatio,
      isOverloaded: this.tether.isOverloaded,
      fogDensity: this.weather.fogDensity,
      windX: this.weather.windX,
      showHints: this.game.save ? this.game.save.data.settings.showHudHints : true,
    });
  }
}

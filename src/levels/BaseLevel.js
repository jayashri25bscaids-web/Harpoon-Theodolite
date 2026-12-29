import { GAME_STATES } from "../game/GameState.js";
import { TRACKED_KEYS } from "../game/InputManager.js";
import { PhysicsEngine } from "../game/PhysicsEngine.js";
import { CollisionManager } from "../game/CollisionManager.js";
import { evaluateLevelScore } from "../game/ScoreEvaluator.js";
import { Tether, TETHER_STATES } from "../entities/Tether.js";
import { Winch } from "../entities/Winch.js";
import { ParticlePool, Weather, drawAdditiveBloom } from "../effects/index.js";
import { HUD, PALETTE, drawBrassGear } from "../ui/index.js";

/**
 * Shared base class for playable levels.
 */
export class BaseLevel {
  constructor(game, backdrop, config) {
    this.game = game;
    this.backdrop = backdrop;
    this.config = config;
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
    this.snaps = 0;
    this.crystalsCollected = 0;

    this.tether = new Tether({ maxTension: this.config.maxTension ?? 2200 });
    this.winch = new Winch(this.tether);

    this.setupStage();

    if (this.game.audio) {
      this.game.audio.playTheme(`level${this.config.id}`);
    }
  }

  setupStage() {
    // Implemented by subclasses
  }

  updateStage(_dt) {
    // Optional subclass hook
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

    this.updateStage(dt);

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
    if (prevState === TETHER_STATES.LATCHED && this.tether.state === TETHER_STATES.SNAPPED) {
      this.snaps++;
      this.hud.showWarning("CABLE SNAPPED! Watch tension!", 2.0);
      if (this.game.audio) this.game.audio.playSfx("cableSnap");
      this.particles.burst(this.tether.tipX, this.tether.tipY, 14, { color: PALETTE.emberCrimson });
    }

    this.player.update(dt, this.game.input, this.physics, this.collision, this.world);

    this.collision.checkTriggers(this.player, this.world, {
      onCrystal: (crystal) => {
        this.crystalsCollected++;
        if (this.game.audio) this.game.audio.playSfx("crystalCollect");
        this.particles.burst(crystal.x + 11, crystal.y + 14, 14, { color: PALETTE.aetherCyan });
      },
      onHazard: () => {
        this.player.recoverToCheckpoint();
        this.hud.showWarning("HAZARD HIT! Returned to checkpoint.", 1.8);
      },
    });

    if (CollisionManager.overlaps(this.player, this.beacon)) {
      this.player.triggerVictory();
      if (this.game.audio) this.game.audio.playSfx("victory");

      const result = evaluateLevelScore({
        elapsedTime: this.elapsedTime,
        parTime: this.config.parTime ?? 60,
        shotsFired: Math.max(1, this.shotsFired),
        shotsHit: Math.max(1, this.shotsHit),
        snaps: this.snaps,
        crystalsCollected: this.crystalsCollected,
        totalCrystals: this.world.crystals.length,
      });

      if (this.game.save) {
        this.game.save.recordStageCompletion(this.config.id, {
          stars: result.stars,
          time: this.elapsedTime,
          score: result.totalScore,
        });
      }

      this.game.state.transition(GAME_STATES.VICTORY, { levelId: this.config.id, ...result });
    }
  }

  render(ctx) {
    this.backdrop.render(ctx, 1280, 720);

    for (const p of this.world.platforms) {
      ctx.fillStyle = PALETTE.copperBronze;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = PALETTE.brassGold;
      ctx.fillRect(p.x, p.y, p.w, 6);
    }

    for (const mp of this.world.movingPlatforms) {
      ctx.fillStyle = PALETTE.brassGold;
      ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
      ctx.strokeStyle = PALETTE.skyDeep;
      ctx.lineWidth = 2;
      ctx.strokeRect(mp.x, mp.y, mp.w, mp.h);
    }

    for (const b of this.world.laserBridges) b.render(ctx);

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

    drawAdditiveBloom(ctx, this.beacon.x + 20, this.beacon.y + 20, 48, PALETTE.brassGold, 0.45);
    drawBrassGear(ctx, this.beacon.x + 20, this.beacon.y + 28, 22, { teeth: 12, rotation: this.elapsedTime });

    for (const a of this.anchors) a.render(ctx);
    this.winch.render(ctx);
    this.theodolite.render(ctx);
    this.player.render(ctx);
    this.particles.render(ctx);
    this.weather.render(ctx, 1280, 720);

    const progress = Math.max(0, Math.min(1, (this.player.x - 100) / (this.beacon.x - 100)));
    this.hud.render(ctx, {
      levelNumber: this.config.number,
      levelName: this.config.name,
      objective: this.config.objective,
      progress,
      elapsedTime: this.elapsedTime,
      stars: this.snaps === 0 ? 3 : 2,
      theodoliteAngle: this.theodolite.angle,
      tensionRatio: this.tether.overloadRatio,
      isOverloaded: this.tether.isOverloaded,
      fogDensity: this.weather.fogDensity,
      windX: this.weather.windX,
      showHints: this.game.save ? this.game.save.data.settings.showHudHints : true,
    });
  }
}

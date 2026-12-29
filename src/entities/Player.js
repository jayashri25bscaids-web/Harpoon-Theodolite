import { TRACKED_KEYS } from "../game/InputManager.js";
import { PALETTE, drawGlowOrb } from "../ui/Theme.js";

export const PLAYER_ANIMS = Object.freeze({
  IDLE: "idle",
  WALK: "walk",
  JUMP: "jump",
  LAND: "land",
  INTERACT: "interact",
  FALL: "fall",
  VICTORY: "victory",
});

/**
 * Sky-surveying engineer player entity with coyote time, jump buffering,
 * chasm checkpoint recovery, and procedural steampunk animations.
 */
export class Player {
  constructor(x = 120, y = 400) {
    this.x = x;
    this.y = y;
    this.w = 28;
    this.h = 44;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.standingPlatform = null;
    this.dead = false;

    this.facing = 1; // 1 = right, -1 = left
    this.moveSpeed = 280;
    this.accel = 2100;
    this.jumpSpeed = 560;

    // Coyote time & jump buffering
    this.coyoteDuration = 0.12;
    this.coyoteTimer = 0;
    this.jumpBufferDuration = 0.12;
    this.jumpBufferTimer = 0;

    // Animation state
    this.anim = PLAYER_ANIMS.IDLE;
    this.animTime = 0;
    this.landTimer = 0;
    this.interactTimer = 0;
    this.victory = false;

    // Checkpoint recovery
    this.checkpointX = x;
    this.checkpointY = y;
    this.chasmY = 900;
    this.recoveryFlash = 0;
  }

  setCheckpoint(x, y) {
    this.checkpointX = x;
    this.checkpointY = y;
  }

  recoverToCheckpoint() {
    this.x = this.checkpointX;
    this.y = this.checkpointY;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.recoveryFlash = 0.6;
  }

  triggerVictory() {
    this.victory = true;
    this.vx = 0;
    this.anim = PLAYER_ANIMS.VICTORY;
    this.animTime = 0;
  }

  update(dt, input, physics, collision, world) {
    this.animTime += dt;
    if (this.recoveryFlash > 0) {
      this.recoveryFlash = Math.max(0, this.recoveryFlash - dt);
    }

    if (this.victory) {
      this.anim = PLAYER_ANIMS.VICTORY;
      return;
    }

    const wasGrounded = this.grounded;

    // Horizontal input
    if (input) {
      let moveDir = 0;
      if (input.isDown(TRACKED_KEYS.LEFT) || input.isDown(TRACKED_KEYS.ARROW_LEFT)) moveDir -= 1;
      if (input.isDown(TRACKED_KEYS.RIGHT) || input.isDown(TRACKED_KEYS.ARROW_RIGHT)) moveDir += 1;

      if (moveDir !== 0) {
        this.facing = moveDir;
        this.vx += moveDir * this.accel * dt;
        if (Math.abs(this.vx) > this.moveSpeed) {
          this.vx = moveDir * this.moveSpeed;
        }
      }

      // Jump buffering
      if (
        input.wasPressed(TRACKED_KEYS.JUMP) ||
        input.wasPressed(TRACKED_KEYS.UP) ||
        input.wasPressed(TRACKED_KEYS.ARROW_UP)
      ) {
        this.jumpBufferTimer = this.jumpBufferDuration;
      }

      // Interact
      if (input.wasPressed(TRACKED_KEYS.ACTION_F)) {
        this.interactTimer = 0.28;
      }
    }

    // Coyote time
    if (this.grounded) {
      this.coyoteTimer = this.coyoteDuration;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Execute buffered jump if within coyote window
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -this.jumpSpeed;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.anim = PLAYER_ANIMS.JUMP;
    }

    // Step physics & collisions
    if (physics && world) {
      physics.stepBody(this, dt, collision, world);
    }

    // Chasm recovery
    if (this.y > this.chasmY) {
      this.recoverToCheckpoint();
    }

    // Landing detection
    if (!wasGrounded && this.grounded) {
      this.landTimer = 0.14;
    }

    // Timers & animation state machine
    if (this.landTimer > 0) this.landTimer = Math.max(0, this.landTimer - dt);
    if (this.interactTimer > 0) this.interactTimer = Math.max(0, this.interactTimer - dt);

    if (this.interactTimer > 0) {
      this.anim = PLAYER_ANIMS.INTERACT;
    } else if (!this.grounded) {
      this.anim = this.vy < 0 ? PLAYER_ANIMS.JUMP : PLAYER_ANIMS.FALL;
    } else if (this.landTimer > 0) {
      this.anim = PLAYER_ANIMS.LAND;
    } else if (Math.abs(this.vx) > 15) {
      this.anim = PLAYER_ANIMS.WALK;
    } else {
      this.anim = PLAYER_ANIMS.IDLE;
    }
  }

  render(ctx) {
    ctx.save();
    const cx = this.x + this.w * 0.5;
    const bottomY = this.y + this.h;

    if (this.recoveryFlash > 0 && Math.floor(this.recoveryFlash * 20) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Squash & stretch
    let scaleX = 1;
    let scaleY = 1;
    if (this.anim === PLAYER_ANIMS.JUMP) {
      scaleX = 0.88;
      scaleY = 1.12;
    } else if (this.anim === PLAYER_ANIMS.LAND) {
      scaleX = 1.14;
      scaleY = 0.86;
    } else if (this.anim === PLAYER_ANIMS.VICTORY) {
      const bounce = Math.abs(Math.sin(this.animTime * 6)) * 6;
      ctx.translate(0, -bounce);
    }

    ctx.translate(cx, bottomY);
    ctx.scale(this.facing * scaleX, scaleY);

    // Subtle aether lantern glow
    drawGlowOrb(ctx, 6, -24, 22, PALETTE.aetherCyan, 0.22);

    // Legs
    const walkSwing = this.anim === PLAYER_ANIMS.WALK ? Math.sin(this.animTime * 14) * 6 : 0;
    ctx.strokeStyle = PALETTE.skyDeep;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(-5 + walkSwing, 0);
    ctx.moveTo(5, -14);
    ctx.lineTo(5 - walkSwing, 0);
    ctx.stroke();

    // Engineer coat
    ctx.fillStyle = PALETTE.copperBronze;
    ctx.beginPath();
    ctx.roundRect(-11, -32, 22, 20, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Head
    ctx.fillStyle = PALETTE.cloudMist;
    ctx.beginPath();
    ctx.arc(0, -37, 8, 0, Math.PI * 2);
    ctx.fill();

    // Brass goggles
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillRect(1, -40, 8, 5);
    ctx.fillStyle = PALETTE.aetherCyan;
    ctx.fillRect(3, -39, 4, 3);

    // Arm / interact pose
    ctx.strokeStyle = PALETTE.brassGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -27);
    if (this.anim === PLAYER_ANIMS.INTERACT || this.anim === PLAYER_ANIMS.VICTORY) {
      ctx.lineTo(15, -36);
    } else {
      ctx.lineTo(11, -20 - walkSwing * 0.4);
    }
    ctx.stroke();

    ctx.restore();
  }
}

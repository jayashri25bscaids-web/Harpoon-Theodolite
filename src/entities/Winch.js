import { TRACKED_KEYS } from "../game/InputManager.js";
import { Tether, TETHER_STATES } from "./Tether.js";

/**
 * Brass Winch controller managing harpoon firing, W/S cable reeling,
 * and applying tether tension force to the player.
 */
export class Winch {
  constructor(tether = new Tether()) {
    this.tether = tether;
    this.reelSpeed = 210;
    this.minLength = 28;
    this.maxLength = 520;
  }

  update(dt, player, input, theodolite, anchors = [], windX = 0) {
    const originX = player.x + player.w * 0.5;
    const originY = player.y + player.h * 0.4;

    if (input) {
      // Fire or retract harpoon on left click
      if (input.wasMousePressed(0)) {
        if (this.tether.state === TETHER_STATES.IDLE) {
          const angle = theodolite ? theodolite.angle : 0;
          const speed = theodolite ? theodolite.launchSpeed : 780;
          this.tether.launch(originX, originY, angle, speed);
        } else if (
          this.tether.state === TETHER_STATES.LATCHED ||
          this.tether.state === TETHER_STATES.FLYING
        ) {
          this.tether.retract();
        }
      }

      // W/S or Up/Down Arrow cable reeling when latched
      if (this.tether.state === TETHER_STATES.LATCHED) {
        if (input.isDown(TRACKED_KEYS.UP) || input.isDown(TRACKED_KEYS.ARROW_UP)) {
          this.tether.restLength = Math.max(
            this.minLength,
            this.tether.restLength - this.reelSpeed * dt
          );
        }
        if (input.isDown(TRACKED_KEYS.DOWN) || input.isDown(TRACKED_KEYS.ARROW_DOWN)) {
          this.tether.restLength = Math.min(
            this.maxLength,
            this.tether.restLength + this.reelSpeed * dt
          );
        }
      }
    }

    this.tether.update(dt, originX, originY, anchors, windX);

    // Apply tension pull to player when cable is taut
    if (this.tether.state === TETHER_STATES.LATCHED && this.tether.tension > 0 && this.tether.length > 0) {
      const dx = (this.tether.tipX - originX) / this.tether.length;
      const dy = (this.tether.tipY - originY) / this.tether.length;
      const pullAccel = this.tether.tension * 1.4;
      player.vx += dx * pullAccel * dt;
      player.vy += dy * pullAccel * dt;
    }
  }

  render(ctx) {
    this.tether.render(ctx);
  }
}

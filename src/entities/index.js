/**
 * Entity module exports.
 */
export { EntityManager } from "./EntityManager.js";
export { Player, PLAYER_ANIMS } from "./Player.js";
export { Theodolite } from "./Theodolite.js";
export { Tether, TETHER_STATES } from "./Tether.js";
export { Winch } from "./Winch.js";
export { Anchor, ANCHOR_TYPES, validateAnchorPair } from "./Anchor.js";
export { LaserViaduct } from "./LaserViaduct.js";
export { ReflectiveCrystal } from "./ReflectiveCrystal.js";

export class Entity {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.dead = false;
  }
}

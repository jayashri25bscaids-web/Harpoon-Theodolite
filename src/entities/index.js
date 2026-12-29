/**
 * Entity module exports.
 */
export { EntityManager } from "./EntityManager.js";

export class Entity {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.dead = false;
  }
}

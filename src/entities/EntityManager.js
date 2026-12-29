/**
 * Manages active entities, deferred removals, updates, and rendering.
 */
export class EntityManager {
  constructor() {
    this._entities = [];
    this._toRemove = new Set();
  }

  add(entity) {
    this._entities.push(entity);
    return entity;
  }

  remove(entity) {
    this._toRemove.add(entity);
  }

  clear() {
    this._entities.length = 0;
    this._toRemove.clear();
  }

  get all() {
    return this._entities;
  }

  update(dt) {
    for (let i = 0; i < this._entities.length; i++) {
      const entity = this._entities[i];
      if (!this._toRemove.has(entity) && typeof entity.update === "function") {
        entity.update(dt);
      }
      if (entity.dead) {
        this._toRemove.add(entity);
      }
    }

    if (this._toRemove.size > 0) {
      this._entities = this._entities.filter((e) => !this._toRemove.has(e));
      this._toRemove.clear();
    }
  }

  render(ctx, alpha = 1) {
    for (let i = 0; i < this._entities.length; i++) {
      const entity = this._entities[i];
      if (typeof entity.render === "function") {
        entity.render(ctx, alpha);
      }
    }
  }
}

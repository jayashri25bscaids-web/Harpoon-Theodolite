/**
 * Sub-stepped AABB Collision Manager supporting static platforms, moving platforms,
 * laser bridges, hazards, and collectible crystals.
 */
export class CollisionManager {
  static overlaps(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  _getSolids(world) {
    const solids = [];
    if (world.platforms) solids.push(...world.platforms);
    if (world.movingPlatforms) solids.push(...world.movingPlatforms);
    if (world.laserBridges) {
      for (const bridge of world.laserBridges) {
        if (bridge.active) solids.push(bridge);
      }
    }
    return solids;
  }

  resolveHorizontal(body, world) {
    const solids = this._getSolids(world);
    for (const solid of solids) {
      if (!CollisionManager.overlaps(body, solid)) continue;

      if (body.vx > 0) {
        body.x = solid.x - body.w;
        body.vx = 0;
      } else if (body.vx < 0) {
        body.x = solid.x + solid.w;
        body.vx = 0;
      }
    }
  }

  resolveVertical(body, world) {
    const solids = this._getSolids(world);
    for (const solid of solids) {
      if (!CollisionManager.overlaps(body, solid)) continue;

      if (body.vy > 0) {
        body.y = solid.y - body.h;
        body.vy = 0;
        body.grounded = true;
        if (solid.isMovingPlatform) {
          body.standingPlatform = solid;
        }
      } else if (body.vy < 0) {
        body.y = solid.y + solid.h;
        body.vy = 0;
      }
    }
  }

  /**
   * Check non-solid triggers: hazards and crystals.
   */
  checkTriggers(body, world, { onHazard = null, onCrystal = null } = {}) {
    if (world.hazards && onHazard) {
      for (const hazard of world.hazards) {
        if (CollisionManager.overlaps(body, hazard)) {
          onHazard(hazard, body);
        }
      }
    }

    if (world.crystals && onCrystal) {
      for (const crystal of world.crystals) {
        if (!crystal.collected && CollisionManager.overlaps(body, crystal)) {
          crystal.collected = true;
          onCrystal(crystal, body);
        }
      }
    }
  }
}

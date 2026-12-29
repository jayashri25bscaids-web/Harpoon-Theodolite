/**
 * 2D Physics Engine supporting gravity, ground friction, air drag,
 * velocity clamping, and sub-stepped integration.
 */
export class PhysicsEngine {
  constructor({
    gravity = 1350,
    groundFriction = 0.82,
    airDrag = 0.985,
    maxVx = 520,
    maxVy = 920,
    subSteps = 4,
  } = {}) {
    this.gravity = gravity;
    this.groundFriction = groundFriction;
    this.airDrag = airDrag;
    this.maxVx = maxVx;
    this.maxVy = maxVy;
    this.subSteps = subSteps;
  }

  /**
   * Apply gravity, friction/drag, and velocity clamping for a full dt step.
   */
  integrateForces(body, dt) {
    const gravScale = body.gravityScale ?? 1;
    body.vy += this.gravity * gravScale * dt;

    if (body.grounded) {
      body.vx *= Math.pow(this.groundFriction, dt * 60);
    } else {
      body.vx *= Math.pow(this.airDrag, dt * 60);
    }

    if (Math.abs(body.vx) < 0.5) body.vx = 0;

    body.vx = Math.max(-this.maxVx, Math.min(this.maxVx, body.vx));
    body.vy = Math.max(-this.maxVy, Math.min(this.maxVy, body.vy));
  }

  /**
   * Step a body with sub-stepping and delegate AABB resolution to CollisionManager.
   */
  stepBody(body, dt, collisionManager, world) {
    this.integrateForces(body, dt);

    const steps = Math.max(1, this.subSteps);
    const subDt = dt / steps;
    body.grounded = false;
    body.standingPlatform = null;

    for (let i = 0; i < steps; i++) {
      body.x += body.vx * subDt;
      if (collisionManager) {
        collisionManager.resolveHorizontal(body, world);
      }

      body.y += body.vy * subDt;
      if (collisionManager) {
        collisionManager.resolveVertical(body, world);
      }
    }

    // Carry entity if standing on a moving platform
    if (body.grounded && body.standingPlatform) {
      const plat = body.standingPlatform;
      if (plat.dx) body.x += plat.dx;
      if (plat.dy) body.y += plat.dy;
    }
  }
}

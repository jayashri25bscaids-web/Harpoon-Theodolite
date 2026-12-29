/**
 * 2D Camera with smooth follow, zoom, and screen-shake support.
 */
export class Camera {
  constructor({ x = 0, y = 0, zoom = 1, viewportWidth = 1280, viewportHeight = 720 } = {}) {
    this.x = x;
    this.y = y;
    this.zoom = zoom;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;

    this._shakeTime = 0;
    this._shakeDuration = 0;
    this._shakeIntensity = 0;
  }

  setViewport(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  follow(targetX, targetY, smoothing = 0.12, dt = 1 / 60) {
    const factor = 1 - Math.pow(1 - smoothing, dt * 60);
    this.x += (targetX - this.x) * factor;
    this.y += (targetY - this.y) * factor;
  }

  shake(intensity = 6, duration = 0.25) {
    this._shakeIntensity = Math.max(this._shakeIntensity, intensity);
    this._shakeDuration = Math.max(this._shakeDuration, duration);
    this._shakeTime = this._shakeDuration;
  }

  update(dt) {
    if (this._shakeTime > 0) {
      this._shakeTime = Math.max(0, this._shakeTime - dt);
      if (this._shakeTime === 0) {
        this._shakeIntensity = 0;
        this._shakeDuration = 0;
      }
    }
  }

  apply(ctx) {
    ctx.save();
    let offsetX = 0;
    let offsetY = 0;
    if (this._shakeTime > 0 && this._shakeDuration > 0) {
      const decay = this._shakeTime / this._shakeDuration;
      const mag = this._shakeIntensity * decay;
      offsetX = (Math.random() * 2 - 1) * mag;
      offsetY = (Math.random() * 2 - 1) * mag;
    }

    ctx.translate(this.viewportWidth * 0.5 + offsetX, this.viewportHeight * 0.5 + offsetY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  reset(ctx) {
    ctx.restore();
  }
}

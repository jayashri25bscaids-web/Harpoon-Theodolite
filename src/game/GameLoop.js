/**
 * Fixed-timestep requestAnimationFrame game loop.
 */
export class GameLoop {
  /**
   * @param {Object} options
   * @param {(dt: number) => void} options.update - Fixed-timestep update callback (dt in seconds).
   * @param {(alpha: number) => void} options.render - Render callback with interpolation alpha [0, 1).
   * @param {number} [options.fixedStep=1/60] - Fixed physics/logic step in seconds.
   * @param {number} [options.maxDelta=0.25] - Maximum frame delta to avoid spiral of death.
   */
  constructor({ update, render, fixedStep = 1 / 60, maxDelta = 0.25 }) {
    this.update = update;
    this.render = render;
    this.fixedStep = fixedStep;
    this.maxDelta = maxDelta;

    this._rafId = null;
    this._running = false;
    this._lastTime = 0;
    this._accumulator = 0;
    this._tick = this._tick.bind(this);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTime = performance.now();
    this._accumulator = 0;
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _tick(now) {
    if (!this._running) return;

    const rawDelta = (now - this._lastTime) / 1000;
    this._lastTime = now;
    const frameDelta = Math.min(Math.max(rawDelta, 0), this.maxDelta);

    this._accumulator += frameDelta;

    while (this._accumulator >= this.fixedStep) {
      this.update(this.fixedStep);
      this._accumulator -= this.fixedStep;
    }

    const alpha = this._accumulator / this.fixedStep;
    this.render(alpha);

    this._rafId = requestAnimationFrame(this._tick);
  }
}

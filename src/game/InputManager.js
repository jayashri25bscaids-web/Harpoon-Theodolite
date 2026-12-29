/**
 * Tracks keyboard state (with per-frame press/release edges) and mouse pointer
 * coordinates accurately mapped across canvas borders, 16:9 scaling, resize, and camera zoom.
 */

export const TRACKED_KEYS = Object.freeze({
  LEFT: "KeyA",
  RIGHT: "KeyD",
  JUMP: "Space",
  UP: "KeyW",
  DOWN: "KeyS",
  ARROW_LEFT: "ArrowLeft",
  ARROW_RIGHT: "ArrowRight",
  ARROW_UP: "ArrowUp",
  ARROW_DOWN: "ArrowDown",
  ROTATE_CCW: "KeyQ",
  ROTATE_CW: "KeyE",
  ACTION_F: "KeyF",
  ACTION_G: "KeyG",
  RESET: "KeyR",
  PAUSE: "Escape",
  MAP: "KeyM",
  HELP: "KeyH",
});

export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} options
   * @param {number} [options.logicalWidth=1280]
   * @param {number} [options.logicalHeight=720]
   * @param {import('./Camera.js').Camera} [options.camera=null]
   */
  constructor(canvas, { logicalWidth = 1280, logicalHeight = 720, camera = null } = {}) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.camera = camera;

    this._keysDown = new Set();
    this._keysPressed = new Set();
    this._keysReleased = new Set();

    this.mouse = {
      screenX: logicalWidth * 0.5,
      screenY: logicalHeight * 0.5,
      worldX: logicalWidth * 0.5,
      worldY: logicalHeight * 0.5,
      buttonsDown: new Set(),
      buttonsPressed: new Set(),
      buttonsReleased: new Set(),
      inside: false,
    };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerLeave = this._onPointerLeave.bind(this);
    this._onBlur = this._onBlur.bind(this);

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    canvas.addEventListener("pointermove", this._onPointerMove);
    canvas.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointerup", this._onPointerUp);
    canvas.addEventListener("pointerleave", this._onPointerLeave);
  }

  isDown(code) {
    return this._keysDown.has(code);
  }

  wasPressed(code) {
    return this._keysPressed.has(code);
  }

  wasReleased(code) {
    return this._keysReleased.has(code);
  }

  isMouseDown(button = 0) {
    return this.mouse.buttonsDown.has(button);
  }

  wasMousePressed(button = 0) {
    return this.mouse.buttonsPressed.has(button);
  }

  wasMouseReleased(button = 0) {
    return this.mouse.buttonsReleased.has(button);
  }

  /**
   * Convert client coordinates to logical canvas (screen) and world coordinates,
   * accounting for CSS borders, padding, 16:9 scaling, and camera zoom/position.
   */
  updatePointerFromClient(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const style = getComputedStyle(this.canvas);
    const borderLeft = parseFloat(style.borderLeftWidth) || 0;
    const borderTop = parseFloat(style.borderTopWidth) || 0;
    const borderRight = parseFloat(style.borderRightWidth) || 0;
    const borderBottom = parseFloat(style.borderBottomWidth) || 0;

    const contentW = Math.max(1, rect.width - borderLeft - borderRight);
    const contentH = Math.max(1, rect.height - borderTop - borderBottom);

    const localX = clientX - rect.left - borderLeft;
    const localY = clientY - rect.top - borderTop;

    const screenX = (localX / contentW) * this.logicalWidth;
    const screenY = (localY / contentH) * this.logicalHeight;

    this.mouse.screenX = screenX;
    this.mouse.screenY = screenY;
    this.syncWorldCoords();
  }

  /**
   * Recompute worldX/worldY from current screenX/screenY and camera state.
   */
  syncWorldCoords() {
    if (!this.camera) {
      this.mouse.worldX = this.mouse.screenX;
      this.mouse.worldY = this.mouse.screenY;
      return;
    }

    const { x, y, zoom, viewportWidth, viewportHeight } = this.camera;
    this.mouse.worldX = (this.mouse.screenX - viewportWidth * 0.5) / zoom + x;
    this.mouse.worldY = (this.mouse.screenY - viewportHeight * 0.5) / zoom + y;
  }

  /**
   * Clear per-frame edge states. Call once at the end of each update tick.
   */
  endFrame() {
    this._keysPressed.clear();
    this._keysReleased.clear();
    this.mouse.buttonsPressed.clear();
    this.mouse.buttonsReleased.clear();
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("blur", this._onBlur);
    this.canvas.removeEventListener("pointermove", this._onPointerMove);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointerup", this._onPointerUp);
    this.canvas.removeEventListener("pointerleave", this._onPointerLeave);
  }

  _onKeyDown(e) {
    if (
      (e.code === "Space" || e.code.startsWith("Arrow")) &&
      !e.repeat
    ) {
      e.preventDefault();
    }
    if (!this._keysDown.has(e.code)) {
      this._keysPressed.add(e.code);
    }
    this._keysDown.add(e.code);
  }

  _onKeyUp(e) {
    this._keysDown.delete(e.code);
    this._keysReleased.add(e.code);
  }

  _onPointerMove(e) {
    this.mouse.inside = true;
    this.updatePointerFromClient(e.clientX, e.clientY);
  }

  _onPointerDown(e) {
    this.mouse.inside = true;
    this.updatePointerFromClient(e.clientX, e.clientY);
    if (!this.mouse.buttonsDown.has(e.button)) {
      this.mouse.buttonsPressed.add(e.button);
    }
    this.mouse.buttonsDown.add(e.button);
  }

  _onPointerUp(e) {
    this.updatePointerFromClient(e.clientX, e.clientY);
    this.mouse.buttonsDown.delete(e.button);
    this.mouse.buttonsReleased.add(e.button);
  }

  _onPointerLeave() {
    this.mouse.inside = false;
  }

  _onBlur() {
    this._keysDown.clear();
    this._keysPressed.clear();
    this._keysReleased.clear();
    this.mouse.buttonsDown.clear();
    this.mouse.buttonsPressed.clear();
    this.mouse.buttonsReleased.clear();
  }
}

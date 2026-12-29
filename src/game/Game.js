import { GameLoop } from "./GameLoop.js";
import { Camera } from "./Camera.js";
import { InputManager } from "./InputManager.js";
import { GameState, GAME_STATES } from "./GameState.js";
import { EntityManager } from "../entities/EntityManager.js";
import { PALETTE } from "../ui/Theme.js";

/**
 * Core Game controller: 16:9 DPR-aware canvas scaling, scene transitions,
 * fixed-timestep loop, camera, and entity management.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} [options]
   * @param {number} [options.logicalWidth=1280]
   * @param {number} [options.logicalHeight=720]
   */
  constructor(canvas, { logicalWidth = 1280, logicalHeight = 720 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.aspectRatio = logicalWidth / logicalHeight; // 16:9

    this.dpr = window.devicePixelRatio || 1;
    this.camera = new Camera({
      x: logicalWidth * 0.5,
      y: logicalHeight * 0.5,
      viewportWidth: logicalWidth,
      viewportHeight: logicalHeight,
    });
    this.input = new InputManager(canvas, {
      logicalWidth,
      logicalHeight,
      camera: this.camera,
    });
    this.entities = new EntityManager();
    this.state = new GameState({
      initialState: GAME_STATES.LOADING,
    });
    this.scene = null;

    this.loop = new GameLoop({
      update: (dt) => this.update(dt),
      render: (alpha) => this.render(alpha),
    });

    this._onResize = this.resize.bind(this);
    window.addEventListener("resize", this._onResize);
    this.resize();
  }

  /**
   * Resize canvas to fit window with 16:9 aspect ratio and DPR scaling.
   */
  resize() {
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    let cssW = winW;
    let cssH = cssW / this.aspectRatio;

    if (cssH > winH) {
      cssH = winH;
      cssW = cssH * this.aspectRatio;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.floor(this.logicalWidth * this.dpr);
    this.canvas.height = Math.floor(this.logicalHeight * this.dpr);

    this.camera.setViewport(this.logicalWidth, this.logicalHeight);
  }

  /**
   * Transition to a new scene object ({ enter?, exit?, update?, render? }).
   */
  setScene(nextScene) {
    if (this.scene && typeof this.scene.exit === "function") {
      this.scene.exit(this);
    }
    this.entities.clear();
    this.scene = nextScene;
    if (this.scene && typeof this.scene.enter === "function") {
      this.scene.enter(this);
    }
  }

  start() {
    this.loop.start();
  }

  stop() {
    this.loop.stop();
  }

  destroy() {
    this.stop();
    this.input.destroy();
    window.removeEventListener("resize", this._onResize);
  }

  update(dt) {
    this.camera.update(dt);
    this.input.syncWorldCoords();
    this.state.update(dt, this);
    if (this.scene && typeof this.scene.update === "function") {
      this.scene.update(dt, this);
    }
    this.entities.update(dt);
    this.input.endFrame();
  }

  render(alpha) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Clear with deep skyboard background
    ctx.fillStyle = PALETTE.skyDeep;
    ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    this.camera.apply(ctx);
    this.state.render(ctx, alpha, this);
    if (this.scene && typeof this.scene.render === "function") {
      this.scene.render(ctx, alpha, this);
    }
    this.entities.render(ctx, alpha);
    this.camera.reset(ctx);

    ctx.restore();
  }
}

/**
 * Game state machine with duplicate-load and runtime error guards.
 */

export const GAME_STATES = Object.freeze({
  LOADING: "LOADING",
  MENU: "MENU",
  LEVEL_SELECTION: "LEVEL-SELECTION",
  TUTORIAL: "TUTORIAL",
  PLAYING: "PLAYING",
  VICTORY: "VICTORY",
  FINAL_VICTORY: "FINAL-VICTORY",
  GAME_OVER: "GAME-OVER",
  SETTINGS: "SETTINGS",
  CREDITS: "CREDITS",
});

const VALID_STATES = new Set(Object.values(GAME_STATES));

export class GameState {
  constructor({ initialState = GAME_STATES.LOADING, onError = null } = {}) {
    this.current = initialState;
    this.previous = null;
    this.handlers = new Map();
    this.lastError = null;
    this._onError = onError;
    this._isTransitioning = false;
    this._loadedKeys = new Set();
  }

  /**
   * Register lifecycle handlers ({ enter?, exit?, update?, render? }) for a state.
   */
  register(state, handlers) {
    if (!VALID_STATES.has(state)) {
      throw new Error(`Invalid game state: ${state}`);
    }
    this.handlers.set(state, handlers);
    return this;
  }

  /**
   * Guard against duplicate asset/level loads by key.
   * Returns true if this key has not been loaded yet (and marks it loaded),
   * or false if it is already loaded.
   */
  claimLoad(key) {
    if (this._loadedKeys.has(key)) {
      return false;
    }
    this._loadedKeys.add(key);
    return true;
  }

  releaseLoad(key) {
    this._loadedKeys.delete(key);
  }

  /**
   * Transition to a new state with duplicate-transition and runtime error guards.
   */
  transition(nextState, payload = null, { force = false } = {}) {
    if (!VALID_STATES.has(nextState)) {
      this._handleError(new Error(`Attempted transition to unknown state: ${nextState}`));
      return false;
    }

    if (this._isTransitioning) {
      return false;
    }

    if (!force && this.current === nextState) {
      return false;
    }

    this._isTransitioning = true;
    try {
      const prevHandler = this.handlers.get(this.current);
      if (prevHandler && typeof prevHandler.exit === "function") {
        prevHandler.exit(nextState, payload);
      }

      this.previous = this.current;
      this.current = nextState;

      const nextHandler = this.handlers.get(nextState);
      if (nextHandler && typeof nextHandler.enter === "function") {
        nextHandler.enter(this.previous, payload);
      }
      return true;
    } catch (err) {
      this._handleError(err);
      return false;
    } finally {
      this._isTransitioning = false;
    }
  }

  update(dt, context) {
    const handler = this.handlers.get(this.current);
    if (!handler || typeof handler.update !== "function") return;
    try {
      handler.update(dt, context);
    } catch (err) {
      this._handleError(err);
    }
  }

  render(ctx, alpha, context) {
    const handler = this.handlers.get(this.current);
    if (!handler || typeof handler.render !== "function") return;
    try {
      handler.render(ctx, alpha, context);
    } catch (err) {
      this._handleError(err);
    }
  }

  _handleError(err) {
    this.lastError = err;
    console.error("[GameState Error]", err);
    if (typeof this._onError === "function") {
      this._onError(err, this);
    }
  }
}

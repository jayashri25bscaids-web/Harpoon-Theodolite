import { Game } from "./Game.js";

/**
 * Entry point for Harpoon Theodolite.
 */
export function initGame() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("Game canvas not found");
    return;
  }

  const game = new Game(canvas);
  game.start();
  return game;
}

window.addEventListener("DOMContentLoaded", initGame);

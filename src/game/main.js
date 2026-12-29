import { Game } from "./Game.js";
import { GAME_STATES } from "./GameState.js";
import { SaveManager } from "./SaveManager.js";
import { AudioManager } from "./AudioManager.js";
import { LEVELS } from "../levels/LevelData.js";
import { Level1 } from "../levels/Level1.js";
import { SkyBackdrop, MainMenu, Tutorial, Settings, Credits, LevelSelect, VictoryScreen, FinalVictoryScreen } from "../ui/index.js";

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
  game.save = new SaveManager();
  game.save.syncToLevels(LEVELS);
  game.audio = new AudioManager();

  const backdrop = new SkyBackdrop();

  const mainMenu = new MainMenu(game, backdrop);
  const levelSelect = new LevelSelect(game, backdrop);
  const tutorial = new Tutorial(game, backdrop);
  const settings = new Settings(game, backdrop);
  const credits = new Credits(game, backdrop);
  const victory = new VictoryScreen(game, backdrop);
  const finalVictory = new FinalVictoryScreen(game, backdrop);
  const level1 = new Level1(game, backdrop);

  game.state
    .register(GAME_STATES.MENU, mainMenu)
    .register(GAME_STATES.LEVEL_SELECTION, levelSelect)
    .register(GAME_STATES.TUTORIAL, tutorial)
    .register(GAME_STATES.SETTINGS, settings)
    .register(GAME_STATES.CREDITS, credits)
    .register(GAME_STATES.PLAYING, level1)
    .register(GAME_STATES.VICTORY, victory)
    .register(GAME_STATES.FINAL_VICTORY, finalVictory);

  game.state.transition(GAME_STATES.MENU);
  game.start();
  return game;
}

window.addEventListener("DOMContentLoaded", initGame);

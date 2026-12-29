/**
 * Entry point for Harpoon Theodolite.
 */
export function initGame() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("Game canvas not found");
    return;
  }

  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  ctx.fillStyle = "#0b0e14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  console.log("Harpoon Theodolite initialized");
}

window.addEventListener("DOMContentLoaded", initGame);

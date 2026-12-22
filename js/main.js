/**
 * Application entry point: wires UI screens and Game lifecycle.
 */
document.addEventListener("DOMContentLoaded", () => {
  const mainMenu = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const startBtn = document.getElementById("start-game-btn");
  const backBtn = document.getElementById("back-menu-btn");
  const canvas = document.getElementById("game-canvas");

  const game = new Game(canvas);

  function showGame() {
    mainMenu.hidden = true;
    gameScreen.hidden = false;
    game.start();
  }

  function showMenu() {
    game.stop();
    gameScreen.hidden = true;
    mainMenu.hidden = false;
  }

  startBtn.addEventListener("click", showGame);
  backBtn.addEventListener("click", showMenu);
});

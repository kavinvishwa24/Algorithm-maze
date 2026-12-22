/**
 * Application entry point: wires UI screens and Game lifecycle.
 */
document.addEventListener("DOMContentLoaded", () => {
  const mainMenu = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const startBtn = document.getElementById("start-game-btn");
  const backBtn = document.getElementById("back-menu-btn");
  const canvas = document.getElementById("game-canvas");
  const timerEl = document.getElementById("hud-timer");
  const queueEl = document.getElementById("command-queue");
  const clearQueueBtn = document.getElementById("clear-queue-btn");
  const cmdButtons = document.querySelectorAll("[data-cmd]");

  const game = new Game(canvas);
  const commandQueue = [];
  let timerInterval = null;
  let elapsedSeconds = 0;

  function formatTime(totalSeconds) {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function renderQueue() {
    queueEl.innerHTML = "";
    if (commandQueue.length === 0) {
      const empty = document.createElement("li");
      empty.className = "queue-empty";
      empty.textContent = "Click movement buttons to build your algorithm.";
      queueEl.appendChild(empty);
      return;
    }
    commandQueue.forEach((cmd) => {
      const li = document.createElement("li");
      li.textContent = cmd;
      queueEl.appendChild(li);
    });
  }

  function startTimer() {
    stopTimer();
    elapsedSeconds = 0;
    timerEl.textContent = formatTime(elapsedSeconds);
    timerInterval = setInterval(() => {
      elapsedSeconds += 1;
      timerEl.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function showGame() {
    mainMenu.classList.remove("screen--active");
    mainMenu.hidden = true;
    gameScreen.hidden = false;
    requestAnimationFrame(() => gameScreen.classList.add("screen--active"));
    game.start();
    startTimer();
  }

  function showMenu() {
    stopTimer();
    game.stop();
    gameScreen.classList.remove("screen--active");
    gameScreen.hidden = true;
    mainMenu.hidden = false;
    requestAnimationFrame(() => mainMenu.classList.add("screen--active"));
  }

  cmdButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      commandQueue.push(btn.dataset.cmd);
      renderQueue();
    });
  });

  clearQueueBtn.addEventListener("click", () => {
    commandQueue.length = 0;
    renderQueue();
  });

  startBtn.addEventListener("click", showGame);
  backBtn.addEventListener("click", showMenu);
});

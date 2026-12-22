/**
 * Core Game Engine for Algorithm Maze (Phase 1 Foundation).
 * Manages the HTML5 Canvas, HiDPI scaling, and the update/render loop.
 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.isRunning = false;
    this.animationFrameId = null;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.width = 0;
    this.height = 0;

    this._handleResize = this.resize.bind(this);
    this._loop = this.loop.bind(this);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    window.addEventListener("resize", this._handleResize);
    this.resize();
    this.animationFrameId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    window.removeEventListener("resize", this._handleResize);
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  loop(timestamp) {
    if (!this.isRunning) return;
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render(this.ctx);

    this.animationFrameId = requestAnimationFrame(this._loop);
  }

  /**
   * Phase 2 hook: update maze state, player, and algorithm steps.
   */
  update(dt) {
    this.elapsedTime += dt;
  }

  /**
   * Phase 2 hook: render maze grid, entities, and overlays.
   */
  render(ctx) {
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle background grid
    const gridSize = 32;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= this.width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y <= this.height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Animated center pulse to verify active render loop
    const cx = this.width / 2;
    const cy = this.height / 2;
    const pulse = 18 + Math.sin(this.elapsedTime * 3) * 4;

    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.15)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    // Status text
    ctx.fillStyle = "#f8fafc";
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("HTML5 Canvas Ready", cx, cy + 46);

    ctx.fillStyle = "#94a3b8";
    ctx.font = '13px "Cascadia Code", Consolas, monospace';
    ctx.fillText(
      `Viewport: ${this.width}x${this.height} | Phase 2 Foundation`,
      cx,
      cy + 68
    );
  }
}

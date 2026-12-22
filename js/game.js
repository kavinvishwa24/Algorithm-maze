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
    // Fixed 16:9 logical coordinate space (32 x 18 cells at 40px each)
    this.logicalWidth = 1280;
    this.logicalHeight = 720;
    this.cellSize = 40;
    this.width = this.logicalWidth;
    this.height = this.logicalHeight;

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
    const displayWidth = Math.max(1, Math.floor(rect.width));
    const displayHeight = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(displayWidth * dpr);
    this.canvas.height = Math.floor(displayHeight * dpr);

    // Scale logical 1280x720 space uniformly to physical canvas pixels
    const scaleX = this.canvas.width / this.logicalWidth;
    const scaleY = this.canvas.height / this.logicalHeight;
    this.ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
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
    ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Consistent 40px grid spacing across the 1280x720 (32x18) logical canvas
    const gridSize = this.cellSize;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= this.logicalWidth; x += gridSize) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, this.logicalHeight);
    }
    for (let y = 0; y <= this.logicalHeight; y += gridSize) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(this.logicalWidth, y + 0.5);
    }
    ctx.stroke();

    // Outer maze boundary for clear visibility
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, this.logicalWidth - 3, this.logicalHeight - 3);

    // Animated center pulse to verify active render loop
    const cx = this.logicalWidth / 2;
    const cy = this.logicalHeight / 2;
    const pulse = 22 + Math.sin(this.elapsedTime * 3) * 4;

    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    // Status text
    ctx.fillStyle = "#f8fafc";
    ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("HTML5 Canvas Ready (16:9)", cx, cy + 54);

    ctx.fillStyle = "#94a3b8";
    ctx.font = '15px "Cascadia Code", Consolas, monospace';
    ctx.fillText(
      `Logical: ${this.logicalWidth}x${this.logicalHeight} | Grid: 32x18 (${gridSize}px)`,
      cx,
      cy + 80
    );
  }
}

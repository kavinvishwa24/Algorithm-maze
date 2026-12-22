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
    // Fixed 16:9 logical coordinate space
    this.logicalWidth = 1280;
    this.logicalHeight = 720;
    this.levelConfigs = {
      1: {
        cellSize: 80, // 16 x 9 wide pathways, simple maze, no moving geometry
        obstacleCount: 0,
      },
      2: {
        cellSize: 40, // 32 x 18 narrower pathways, additional obstacles
        obstacleCount: 12,
      },
    };
    this.currentLevel = 1;
    this.particles = this._createParticles(36);
    this.width = this.logicalWidth;
    this.height = this.logicalHeight;
    this.loadLevel(1);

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

  loadLevel(levelNumber) {
    const config = this.levelConfigs[levelNumber] || this.levelConfigs[1];
    this.currentLevel = levelNumber;
    this.cellSize = config.cellSize;
    this.cols = this.logicalWidth / this.cellSize;
    this.rows = this.logicalHeight / this.cellSize;
    this.maze = new Maze(this.cols, this.rows, this.cellSize, {
      obstacleCount: config.obstacleCount,
    });
    this.player = { col: this.maze.start.col, row: this.maze.start.row };
    this.elapsedTime = 0;
    this.render(this.ctx);
  }

  reset() {
    this.player = { col: this.maze.start.col, row: this.maze.start.row };
    this.elapsedTime = 0;
    this.render(this.ctx);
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
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 0) p.x = this.logicalWidth;
      if (p.x > this.logicalWidth) p.x = 0;
      if (p.y < 0) p.y = this.logicalHeight;
      if (p.y > this.logicalHeight) p.y = 0;
    }
  }

  /**
   * Phase 4: render maze, animated background particles, and player.
   */
  render(ctx) {
    ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.maze.render(ctx, this.elapsedTime);
    this._renderParticles(ctx);
    this._renderPlayer(ctx);
  }

  _createParticles(count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * this.logicalWidth,
        y: Math.random() * this.logicalHeight,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        radius: 1 + Math.random() * 2,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }
    return list;
  }

  _renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  _renderPlayer(ctx) {
    const s = this.cellSize;
    const cx = this.player.col * s + s / 2;
    const cy = this.player.row * s + s / 2;
    const r = s * 0.28;

    ctx.save();
    ctx.shadowColor = "rgba(56, 189, 248, 0.85)";
    ctx.shadowBlur = 12;

    // Outer geometric diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();

    ctx.fillStyle = "#38bdf8";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f8fafc";
    ctx.stroke();

    // Inner core dot
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "#081020";
    ctx.fill();
    ctx.restore();
  }
}

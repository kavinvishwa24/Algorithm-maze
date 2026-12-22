/**
 * Procedural Maze Generator & Renderer (Phase 2).
 * Uses randomized Depth-First Search (Recursive Backtracker) to produce
 * horizontal/vertical walls, open pathways, dead ends, and multiple turns.
 */
class Maze {
  constructor(cols, rows, cellSize, options = {}) {
    this.cols = cols;
    this.rows = rows;
    this.cellSize = cellSize;
    this.obstacleCount = options.obstacleCount || 0;
    this.start = { col: 0, row: 0 };
    this.finish = { col: cols - 1, row: rows - 1 };
    this.grid = [];
    this.obstacles = [];
    this.generate();
  }

  generate() {
    this.grid = [];
    for (let r = 0; r < this.rows; r++) {
      const row = [];
      for (let c = 0; c < this.cols; c++) {
        row.push({
          col: c,
          row: r,
          visited: false,
          walls: { top: true, right: true, bottom: true, left: true },
        });
      }
      this.grid.push(row);
    }

    const stack = [];
    const startCell = this.grid[this.start.row][this.start.col];
    startCell.visited = true;
    stack.push(startCell);

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const next = this._getUnvisitedNeighbor(current);

      if (next) {
        next.visited = true;
        this._removeWalls(current, next);
        stack.push(next);
      } else {
        stack.pop();
      }
    }

    this._placeObstacles();
  }

  _placeObstacles() {
    this.obstacles = [];
    if (this.obstacleCount <= 0) return;

    let attempts = 0;
    while (this.obstacles.length < this.obstacleCount && attempts < 200) {
      attempts++;
      const col = Math.floor(Math.random() * this.cols);
      const row = Math.floor(Math.random() * this.rows);
      const isStart = col === this.start.col && row === this.start.row;
      const isFinish = col === this.finish.col && row === this.finish.row;
      const exists = this.obstacles.some((o) => o.col === col && o.row === row);
      if (!isStart && !isFinish && !exists) {
        this.obstacles.push({ col, row });
      }
    }
  }

  _getUnvisitedNeighbor(cell) {
    const neighbors = [];
    const { col, row } = cell;

    if (row > 0 && !this.grid[row - 1][col].visited) {
      neighbors.push(this.grid[row - 1][col]);
    }
    if (col < this.cols - 1 && !this.grid[row][col + 1].visited) {
      neighbors.push(this.grid[row][col + 1]);
    }
    if (row < this.rows - 1 && !this.grid[row + 1][col].visited) {
      neighbors.push(this.grid[row + 1][col]);
    }
    if (col > 0 && !this.grid[row][col - 1].visited) {
      neighbors.push(this.grid[row][col - 1]);
    }

    if (neighbors.length === 0) return null;
    return neighbors[Math.floor(Math.random() * neighbors.length)];
  }

  _removeWalls(a, b) {
    const dx = a.col - b.col;
    const dy = a.row - b.row;

    if (dx === 1) {
      a.walls.left = false;
      b.walls.right = false;
    } else if (dx === -1) {
      a.walls.right = false;
      b.walls.left = false;
    }

    if (dy === 1) {
      a.walls.top = false;
      b.walls.bottom = false;
    } else if (dy === -1) {
      a.walls.bottom = false;
      b.walls.top = false;
    }
  }

  render(ctx, elapsedTime = 0) {
    const s = this.cellSize;

    // 1. Pathway floor fill with subtle environmental lighting
    ctx.fillStyle = "#081020";
    ctx.fillRect(0, 0, this.cols * s, this.rows * s);

    const ambientGrad = ctx.createRadialGradient(
      (this.cols * s) / 2,
      (this.rows * s) / 2,
      40,
      (this.cols * s) / 2,
      (this.rows * s) / 2,
      this.cols * s * 0.65
    );
    ambientGrad.addColorStop(0, "rgba(56, 189, 248, 0.06)");
    ambientGrad.addColorStop(1, "rgba(2, 6, 23, 0.35)");
    ctx.fillStyle = ambientGrad;
    ctx.fillRect(0, 0, this.cols * s, this.rows * s);

    // 2. Subtle cell grid for spatial clarity
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= this.cols; c++) {
      ctx.moveTo(c * s + 0.5, 0);
      ctx.lineTo(c * s + 0.5, this.rows * s);
    }
    for (let r = 0; r <= this.rows; r++) {
      ctx.moveTo(0, r * s + 0.5);
      ctx.lineTo(this.cols * s, r * s + 0.5);
    }
    ctx.stroke();

    // 3. Clearly marked Start, Finish & Level 2 Obstacles
    this._drawMarker(ctx, this.start.col, this.start.row, "#22c55e", "S", 0);
    const finishPulse = 0.5 + 0.5 * Math.sin(elapsedTime * 3.5);
    this._drawMarker(
      ctx,
      this.finish.col,
      this.finish.row,
      "#f59e0b",
      "F",
      finishPulse
    );

    for (const obs of this.obstacles) {
      this._drawMarker(ctx, obs.col, obs.row, "#ef4444", "X", 0);
    }

    // 4. Neon glowing horizontal & vertical maze walls
    ctx.save();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.lineCap = "square";
    ctx.shadowColor = "rgba(56, 189, 248, 0.75)";
    ctx.shadowBlur = 10;
    ctx.beginPath();

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        const x = c * s;
        const y = r * s;

        if (cell.walls.top) {
          ctx.moveTo(x, y);
          ctx.lineTo(x + s, y);
        }
        if (cell.walls.right) {
          ctx.moveTo(x + s, y);
          ctx.lineTo(x + s, y + s);
        }
        if (cell.walls.bottom) {
          ctx.moveTo(x, y + s);
          ctx.lineTo(x + s, y + s);
        }
        if (cell.walls.left) {
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + s);
        }
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawMarker(ctx, col, row, color, label, glowIntensity = 0) {
    const s = this.cellSize;
    const x = col * s;
    const y = row * s;
    const pad = 5;

    ctx.save();
    if (glowIntensity > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12 + glowIntensity * 14;
    }

    ctx.fillStyle = color + "33";
    ctx.fillRect(x + pad, y + pad, s - pad * 2, s - pad * 2);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + pad, y + pad, s - pad * 2, s - pad * 2);
    ctx.restore();

    ctx.fillStyle = "#f8fafc";
    ctx.font = '700 15px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + s / 2, y + s / 2 + 1);
  }
}

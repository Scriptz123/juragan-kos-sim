import { GRID_COLS, GRID_ROWS, TILE_SIZE } from './constants';
import { GridPoint, WorldPoint } from './types';

export function tileToWorld(tile: GridPoint): WorldPoint {
  return {
    x: tile.col * TILE_SIZE + TILE_SIZE / 2,
    y: tile.row * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function worldToTile(point: WorldPoint): GridPoint {
  return {
    col: Math.max(0, Math.min(GRID_COLS - 1, Math.floor(point.x / TILE_SIZE))),
    row: Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(point.y / TILE_SIZE))),
  };
}

/**
 * Builds the default 36x24 walkability grid for the Juragan Kos neighborhood:
 * - Rows 12..14 (y=384..480) form Jalan Melati (wide cozy sidewalk + crosswalks).
 * - Vertical connectors at building doorways & facility entrances keep A* clean and deterministic.
 * - Columns 1..34 along Jalan Melati are walkable, with decorative planters as obstacles.
 */
export function createWalkabilityGrid(): boolean[][] {
  const grid: boolean[][] = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => false),
  );

  // Main Jalan Melati promenade (rows 12, 13, 14)
  for (let row = 12; row <= 14; row++) {
    for (let col = 2; col <= 32; col++) {
      grid[row][col] = true;
    }
  }

  // Decorative median planters on row 13 (creates real A* obstacle avoidance!)
  const obstacleCols = [8, 16, 24];
  for (const col of obstacleCols) {
    grid[13][col] = false;
  }

  // Room doorway connectors (row 11)
  const roomDoorCols = [5, 12, 22, 29];
  for (const col of roomDoorCols) {
    grid[11][col] = true;
  }

  // Facility entrance connectors (row 15)
  const facilityCols = [4, 11, 19, 26];
  for (const col of facilityCols) {
    grid[15][col] = true;
  }

  return grid;
}

const DIRS: GridPoint[] = [
  { col: 1, row: 0 },
  { col: -1, row: 0 },
  { col: 0, row: 1 },
  { col: 0, row: -1 },
];

function keyOf(p: GridPoint): string {
  return `${p.col},${p.row}`;
}

function manhattan(a: GridPoint, b: GridPoint): number {
  return Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
}

/**
 * Deterministic A* pathfinding on a 2D boolean walkability grid.
 * Returns an ordered array of GridPoints from start to goal (inclusive),
 * or an empty array if no path exists.
 */
export function findPathAStar(
  grid: boolean[][],
  start: GridPoint,
  goal: GridPoint,
): GridPoint[] {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;

  const inBounds = (p: GridPoint) =>
    p.row >= 0 && p.row < rows && p.col >= 0 && p.col < cols;

  if (!inBounds(start) || !inBounds(goal)) return [];
  if (!grid[goal.row][goal.col]) return [];
  if (start.col === goal.col && start.row === goal.row) return [start];

  const openSet = new Set<string>([keyOf(start)]);
  const closedSet = new Set<string>();
  const cameFrom = new Map<string, GridPoint>();
  const gScore = new Map<string, number>([[keyOf(start), 0]]);
  const fScore = new Map<string, number>([[keyOf(start), manhattan(start, goal)]]);
  const nodeMap = new Map<string, GridPoint>([[keyOf(start), start]]);

  while (openSet.size > 0) {
    let currentKey = '';
    let lowestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentKey = k;
      }
    }

    const current = nodeMap.get(currentKey)!;
    if (current.col === goal.col && current.row === goal.row) {
      const path: GridPoint[] = [current];
      let traceKey = currentKey;
      while (cameFrom.has(traceKey)) {
        const prev = cameFrom.get(traceKey)!;
        path.push(prev);
        traceKey = keyOf(prev);
      }
      return path.reverse();
    }

    openSet.delete(currentKey);
    closedSet.add(currentKey);

    for (const d of DIRS) {
      const neighbor: GridPoint = {
        col: current.col + d.col,
        row: current.row + d.row,
      };
      if (!inBounds(neighbor)) continue;
      if (!grid[neighbor.row][neighbor.col]) continue;

      const nKey = keyOf(neighbor);
      if (closedSet.has(nKey)) continue;

      const tentativeG = (gScore.get(currentKey) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + manhattan(neighbor, goal));
        nodeMap.set(nKey, neighbor);
        openSet.add(nKey);
      }
    }
  }

  return [];
}

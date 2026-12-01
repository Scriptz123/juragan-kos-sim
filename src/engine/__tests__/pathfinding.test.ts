import { describe, expect, it } from 'vitest';
import { createWalkabilityGrid, findPathAStar } from '../pathfinding';

describe('A* Pathfinding', () => {
  const grid = createWalkabilityGrid();

  it('finds a valid path from Kamar 101 doorway to Warkop Senja entry', () => {
    const start = { col: 5, row: 12 };
    const goal = { col: 4, row: 14 };
    const path = findPathAStar(grid, start, goal);

    expect(path.length).toBeGreaterThan(1);
    expect(path[0]).toEqual(start);
    expect(path[path.length - 1]).toEqual(goal);

    // Every step must be walkable and Manhattan distance 1 from previous
    for (let i = 0; i < path.length; i++) {
      expect(grid[path[i].row][path[i].col]).toBe(true);
      if (i > 0) {
        const dist =
          Math.abs(path[i].col - path[i - 1].col) + Math.abs(path[i].row - path[i - 1].row);
        expect(dist).toBe(1);
      }
    }
  });

  it('avoids decorative median planters on row 13', () => {
    // Col 8, row 13 is a median planter obstacle
    expect(grid[13][8]).toBe(false);
    const start = { col: 6, row: 13 };
    const goal = { col: 10, row: 13 };
    const path = findPathAStar(grid, start, goal);

    expect(path.length).toBeGreaterThan(4);
    expect(path.some((p) => p.col === 8 && p.row === 13)).toBe(false);
  });

  it('returns single-element path when start equals goal', () => {
    const point = { col: 12, row: 12 };
    expect(findPathAStar(grid, point, point)).toEqual([point]);
  });

  it('returns empty array for blocked or out-of-bounds goals', () => {
    expect(findPathAStar(grid, { col: 5, row: 12 }, { col: 0, row: 0 })).toEqual([]);
    expect(findPathAStar(grid, { col: 5, row: 12 }, { col: 99, row: 99 })).toEqual([]);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { findPath } from '../js/pathfinding.js';

function makeGrid(rows) {
  // rows: array of strings, '#' = blocked, '.' = open
  return (tx, ty) => {
    if (ty < 0 || ty >= rows.length || tx < 0 || tx >= rows[0].length) return true;
    return rows[ty][tx] === '#';
  };
}

test('finds a path across an open grid', () => {
  const blocked = makeGrid([
    '..........',
    '..........',
    '..........',
  ]);
  const path = findPath(blocked, 0, 0, 9, 2);
  assert.ok(path && path.length > 0);
  assert.deepEqual(path[path.length - 1], { x: 9, y: 2 });
});

test('routes around a wall instead of through it', () => {
  const blocked = makeGrid([
    '.....',
    '.###.',
    '.....',
  ]);
  const path = findPath(blocked, 0, 1, 4, 1);
  assert.ok(path);
  for (const p of path) {
    assert.notEqual(blocked(p.x, p.y), true, `path passed through a blocked tile at ${p.x},${p.y}`);
  }
});

test('returns null when fully walled off', () => {
  const blocked = makeGrid([
    '.....',
    '#####',
    '.....',
  ]);
  const path = findPath(blocked, 0, 0, 4, 2);
  assert.equal(path, null);
});

test('never cuts diagonally through two orthogonal blockers', () => {
  const blocked = makeGrid([
    '...',
    '.##',
    '#..',
  ]);
  // from (0,0) to (2,2): a naive diagonal move at (1,1)->(2,2) style
  // shortcuts would clip the corner between the blockers at (1,1)/(2,1)/(1,2).
  const path = findPath(blocked, 0, 0, 2, 2);
  if (path) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (dx !== 0 && dy !== 0) {
        const cornerA = blocked(a.x + dx, a.y);
        const cornerB = blocked(a.x, a.y + dy);
        assert.ok(!(cornerA && cornerB), `diagonal step from ${a.x},${a.y} clipped a corner`);
      }
    }
  }
});

test('goal on a blocked tile redirects to the nearest walkable neighbor', () => {
  const blocked = makeGrid([
    '...',
    '.#.',
    '...',
  ]);
  const path = findPath(blocked, 0, 0, 1, 1);
  assert.ok(path);
  const last = path[path.length - 1];
  assert.notEqual(blocked(last.x, last.y), true);
});

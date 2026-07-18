import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMap, chopForest, mineGold, isTerrainWalkable } from '../js/map.js';

test('chopForest depletes lumber and converts to grass at zero', () => {
  const tile = { type: 'forest', lumber: 30 };
  const first = chopForest(tile, 20);
  assert.equal(first, 20);
  assert.equal(tile.lumber, 10);
  assert.equal(tile.type, 'forest');
  const second = chopForest(tile, 20);
  assert.equal(second, 10, 'should clamp to what remains');
  assert.equal(tile.type, 'grass');
  assert.equal(tile.lumber, undefined);
});

test('mineGold depletes gold and converts to rubble at zero', () => {
  const tile = { type: 'gold', gold: 150 };
  mineGold(tile, 100);
  assert.equal(tile.gold, 50);
  const taken = mineGold(tile, 100);
  assert.equal(taken, 50, 'should clamp to what remains');
  assert.equal(tile.type, 'rubble');
});

test('chopForest/mineGold are no-ops on the wrong tile type', () => {
  assert.equal(chopForest({ type: 'grass' }, 20), 0);
  assert.equal(mineGold({ type: 'grass' }, 20), 0);
});

function footprintIsClearGrass(map, tx, ty, size) {
  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      const tile = map.tiles[ty + dy][tx + dx];
      if (tile.type !== 'grass') return false;
    }
  }
  return true;
}

function bfsReachable(map, from, to) {
  const key = (x, y) => `${x},${y}`;
  const seen = new Set([key(from.x, from.y)]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === to.x && cur.y === to.y) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx;
      const y = cur.y + dy;
      if (x < 0 || y < 0 || y >= map.height || x >= map.width) continue;
      const k = key(x, y);
      if (seen.has(k)) continue;
      if (!isTerrainWalkable(map.tiles[y][x])) continue;
      seen.add(k);
      queue.push({ x, y });
    }
  }
  return false;
}

test('generated maps always leave both starting footprints clear and connected', () => {
  // generateMap() is randomized (forest/mine placement) — run several trials
  // so the BFS-connectivity self-heal (carveCorridor) gets exercised too.
  for (let i = 0; i < 15; i++) {
    const map = generateMap();
    assert.ok(footprintIsClearGrass(map, map.playerBase.townhall.x, map.playerBase.townhall.y, 3), 'player town hall site must be clear grass');
    assert.ok(footprintIsClearGrass(map, map.playerBase.farm.x, map.playerBase.farm.y, 2), 'player farm site must be clear grass');
    assert.ok(footprintIsClearGrass(map, map.enemyBase.townhall.x, map.enemyBase.townhall.y, 3), 'enemy town hall site must be clear grass');
    assert.ok(footprintIsClearGrass(map, map.enemyBase.farm.x, map.enemyBase.farm.y, 2), 'enemy farm site must be clear grass');
    assert.ok(
      bfsReachable(map, map.playerBase.center, map.enemyBase.center),
      'player and enemy bases must be connected by walkable terrain',
    );
  }
});

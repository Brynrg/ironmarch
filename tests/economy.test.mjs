import test from 'node:test';
import assert from 'node:assert/strict';
import { canAfford, footprintClear, footprintClearWithOccupied, queueProduction } from '../js/economy.js';

test('canAfford checks gold and lumber independently', () => {
  const state = { resources: { player: { gold: 100, lumber: 40 } } };
  assert.equal(canAfford(state, 'player', { gold: 100 }), true);
  assert.equal(canAfford(state, 'player', { gold: 101 }), false);
  assert.equal(canAfford(state, 'player', { gold: 50, lumber: 40 }), true);
  assert.equal(canAfford(state, 'player', { gold: 50, lumber: 41 }), false);
});

test('canAfford treats an omitted resource cost as free', () => {
  const state = { resources: { player: { gold: 0, lumber: 0 } } };
  assert.equal(canAfford(state, 'player', {}), true);
});

function makeFakeMap(size = 8) {
  const tiles = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) row.push({ type: 'grass' });
    tiles.push(row);
  }
  return { tiles, width: size, height: size };
}

test('footprintClear accepts an empty grass area', () => {
  const map = makeFakeMap();
  const state = { entities: [] };
  assert.equal(footprintClear(state, map, 1, 1, 3), true);
});

test('footprintClear rejects a footprint overlapping non-grass terrain', () => {
  const map = makeFakeMap();
  map.tiles[2][2].type = 'forest';
  const state = { entities: [] };
  assert.equal(footprintClear(state, map, 1, 1, 3), false);
});

test('footprintClear rejects a footprint overlapping an existing building', () => {
  const map = makeFakeMap();
  const state = { entities: [{ kind: 'building', isDead: false, tx: 3, ty: 3, size: 2 }] };
  assert.equal(footprintClear(state, map, 2, 2, 2), false, 'overlaps the building at (3,3)-(4,4)');
  assert.equal(footprintClear(state, map, 0, 0, 2), true, 'far corner should still be clear');
});

test('footprintClear ignores dead/destroyed buildings', () => {
  const map = makeFakeMap();
  const state = { entities: [{ kind: 'building', isDead: true, tx: 1, ty: 1, size: 2 }] };
  assert.equal(footprintClear(state, map, 1, 1, 2), true);
});

test('footprintClearWithOccupied matches footprintClear given the same occupied set (perf split regression guard)', () => {
  const map = makeFakeMap();
  const occupied = new Set([3 * 100000 + 3, 3 * 100000 + 4, 4 * 100000 + 3, 4 * 100000 + 4]);
  assert.equal(footprintClearWithOccupied(map, occupied, 2, 2, 2), false);
  assert.equal(footprintClearWithOccupied(map, occupied, 0, 0, 2), true);
});

test('queueProduction refuses to queue on a dead building (no silent resource loss)', () => {
  const state = {
    resources: { player: { gold: 1000, lumber: 1000 } },
    tech: { player: new Set() },
    messages: [],
  };
  const building = { isDead: true, type: 'barracks', productionQueue: [] };
  assert.equal(queueProduction(state, 'player', building, 'footman'), false);
  assert.equal(state.resources.player.gold, 1000, 'gold must not be spent on a dead building');
  assert.equal(building.productionQueue.length, 0);
});

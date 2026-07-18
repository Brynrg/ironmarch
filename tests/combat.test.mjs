import test from 'node:test';
import assert from 'node:assert/strict';
import { calcDamage, weaponBonus, armorBonus } from '../js/combat.js';

test('calcDamage floors at 1 even when armor exceeds the roll', () => {
  assert.equal(calcDamage(3, 10), 1);
  assert.equal(calcDamage(0, 0), 1);
});

test('calcDamage subtracts armor normally when it does not exceed the roll', () => {
  assert.equal(calcDamage(10, 4), 6);
  assert.equal(calcDamage(8, 0), 8);
});

function makeUpgradeState(playerLevel) {
  return { upgrades: { player: { weapon: playerLevel, armor: playerLevel }, enemy: { weapon: 0, armor: 0 } } };
}

test('weapon/armor upgrades apply to non-worker military units', () => {
  const state = makeUpgradeState(2);
  const footman = { kind: 'unit', side: 'player', isWorker: false };
  assert.equal(weaponBonus(state, footman), 2);
  assert.equal(armorBonus(state, footman), 2);
});

test('weapon/armor upgrades do not apply to workers', () => {
  const state = makeUpgradeState(2);
  const peasant = { kind: 'unit', side: 'player', isWorker: true };
  assert.equal(weaponBonus(state, peasant), 0);
  assert.equal(armorBonus(state, peasant), 0);
});

test('weapon/armor upgrades do not apply to buildings (e.g. Guard Tower)', () => {
  const state = makeUpgradeState(2);
  const tower = { kind: 'building', side: 'player', isDefense: true };
  assert.equal(weaponBonus(state, tower), 0);
  assert.equal(armorBonus(state, tower), 0);
});

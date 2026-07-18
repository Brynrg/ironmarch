# AGENTS.md — Ironmarch

Read this before changing anything. Vanilla JS, ES modules, no bundler, no
dependencies, no deploy pipeline wired up yet (see README.md).

## Module map (`js/`)

| File | Owns |
|---|---|
| `constants.js` | Tile/map/view sizes, `UNIT_DATA`/`BUILDING_DATA` stat tables, faction colors. Single source of truth for balance numbers. |
| `util.js` | Pure math helpers (`randInt`, `dist`, `clamp`, `nextUid`). No game knowledge. |
| `map.js` | Procedural terrain generation, tile queries, `chopForest`/`mineGold` mutations. |
| `pathfinding.js` | Grid A* (binary heap, octile heuristic, corner-cut prevention) + path smoothing (string-pulling) + `findNearestWalkable`. |
| `entities.js` | Unit/building factories, `entitiesById` Map, movement stepping + separation steering, `nearestApproachTile` (used by both harvesting and combat to path adjacent to a multi-tile footprint). |
| `fow.js` | Fog of war: `explored` (persistent) + `visible` (recomputed each tick) bitmaps. **Player-only** — see Simplifications. |
| `economy.js` | Harvesting state machine, construction progress, production queues, tech unlocks, upgrades. |
| `combat.js` | Target acquisition/aggro, engagement leash, damage formula, projectiles, retaliation. |
| `ai.js` | Enemy AI: economy scaling, build order, production mix, attack waves, defense. |
| `render.js` | All canvas drawing (main scene + minimap). No game-state mutation. |
| `input.js` | DOM event wiring, selection, right-click command resolution, camera scroll, control groups. |
| `ui.js` | DOM HUD (resource bar, selection/command panel, messages, game-over overlay). No canvas drawing. |
| `game.js` | State factory, per-frame update orchestration, win/lose check, restart. |
| `main.js` | Bootstraps canvas/session, owns the `requestAnimationFrame` loop. |

## The unit order/state contract (read this before touching movement, economy, or combat)

Every unit has two independent-looking but coupled fields:

- `order` — the *standing intent*: `null`, `{type:'move',tx,ty}`, `{type:'attackMove',tx,ty}`,
  `{type:'attack',targetId}`, `{type:'harvest'}` (target lives in `harvestTile`), or
  `{type:'build'}` (target lives in `buildTargetId`).
- `state` — the *current activity*: `'idle' | 'moving' | 'harvesting' | 'building' | 'attacking'`.

`state` is a shared mutable field written by **three different systems**
(`entities.js` movement, `economy.js`, `combat.js`), each of which only sets it
under specific conditions and treats "arrived" as `path.length === 0`. When
you add a new order type or touch arrival detection, preserve the invariant
that **`updateMovement` always resets `state` from `'moving'` to `'idle'`
the instant `path` empties** — every other system relies on that to detect
arrival, and several call sites additionally re-check real tile adjacency
(not just `path.length === 0`) because a failed re-path leaves the path empty
without the unit actually being there (see `economy.js`'s `nearFootprint`/
adjacency checks — this was a real bug caught during review, don't regress it).

`combat.js`'s `resumeAfterEngagement` resumes travel toward `order.tx/ty` when
present (covers both `'move'` and `'attackMove'`), otherwise drops to idle —
so a unit that fights off an attacker while walking somewhere abandons that
walk. That's an intentional simplification, not a bug.

## Restart is an in-place mutation — load-bearing

`input.js`'s `setupInput` and `ui.js`'s `initUI` are each called **once**, in
`main.js`, and their event-listener closures capture the `state`/`map`/`fow`
object references at that moment. `game.js`'s `resetGame(session)` therefore
does **not** create new `state`/`map`/`fow` objects — it generates a fresh
game and `Object.assign`s its contents onto the existing objects in place.
If you ever refactor `createGame`/`resetGame` to return new object
identities on restart, you must also re-run `setupInput`/`initUI` (or
otherwise re-wire listeners), or player input will silently stop working
after the first restart.

## Simplifications (intentional, not bugs)

- **Fog of war is player-only.** `fow.js` only accumulates sight from
  `side==='player'` entities. The enemy AI (`ai.js`) reads `state.entities`
  directly and is fully omniscient, including knowing the player's starting
  base coordinates (`map.playerBase.center`) from the first tick — it never
  scouts. This is the standard "cheating AI" simplification for a lightweight
  RTS opponent.
- **Resource deposit accepts any of your own finished buildings**, not just
  the Town Hall (`economy.js`'s `findNearestOwnBuilding`) — avoids a hard
  failure mode if the Town Hall dies mid-game.
- **Weapon/armor upgrades** (`state.upgrades[side].weapon/armor`) only apply
  to `kind==='unit' && !isWorker` — buildings (including Guard Towers) and
  Peasants/Peons are unaffected. See `combat.js`'s `weaponBonus`/`armorBonus`.
- **Auto-aggro** only fires for units with `order === null` or
  `order.type === 'attackMove'`, and only targets enemy **units** (never
  buildings) within `AGGRO_RADIUS` — a unit under a plain `'move'` order
  won't detour to fight, but will still retaliate if struck first
  (`combat.js`'s `notifyDamaged`), except while harvesting/building.
- **Occupied-tile set for pathfinding is rebuilt from scratch on every path
  request** (`entities.js`'s `buildOccupiedSet`), not cached/invalidated. Fine
  at this map size (44×32) and building count; revisit if the game scales up.

## Balance numbers

All unit/building stats live in `constants.js`'s `UNIT_DATA`/`BUILDING_DATA`.
Human/orc pairs are intentionally stat-mirrored under different labels
(Peasant/Peon, Footman/Grunt, Archer/Spearman, Knight/Raider) — if you
rebalance one side, mirror it on the other unless you're deliberately
introducing asymmetry.

## Tests

`npm test` runs two suites in sequence:

- `npm run test:unit` — plain Node (`node --test`, no dependency) unit tests
  for the pure-logic modules (pathfinding, combat damage math, economy edge
  cases). These don't cover rendering, input, or the AI — that's verified by
  playing the game.
- `npm run test:e2e` — the portal contract's required Playwright smoke test
  (`tests/smoke.spec.js`). It builds (`npm run build`), serves `dist/` under
  the nested `/games/ironmarch/` path via `tests/serve.mjs` (mirroring how
  the portal actually mounts every game — a root-served static server would
  miss root-absolute asset path bugs), and asserts the page loads with a
  `[data-game-root]` element and zero console errors. Needs
  `npx playwright install chromium` once locally before it can run.

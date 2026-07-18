# Ironmarch

A Warcraft-1-style real-time strategy game. Vanilla JS + Canvas 2D, no build
step, no dependencies. Command the Human Alliance against an Orc Horde AI:
harvest gold and lumber, build a base, train an army, and destroy the enemy
base under fog of war.

## Run it locally

No bundler needed — just serve the static files over HTTP (ES modules don't
load from `file://`):

```sh
python3 -m http.server 4622
```

Then open `http://localhost:4622`.

## Controls

- **Left-click / drag** — select units (drag-box selects your units only)
- **Shift+click** — add to selection
- **Right-click** — context action: move, harvest a resource, assist a
  construction site, attack a target, or set a rally point (building selected)
- **Shift+1-9** — assign control group · **1-9** — recall it
- **WASD / arrow keys** — scroll camera · mouse to screen edge also scrolls
- **Click the minimap** — jump the camera there
- **Esc** — cancel building placement / clear selection

Select a Peasant to see build options (Farm, Barracks, Blacksmith, Guard
Tower). Select a Town Hall or Barracks to train units. Select a Blacksmith to
research weapon/armor upgrades.

## Win / lose

Destroy every enemy building to win. Lose if all of your own buildings are
destroyed.

## Architecture

Plain ES modules under `js/`, one subsystem per file — see `AGENTS.md` for the
module map and the design decisions/simplifications worth knowing before
changing anything.

## Deploying

`npm run build` stages the static files into `dist/` (portal-ingest
convention borrowed from the other `speedrungames.net` games in this
workspace). This repo has no CI/deploy pipeline wired up yet — publishing it
to speedrungames.net would mean creating the `Brynrg/ironmarch` GitHub repo
and following the same auto-deploy pattern as the other games.

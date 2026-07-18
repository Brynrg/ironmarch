# Product

## Register

product

Ironmarch is a game, not a marketing surface — closer to "product" (an
interactive tool the player operates) than "brand" (content to read). But
unlike a dashboard, the visuals *are* a large part of the experience, not
just chrome around data. Treat the HUD/panels with product-register
discipline (legible, low-friction, gets out of the way during play) and
treat the canvas-rendered game world (units, terrain, buildings, effects)
with the weight of art direction, not just UI polish.

## Users

Players browsing speedrungames.net looking for a real, replayable RTS skirmish
they can play instantly in a browser tab — no install, no account, no
loading screen. Sessions are short (10-25 minute matches) and often
opportunistic (a break between other browsing). Desktop/mouse-and-keyboard
only; no touch support. They know what an RTS is — the game leans on genre
conventions (WC1-era base-building/economy/combat) rather than teaching from
zero, but the visuals still need to carry information at a glance (whose
unit is that, is it hurt, is it under attack) since nothing pauses for them.

## Product Purpose

A Warcraft-1-style real-time strategy game: harvest gold and lumber, build a
base, train an army, and beat an AI opponent that builds and attacks back.
Success looks like a player finishing a full match and it *feeling* like a
real RTS — tense, readable, satisfying to command — despite being a
zero-dependency, no-bundler, procedurally-rendered canvas game with no
external art or audio assets.

## Brand Personality

**Classic, tactile, grounded.** Evokes 1994-era fantasy RTS: earthy, slightly
muted terrain colors; parchment-and-iron UI chrome; weight and impact in
combat rather than glossy modern sheen. Not cute, not corporate, not
mobile-freemium-bright. The game should feel like it takes its medieval
setting seriously even though every asset is procedurally drawn.

## Anti-references

- **Not** a mobile-freemium look: no candy palettes, no bouncy rounded
  cartoon shapes, no gacha-style gem/currency iconography.
- **Not** a sterile SaaS dashboard: no flat corporate blue, no generic
  sans-serif minimalism, no card grids.
- **Not** photorealistic or painterly — no bitmap sprite pretense. Everything
  is procedural canvas drawing (paths, gradients, shapes); the art direction
  should own that constraint rather than fight it.
- **Not** gradient-text / glassmorphism / any default AI-web-slop pattern in
  the HUD chrome.

## Design Principles

1. **Readability during combat beats decoration.** A player must be able to
   tell faction, unit type, and health at a glance while units are moving
   and fighting in real time.
2. **Procedural-only, and own it.** No external image/audio assets (license
   + zero-dependency constraint). Push vector shape language, gradients,
   layered strokes, and canvas particle effects rather than trying to fake
   bitmap sprites.
3. **Faction identity reads at every scale.** Human (blue) vs. Orc (red)
   must be unambiguous on the main view, the minimap, and in projectile/VFX
   color, not just in a sidebar label.
4. **Motion communicates state, not just decorates.** Hit flashes, death
   effects, construction dust, and gather sparkles should tell the player
   something changed, the instant it changes.
5. **Commit to the constraint.** Muted, earthy, slightly desaturated palette
   with a few deliberate accent colors (gold, blood-red) — not a full
   "drenched" palette, not safe gray-on-gray either.

## Accessibility & Inclusion

- Faction distinction must not rely on color alone — unit/building glyph
  shape already differs by side in addition to color; preserve that as color
  vision deteriorates or under color-blindness.
- No flashing/strobing effects (seizure safety) even when adding hit-flash
  or screen-shake VFX — keep flashes brief, low-frequency, and low-contrast
  enough to stay comfortable.
- No hard dependency on audio (currently none in the game) for conveying
  critical state.

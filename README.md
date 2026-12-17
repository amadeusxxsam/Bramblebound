# Bramblebound • Frostbell 0.8 (Split Project)

Clean, English-only multi-file layout extracted from `Bramblebound-0.8.html` (Arabic localization, RTL layout toggling, and the Arabic font have been removed).

## Project Layout

- `index.html` — Entry point (works both on static web hosts and opened locally in a browser)
- `css/styles.css` — Game styles referencing external fonts and WebP sheets
- `js/`
  - `01-sprites-and-inventory.js` — Character sprite renderer, bag, market, gear slots, drag-and-drop
  - `02-world-and-fx.js` — Village, lookout, landscape, combat HUD/FX, town canvas, synth audio, world map, skill tree, 3D mesh inspector
  - `03-bestiary-and-workshop.js` — Creatures, turn-order forecast, materials, crafting, upgrades, stockroom
  - `04-town-skills-magic.js` — Town building timers, music/audio, art skills, targeted spells, animated pixel effects
  - `05-core-and-combat.js` — Game state, save/restore, settings, profile, quests, arena, combat physics, AI, main loop
- `assets/`
  - `fonts/` — `round.ttf` (Nunito), `berry.ttf` (Fraunces)
  - `images/` — 22 WebP backgrounds, UI sheets, and spritesheets
  - `sprites/` — 81 modular character WebP parts
  - `effects/` — 20 animated PNG effect sheets (`fx01.png`–`fx20.png`)
  - `audio/` — Built-in MP3 music tracks
  - `data/` — `bounds.js` (sprite bounds) and `meshes.js` (23-part 3D mesh data)
- `scripts/build_singlefile.py` — Re-packs the project back into a single standalone offline `.html` file

## Hosting Online (Free Static Hosting)

Upload the contents of this folder to **GitHub Pages**, **Cloudflare Pages**, or **Netlify** (drag-and-drop or Git push). No build step is required to host—`index.html` runs directly as static files.

## Rebuilding a Single Offline HTML File

```bash
python3 scripts/build_singlefile.py Bramblebound-0.8.1.html
```

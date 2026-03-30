# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run bundle          # Compile src/ → bundle.js via esbuild (required before running)
npm start               # Launch the Electron app (runs bundle.js)
npm run dev             # Bundle then launch in one step
npm run build           # Bundle then package as Windows .exe installer (dist/)
```

Always run `npm run bundle` after editing any file in `src/` before launching.

## Git Workflow

Commit and push to GitHub after every meaningful change — don't batch up large amounts of work before committing.

```bash
git add <files>
git commit -m "Short imperative summary of what changed"
git push
```

**When to commit:** after each feature added, bug fixed, file created, or working state reached. The goal is that any prior working state can be restored at any time. Never leave a session with uncommitted work.

**Commit message format:** imperative mood, specific to what changed (e.g. `Fix enemy LOS check through diagonal walls`, not `Update code`). Multi-line body is encouraged for non-trivial changes. Always append:
```
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```

## Architecture

The game is a **Two-scene Three.js FPS** running inside Electron.

### Two-scene render pattern
`Game.js` maintains two separate `THREE.Scene` instances rendered back-to-back each frame:
1. **worldScene** — level geometry, enemies, projectile tracers, muzzle flash light
2. **weaponScene** — MJ glove hands + weapon mesh only

The weapon camera (`weaponCamera`) has the hands group parented directly to it so weapons always render at a fixed screen position. Between renders, `renderer.clearDepth()` is called so weapons always draw on top of the world. `renderer.autoClear = false` is required for this pattern.

### Game loop & state
- `GameState` (singleton FSM) drives everything: `MENU → PLAYING → PAUSED / DEAD / LEVEL_COMPLETE → WIN`
- The main `requestAnimationFrame` loop in `Game.js` only calls `_update()` when `GameState.is(STATE.PLAYING)`
- All subsystems are instantiated in `Game.js` and wired together there — it is the single composition root

### Collision
`CollisionManager` holds a flat array of AABB structs built once per level load from the wall grid. It uses a **slab-method ray/AABB test** (not `THREE.Raycaster`) for wall hitscan and LOS checks — faster than Three.js raycasting against many instances. Enemy mesh hit detection uses `THREE.Raycaster` against traversed mesh children.

### Level system
Levels are defined as flat row-major grid arrays in `src/levels/LevelData.js` (0 = floor, 1 = wall). `LevelBuilder` converts the grid into a single `THREE.InstancedMesh` for all wall tiles (one draw call). Coordinate conversion: `worldX = (gridX - gridWidth/2) * tileSize + tileSize/2`.

### Weapon firing
`WeaponSystem.tryFire()` dispatches to either:
- **Hitscan** (`isHitscan: true`): immediate `CollisionManager.raycastWalls` + `EnemyManager.raycastEnemies`, spawns a short-lived `BulletTracer` mesh
- **Projectile** (`isHitscan: false`): spawns a `Projectile` via `ProjectileManager` which moves it each frame and applies splash damage on wall hit

### Enemy AI
Each `Enemy` runs a 4-state machine: `PATROL → CHASE → ATTACK → DEAD`. LOS is checked via `CollisionManager.raycastWalls` from enemy position toward player — if no wall is hit before reaching the player, the enemy has sight. `SoldierEnemy` and `RobotEnemy` extend the base `Enemy` class and override only mesh construction and stat values.

### HUD
Entirely DOM/CSS — no canvas 2D drawing. The `#hud` div sits over the canvas with `pointer-events: none`. `HUD.js` uses a dirty-flag pattern to avoid writing to the DOM every frame.

### Electron bridge
`preload.js` exposes only `window.electronAPI.quit()` via `contextBridge`. The renderer has `nodeIntegration: false` and `contextIsolation: true` — treat renderer code as if it runs in a plain browser.

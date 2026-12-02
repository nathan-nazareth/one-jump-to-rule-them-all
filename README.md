# One Jump to Rule Them All

A Middle-earth 2D platformer inspired by Super Mario Bros, built with React 19, TypeScript, Vite, and Tailwind CSS 4. Play across six realms — The Shire, Mirkwood, Lake-town, Moria, Isengard, and Mount Doom — as a Halfling, Elf, or Dwarf, confronting Lobelia, the Giant Spider, the Master of Lake-town, Saruman, the Balrog, and Sauron.

## Getting started

```bash
npm install
npm run dev        # dev server on http://localhost:3000
```

Other scripts:

| Script | Purpose |
| --- | --- |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest unit suite once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | Playwright browser smoke tests (boots a dev server) |
| `npm run lint` | TypeScript check (`tsc --noEmit`) |

Requires Node.js 22.12+ (the Vite config uses `import.meta.dirname`; the Vitest toolchain needs `Map.groupBy`).

## Controls

| Action | Keyboard |
| --- | --- |
| Move | Arrow Left/Right or A/D |
| Jump / Wall-kick | Space, Arrow Up, W, Z |
| Crouch / Enter pipe | Arrow Down or S |
| Run / Action | Shift, X, J, K |
| Pause | P or Escape |
| Restart stage | R (while playing) |
| Sound | M |
| Start / advance | Enter |

Mobile browsers get an on-screen touch pad automatically.

## Configuration

Copy `.env.example` if you need environment variables. `DISABLE_HMR=true` (as a real process environment variable, e.g. `DISABLE_HMR=true npm run dev`) disables Vite HMR/file-watching — useful for automated tooling editing files while the dev server runs. `GEMINI_API_KEY` and `APP_URL` are placeholders reserved for the AI Studio hosting platform; the game itself is fully client-side and makes no network calls.

## Architecture

```
src/
  main.tsx                  React entry point
  App.tsx                   UI shell: HUD, menus, keyboard/touch input wiring
  components/
    BossHealthBar.tsx       Boss HUD overlay (pure component)
  game/
    types.ts                Shared domain types (tiles, entities, HUD snapshot)
    levels.ts               Level geometry and entity placement data (pure data)
    engine.ts               GameEngine: simulation loop, physics, collisions,
                            enemies, bosses, scoring; owns requestAnimationFrame
    renderer.ts             Canvas draw pass (parallax, tiles, entities, HUD)
    particles.ts            Pure particle burst factories
    audio.ts                SoundEngine: WebAudio sfx + chiptune music themes
    storage.ts              localStorage persistence (records), crash-safe parsing
```

The engine is a single class driven by a fixed clamped-delta `requestAnimationFrame` loop (`dt` clamped to [0, 50ms], so background tabs cannot tunnel the simulation). React only observes the engine through a throttled `HudSnapshot` callback (~120ms), so gameplay never re-renders the UI per frame.

## Testing

The Vitest suite runs in bare Node — no browser required:

- `src/game/levels.test.ts` — validates every level's grid integrity (spawns, coins, enemies, hazards, platforms, pipe warps, sub-areas, bounds).
- `src/game/engine.test.ts` — drives `GameEngine` through a stubbed canvas and a deterministic frame stepper (lifecycle, pause semantics, stage flow, destroy).
- `src/game/engine.stages.test.ts` — full simulation smoke of every stage under held input, including canvas state-stack leak detection.
- `src/game/rank.test.ts` — mastery-rank thresholds and stage-record merging.
- `src/game/particles.test.ts` — structural invariants of every particle factory.
- `src/game/audio.test.ts` — the sound engine's mute state machine without a WebAudio context.
- `src/game/storage.test.ts` — persistence round-trips against malformed data.

Playwright E2E tests (`tests/e2e/`) run the real game in Chromium: boot to title, start a stage, assert the simulation animates and freezing works, and watch the console for errors across every interaction.

## Deployment

The repository produces a static build in `dist/`. It is designed for the AI Studio hosting flow; do not run deployment commands from this workspace.

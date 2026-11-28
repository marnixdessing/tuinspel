# De tuin van Marko

A small Dutch garden game for a gift exchange. Four seasons, one minigame each. After every round the game says which present to open; then the player starts the next round when ready. Made for phones in portrait, opened through a QR code.

| Round | Season | Minigame |
|---|---|---|
| 1 | Zomer | Drag the watering can to the six dry plants |
| 2 | Herfst | Tap the eight ripe corn plants to harvest them |
| 3 | Winter | Wipe the snow away, then hang the bird feeder on the post |
| 4 | Lente | Tap when the marker is in the green zone to chop the tree |

Nothing can be failed: every minigame always ends in success.

## Running it

Needs Node 22.

```sh
npm install
npm run dev        # dev server on http://localhost:5173, also reachable on the local network
npm test           # unit tests (Vitest)
npm run lint
npm run typecheck
npm run build      # static site in dist/
```

## Testing a round

- `?round=N` (1 to 4) jumps straight to that round, e.g. `http://localhost:5173/?round=3`.
- Progress is saved in `localStorage`. A refresh resumes where the player was: during a round the minigame starts over, on an end screen the end screen shows again.
- Hold the title screen for 3 seconds to clear the save and start over.

## Where things are

| What | Where |
|---|---|
| All Dutch text | `src/i18n/nl.ts` |
| Rounds, seasons and the present number shown per round | `src/config/rounds.ts` |
| Season colours | `src/config/seasons.ts` |
| Sprites drawn in code, tile frame numbers | `src/config/sprites.ts`, `src/config/tiles.ts`, see `docs/ASSETS.md` |
| Save and round flow | `src/state/` |
| Scenes (title, round, end screen, final) | `src/scenes/` |
| Minigames | `src/minigames/` |

Each minigame is a class that gets a context (`scene`, `season`, `setHint`, `complete`) and calls `complete()` when done; `Round` handles the dialogue around it.

## Deploying

GitHub Pages via GitHub Actions on every push to `main`. See `docs/DEPLOY.md`.

## Credits

- Tiles: [Tiny Farm](https://kenney.nl) by Kenney, CC0.
- Font: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans), SIL Open Font License (`public/assets/fonts/OFL.txt`).

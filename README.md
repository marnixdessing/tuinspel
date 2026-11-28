# De tuin van Marko

A small Dutch garden game for a gift exchange. Four seasons, one minigame each. After every round the game says which present to open; then the player starts the next round when ready. Made for phones in portrait, opened through a QR code.

Every screen shows the same garden: a tree, a moestuin and a schuurtje with a feeder post. It changes colour with the season and shows what the player has done so far. Each round zooms into the part of the garden where its minigame happens, and back out when it's done.

| Round | Season | Spot | Minigame |
|---|---|---|---|
| 1 | Zomer | Moestuin | Drag the watering can to the six dry plants. Watered plants dry out again and wilt when they run low, after which they need filling up completely. Drying is too fast to win in the first 30 seconds and slows down the longer the round takes, so it always ends; all six have to be green at the same time |
| 2 | Herfst | Moestuin | Whack-a-mole: tap the ripe corn as it pops up until eight are in the crate. Then clean the seeds by dragging the sieve side to side, or by shaking the phone |
| 3 | Winter | Schuurtje | Wipe 90% of the marked patch clear while snow keeps falling back on it (heavily at first, lighter over time, so it always ends), then hang the bird feeder on the post |
| 4 | Lente | Tree | Tap when the marker is in the green zone; eight chops fell the tree |

Nothing can be failed: every minigame always ends in success. The final screen has a "Opnieuw spelen" button that starts over.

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
| Rounds, seasons, garden spot and the present number shown per round | `src/config/rounds.ts` |
| The garden and how it looks after each round | `src/garden/`, spot positions in `src/config/garden.ts` |
| Season colours | `src/config/seasons.ts` |
| Sprites drawn in code, tile frame numbers | `src/config/sprites.ts`, `src/config/tiles.ts`, see `docs/ASSETS.md` |
| Save and round flow | `src/state/` |
| Scenes (title, round, end screen, final) | `src/scenes/` |
| Minigames | `src/minigames/` |

Each minigame is a class that gets a context (`scene`, `season`, `setHint`, `say`, `complete`) and calls `complete()` when done; `Round` handles the zoom and the dialogue around it. Tuning values (drying speed, pop-up times, chops needed, sieve work) are constants at the top of the files in `src/minigames/`.

## Deploying

GitHub Pages via GitHub Actions on every push to `main`. See `docs/DEPLOY.md`.

## Credits

- Tiles: [Tiny Farm](https://kenney.nl) by Kenney, CC0.
- Font: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans), SIL Open Font License (`public/assets/fonts/OFL.txt`).

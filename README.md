# De tuin van Marko

A small Dutch garden game for a gift exchange. Four seasons, one minigame each. Made for phones in portrait, opened through a QR code that comes with the first present, so the first round can be played right away. After every round the game says to open a present; the presents aren't numbered and can be opened in any order. The present opened after each of the first three rounds holds a password, and the next round only starts once one of them is typed in. Any of the three passwords works after any round, ignoring capitals, spaces and accents. After the last round the game goes on to the final screen without one.

To play without presents, build with `VITE_PASSWORDS=false`. That build holds no passwords and skips the end screens: every round goes straight on to the next, and after the last one to the final screen.

Every screen shows the same garden: a tree, a moestuin and a schuurtje with a feeder post. It changes colour with the season and shows what the player has done so far. Each round zooms into the part of the garden where its minigame happens, and back out when it's done.

| Round | Season | Spot | Minigame |
|---|---|---|---|
| 1 | Zomer | Moestuin | Drag the watering can to the six dry plants. Watered plants dry out again and wilt when they run low, after which they need filling up completely. Drying is too fast to win in the first 15 seconds and slows down the longer the round takes, so it always ends; all six have to be green at the same time |
| 2 | Herfst | Moestuin | Whack-a-mole: tap the ripe corn as it pops up until eight are in the crate. Then drag bulbs from the crate (they can be grabbed anywhere on it) into the six plots while an edelhert keeps coming to eat them; tap it to chase it off. An eaten bulb has to be planted again. The deer comes less often over time, so it always ends; all six have to be planted at the same time |
| 3 | Winter | Schuurtje | Wipe 90% of the marked patch clear while snow keeps falling back on it (heavily at first, lighter over time, so it always ends), then hang the bird feeder on the post |
| 4 | Lente | Tree | Tap when the marker is in the green zone; eight chops fell the tree |

Nothing can be failed: every minigame always ends in success. The final screen has a "Opnieuw spelen" button that starts over, and a "Minispellen" button that opens a menu with every minigame to play on its own. That includes the sieve: drag the sieve side to side, or shake the phone, until the seeds are clean. Playing from the menu skips the story and doesn't change the saved progress.

## Running it

Needs Node 22.

```sh
npm install
npm run dev        # dev server on http://localhost:5173, also reachable on the local network
npm test           # unit tests (Vitest)
npm run lint
npm run typecheck
npm run build      # static site in dist/
VITE_PASSWORDS=false npm run build   # the same, without presents and passwords
```

## Testing a round

- `?round=N` (1 to 4) jumps straight to that round, e.g. `http://localhost:5173/?round=3`. This skips the passwords, also on the live site.
- Progress is saved in `localStorage`. A refresh resumes where the player was: during a round the minigame starts over, on an end screen the end screen (and its password field) shows again.
- Hold the title screen for 3 seconds to clear the save and start over.

## Where things are

| What | Where |
|---|---|
| All Dutch text | `src/i18n/nl.ts` |
| Rounds (their minigames, season and garden spot), the passwords, and the season and spot each minigame uses in the menu | `src/config/rounds.ts` |
| The garden and how it looks after each round | `src/garden/`, spot positions in `src/config/garden.ts` |
| Season colours | `src/config/seasons.ts` |
| Sprites drawn in code, tile frame numbers | `src/config/sprites.ts`, `src/config/tiles.ts`, see `docs/ASSETS.md` |
| Save, round flow and the password check | `src/state/` |
| The `VITE_PASSWORDS` flag | `src/config/features.ts` |
| Scenes (title, round, end screen, final, minigame menu) | `src/scenes/` |
| Minigames | `src/minigames/` |

Each minigame is a class that gets a context (`scene`, `season`, `setHint`, `complete`) and calls `complete()` when done. A round can have more than one: `Round` plays them in order, with a line from Marko (`NL.minigame.intro`) before each one after the first, and handles the zoom and the dialogue around them. Tuning values (drying speed, pop-up times, deer visits, chops needed, sieve work) are constants at the top of the files in `src/minigames/`.

## Deploying

GitHub Pages via GitHub Actions on every push to `main`. See `docs/DEPLOY.md`.

## Credits

- Tiles: [Tiny Farm](https://kenney.nl) by Kenney, CC0.
- Font: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans), SIL Open Font License (`public/assets/fonts/OFL.txt`).

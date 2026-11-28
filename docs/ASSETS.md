# Assets

## Tiles

`public/assets/kenney-tiny-farm/tilemap_packed.png`, from Kenney's [Tiny Farm](https://kenney.nl) pack (CC0, see `License.txt` next to it). 16 x 16 tiles, 12 columns, 11 rows, no spacing. A tile's frame number is `row * 12 + column`, counting from 0. The game draws everything at 2x.

| Used for | Frame |
|---|---|
| Soil plot | 0 |
| Dry plant (summer, before watering) | 43 |
| Watered plant | 42 |
| Unripe corn (autumn) | 29 |
| Ripe corn (autumn) | 30 |
| Harvest crate | 11 |
| Watering can | 84 |
| Axe | 87 |
| Pine tree | 15 |
| Small pine | 27 |
| Bush | 39 |
| Bare tree | 2, 14 |
| Tree stump | 26 |
| Sunflower | 83 |
| Stones | 77 |

Frame numbers are kept in `src/config/tiles.ts`.

## Seasons

The pack has no seasonal tiles. At startup the sheet is copied once per season with some greens swapped for other colours (`src/config/seasons.ts`), giving the textures `tiles-zomer`, `tiles-herfst`, `tiles-winter` and `tiles-lente`. The swap only replaces exact colour matches, so pixel edges stay clean. Crops are always drawn from the unchanged sheet so ripe and unripe stay recognisable.

## Drawn in code

Sprites the pack doesn't have are defined as pixel grids in `src/config/sprites.ts`, using only colours from the pack (`src/config/palette.ts`):

| Sprite | Size |
|---|---|
| `bird-1`, `bird-2` (wing up, wing down) | 16 x 16 |
| `feeder` (bird feeder) | 16 x 16 |
| `post` (feeder post with hook) | 24 x 32 |
| `shed` (schuurtje) | 24 x 24 |
| `sieve` | 24 x 9 |
| `bowl` | 20 x 5 |
| `drop` (water drop) | 6 x 7 |
| `deer-1`, `deer-2` (edelhert, two walking frames) | 24 x 24 |
| `bulb` (flower bulb) | 8 x 8 |
| `mound` (soil over a planted bulb) | 12 x 5 |
| `tulip` | 16 x 16 |

Each drawn sprite also gets a copy per season with the season's colour swap (`shed-winter` has a snowy roof). To change one, edit its rows: one character per pixel, `.` is transparent, the other letters are listed in `SPRITE_COLORS`.

## Avatar

`public/assets/avatar.png`: Marko's portrait, 64 x 64. Shown in the dialogue box.

## The garden

`src/garden/GardenMap.ts` draws the garden every screen shares: the pine (frame 15, a stump after spring), the `shed` and `post` sprites, and the moestuin of six soil plots. `src/garden/gardenState.ts` decides what the moestuin and feeder look like before and after each round: after the herfst round the plots show the `mound` sprite, and in spring and on the final screen they flower as `tulip`s. The barn tiles in the pack (90 to 131) were too big for a small shed at this scale, which is why the shed is drawn in code.

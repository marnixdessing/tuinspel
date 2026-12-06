# Deploying

The game is a static site, hosted on GitHub Pages and built by GitHub Actions on every push to `main`.

## First time

1. Create a **public** repository on a free personal GitHub account and push the project, with `main` as the default branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow by hand under **Actions → Deploy to GitHub Pages → Run workflow**).
4. After the run, the game is live at `https://<user>.github.io/<repo>/`.

The build uses relative paths (`base: './'`), so the repository name doesn't matter.

## Every change after that

Push to `main`. The workflow lints, runs the tests, builds and deploys. A failing test stops the deploy.

## Without presents

To deploy a version that plays all rounds without stopping for a password, add this to the `npm run build` step in `.github/workflows/deploy.yml`:

```yaml
      - run: npm run build
        env:
          VITE_PASSWORDS: 'false'
```

## QR code

Generate a PNG for the live URL to print with the poem:

```sh
npx qrcode -o qr.png "https://<user>.github.io/<repo>/"
```

Scan it with a phone before printing.

## Before printing

- Set the passwords in `src/config/rounds.ts` and put one in each of the presents that holds a password (see the README). Skip this for a build without presents.
- Play through once on a phone, ideally the phone it will be played on.
- Clear the save on that phone (hold the title for 3 seconds) so the game starts at the beginning.

## Phone shake

The sieve (in the "Minispellen" menu) can also be moved by shaking the phone. Browsers only give motion data to https pages, so this works on GitHub Pages but not on the dev server opened over the local network. iPhones ask for permission the first time. Dragging the sieve always works.

## Public repository

The source, the avatar image and the passwords are public: anyone who finds the repository can read them. The game never names what is in the presents.

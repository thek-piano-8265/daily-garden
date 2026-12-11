# Daily Garden

Every habit is a plant. Show up, and it grows. Miss a day, and a rain day may save it.

Daily Garden is a tiny, offline-first habit tracker that turns each habit into a
plant you can watch grow. No account, no server, no tracking: everything stays in
your browser.

## Why

Most habit apps punish you the moment you miss a single day: the streak resets to
zero and motivation goes with it. Daily Garden rewards consistency but forgives
real life. Every 7 days you show up, you earn a **rain day** (up to 2 saved) that
automatically covers one missed day, so a busy Tuesday does not wipe out a month
of effort.

## Features

- **Plants that grow**: Seed → Sprout (3 days) → Sapling (10) → Young tree (21) → Blooming tree (40).
  Each plant is drawn as SVG and has its own shape, seeded from the habit id.
- **Water today**: one tap to mark the habit done; tap again to undo.
- **Thirsty plants**: a plant droops when you skipped both today and yesterday.
- **Forgiving streaks**: rain days earned every 7 done days fill single gaps.
- **Weekly target**: choose 1–7 days per week; the card shows `This week x/target`.
- **12-week heatmap** per habit, with an accessible label on every cell.
- **Backup**: export to a JSON file and import it on another device (validated, 2 MB limit).
- **Works offline**: installable PWA with a service worker cache.
- **Safe by design**: all user text is rendered with `textContent`, never `innerHTML`.

## Run it

- Open `index.html` in any modern browser, or
- Serve the folder (for example with GitHub Pages) to enable offline install.

## Tests

```
node tests/garden.test.js
```

The core logic (`garden.js`) has no DOM dependency, so stages, streaks, rain days,
weekly counts, heatmap and import validation are unit tested in Node.

## Files

| File | Role |
|---|---|
| `index.html` | Page layout and card template |
| `style.css` | Responsive styles (desktop and mobile) |
| `garden.js` | Pure habit logic: stages, streaks, rain days, heatmap, validation |
| `plant.js` | SVG plant drawing per growth stage |
| `app.js` | UI, local storage, export/import |
| `sw.js` | Offline cache |
| `manifest.webmanifest`, `icon.svg` | Install metadata and icon |
| `tests/garden.test.js` | Unit tests for `garden.js` |

## Privacy

Data is stored only in `localStorage` on your device under the key
`daily-garden-v2`. Nothing is sent anywhere.

## License

MIT

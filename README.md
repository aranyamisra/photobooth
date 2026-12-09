# Snaproom

A free photo booth that runs entirely in your browser. Pick a strip layout, beat the countdown, then style the result with filters, borders, a caption and a retro date stamp, and download it as a PNG.

No backend, no accounts, no uploads. Your photos never leave your device.

Built by [Aranya Misra](https://github.com/aranyamisra).

## Features

- **Strip layouts:** 2, 3 or 4 frames in a vertical strip, or a 2×2 grid
- **Countdown capture:** a 3-2-1 timer before each shot with a flash effect, and a 3, 5 or 10 second setting
- **Sounds:** synthesized shutter click and countdown beeps (can be muted)
- **Retake:** redo the whole strip or just a single frame, and your edits are kept
- **Filters:** Original, B&W, Sepia, Vintage (faded, grainy, vignette) and Warm film
- **Borders:** Plain, Rounded, Double line, Stitched and Film strip
- **Captions:** six font styles, with text that shrinks to fit
- **Frame colors:** five colors for the strip background
- **Date stamp:** an orange retro stamp in the format `'26 12 07`, which can be toggled off
- **Export:** PNG named from the site name, caption and date, like `snaproom-birthday-2026-12-07-1542.png`
- **Landing page:** animated booth hero, how it works, and feature highlights

## Tech stack

- [React](https://react.dev) with [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com) (v4, via the `@tailwindcss/vite` plugin)
- Browser APIs: `getUserMedia` for the camera, Canvas for compositing and filters, Web Audio for sounds

## Getting started

You need a recent version of [Node.js](https://nodejs.org) (check Vite's docs for the exact minimum).

```bash
# install dependencies
npm install

# start the dev server
npm run dev
```

Open the local URL that Vite prints (usually `http://localhost:5173`) and allow camera access when the browser asks.

If you're setting the project up from scratch, the Tailwind packages are installed with:

```bash
npm install tailwindcss @tailwindcss/vite
```

### Other scripts

```bash
npm run build     # production build in dist/
npm run preview   # serve the production build locally
npm run lint      # run the linter
```

## Project structure

```
├── index.html                  # page shell and Google Fonts
├── vite.config.js              # React and Tailwind plugins
└── src/
    ├── main.jsx                # app entry
    ├── App.jsx                 # steps: landing, layout, capture, edit
    ├── config.js               # site name (APP_NAME)
    ├── index.css               # Tailwind theme, buttons, landing animations
    ├── components/
    │   ├── Landing.jsx         # landing page and animated booth
    │   ├── LayoutPicker.jsx    # choose a strip layout
    │   ├── Capture.jsx         # camera, countdown, flash, sounds
    │   └── Editor.jsx          # filters, borders, captions, download
    └── lib/
        ├── strip.js            # layouts, filters, borders, canvas compositor
        └── sounds.js           # Web Audio shutter and beeps
```

## How it works

1. **Capture:** `Capture.jsx` shows a mirrored live preview. For each shot it counts down, flashes, and draws the current video frame to a canvas, center-cropped to 4:3 and mirrored.
2. **Compositing:** `renderStrip` in `strip.js` draws every photo onto one canvas with padding, a border style, a caption and the date stamp.
3. **Filters:** these are applied with pixel math (`getImageData`) rather than `ctx.filter`, because Safari doesn't support `ctx.filter` on canvas.
4. **Export:** the canvas is converted with `canvas.toBlob()` and downloaded as a PNG.

## Customizing

- **Rename the site:** edit `APP_NAME` in `src/config.js`. Also update `<title>` in `index.html`.
- **Change the countdown options:** edit `COUNTDOWNS` in `src/components/Capture.jsx`.
- **Add a layout, filter, border, font or frame color:** add an entry to `LAYOUTS`, `FILTERS`, `BORDERS`, `FONTS` or `FRAMES` in `src/lib/strip.js`. Filters and borders also need a branch in `applyFilter` or `renderStrip`. New fonts also need adding to the Google Fonts link in `index.html`.
- **Change colors and fonts of the app itself:** edit the `@theme` block in `src/index.css`.

## Browser notes

- The camera needs a secure context: `https://` or `localhost`.
- Rounded borders and the film strip use `ctx.roundRect`, which needs a recent browser (Safari 16 or newer).
- The landing page title sizing uses container query units (`cqw`), supported in current Chrome, Safari and Firefox.

## Deploying

Because everything runs in the browser, any static host works. Build the project and deploy the `dist/` folder.

- **Vercel / Netlify:** connect the repo. The build command is `npm run build` and the output directory is `dist`.
- Camera access requires HTTPS, which both provide by default.
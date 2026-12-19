# Grab MC Skin (`sana-mc-skins`)

[![CI](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/ci.yml/badge.svg)](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/pages.yml/badge.svg)](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Free 3D Minecraft Java Edition skin and cape viewer and PNG downloader. No build step, no runtime dependencies.

Live: https://grabmcskin.us.ci/

Made by [@axolotldeveloper](https://github.com/axolotlsdeveloper-hub).

## Features

- Custom WebGL renderer with nearest-neighbor filtering, UV edge insets, context-loss recovery, and Canvas 2D fallback.
- 10-segment spring-damper cloth cape simulation with pose waves, turn inertia, and torso/leg collision clearance.
- Parallel lookups across `api.minetools.eu`, `crafthead.net`, and `playerdb.co` with `cache: 'no-store'`, selecting the newest signed Mojang profile timestamp.
- Direct image fallbacks (`crafthead.net`, `mineskin.eu`, `mc-heads.net`, `minotar.net`) if JSON profile APIs fail.
- Supports `64x64`, legacy `64x32` (strips solid-opaque hat layers on render while preserving the raw download), HD square skins, and Classic (4px) / Slim (3px) models.
- Downloads raw skin PNG, cape PNG (when present), 2x transparent 3D snapshot, and legacy `64x64` conversion.
- Local `.png` upload, drag-and-drop onto the viewport, and deep links via `?user=<name>` or `#<name>`.

## Usage

Open `index.html` directly in a browser, or run a local server:

```bash
python -m http.server 8000
```

Controls: drag to orbit, scroll/pinch to zoom, `/` to focus search, `Esc` to blur.

## Checks

```bash
node scripts/check.mjs
```

Validates HTML markup, single-file rules, HTTPS-only remote URLs, CSS brace balance, and inline JS syntax. Runs automatically via GitHub Actions on pushes and PRs.

## Deployment

`.github/workflows/pages.yml` publishes `index.html`, `.nojekyll`, and `CNAME` to GitHub Pages on every push to `main`.

## Privacy

Everything runs client-side with no backend or tracking. Username lookups go directly from the browser to the public CORS endpoints above; uploaded PNG files stay in memory.

Not affiliated with Mojang or Microsoft.

## License

MIT. See [LICENSE](LICENSE).

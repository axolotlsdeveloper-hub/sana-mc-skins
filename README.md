# sana-mc-skins

[![CI](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/ci.yml/badge.svg)](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/pages.yml/badge.svg)](https://github.com/axolotlsdeveloper-hub/sana-mc-skins/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A minimal, zero-dependency, single-file 3D Minecraft Java Edition skin inspector and downloader built with pure HTML, CSS, and WebGL.

**Live demo:** https://axolotlsdeveloper-hub.github.io/sana-mc-skins/

## Features

- **Real-time 3D rendering** — Custom WebGL engine with nearest-neighbor pixel filtering, UV edge insets to prevent seam bleeding, `webglcontextlost` recovery, and a Canvas 2D fallback.
- **Articulated cloth cape physics** — 10-segment spring-damper mesh with traveling waves tied to movement poses, subtle turn inertia, and torso/leg collision clearance.
- **Always-fresh lookups** — Queries multiple CORS-enabled profile APIs in parallel with `cache: 'no-store'` and selects the highest signed Mojang profile `timestamp`.
- **Instant downloads & conversion** — Download the raw skin PNG, optional cape PNG, a 2× transparent 3D snapshot, or convert legacy `64×32` skins to modern `64×64`.
- **Full format support** — Modern `64×64`, legacy `64×32` (with Java-matched opaque-hat cleanup for rendering while preserving the original download), HD square skins, and `Classic (4px)` / `Slim (3px)` arm models.
- **Zero dependencies & offline ready** — Everything lives in a single `index.html`. Opens locally with a built-in default skin and supports uploading or dragging in local `.png` files.
- **Deep links** — Open `?user=<username>` or `#<username>` to load a player directly.

## Quick Start

Open [`index.html`](index.html) directly in any modern browser — no build step or server required.

To serve locally (optional):

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/?user=Notch`.

## Controls

| Action | Control |
| --- | --- |
| Orbit camera | Drag (mouse or touch) |
| Zoom | Scroll wheel or pinch |
| Focus search | `/` |
| Blur search | `Esc` |
| Poses | `Idle`, `Walk`, `Run`, `Static` |
| Overlays | `Hat`, `Jacket`, `Sleeves`, `Pants`, `Cape` |
| Local preview | Click `Upload` or drag a `.png` onto the stage |

## How Freshness Works

When you look up a username, the app queries three CORS-enabled Mojang profile proxies in parallel and picks the candidate with the newest signed Mojang session `timestamp`:

| Priority | Provider | Role |
| --- | --- | --- |
| Parallel race | `api.minetools.eu` | UUID → profile lookup (`max-age=300`) |
| Parallel race | `crafthead.net` | Direct profile JSON |
| Parallel race | `playerdb.co` | Cached profile JSON fallback |
| Direct image fallback | `crafthead.net`, `mineskin.eu`, `mc-heads.net`, `minotar.net` | Used only if all JSON endpoints fail |

Textures themselves are fetched from Mojang's content-addressed `textures.minecraft.net` URLs.

## Verification

Run the automated check locally (requires Node.js 20+):

```bash
node scripts/check.mjs
```

This validates the inline JavaScript syntax, HTML metadata, HTTPS-only remote references, and single-file constraints. The same check runs automatically in GitHub Actions on every push and pull request.

## Deployment (GitHub Pages)

The repository includes [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which deploys only `index.html` and `.nojekyll` to GitHub Pages on every push to `main`.

Live site: https://axolotlsdeveloper-hub.github.io/sana-mc-skins/

## Privacy

- Runs 100% client-side with no backend, analytics, cookies, or tracking.
- Player lookups are sent directly from your browser to the public CORS endpoints listed above.
- Uploaded PNG files stay strictly in browser memory.

## Disclaimer

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.

## Contributing & Security

See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`SECURITY.md`](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

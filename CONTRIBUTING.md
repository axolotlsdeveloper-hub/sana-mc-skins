# Contributing

Thank you for helping improve Skin Viewer.

## Guiding Principles

- Keep the application strictly a **single self-contained `index.html`** with zero runtime JS dependencies.
- Keep the interface minimal and focused.
- Maintain accessibility (`aria-pressed`, keyboard navigation, `prefers-reduced-motion`).

## Local Verification

Before opening a pull request, run:

```bash
node scripts/check.mjs
```

Also manually verify your change in a modern browser across both desktop and narrow mobile viewports (including checking the browser console for errors).

## Pull Requests

1. Fork the repository and create a focused branch from `main`.
2. Keep diffs small and well-scoped.
3. Ensure `CI` passes.

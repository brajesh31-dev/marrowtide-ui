# Contributing to Marrowtide UI

Marrowtide is a small set of browser-native instrument controls. A change should make a control easier to integrate, easier to operate, or more expressive without obscuring its state.

## Choose the right surface

- Work in the component's top-level directory for fixes isolated to a control. The standalone demo must not register the other controls.
- Change the root entry only when the public import list changes. Do not rename an existing custom element or change an event payload without documenting the compatibility effect.
- For a gallery-only fix, leave component source untouched. The gallery exists to compare the real controls, not to replace the standalone demos.
- Keep illustrations self-contained and preserve applicable attribution. Do not introduce hosted fonts, scripts, or imagery as a convenience.

## Reproduce locally

From the repository root, run `python3 -m http.server 8000` and open both the root gallery and the relevant component directory. The controls are ES modules, so use HTTP instead of opening the files directly. The test runner requires Node.js with its built-in WebSocket and a local Chromium executable. Set `CHROME_PATH` if the executable is not named chromium.

Run these checks before submitting:

1. `npm test` for structure and API contracts.
2. `npm run build` for the static Pages output.
3. `npm run test:packages` for packed package contents and offline installation.
4. `npm run test:browser` for real Chromium input and motion checks.

For an interaction change, include initial, mid-transition and settled states. Exercise the native keyboard path, check at mobile width, and enable reduced motion. For canvas, confirm that nothing keeps repainting after the value settles. For SVG, confirm that focus and the text value remain legible while the artwork moves.

## What to include

Explain the problem, the affected entry point, the before/after behavior, and the checks performed. Use a brief clip for choreography changes if it helps reviewers distinguish timing from styling. Keep one relevant file per commit in this repository; no empty commits. File bugs using the issue form and report vulnerabilities using [SECURITY.md](SECURITY.md) rather than posting sensitive details publicly.

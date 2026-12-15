# Marrowtide UI

![Side view of the MT–03 research vessel against bathyal contour lines](assets/research-dive.svg)

[![Verify and deploy Pages](https://github.com/brajesh31-dev/marrowtide-ui/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brajesh31-dev/marrowtide-ui/actions/workflows/pages.yml) · [MIT license](LICENSE)

Operate a bioluminescent research vessel through three dependency-free Web Components. Canvas optics and SVG artwork are original and produced locally without downloaded images, fonts, audio, or third-party scripts.

[Live gallery](https://brajesh31-dev.github.io/marrowtide-ui/) · [Accessibility](ACCESSIBILITY.md) · [Architecture](docs/ARCHITECTURE.md) · [Release checklist](RELEASE.md)

## Contents

- [Controls](#controls)
- [Integration](#integration)
- [Quickstart](docs/QUICKSTART.md)
- [Local development](#local-development)
- [Architecture](docs/ARCHITECTURE.md)
- [Accessibility](ACCESSIBILITY.md)
- [Support and troubleshooting](SUPPORT.md)
- [Security reporting](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Release checklist](RELEASE.md)
- [Artwork notice](NOTICE)

## Controls

| Component | Element | Independent package |
| --- | --- | --- |
| [Pressure Lens](pressure-lens/) | `<marrow-pressure-lens>` | `npm install @brajesh31-dev/marrowtide-ui-pressure-lens` |
| [Lantern Shutter](lantern-shutter/) | `<marrow-lantern-shutter>` | `npm install @brajesh31-dev/marrowtide-ui-lantern-shutter` |
| [Drift Trim](drift-trim/) | `<marrow-drift-trim>` | `npm install @brajesh31-dev/marrowtide-ui-drift-trim` |

## Integration

The commands describe package names and work against the registry only after that version has been published there. GitHub Packages users must configure the GitHub registry scope and authenticate separately. The optional umbrella package is `@brajesh31-dev/marrowtide-ui`; importing it registers all three controls.

```js
import "@brajesh31-dev/marrowtide-ui-pressure-lens";
```

```html
<marrow-pressure-lens value="700"></marrow-pressure-lens>
```

These browser modules need a browser or browser test environment. Import after hydration in SSR frameworks. Serve the repo root over HTTP for local demos, e.g. `python3 -m http.server 8000`. Each folder includes an isolated demo.

## Local development

Run `npm test`, `npm run build`, `npm run test:packages`, and `npm run test:browser` with Chromium installed. Set `CHROME_PATH` if Chromium is not discoverable under the standard executable names. No build-time npm dependencies are needed.

Released under MIT. Original code and procedural artwork © 2026 Brajesh Kumar.

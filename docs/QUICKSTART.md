# Marrowtide quickstart

## Try one control without a build

Serve the repository root over HTTP and open the standalone demo at `pressure-lens/`. To reproduce the embedding without its demo stylesheet, create a new HTML file next to the folder:

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pressure lens test</title>
  <script type="module" src="./pressure-lens/pressure-lens.js"></script>
  <marrow-pressure-lens value="540"></marrow-pressure-lens>
</html>
```

Use the native range to read depth in metres. `Home` and `End` select the bounds; the arrow keys adjust the value. There is no shared stylesheet or second JavaScript file to add for the control to operate.

## React to user changes

```js
const lens = document.querySelector("marrow-pressure-lens");
await customElements.whenDefined("marrow-pressure-lens");
lens.addEventListener("marrow-input", ({ detail }) => {
  console.log("Selected depth:", detail.value);
});
lens.value = 700;
```

The property assignment updates the instrument without emitting a user event. The same `marrow-input` event is used by Drift Trim (signed degrees, not metres). Lantern Shutter emits `marrow-change` with an `open` boolean and can be operated with its button.

## Choose a package

For the smallest integration choose a single scoped component package. Use the umbrella package when you need all three, or use its export subpaths for named controls. See [the install matrix](../README.md#controls). Package names in this project refer to GitHub Packages; configure that registry and authenticate there. Do not place registry credentials in sources, package manifests, or browser code.

## Check the environment

These are client-side ES modules. Render the element markup from a server if needed, but import the package in the browser. Keep a server-rendered label or explanation where useful for people who cannot load JavaScript. The automated browser checks use Chromium with keyboard and mobile/touch emulation, plus reduced motion. They do not establish physical-device, Safari, or Firefox compatibility.

# Pressure Lens

A flexural glass viewport warps a living colony in response to depth.

```sh
npm install @brajesh31-dev/marrowtide-ui-pressure-lens
```

```js
import "@brajesh31-dev/marrowtide-ui-pressure-lens";
```

```html
<marrow-pressure-lens></marrow-pressure-lens>
```

The optional initial `value` attribute and numeric `value` property accept 0–1100 meters. `marrow-input` emits a composed event with `detail.value` on user input. Programmatic property setters do not emit user events. The native control is keyboard operable, and reduced-motion users get immediate visual updates.

## Operate the viewport

The pressure lens starts at 460 m unless an initial value is supplied. Arrow keys make 1 m adjustments; Home and End select the depth bounds. Pointer and touch use the same native range. The depth meter and accessible range value report the selected depth immediately.

The original Canvas scene separates the etched lens, a moving water plane, and seven bioluminescent subjects. In a depth change the glass and its gauge lead, displaced contours and backscatter follow, then the flexing colony filaments finish settling. Input during a transition uses the state currently on screen rather than jumping back to the previous target. The scene is still when idle. Reduced motion skips the transient flex, recoil, and sweep and renders the same settled depth immediately.

The depth bands and artwork are an illustrative interface, not observations of a real marine species or an instrument-grade measurement.

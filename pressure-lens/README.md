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

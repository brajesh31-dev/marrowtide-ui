# Drift Trim

Compare signed port or starboard drift on a brass gauge. The vane follows the selected angle first; the deeper fibers move next, and longer foreground kelp trails behind. The illuminated arc indicates the side and magnitude without relying on color. Center returns the illustrated water to rest.

```sh
npm install @brajesh31-dev/marrowtide-ui-drift-trim
```

```js
import "@brajesh31-dev/marrowtide-ui-drift-trim";
```

```html
<marrow-drift-trim></marrow-drift-trim>
```

The optional initial `value` attribute and numeric `value` property accept integer degrees from −45 to +45. User input and Center emit composed `marrow-input` with `detail.value`. Programmatic property setters do not emit user events. Use the native range with pointer, touch or keyboard (arrows for a one-degree change, Home or End for the limits), or press Center to reset. The range announces both direction and magnitude. Reduced motion updates the vane and both kelp layers immediately.

# Drift Trim

Sheared kelp fibers and a damped vane visualize port and starboard drift.

```sh
npm install @brajesh31-dev/marrowtide-ui-drift-trim
```

```js
import "@brajesh31-dev/marrowtide-ui-drift-trim";
```

```html
<marrow-drift-trim></marrow-drift-trim>
```

The optional initial `value` attribute and numeric `value` property accept integer degrees from −45 to +45. User input and Center emit composed `marrow-input` with `detail.value`. Programmatic property setters do not emit user events. The native control is keyboard operable, and reduced-motion users get immediate visual updates.

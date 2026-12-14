# Lantern Shutter

Nine cast-metal blades pull apart to uncover a glowing photophore.

```sh
npm install @brajesh31-dev/marrowtide-ui-lantern-shutter
```

```js
import "@brajesh31-dev/marrowtide-ui-lantern-shutter";
```

```html
<marrow-lantern-shutter></marrow-lantern-shutter>
```

The optional initial `open` attribute and Boolean `open` property control the shutter. User toggles emit the composed event `marrow-change` with `detail.open`. Programmatic property setters do not emit user events. The native control is keyboard operable, and reduced-motion users get immediate visual updates.

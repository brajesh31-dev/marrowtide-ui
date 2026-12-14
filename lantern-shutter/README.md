# Lantern Shutter

The clutch twists first, the nine engraved leaves retract, and the photophore's gills catch the light as the iris clears. Closing fades the lamp before the clutch settles. The chamber holds its final pose; nothing animates continuously.

```sh
npm install @brajesh31-dev/marrowtide-ui-lantern-shutter
```

```js
import "@brajesh31-dev/marrowtide-ui-lantern-shutter";
```

```html
<marrow-lantern-shutter></marrow-lantern-shutter>
```

The reflected Boolean `open` property and `open` attribute stay in sync, so changing either updates the button and aperture. User toggles emit the composed event `marrow-change` with `detail.open`. Programmatic property setters do not emit user events. The native control is keyboard operable, and reduced-motion users get immediate visual updates.

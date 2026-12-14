# Marrowtide architecture

Marrowtide has three standalone custom elements. The umbrella module imports them, and each control's demo imports just its own module. Each element handles its own value and drawing. No control requires a global animation loop, network assets, or code from another demo.

```mermaid
flowchart LR
    Human[Keyboard, touch or pointer] --> Native[Native range or button]
    Native --> State[Normalize and store public state]
    State --> Readout[Update visual and spoken state immediately]
    State --> Effect[Update canvas or SVG target]
    State --> Event[Emit composed event for user input]
    Effect --> Settle[Finish motion, then stop drawing]
    Reduced[Reduced motion] --> Settle
```

| Element | Public state | Rendering | User event |
| --- | --- | --- | --- |
| `marrow-pressure-lens` | `.value`, 0–1100 metres | Canvas redraws only while the displayed depth is catching up | `marrow-input`: `{ value }` |
| `marrow-lantern-shutter` | `.open`, reflected to the `open` attribute | CSS stages an SVG clutch, iris blades and illumination | `marrow-change`: `{ open }` |
| `marrow-drift-trim` | `.value`, −45° to +45° | SVG vane and kelp react to one normalized CSS value | `marrow-input`: `{ value }` |

The range and button remain usable when an illustration is unavailable. Setting a property updates the control without sending a user event. Listen on the element or a containing gallery to react to events crossing the shadow boundary.

For local validation, `npm run test:packages` tests separate package installs; `npm run test:browser` tests the gallery and standalone modules. The Pages build writes the source revision to `dist/version.json` so release checks can reconcile deployed files with the tested commit.

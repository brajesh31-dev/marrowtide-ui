# Marrowtide support

Start with the [live gallery](https://brajesh31-dev.github.io/marrowtide-ui/). Follow the individual instrument link to compare its standalone behavior with your integration.

| Symptom | What to check |
| --- | --- |
| An instrument renders as an empty element | Serve the page over HTTP. In browser developer tools, confirm the module request returned JavaScript and that the tag matches the module you imported. |
| The demo works but a bare package import fails | Use a bundler or import map for bare module names. In the checkout, use the relative module URL from the [quickstart](docs/QUICKSTART.md). |
| Setting a value updates the illustration but the listener stays silent | Property assignments update state silently. Operate the range or shutter button to exercise the user event. |
| The motion differs between devices | Record the reduced-motion setting, browser version and input method. Compare the numeric readout or shutter state as well as the animation. |

For a reproducible problem, [open an instrument issue](https://github.com/brajesh31-dev/marrowtide-ui/issues/new?template=instrument-bug.yml). Include the route or package import, initial state, action and observed result. Remove registry credentials from installation logs. For security concerns, follow [private reporting guidance](SECURITY.md).

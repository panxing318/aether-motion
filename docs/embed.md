# Embed Aether Motion in HTML

Paste this into a webpage that allows JavaScript. The script registers a custom element and includes the renderers for all 80 scenes. No package manager, framework or API key is required.

```html
<script defer src="https://panxing318.github.io/aether-motion/embed.js"></script>
<aether-motion scene="medusa" controls>Animated jellyfish</aether-motion>
```

Include the script once per page. Pick a [scene ID](catalog.md) or [edit a scene in Studio](https://panxing318.github.io/aether-motion/#studio?id=banner&word=HELLO). GitHub README files use the [SVG cover editor](https://panxing318.github.io/aether-motion/#covers) instead.

## Make it yours

```html
<aether-motion id="poster" scene="banner" word="HELLO" format="1" duration="6" controls paused>
  HELLO
</aether-motion>

<style>
  #poster { max-width: 30rem; margin: auto; }
  #poster::part(controls) { border-radius: 8px; }
</style>

<script>
  customElements.whenDefined('aether-motion').then(() => {
    const poster = document.querySelector('#poster');
    poster.setAttribute('word', 'BONJOUR');
  });
</script>
```

The component fills the available width. Its `format` determines height. All settings are live. Changing the scene restarts that scene. Calling `play()` or `pause()` controls playback. Read `paused` and `currentTime` to inspect the current state and playhead in seconds.

| Attribute | Values |
| --- | --- |
| `scene` | [Scene ID](catalog.md), defaults to `medusa` |
| `controls` | Include to show the play/pause button |
| `paused` | Include to start paused |
| `word` | Up to 32 characters for kinetic typography. Departures displays the first 14 |
| `text` | Caption of up to 60 characters |
| `x`, `y`, `size` | Caption position from 0 to 1 along each axis and size from 0.04 to 0.4 |
| `target` | Whole number from 0 to 99999999 for `pulse-count` |
| `format` | 0 landscape, 1 square, 2 portrait |
| `duration`, `speed` | 1–12 whole seconds and 0.2–2 times the base speed |
| `intensity`, `density` | 0.3–1.8 and 0.4–1.6 |
| `ease` | 0 linear, 1 ease out, 2 ease in-out |
| `palette` | 0 Acid Forest, 1 Solar Flare, 2 Deep Current, 3 Ultraviolet, 4 Cyber Candy, 5 X-Ray |

Keep `controls` or supply your own accessible pause button. Reduced motion starts the artwork paused. A user can still press Play. The animation suspends when the element leaves the viewport or the tab is hidden. The fallback inside the element appears before the script loads. Put essential text outside the animation as ordinary HTML.

## Host a fixed version

The live URL follows the project’s latest deployment. For a fixed version, download [embed.js](https://panxing318.github.io/aether-motion/embed.js) and serve it alongside your HTML. You can also build it from a checkout with `npm ci` followed by `npm run embed`. Keep the license header. The resulting `public/embed.js` works offline and makes no further network requests.

The element requires a modern browser with Canvas 2D. The [scene index](catalog.md) marks scenes that additionally need WebGL 2. An unsupported scene displays a status message. Change `scene` to a Canvas 2D ID such as `banner` to recover. When debugging a local build, run `npm run test:embed` with Chrome installed or set `CHROME_PATH` to a Chromium executable.

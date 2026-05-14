# Hydra Cheatsheet

Full docs: <https://hydra.ojack.xyz/docs/> · Book: <https://hydra-book.glitch.me/>

In Strudel, run `await initHydra()` once before any Hydra call.

---

## Sources (start a chain)

```javascript
osc(freq, sync, offset)     // animated wave; freq=spacing, sync=scroll speed
shape(sides, size, smooth)  // polygon
noise(scale, offset)        // perlin-like
voronoi(scale, speed, blur) // cellular
gradient(speed)             // rainbow gradient
solid(r, g, b, a)           // flat color
src(o0)                     // feedback: read from an output buffer
src(s0)                     // read from a source slot (webcam, image, …)
```

## External sources (s0–s3)

```javascript
s0.initCam()                // first webcam
s0.initCam(1)               // a specific camera by index
s0.initVideo("url.mp4")
s0.initImage("url.png")
s0.init({ src: someCanvas }) // any HTMLCanvasElement / video element
s0.initScreen()             // screen capture (HTTPS only, prompts user)
```

Then `src(s0)` uses it as a source.

## Outputs (o0–o3)

```javascript
.out(o0)              // render this chain to output 0 (default)
render(o1)            // make output 1 the visible one
render()              // show all four in a 2×2 grid
```

## Color & geometry

```javascript
.color(r, g, b)
.colorama(amount)            // hue rotation
.invert(amount)
.contrast(amount)
.brightness(amount)
.luma(threshold, tolerance)  // binary threshold
.hue(shift)
.saturate(amount)
.posterize(bins, gamma)
.thresh(threshold, tolerance)

.scale(amount, x, y)
.rotate(angle, speed)
.kaleid(sides)
.repeat(x, y, offsetX, offsetY)
.repeatX(n) .repeatY(n)
.scrollX(amount, speed)
.scrollY(amount, speed)
.pixelate(x, y)
```

## Modulation (one source distorts another)

```javascript
.modulate(source, amount)
.modulateScale(source, amount)
.modulateRotate(source, multiple)
.modulateHue(source, amount)
.modulatePixelate(source, multiple, offset)
.modulateRepeat(source, repeatX, repeatY, offsetX, offsetY)
.modulateScrollX(source, amount, speed)
.modulateScrollY(source, amount, speed)
```

## Blending

```javascript
.blend(source, amount)       // linear interpolate
.add(source, amount)
.mult(source, amount)        // multiply (good for masks)
.diff(source)                // absolute difference
.mask(source)                // alpha-mask by source luma
.layer(source)               // alpha composite
```

---

## Bridging to Strudel: `H()` and `P()`

Both available inside `strudel.cc` after `await initHydra()`.

### `H("pattern")` — stepped
Returns a function Hydra accepts. Value changes instantly when a hap onset fires.

```javascript
shape(H("3 4 5 6"))         // sides snap from 3→4→5→6 on hap onsets
```

### `P("pattern")` — smoothed
Same but interpolates between values.

```javascript
shape(P("3 4 5 6"))         // sides slide between values
shape(P("3 4 5 6").range(3, 8))  // remap min/max
```

### `cc(0)`, `cc(1)`, …
MIDI controller values (if you have a MIDI controller plugged in and Strudel sees it).

---

## Common idioms

```javascript
// kaleidoscope of slowly drifting oscillator
osc(20, 0.05, 0).kaleid(6).rotate(0, 0.05).out(o0)

// noise warping a shape
shape(4).modulate(noise(2), 0.1).out(o0)

// feedback (use src(o0) as input to o1)
osc(30, 0.1).out(o0)
src(o0).modulate(src(o1), 0.02).scale(0.99).color(1, 0.5, 0.8).out(o1)
render(o1)

// webcam through kaleidoscope
s0.initCam()
src(s0).kaleid(5).colorama(0.4).out(o0)

// pattern-driven everything
let p = "3 4 5 6"
osc(20).kaleid(H(p)).rotate(0, P(p).range(-0.5, 0.5)).out(o0)
n(p).scale("D:dorian").s("piano")
```

---

## Gotchas

- **Single-typo crashes**: a missing parameter blackens the canvas. Hit `Ctrl+Z` and re-evaluate the last known good block.
- **`render(o1)` is sticky**: if you switch to `o1`, your `.out(o0)` won't show until you call `render(o0)` or `render()`.
- **`src(s0)` before init**: if `s0` isn't initialized, you get a black source. Call `s0.init(...)` first.
- **Canvas size**: Hydra renders to its canvas at the canvas's intrinsic resolution. If the canvas is small, low res. Set `canvas.width`/`height` before creating the Hydra instance.
- **`H()` vs raw numbers**: Hydra args can be numbers, functions, or arrays. `H(...)` returns a function — that's why it works for live patterns.

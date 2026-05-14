# Challenge 02 — PATTERN EYES

**Still in [strudel.cc](https://strudel.cc). No local setup.**

You drive Hydra visuals from Strudel's *pattern algebra* — not FFT, not amplitude.

The standard audio-reactive sketch reads a microphone, runs FFT, maps low frequencies to size and high frequencies to color. The visual reacts to *what the sound has already become*. That's a layer of indirection — the sound is sampled, summed, blurred into a vector of magnitudes.

Strudel doesn't need that. The pattern is *structured data*. It knows it's playing the third note of a five-note sequence in this cycle. It knows the note is `eb4`. It knows the chord context. You can read that *directly* and route it to a visual.

One pattern. Two outputs. Synchronised because they share a source, not because one is chasing the other.

---

## DO THIS FIRST

In `strudel.cc`. Paste, evaluate.

```javascript
await initHydra()

let sides = "3 4 5 [6 7]*2"

shape(H(sides), 0.6, 0.05)
  .color(H("0.5 0.8 0.2"), H("0.1 0.5 0.9"), H("0.9 0.1 0.4"))
  .rotate(H("0 0.25 0.5 0.75"))
  .scale(H("0.5 1 0.8 1.2"))
  .out(o0)

n(sides).scale("A:minor").s("piano").room(1)
```

You should hear a melody and see a shape changing geometry in sync. *Not* because the visual is reading the audio. Because both are reading the same mini-pattern string `"3 4 5 [6 7]*2"`.

---

## THE KEY IDEAS

### `await initHydra()`
Must be called once before any Hydra function. Sets up the canvas, hooks Hydra into Strudel's clock so the cycles line up.

### `H("pattern")`
The bridge. `H` converts a Strudel mini-notation string into a signal that Hydra functions accept. The signal advances on Strudel's clock — events arrive when the pattern says they should, not at 60fps.

```javascript
osc(H("10 20 40"), 0.1, 1).out(o0)
//   ^── 10 lines this beat, 20 next, 40 after
```

### `P("pattern")`
Like `H` but smoothed — interpolates between values. Use when you want continuous motion, not stepped changes.

```javascript
shape(4).scale(P("0.3 1 0.5 1.5").smooth(0.8)).out(o0)
```

### One pattern → both sides
The whole point. Define the pattern once, use it for both.

```javascript
let p = "<c3 eb3 g3 [bb3 c4]>"
n(p).scale("A:minor").s("piano")
shape(4).rotate(H(p)).out(o0)
```

---

## HYDRA IN 60 SECONDS

Hydra is a chain. Each function returns something you can keep chaining.

**Sources** (start a chain):
```
osc(freq, sync, offset)     waves
shape(sides, size, smooth)  polygon
noise(scale, offset)        perlin-ish noise
voronoi(scale, speed, blur) cell pattern
solid(r, g, b, a)           flat color
gradient(speed)             rainbow gradient
src(o0)                     feedback from output 0
```

**Color/geometry**:
```
.color(r, g, b)
.colorama(amount)
.rotate(angle, speed)
.scale(size, x, y)
.kaleid(sides)
.invert(amount)
.contrast(amount)
.luma(threshold, tolerance)
.hue(shift)
```

**Modulation** (one source distorts another):
```
.modulate(source, amount)
.modulateRotate(source, multiple)
.modulateScale(source, amount)
.modulateHue(source, amount)
```

**Blending**:
```
.blend(source, amount)
.add(source, amount)
.mult(source, amount)
.diff(source)
.mask(source)
.layer(source)
```

**Output**:
```
.out(o0)     // o0, o1, o2, o3 are the four output buffers
```

[Full reference here](../../references/hydra-cheatsheet.md).

---

## TRY THESE

```javascript
// Pattern drives kaleidoscope sides, color, modulation amount
await initHydra()

let p = "<3 4 5 6 8 5>"

osc(20, 0.1, 0)
  .kaleid(H(p))
  .colorama(P(p, 0.5).range(0.1, 0.5))
  .rotate(0, 0.1)
  .modulateRotate(noise(3), H("0 0.2 0.5 0.8"))
  .out(o0)

n(p).scale("D:dorian").s("sawtooth").lpf(800)
```

```javascript
// Two outputs feeding into each other — visual feedback driven by pattern
await initHydra()

let beat = "<1 0 0.5 0.7>*4"

osc(40, 0.1).kaleid(4).out(o0)
src(o0)
  .modulate(src(o1), H(beat).range(0, 0.05))
  .scale(0.98)
  .color(1, 1, H(beat))
  .out(o1)
render(o1)

s("bd*4, hh*8").bank("RolandTR909").gain(H(beat))
```

```javascript
// Audio and visual diverge — same root pattern, different transforms
await initHydra()

let root = "c3 eb3 g3 bb3"

// Audio plays it normally
n(root).scale("A:minor").s("piano").slow(2)

// Visual plays it twice as fast
shape(H(root))
  .rotate(P(root).fast(2))
  .out(o0)
```

---

## DONE

You have a Strudel pattern where:
- The mini-notation drives *both* sound and visual
- Changing the pattern string visibly changes Hydra without you touching `shape()` or `osc()`
- The visual stays in sync with the audio cycle — not chasing it via FFT

---

## GO DEEPER

Use *different* pattern transformations on visual vs. audio. Same root pattern. `.fast(2)` on the visual, `.slow(2)` on the audio. The divergence is intentional and *visible* — you can see the structure drift relative to what you hear.

This is when "audio-reactive" stops meaning anything and "pattern-mediated" starts.

---

## NEXT

Challenge 03 brings the room into the visual. Webcam → segmentation → Hydra source. The pattern is still in charge — but now the medium is people.

See [`snippets.js`](snippets.js) for more starters.

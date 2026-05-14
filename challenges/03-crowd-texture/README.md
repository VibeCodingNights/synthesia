# Challenge 03 — CROWD AS TEXTURE

**Local setup. Webcam in your browser.**

You pipe a webcam feed through ml5.js body segmentation, take the resulting mask, and use it as a Hydra texture source. The humans in front of the camera become the visual medium — isolated, transformed, rhythmically modified by a Strudel pattern.

Not "the visual reacts to the room." The visual *is* the room, refracted.

---

## SETUP

Webcam APIs need `localhost` or HTTPS. From the repo root:

```bash
npx serve .
# open http://localhost:3000/challenges/03-crowd-texture/
```

Chrome. Allow camera. First load downloads ~5MB of model weights and takes 3–8 seconds.

You'll see your webcam feed on the left, the segmentation mask in the middle (white silhouettes on black), and the Hydra output on the right.

Edit `main.js`, refresh the browser. There is no hot-reload.

---

## WHAT'S WIRED UP FOR YOU

`index.html` loads:
- `ml5.js` v1.0 (CDN)
- `hydra-synth` (CDN)
- `@strudel/web` (CDN) — Strudel without the REPL UI
- Three `<canvas>` and `<video>` elements

`main.js` already does:
- Grabs the webcam stream into `<video id="webcam">`
- Starts ml5 `bodySegmentation` with the `SelfieSegmentation` model
- On every segmentation frame, draws the mask onto `#mask-canvas`
- Initializes Hydra on `#hydra-canvas`
- Wires the mask canvas as Hydra source `s0`

What's left to you is **the chain after `src(s0)`** and **the Strudel pattern driving it**.

---

## WHAT YOU DO

Open `main.js`. Find the `// === YOUR CODE BELOW ===` marker. Edit two things:

**1. The Hydra chain.** Right now it's:

```javascript
src(s0).out(o0)
```

Make it interesting. Try:

```javascript
src(s0)
  .color(1, 0.3, 0.8)
  .modulate(noise(3, 0.1), 0.05)
  .kaleid(H("3 4 5 6"))
  .out(o0)
```

**2. The Strudel pattern.** Right now it's:

```javascript
silence
```

Replace with whatever you want playing. The same mini-patterns you used in `H(...)` for the visual can drive the audio:

```javascript
let p = "3 4 5 6"
src(s0).kaleid(H(p)).out(o0)
n(p).scale("D:dorian").s("triangle").room(1)
```

---

## THE MASK IS A 2D SIGNAL

This is the conceptual jump from Challenges 01–02. There, `H(pattern)` was a 1-dimensional time-varying number. Here, `s0` is a 2D image — every pixel is a value (mask: 1 inside a person, 0 outside).

Hydra modulation reads neighboring pixels. So when you do:

```javascript
osc(40).modulate(src(s0), 0.1)
```

The mask's *shape* deforms the oscillator. The room's silhouettes physically push the wave around.

Things to try with the mask:
- **`.mask(src(s0))`** — only show output where people are
- **`.diff(src(s0))`** — difference blend: contours where the mask edges are
- **`.modulate(src(s0), 0.05)`** — gentle warping by body shape
- **`.modulatePixelate(src(s0), 100)`** — pixelate stronger where people are
- **`.luma(0.5).colorama(P("0 0.5 0.3"))`** — threshold the mask, rainbow-shift it

---

## DONE

- The webcam feed is going through segmentation (you see white silhouettes in the middle canvas)
- Your Hydra chain uses `src(s0)` as a source — not just oscillators
- A Strudel pattern is playing
- At least one parameter of the Hydra chain is driven by `H(...)` or `P(...)` from a Strudel mini-pattern

When you wave at the camera, the visual changes shape. When the pattern advances, the visual changes character.

---

## GO DEEPER

### Negative space
Switch `maskType: "person"` to `maskType: "background"` in `main.js`. Now the room *minus* the people is the texture. The crowd becomes a void.

### Body parts
ml5 also has `BodyPix` with `maskType: "parts"` — different body parts come out in different colors. Swap the model:

```javascript
ml5.bodySegmentation("BodyPix", { maskType: "parts" }, ...)
```

Hydra reads the colored mask as 3 separate channels — you can route different body parts to different effects.

### Multiple sources
The mask canvas is `s0`. You can also init `s1` with the raw webcam feed:

```javascript
s1.init({ src: document.getElementById('webcam') })
```

Then `src(s1).mask(src(s0))` gives you the unmodified webcam with the background dropped to black — the room cut out as a stencil.

---

## STUCK

| Symptom | Try |
|---|---|
| Black mask canvas | ml5 hasn't loaded yet. Wait 5–10s. Check console for errors. |
| `getUserMedia` permission denied | Click camera icon in URL bar, allow. Reload. |
| Hydra canvas is black | Typo in your chain. Open console. Check for "missing parameter". |
| Mask works but Hydra ignores it | Check that `s0.init({ src: maskCanvas })` ran *after* Hydra was initialized. |
| Audio doesn't start | Click anywhere on the page. AudioContext needs a gesture. |

See [sharp-edges](../../references/sharp-edges.md) for more.

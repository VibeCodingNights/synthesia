# Sharp Edges

The stuff that will burn you. Print this. Tape it to the venue wall.

---

## AudioContext

Browsers block audio until a user gesture. Strudel's REPL handles this — its play button satisfies the gesture. Custom setups don't.

**Symptom**: page loads, no audio, no error, console says "AudioContext was not allowed to start".

**Fix**: bind audio start to a click.
```javascript
document.body.addEventListener('click', () => {
  audioCtx.resume();           // raw WebAudio
  // OR for Strudel:
  silence.play();              // dummy play to kick the context
}, { once: true });
```

Challenge 03/04 already do this — the "click anywhere to start audio" prompt.

---

## Webcam: HTTPS or localhost

`getUserMedia()` will not work from a `file://` URL. It also won't work from arbitrary HTTP hosts. Only:

- `http://localhost`
- `http://127.0.0.1`
- `https://anything`

**Fix**: `npx serve .` (or `python3 -m http.server`) from the repo root. Don't double-click `index.html`.

---

## ml5 v1.0 broke a lot of APIs

If a tutorial uses any of these, ignore it:
- `ml5.poseNet()` → use `ml5.bodyPose()`
- `ml5.bodyPix()` → use `ml5.bodySegmentation("BodyPix", ...)`
- `ml5.imageClassifier()` callback shape changed
- `ml5.faceApi()` → use `ml5.faceMesh()`

Always check the [v1.0 docs](https://docs.ml5js.org/) — older docs at `learn.ml5js.org` describe the old API.

---

## ml5 first-load lag

The TFJS WASM backend downloads 5–8MB the first time. On flaky WiFi this can stall.

**Symptom**: black mask canvas, no errors.

**Fix**: be patient (10s), or pre-load the page on the venue WiFi at setup time so the browser caches the weights.

---

## Hydra crashes to black on a single typo

A missing parameter, a non-existent function, a syntax error — the canvas goes black with no on-screen error.

**Fix**: open the browser console. Hydra errors are logged. Hit `Ctrl+Z` in the editor and re-evaluate the last working version. *Save working versions as comments above your in-progress code.*

---

## AnalyserNode FFT is linear

If you go off-script and reach for FFT — half your bins are above 10kHz, which is mostly noise. The energy you care about (kick, snare, bass) lives in the bottom 10% of the bin space.

**Fix**: `fftSize: 2048` minimum. Then resample logarithmically before using. But: you came here to *not use FFT*. Use hap data. That's the whole point.

---

## Strudel pre-1.0 API drift

Strudel is pre-1.0. Function names and behavior can shift between releases. The REPL at `strudel.cc` is always current; snippets in this repo are tested against the REPL as of the event date.

If a function in this repo's snippets doesn't work in `strudel.cc`:
1. Check the [Strudel docs](https://strudel.cc/learn/) — the function may have been renamed.
2. The hosted REPL is the source of truth.

Common pre-1.0 surprises:
- `.lpf()` and `.cutoff()` are aliases — both work.
- `.s()` vs `.sound()` — both work; `.s()` is canonical.
- `clip` parameter doesn't always do what tutorials say — set `.legato(1)` instead for sustain.

---

## `@strudel/web` vs the REPL

The standalone `@strudel/web` bundle (used in challenges 03/04) is a *subset* of the REPL. Some helpers (like `._pianoroll()`) don't render outside the REPL because there's no UI to draw into.

What works everywhere: `note`, `n`, `s`, `stack`, `cat`, `silence`, all `.fx()` chains, `H` and `P` (with Hydra loaded), pattern transformations.

What's REPL-only: the visualizer methods (`._pianoroll`, `._punchcard`, `._scope`).

---

## Hydra `src(o0)` feedback flickers

A pure feedback loop (`src(o0).out(o0)`) is unstable — Hydra reads while writing.

**Fix**: feed back through `o1`:
```javascript
osc(30).out(o0);
src(o0).modulate(src(o1), 0.02).scale(0.99).out(o1);
render(o1);
```

---

## Webcam mirror mismatch

By convention, the webcam display is mirrored (so it feels like a mirror). But the segmentation mask is *not* mirrored — it's in the camera's native orientation.

**Fix**: apply the same `transform: scaleX(-1)` to both the `<video>` and the mask `<canvas>`. The challenge HTML files do this.

---

## CDN unreliability

Single point of failure: unpkg.com or jsdelivr.com going down. Mitigation:
- Download the deps once at home, commit them to a `vendor/` folder, and point `<script src>` at them.
- Or: cache the page on the venue WiFi the day before so service workers / browser cache cover you.

For an event night this is overkill, but if CDN flakiness has hosed you before — vendor the files.

---

## Webcam picks the wrong camera

If the laptop has an internal cam *and* an external one, Chrome picks based on a stale preference.

**Fix**: click the camera icon in the URL bar, select the right camera, reload. Or in code:

```javascript
navigator.mediaDevices.enumerateDevices().then((devices) => {
  // find your camera by label, pass its deviceId in getUserMedia constraints
});
```

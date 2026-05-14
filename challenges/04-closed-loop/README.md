# Challenge 04 — CLOSED LOOP

**Local setup. The hard problem.**

You close the loop. The crowd's aggregate motion becomes a Strudel control signal. Movement shapes sound. Sound shapes visual. Visual is the crowd, transformed.

This is the whole premise of the night — when you wave at the camera, the music responds; when the music responds, the visual responds; the visual *is* the room. A self-modulating system with humans in the loop.

The hard part isn't the wiring. It's making the mapping feel synesthetic instead of gimmicky.

---

## SETUP

Same as Challenge 03. From the repo root:

```bash
npx serve .
# open http://localhost:3000/challenges/04-closed-loop/
```

Allow camera. Click once to start audio.

---

## ARCHITECTURE

```
   webcam
     ↓
   ml5 bodySegmentation
     ↓
   mask canvas ──────────────► Hydra s0 (texture source)
     ↓                              ↑
   optical flow ─────► motionValue ─┤
                          ↓         │
                       Strudel ─────┘
                          ↓
                       audio out
```

The new piece is `lib/optical-flow.js`. It diffs the current mask frame against the previous one and gives you one number per frame: a normalized magnitude of motion across the whole mask (0 = still, ~1 = wild). Plus a direction vector if you want it.

You feed that number into Strudel as a control signal. Then you feed the same number into Hydra. Now the crowd is steering both sides.

---

## WHAT'S WIRED FOR YOU

`main.js` already:
- Webcam → segmentation → mask canvas → Hydra `s0` (same as Ch 03)
- Imports `computeFlow` from `lib/optical-flow.js`
- On each segmentation frame, computes flow against the previous frame
- Smooths the magnitude with an exponential moving average
- Exposes the smoothed value at `window.motionValue` and `window.motionX` / `window.motionY`

Scroll to `// === YOUR CODE BELOW ===`. Two things to wire:

**1. Map motion to something musical.**

```javascript
n("c3 eb3 g3 bb3")
  .scale("A:minor")
  .s("sawtooth")
  .lpf(400 + window.motionValue * 2000)   // motion opens the filter
  .fast(1 + window.motionValue * 3)       // motion speeds up the pattern
```

`window.motionValue` is read every event evaluation. Strudel polls it.

**2. Map motion to something visual.**

```javascript
src(s0)
  .modulate(noise(3), window.motionValue * 0.5)
  .colorama(window.motionValue * 0.3)
  .out(o0)
```

For Hydra you'll often want to wrap in a `() => window.motionValue` so it re-reads the global each frame:

```javascript
src(s0).rotate(0, () => window.motionValue * 2).out(o0)
```

---

## DONE

- You see the smoothed `motionValue` updating in the debug HUD (top-right)
- Waving at the camera measurably changes a musical parameter
- Waving at the camera measurably changes a visual parameter
- Sitting still for ~5 seconds makes the pattern settle — the system has *quiet*

The room collectively controls the output.

---

## GO DEEPER

### Direction, not just magnitude
`computeFlow()` also returns `directionX` and `directionY` (signed, -1..1). Wire `directionX` to stereo panning and `directionY` to Hydra rotation:

```javascript
note("c3 e3 g3 b3").pan(0.5 + window.motionX * 0.5)
src(s0).rotate(() => window.motionY * Math.PI).out(o0)
```

### Pattern switching
Don't map motion to *one parameter*. Map it to *which pattern is playing*:

```javascript
let still   = note("c3").s("sine").gain(0.4).room(1).slow(2)
let active  = stack(
  s("bd*4, hh*8").bank("RolandTR909"),
  note("<c3 eb3 g3 bb3>*4").s("sawtooth").lpf(1200)
)

// crossfade between them based on motion
stack(
  still.gain(() => 1 - window.motionValue),
  active.gain(() => window.motionValue)
)
```

A still room is ambient. An active room is breakbeat. The transition is the room's behavior, not a knob.

### Density of motion, not just magnitude
The flow utility gives you global motion. You could partition the mask into a 4×4 grid and run flow on each cell — now you have *where* in the room people are moving. Route different regions to different voices. The left half of the room plays the left synth.

This is more work but it's where the night gets interesting. The room becomes a spatial controller.

---

## STUCK

| Symptom | Try |
|---|---|
| `motionValue` is always 0 | Open console. Did `computeFlow` log an error? Check that the mask is rendering (look at the mask panel). |
| `motionValue` is always ~1 | Either you're moving the camera, or the smoothing got bypassed. Check the EMA constants in `main.js`. |
| Audio doesn't react | Strudel re-evaluates per cycle, not per frame. Some functions accept `() => value`, others read the variable at eval time. If in doubt, wrap in `() => window.motionValue`. |
| Hydra doesn't react | Hydra needs functions, not numbers, for live values. `rotate(window.motionValue)` reads once; `rotate(() => window.motionValue)` reads every frame. |
| It feels gimmicky | Yes. That's the whole problem. Try mapping motion to slower-changing things (filter cutoff, room size, pattern density) instead of fast-changing things (pitch, volume). The brain forgives gradual coupling. |

See [sharp-edges](../../references/sharp-edges.md) and [optical-flow.js](../../lib/optical-flow.js) source for more.

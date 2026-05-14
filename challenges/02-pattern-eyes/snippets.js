// CHALLENGE 02 — PATTERN EYES
// All blocks paste into strudel.cc. Run `await initHydra()` once at top.


// ─── 0. INIT ───────────────────────────────────────────────────────
// Run this once per REPL session before any Hydra functions.

await initHydra()


// ─── 1. HELLO HYDRA ────────────────────────────────────────────────
// Confirm Hydra is alive. No Strudel sync yet.

osc(20, 0.1, 1).out(o0)


// ─── 2. PATTERN DRIVES SIDES ───────────────────────────────────────
// H("...") turns a mini-pattern into a Hydra signal locked to Strudel's clock.

let sides = "3 4 5 [6 7]*2"

shape(H(sides), 0.6, 0.05)
  .rotate(0.5, 0.1)
  .out(o0)

n(sides).scale("A:minor").s("piano").room(1)


// ─── 3. PATTERN DRIVES COLOR ───────────────────────────────────────
// Each note paints the shape its own color, locked to the audio cycle.

let pat = "<c3 eb3 g3 bb3 c4>"

shape(4, 0.5, 0.02)
  .color(H(pat).range(0, 1), 0.5, H(pat).range(1, 0))
  .out(o0)

n(pat).scale("A:minor").s("sawtooth").lpf(800).room(0.5)


// ─── 4. SMOOTHED VS STEPPED (P vs H) ───────────────────────────────
// H is stepped — values change instantly at hap onset.
// P is smoothed — values interpolate between haps.

let p = "0 1 0.3 0.8"

osc(40, 0.1)
  .scale(P(p, 0.5))      // smooth scale changes
  .rotate(0, H(p))       // sudden rotation snaps
  .out(o0)


// ─── 5. KALEID + MODULATE ──────────────────────────────────────────
// Two patterns: one for kaleidoscope sides, one for modulation.

let k = "<3 4 5 6 8>"
let m = "0 0.1 0.3 0.5"

osc(15, 0.1, 1)
  .kaleid(H(k))
  .modulate(noise(2, 0.1), H(m).range(0, 0.4))
  .rotate(0, 0.05)
  .out(o0)

n(k).scale("D:dorian").s("triangle").room(0.7).slow(2)


// ─── 6. FEEDBACK LOOP ──────────────────────────────────────────────
// Visual feedback — output reads itself, modulated by pattern.

let pulse = "<1 0.3 0.7 0.1>*4"

osc(60, 0.1).kaleid(6).out(o0)

src(o0)
  .modulate(src(o1), H(pulse).range(0, 0.06))
  .scale(0.98)
  .color(1, H(pulse), 1)
  .out(o1)

render(o1)

s("bd*2, hh*8").bank("RolandTR909").gain(H(pulse).range(0.3, 1))


// ─── 7. AUDIO/VISUAL DIVERGENCE ────────────────────────────────────
// Same root pattern. Visual is 2x as fast as audio.
// The structure drifts visibly against what you hear.

let root = "c3 eb3 g3 bb3"

n(root).scale("A:minor").s("piano").slow(2).room(0.7)

shape(5, 0.5, 0.03)
  .rotate(P(root).fast(2))
  .color(H(root).range(0, 1), 0.5, 1)
  .out(o0)


// ─── 8. CHORD-AS-GEOMETRY ──────────────────────────────────────────
// The chord progression *is* the visual structure.

let chord = "<[c3,eb3,g3] [g2,b2,d3] [a2,c3,e3] [f2,a2,c3]>"

stack(
  note(chord).s("triangle").gain(0.4).room(1),
  note("c5 eb5 g5 bb4").s("sine").gain(0.3).delay(0.5)
)

osc(10, 0.1)
  .kaleid(P(chord.struct("1 1 1 1")).range(3, 8))
  .colorama(H(chord).range(0, 0.3))
  .modulateScale(noise(1, 0.2), 0.1)
  .out(o0)


// ─── 9. THE BRIDGE ─────────────────────────────────────────────────
// One pattern. Drums. Bass. Lead. Color. Kaleid. Rotation.
// If this feels synesthetic instead of reactive — you got it.

await initHydra()

let beat   = "<1 0 0.5 0.7>*4"
let melody = "<c3 eb3 g3 bb3 c4 bb3 g3 eb3>"
let chord  = "<[c3,eb3,g3] [bb2,d3,f3] [ab2,c3,eb3] [g2,b2,d3]>"

stack(
  s("bd*2, ~ cp ~ cp").bank("RolandTR909").gain(H(beat)),
  s("hh*16").gain(0.3),
  note(melody).s("triangle").delay(0.4).room(0.8),
  note(chord).s("sawtooth").lpf(600).gain(0.4)
)

osc(20, 0.1, 1)
  .kaleid(P(melody).range(3, 8))
  .color(H(beat).range(0.3, 1), H(melody).range(0, 1), 1)
  .rotate(0, P(chord).range(-0.1, 0.1))
  .modulateRotate(noise(2), H(beat).range(0, 0.5))
  .out(o0)

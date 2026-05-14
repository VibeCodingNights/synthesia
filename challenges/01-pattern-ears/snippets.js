// CHALLENGE 01 — PATTERN EARS
// Copy any block into strudel.cc and hit Ctrl+Enter.
// Each block is self-contained.


// ─── 1. FIRST PATTERN ──────────────────────────────────────────────
// Kick, snare, ghost-kick, snare. The bracket [~ bd] squeezes a rest
// and a kick into one beat.

s("bd sd:2 [~ bd] sd")
  .bank("RolandTR808")
  .speed(1)


// ─── 2. STACK: DRUMS + BASS + LEAD ─────────────────────────────────
// stack(...) plays patterns simultaneously. Each one is its own voice.

stack(
  s("bd*2, ~ cp ~ cp").bank("RolandTR909"),
  s("hh*8").gain(0.4).pan(sine.range(0.2, 0.8)),
  note("c2 ~ eb2 g2").s("sawtooth").cutoff(600).resonance(8),
  note("<c5 eb5 g5 bb4>").s("triangle").gain(0.5).delay(0.5).room(0.8)
)


// ─── 3. EVERY-CYCLE TRANSFORMATION ─────────────────────────────────
// On every 4th cycle, double the speed of the snare line.
// On every 3rd, reverse the bass.

stack(
  s("bd ~ bd ~").bank("RolandTR808"),
  s("~ sd ~ sd").bank("RolandTR808").every(4, x => x.fast(2)),
  note("c2 g2 eb2 bb1").s("sawtooth").cutoff(500).every(3, rev)
)


// ─── 4. JUX — STEREO SPLIT ─────────────────────────────────────────
// Left ear hears the pattern. Right ear hears it reversed.
// Your brain tries to reconcile them.

note("c3 e3 g3 b3 c4 b3 g3 e3")
  .s("sawtooth")
  .cutoff(perlin.range(400, 2000))
  .jux(rev)
  .room(0.6)


// ─── 5. CHOICE & CYCLES ────────────────────────────────────────────
// "bd | cp | hh" picks randomly each cycle.
// "<bd cp hh>" cycles through deterministically.

stack(
  s("<bd cp hh sd>*4").bank("RolandTR909"),
  note("<c2 eb2 g2 c3>").s("square").cutoff(800)
)


// ─── 6. PERLIN + SINE MODULATION ───────────────────────────────────
// perlin is smooth noise. sine is a... sine. range(a, b) maps into [a, b].

note("c3 e3 g3 c4")
  .s("sawtooth")
  .cutoff(perlin.range(200, 3000))
  .resonance(sine.range(2, 20).slow(4))
  .room(0.7)
  .fast(2)


// ─── 7. OFF — DELAYED ECHO ─────────────────────────────────────────
// .off(time, transform) plays a delayed, transformed copy alongside.
// 0.125 of a cycle later, transposed up an octave.

note("c3 eb3 g3 bb3 c4 bb3 g3 eb3")
  .s("triangle")
  .off(0.125, x => x.add(12).gain(0.5))
  .room(0.8)
  .slow(2)


// ─── 8. DEGRADE + STRUCTURE ────────────────────────────────────────
// Drop ~30% of events. Structure emerges from absence.

s("bd*8")
  .bank("RolandTR909")
  .degradeBy(0.3)
  .every(4, x => x.fast(2))


// ─── 9. THE COLOR BRIDGE ───────────────────────────────────────────
// Add .color(...) and notice the pianoroll fills in. Haps carry color.
// This is the bridge to Challenge 02 — pattern data isn't just sound.

note("c3 e3 g3 b3 c4 b3 g3 e3")
  .s("sawtooth")
  .color("red orange yellow green blue indigo violet white")
  ._pianoroll()


// ─── 10. A WHOLE THING ─────────────────────────────────────────────
// If you can read this and tweak it, you're done with Challenge 01.

stack(
  s("bd*2, ~ cp ~ cp").bank("RolandTR909").every(4, x => x.fast(2)),
  s("hh*16").gain(perlin.range(0.2, 0.6)).pan(sine.range(0, 1).fast(4)),
  note("<c2 c2 eb2 g2 c2 c2 bb1 g1>")
    .s("sawtooth")
    .cutoff(perlin.range(300, 1500))
    .resonance(10)
    .every(3, rev),
  note("<[c5 eb5] [g5 bb5] [eb5 c5] [bb4 g4]>")
    .s("triangle")
    .delay(0.4)
    .room(0.8)
    .gain(0.4)
    .every(8, x => x.jux(rev))
).color("cyan magenta yellow")

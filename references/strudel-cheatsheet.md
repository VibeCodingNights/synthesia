# Strudel Cheatsheet

Quick reference. Not a tutorial — see [Challenge 01](../challenges/01-pattern-ears/) for that.

Full docs: <https://strudel.cc/learn/>

---

## Mini-notation

What goes inside quoted strings.

| Notation | Meaning |
|---|---|
| `"bd sd cp hh"` | 4 events spread over one cycle |
| `"bd sd"` | 2 events |
| `"bd*4"` | 4 events squeezed into the slot |
| `"bd/2"` | one event every 2 cycles |
| `"[bd cp]"` | group — items inside share the slot |
| `"bd ~ sd ~"` | `~` is silence |
| `"bd, hh"` | comma stacks — both play simultaneously |
| `"bd | cp | hh"` | random choice each cycle |
| `"<bd cp hh>"` | cycle through (deterministic) |
| `"bd:0"` / `"bd:2"` | sample variant |
| `"bd@3 sd@1"` | weight: bd takes 3 parts, sd takes 1 |
| `"bd!3"` | repeat 3 times (not the same as `*3`) |
| `"bd?"` | 50% chance each cycle |

## Sound

```javascript
s("bd sd cp hh")                       // drum samples
s("bd").bank("RolandTR909")            // pick a sample bank
note("c3 e3 g3")                       // pitched note
note("c3 e3 g3").s("sawtooth")         // synth waveform
n("0 2 4 7").scale("C:minor")          // scale degrees
```

Synth waveforms: `sine`, `triangle`, `square`, `sawtooth`, `supersaw`, `piano`.

Common sample banks: `RolandTR808`, `RolandTR909`, `RolandTR707`, `LinnDrum`, `AkaiMPC60`.

## Effects

```javascript
.gain(0.5)                  // volume 0..1
.pan(0.5)                   // 0=left, 1=right
.cutoff(800)                // LPF cutoff Hz (alias: .lpf)
.resonance(8)               // LPF resonance
.hpf(200)                   // HPF
.room(0.7)                  // reverb wet
.delay(0.4)                 // delay wet
.delaytime(0.375)
.delayfeedback(0.5)
.attack(0.01) .release(0.5) // envelope
.speed(1.5)                 // sample playback speed (also retunes)
.crush(8)                   // bitcrusher (bits)
.distort(0.3)
```

## Pattern transformations

These chain onto any pattern. They modify the *structure*.

```javascript
.fast(2)               // 2× speed (more events per cycle)
.slow(2)               // half speed
.rev()                 // reverse
.jux(rev)              // L=original, R=transformed
.every(4, x => x.fast(2))   // apply on cycle 4,8,12,…
.sometimes(rev)        // ~50% chance
.often(rev)            // ~75%
.rarely(rev)
.degradeBy(0.3)        // randomly drop ~30% of events
.struct("1 0 1 1")     // gate events through a rhythm
.add(7)                // transpose up 7 semitones
.off(0.125, f)         // delayed copy, transformed
.iter(4)               // shift each cycle by 1/4
.palindrome()          // ABCD → ABCDDCBA
.chunk(4, rev)         // divide into 4, transform one each cycle
.ply(3)                // each event becomes 3 events
.swing(0.55)           // jazz feel
```

## Stacking

```javascript
stack(
  s("bd*2"),
  s("hh*8").gain(0.4),
  note("c3 eb3 g3").s("sawtooth"),
)
```

`stack` plays all patterns simultaneously. `cat` plays them sequentially across cycles.

## Continuous signals

`sine`, `cosine`, `saw`, `square`, `tri`, `perlin`, `rand`, `irand`.

```javascript
.cutoff(perlin.range(200, 2000))           // perlin noise mapped to 200..2000
.gain(sine.range(0.4, 1).slow(2))          // sinusoidal volume, 2-cycle period
.cutoff(saw.range(200, 4000).fast(4))      // sawtooth sweep, 4× per cycle
```

## Conditional logic

```javascript
.when(x => Math.random() > 0.5, rev)
.firstOf(4, rev)               // first cycle of every 4
.lastOf(4, x => x.fast(2))
.mask("<1 0 1 1>")             // gate by a pattern
```

## Visualization

```javascript
.color("red blue green")       // tag haps with colors (used by ._pianoroll)
._pianoroll()                  // built-in scrolling piano roll
._punchcard()                  // grid view
._scope()                      // oscilloscope of output audio
._spectrum()                   // FFT view
```

The underscore-prefixed methods are visualization-only — they don't change the audio.

## API hooks (advanced)

```javascript
onTrigger((time, hap) => { ... })
  // fires on every hap; useful for sending OSC, driving custom canvas, etc.

queryArc(start, end)
  // synchronously returns the haps that would play in [start, end)
  // — that's how Hydra's H() reads the future, and how you'd do
  //   external rendering.
```

`hap` has fields:
- `whole`: `{ begin, end }` — the event's full span in cycles
- `part`:  `{ begin, end }` — the visible portion this query
- `value`: object with `note`, `s`, `gain`, color, etc.

## Common idioms

```javascript
// Endless ambient pad
note("<c3,eb3,g3 bb2,d3,f3 ab2,c3,eb3 g2,b2,d3>")
  .s("sawtooth")
  .lpf(perlin.range(400, 1200).slow(8))
  .gain(0.4)
  .room(1)
  .slow(4)

// 4-to-the-floor with hats
stack(
  s("bd*4").bank("RolandTR909"),
  s("~ cp ~ cp").bank("RolandTR909"),
  s("hh*16").gain(perlin.range(0.2, 0.5))
)

// Generative melody
n("0 2 4 7 9 7 4 2")
  .scale("D:dorian")
  .s("triangle")
  .every(4, rev)
  .sometimes(x => x.add(7))
  .delay(0.3)
  .room(0.7)
```

## Gotchas

- **Strudel pre-1.0**: API can shift between versions. The REPL at `strudel.cc` is always current. Snippets in this repo are tested against the REPL as of the event date.
- **AudioContext**: First click on the page resumes the audio context. If you embed Strudel via `@strudel/web`, you must trigger this gesture yourself.
- **Sample loading**: First time you use a sample it streams from a remote bank. Cold start can take a second.
- **`note()` vs `n()`**: `note("c3")` is a literal pitch. `n(0).scale("C:minor")` is a scale degree.

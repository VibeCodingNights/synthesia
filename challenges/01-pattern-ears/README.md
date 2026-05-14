# Challenge 01 — PATTERN EARS

**No setup. Open [strudel.cc](https://strudel.cc) and paste.**

You write a pattern that sounds intentional. By the end you should have drums, melody, bass, and transformations layered so it could play for 5 minutes without you touching it.

You're not learning music theory. You're learning that a *pattern* is a thing — a data structure that produces sound, but could also produce anything else. That's the bridge to Challenge 02.

---

## DO THIS FIRST

Open [strudel.cc](https://strudel.cc). Paste this. Hit `Ctrl+Enter`.

```javascript
s("bd sd:2 [~ bd] sd")
  .bank("RolandTR808")
  .speed(1)
```

You should hear a kick-snare loop. If you don't:
- click anywhere on the page first (AudioContext needs a user gesture)
- check the volume slider top-right
- if you see a red error, check the line number it points to

Now change `bd` to `cp`. Change `sd:2` to `sd:5`. Change `.speed(1)` to `.speed(1.3)`. Hit `Ctrl+Enter` after each change. The pattern hot-reloads.

---

## MINI-NOTATION CHEAT

What goes inside the quotes is mini-notation. The whole language of Strudel is built on this string format.

```
"bd sd cp hh"     → 4 sounds in a row, one per beat
"bd sd"           → 2 sounds, half-note each
"bd*4"            → 4 kicks in one beat
"bd sd*2"         → kick + two snares squeezed into the same beat as one kick
"[bd cp] sd"      → group: kick+clap squeezed into half a beat, then snare
"bd ~ sd ~"       → ~ is a rest (silence)
"bd | cp | hh"    → randomly pick one each cycle
"<bd cp hh>"      → cycle through: bd this cycle, cp next, hh after, repeat
"bd:0 bd:2 bd:5"  → :n picks a different sample from the bank
```

## LAYER UP

`stack(...)` plays patterns simultaneously.

```javascript
stack(
  s("bd*2, ~ cp").bank("RolandTR909"),
  s("hh*8").gain(0.4),
  note("c2 c2 eb2 g2").s("sawtooth").cutoff(800)
)
```

## TRANSFORM

These chain onto any pattern.

```
.fast(2)            speed up the pattern (twice as many events per cycle)
.slow(2)            slow down
.rev()              reverse
.jux(rev)           original in one ear, reversed in the other
.every(4, x => x.fast(2))   apply a transform only on cycle 4, 8, 12...
.sometimes(rev)     ~50% of the time, reversed
.degradeBy(0.3)     drop ~30% of events
.off(0.125, x => x.add(7))   delayed echo, transposed up 7 semitones
```

## PITCH

```javascript
note("c3 e3 g3 b3")
  .s("sawtooth")
  .cutoff(perlin.range(200, 2000))
  .room(0.5)
```

`note()` accepts note names (`c3`, `eb4`, `f#2`) or numbers. `.s()` picks the sound. `.cutoff()`, `.room()`, `.gain()` are FX. `perlin` is a smooth noise signal — handy for slow modulation.

## VISUALIZE (optional but cool)

Add `._pianoroll()` or `._punchcard()` anywhere in the chain to see the pattern structure in the REPL. The underscore prefix means "for visualization, not audio".

```javascript
note("c3 e3 g3 b3")
  .s("sawtooth")
  ._pianoroll()
```

This is the first hint of what Challenge 02 is about: the pattern *knows* its own structure. It can draw itself. It can also draw *anything else*.

---

## DONE

You have a multi-layer pattern (at minimum: drums + melody + bass) that:
- Sounds like a piece of music, not a list of sounds
- Uses at least two pattern transformations
- Has at least one `.every(...)` or `.sometimes(...)` for evolving structure
- You'd let play for 5 minutes without touching it

---

## GO DEEPER

Add `.color("red blue green")` to your pattern. It still sounds the same. But the haps (the discrete events Strudel emits) now carry a color value.

That value goes somewhere. You can draw it. You can use it. The pattern is data, not just sound.

That's Challenge 02.

---

## STUCK

| Symptom | Try |
|---|---|
| No sound | Click the page once. Check volume. Check the play button (top-left). |
| `ReferenceError: foo is not defined` | Typo. Check the function name. Strudel functions are case-sensitive. |
| Sound but it's wrong | Check `.bank(...)` — if the sample isn't in that bank, you get silence or a wrong sound. Browse samples in the side panel. |
| Want to hear what's there before editing | `?` key cycles through built-in demos. |

See [`snippets.js`](snippets.js) for more copy-paste starters.

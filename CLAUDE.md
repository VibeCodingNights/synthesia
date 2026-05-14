# Vibe Coding Nights — Repo Builder

You are building the event repo for a Vibe Coding Night.

## Event Theme
synthesia
Thesis: strudel.js. perceptually-hooking visualizations that react to sound + the individual & crowds through a camera. this is a perceptually creative vibe coding night

## Event Description
Loud means big. Bass means blue. Beat means flash.

Every audio-reactive visual you've seen does the same three things. That's not synesthesia. That's a screensaver.

The sound already knows what it is. A chord. A rhythm. The third note in a sequence of five. The camera already sees the room. Sees the crowd moving. None of that reaches the screen.

We're wiring it together.

Strudel for the sound. Hydra for the visuals. A camera pointed at the room. One pattern driving all of it. What you hear shapes what you see. The way you move shapes what you hear.

The crowd becomes the instrument. The room becomes the screen.

Bring a laptop. You don't need to know what Strudel is. You'll know by midnight.

vibecodingnights.com

---

## Event Flow (includes repo structure plan)
# VIBE CODING NIGHT: SYNTHESIA
**Pattern-Mediated Synesthesia with Strudel.js**
**Date: [TBD] | 6:00–10:00 PM | Frontier Tower SF**
**Repo: github.com/vibecodingnights/synthesia**

---

## PRE-EVENT SETUP (Organizer, day-of)

### Venue
- [ ] Projector laptop running `projector/index.html` — Strudel + Hydra + webcam ambient visual. The crowd sees themselves transformed in the projection as they walk in. This is the hook.
- [ ] External webcam mounted facing the room, plugged into projector laptop, pointed where most people will sit
- [ ] Test webcam permissions in Chrome on projector laptop (requires localhost or HTTPS — use `npx serve` from the repo root)
- [ ] Confirm `strudel.cc` loads on venue WiFi. If WiFi is unreliable, have the Strudel REPL URL on the whiteboard as backup: `strudel.cc/try`
- [ ] Write on whiteboard/screen: `github.com/vibecodingnights/synthesia`
- [ ] Headphone splitters at 2-3 tables for people who want to jam together
- [ ] Spare 3.5mm→USB-C dongles (3-4)

### Repo (built out before event via Claude Code)
- [ ] All challenge READMEs written with copy-paste snippets
- [ ] `projector/ambient.js` tested end-to-end with webcam
- [ ] `lib/optical-flow.js` tested in Chrome
- [ ] All `index.html` files in challenges 03 and 04 load without errors from `npx serve`
- [ ] Sharp edges doc reviewed for accuracy against current Strudel/ml5 versions

### Optional
- [ ] Flok session created at `flok.cc` — URL on whiteboard for opt-in multiplayer live coding
- [ ] Strudel MCP server (`github.com/williamzujkowski/strudel-mcp-server`) installed on a demo laptop for people using Claude Code to generate patterns

---

## EVENT FLOW

### 0:00–0:15 | 6:00–6:15 — ARRIVAL

No formal start. The projector runs `projector/ambient.js` — a Strudel pattern driving Hydra shaders with the webcam feed piped through body segmentation. People walk in and see themselves fragmented, color-shifted, rhythmically transformed on the wall. That's the entire pitch before anyone speaks.

Repo URL is on the whiteboard. People settle, open laptops, open `strudel.cc`.

---

### 0:15–0:20 | 6:15–6:20 — INTRO (5 minutes, hard stop)

Host stands in front of the projector visual (they are visibly inside it).

> "What's on the projector is Strudel and Hydra running in a browser tab with your webcam piped through it. Strudel is a pattern engine — it knows what note is playing, where it sits in the sequence, what transformations have been applied. We're using that structure to drive visuals instead of raw FFT. The repo has four challenges. First two need nothing but strudel.cc open in your browser. Last two use your webcam. Repo's on the board. Headphones on the tables. Go."

Point at whiteboard. Sit down. Build time starts.

---

### 0:20–3:30 | 6:20–9:30 — BUILD TIME (3 hours, 10 minutes)

Unstructured. Hosts float. No announcements, no check-ins, no interruptions.

Host behavior during build time:
- Walk the room every 20-30 minutes
- If someone has headphones off and looks stuck, ask "what are you trying to do?"
- If someone asks "where do I start?" → point them to Challenge 01 README
- If someone is deep in flow, do not approach
- Keep the projector visual running the entire time

---

## CHALLENGES

All challenges are in the repo under `challenges/`. Each has a README with a brief, copy-paste starter code, a "done" definition, and a "go deeper" prompt.

---

### Challenge 01: PATTERN EARS
**Entry point for beginners. No setup. Open strudel.cc and paste.**

**What you do:** Write a Strudel pattern that sounds intentional. Learn mini-notation, layer sounds, apply pattern transformations.

**Starter (paste into strudel.cc):**
```javascript
// Your first pattern — edit the sounds and structure
s("bd sd:2 [~ bd] sd")
  .bank("RolandTR808")
  .speed(1)
```

**Key functions to explore:**
- `note("c3 e3 g3 b3")` — pitch
- `.s("sawtooth")` — synth sound
- `.fast(2)` / `.slow(2)` — speed transformation
- `.rev()` — reverse pattern
- `.every(4, x => x.fast(2))` — conditional transformation
- `.jux(rev)` — stereo split
- `stack(pattern1, pattern2)` — layer patterns
- `._pianoroll()` / `._punchcard()` — built-in visualization (add anywhere in chain)

**Done:** You have a multi-layer pattern (drums + melody + bass) that you'd let play for 5 minutes without touching. The built-in pianoroll shows the structure you intended.

**Go deeper:** Add `.color("red blue green")` to your pattern. Notice that haps carry the color value. This is the bridge to Challenge 02 — pattern data isn't just sound.

---

### Challenge 02: PATTERN EYES
**Bridge challenge. Still in strudel.cc REPL, no local setup.**

**What you do:** Drive Hydra visuals from Strudel's pattern algebra. Not FFT. Not amplitude. The actual pattern structure.

**Starter (paste into strudel.cc):**
```javascript
// Initialize Hydra inside Strudel REPL
await initHydra()

// H() turns a mini-pattern into a Hydra-synced signal
// This pattern drives the number of polygon sides
let sides = "3 4 5 [6 7]*2"

shape(H(sides))
  .color(H("0.5 0.8 0.2"), H("0.1 0.5 0.9"), H("0.9 0.1 0.4"))
  .rotate(H("0 0.25 0.5 0.75"))
  .scale(H("0.5 1 0.8 1.2"))
  .out(o0)

// The same pattern structure drives both sound and visuals
n(sides).scale("A:minor").s("piano").room(1)
```

**Key concepts:**
- `H("pattern")` — converts a Strudel mini-pattern to a Hydra signal, synced to Strudel's clock
- `await initHydra()` — must be called once before using Hydra functions
- Hydra functions: `shape()`, `osc()`, `noise()`, `voronoi()`, `.color()`, `.rotate()`, `.scale()`, `.modulate()`, `.blend()`, `.out(o0)`
- The same mini-pattern string can drive both `note()` and `shape()` — one representation, two outputs

**Done:** You have a Strudel pattern where changing the musical structure visibly changes the Hydra output — because they share the same pattern, not because one reacts to the other's audio.

**Go deeper:** Use different pattern transformations on the visual vs. audio side. Same root pattern, `.fast(2)` on the visual, `.slow(2)` on the audio. The divergence is intentional and visible.

---

### Challenge 03: CROWD AS TEXTURE
**Intermediate. Requires local setup (webcam needs localhost).**

**Setup:**
```bash
git clone https://github.com/vibecodingnights/synthesia.git
cd synthesia
npx serve .
# Open http://localhost:3000/challenges/03-crowd-texture/
```

**What you do:** Pipe your webcam through ml5.js body segmentation, use the segmentation mask as a Hydra source. Humans in frame become the visual medium — isolated, transformed, rhythmically modified by Strudel patterns.

**Starter (`challenges/03-crowd-texture/main.js`):**
```javascript
// ml5.js v1.0 bodySegmentation — person mask from webcam
// The mask isolates human pixels from the background
// That mask becomes a texture source for Hydra

let segmentation;
let segResult;
const video = document.getElementById('webcam');

// Initialize segmentation
segmentation = ml5.bodySegmentation("SelfieSegmentation", {
  maskType: "person",  // "person" masks humans white, bg black
  runtime: "tfjs",
}, () => {
  console.log("Segmentation model loaded");
  segmentation.detectStart(video, (result) => {
    segResult = result;
  });
});

// In your render loop, segResult.mask is the binary mask
// segResult.maskImageData is the raw ImageData
// → Draw mask to a canvas → feed canvas to Hydra via .src()
```

**What to build:**
1. Get the webcam → segmentation mask pipeline running (mask renders to a canvas)
2. Initialize Hydra, use `s0.init({ src: maskCanvas })` to make the mask a Hydra source
3. Apply Hydra transformations to `.src(s0)` — `.color()`, `.modulate()`, `.pixelate()`, `.kaleid()`
4. Wire a Strudel pattern (via `H()`) to control the transformation parameters

**Done:** The webcam shows people in the room. The segmentation mask isolates them. Hydra transforms their silhouettes in sync with a Strudel pattern.

**Go deeper:** Use `challenges/03-crowd-texture/` as a base but swap `"person"` for `"background"` — now the negative space is the texture. Or use BodyPix with `maskType: "parts"` for colored body-part masks.

---

### Challenge 04: CLOSED LOOP
**Advanced. Full feedback pipeline. Builds on Challenge 03.**

**Setup:** Same as Challenge 03 (local server required).

**What you do:** Close the loop. The crowd's aggregate motion becomes a Strudel pattern parameter. Movement shapes sound. Sound shapes visuals. Visuals are the crowd.

**How it works:**
1. `lib/optical-flow.js` computes frame-to-frame delta on the segmentation mask — this gives you aggregate motion (magnitude + direction) without per-person tracking
2. Motion magnitude maps to a Strudel pattern parameter (e.g., `fast()` speed, note density, filter cutoff)
3. The pattern drives both audio and Hydra visuals
4. The webcam feed (post-segmentation) is one of the Hydra sources

**Starter (`challenges/04-closed-loop/main.js`):**
```javascript
// Optical flow gives you a single motion value per frame
// from lib/optical-flow.js:
//   computeFlow(prevMaskData, currMaskData) → { magnitude, directionX, directionY }
//
// magnitude: 0.0 (still) → 1.0 (maximum motion)
// Feed this into Strudel as a control signal

import { computeFlow } from '../../lib/optical-flow.js';

let prevMask = null;
let motionValue = 0;

function onSegFrame(result) {
  if (prevMask) {
    const flow = computeFlow(prevMask, result.maskImageData);
    // Smooth it — raw values jitter
    motionValue = motionValue * 0.8 + flow.magnitude * 0.2;
  }
  prevMask = result.maskImageData;
}

// Expose motionValue to Strudel's pattern engine
// In your Strudel code: note("c3 e3 g3").fast(1 + window.motionValue * 3)
window.motionValue = motionValue;
```

**What to build:**
1. Get optical flow running on the segmentation mask stream
2. Expose motion values to Strudel (via `window` globals or Strudel's `csound`/control bus)
3. Map motion to at least one musical parameter AND one visual parameter
4. Verify the loop: wave your hand → hear the pattern change → see the visual shift

**Done:** Someone moves in front of the webcam and both the sound and the projected visual respond. Someone sits still and the pattern settles. The room collectively controls the output.

**Go deeper:** Map motion *direction* (not just magnitude) to stereo panning or Hydra rotation. Or: use motion density to switch between entirely different Strudel patterns — still room → ambient drone, active room → breakbeat.

---

## ENTRY PATH ROUTING

**"I've never live-coded before"**
→ Open `strudel.cc`. Read `challenges/01-pattern-ears/README.md`. Paste the starter. Change values. Break things. You'll have sound in 30 seconds.

**"I've used Strudel / TidalCycles before"**
→ Skip to Challenge 02. You know patterns. Now make them drive Hydra. Read `references/hydra-cheatsheet.md` for the Hydra side.

**"I'm a shader person / creative coder"**
→ Go straight to Challenge 03. You know visuals. The new part is the webcam → segmentation → Hydra pipeline and wiring pattern data through it. Strudel cheatsheet is in `references/`.

**"I want the hard problem"**
→ Challenge 04. The feedback loop. Motion → pattern → sound → visuals → you. The `lib/optical-flow.js` utility handles the computer vision. Your job is making the mapping feel synesthetic instead of gimmicky.

**"I have my own project"**
→ Build whatever you want. The repo has utilities in `lib/` and reference docs in `references/`. The projector webcam feed is available at `[local IP]:3000/projector/` if you want to pipe the room's camera into your own thing.

---

## RESOURCES

### In-browser (no setup)
- **Strudel REPL**: `strudel.cc` — Challenges 01 and 02 run entirely here
- **Hydra**: Built into Strudel REPL via `await initHydra()`
- **Flok**: `flok.cc` — multiplayer live coding (session URL on whiteboard, opt-in)

### Local (clone the repo)
- **Challenges 03 & 04**: require `npx serve` (or `python3 -m http.server`) from repo root
- **ml5.js v1.0**: loaded via CDN in the challenge HTML files (`https://unpkg.com/ml5@1/dist/ml5.min.js`)
- **Webcam**: Chrome only, localhost or HTTPS, allow permissions when prompted

### Reference docs (in repo)
- `references/strudel-cheatsheet.md` — mini-notation, pattern functions, `onDraw` API, `queryArc`
- `references/hydra-cheatsheet.md` — Hydra functions, `H()` / `P()`, `.src()`, blending modes
- `references/ml5-bodySegmentation.md` — v1.0 API (`ml5.bodySegmentation()`), options, `detectStart()`, mask types
- `references/sharp-edges.md` — known pain points (see below)

### Sharp edges (printed and in repo)
- **AudioContext**: Chrome blocks audio until user gesture. Strudel handles this but custom setups need `initAudioOnFirstClick()` or a click handler that calls `audioCtx.resume()`
- **Webcam**: Requires HTTPS or localhost. Won't work from a `file://` URL.
- **MediaPipe/ml5 WASM**: First load takes 3-8 seconds. Model downloads ~5MB. Cache helps on reload.
- **AnalyserNode FFT**: Linear frequency scale — half your bins are above 10kHz. Set `fftSize: 2048` minimum. But ideally you're using hap data, not FFT — that's the point.
- **Hydra**: Crashes to black on a single typo. Save working versions. Use Ctrl+Z.
- **ml5.js v1.0**: Old tutorials reference `ml5.poseNet()` — that API is dead. Use `ml5.bodySegmentation()`, `ml5.bodyPose()`, etc. Check `references/ml5-bodySegmentation.md`.
- **Strudel pre-1.0**: API can shift between versions. The REPL at `strudel.cc` is always current. Repo snippets are tested against the REPL as of event date.

---

## "DONE" CRITERIA (what 3 hours of building looks like)

| Path | What you walked in with | What you walk out with |
|---|---|---|
| Beginner (Ch 01→02) | Never live-coded | A multi-layer Strudel pattern with drum + melody + bass, pianoroll visualization, maybe first Hydra visuals |
| Intermediate (Ch 02→03) | Some creative coding experience | Hydra visuals driven by pattern structure (not FFT), possibly with webcam segmentation as a source |
| Advanced (Ch 03→04) | Comfortable with JS + WebAudio | A working feedback loop where body motion modulates both sound and visuals through Strudel's pattern engine |
| Own project | Brought an idea | Made progress on it, possibly using the repo's utilities and reference docs |

---

### 3:30–4:00 | 9:30–10:00 — OPT-IN DEMOS

Host announces at 9:28: "If you want to show what you built or what you got stuck on, come up in two minutes. Two to three minutes each. No pressure."

Format:
- Laptop plugs into projector (HDMI + USB-C adapter on the table)
- 2-3 minutes max per demo
- "I got stuck on X" is as valid as "I built Y"
- No queue — whoever walks up goes next
- If nobody walks up, that's fine. End the night.

The projector visual keeps running between demos.

---

## REPO STRUCTURE

```
github.com/vibecodingnights/synthesia/
│
├── README.md                              # Challenge menu, setup, entry path routing
├── setup.md                               # Organizer-only: venue prep, projector, webcam
│
├── challenges/
│   ├── 01-pattern-ears/
│   │   ├── README.md                      # Brief, starter, "done" definition
│   │   └── snippets.js                    # Paste-into-REPL Strudel code blocks
│   │
│   ├── 02-pattern-eyes/
│   │   ├── README.md                      # Brief, H() examples, "done" definition
│   │   └── snippets.js                    # Strudel + Hydra REPL code blocks
│   │
│   ├── 03-crowd-texture/
│   │   ├── README.md                      # Brief, local setup instructions, "done"
│   │   ├── index.html                     # Loads ml5.js, Hydra, webcam — opens in browser
│   │   └── main.js                        # ← ATTENDEES EDIT THIS FILE
│   │
│   └── 04-closed-loop/
│       ├── README.md                      # Brief, architecture diagram, "done"
│       ├── index.html                     # Full pipeline page
│       └── main.js                        # ← ATTENDEES EDIT THIS FILE
│
├── lib/
│   ├── optical-flow.js                    # computeFlow(prev, curr) → { magnitude, dirX, dirY }
│   └── seg-to-hydra.js                    # Utility: mask canvas → Hydra s0 source wiring
│
├── references/
│   ├── strudel-cheatsheet.md              # Mini-notation, pattern functions, onDraw, queryArc
│   ├── hydra-cheatsheet.md                # Hydra functions, H(), P(), .src(), blending
│   ├── ml5-bodySegmentation.md            # v1.0 API, SelfieSegmentation vs BodyPix, gotchas
│   └── sharp-edges.md                     # AudioContext, HTTPS, fftSize, ml5 v1.0 breaks
│
└── projector/
    ├── index.html                         # Standalone page for venue projector
    └── ambient.js                         # Strudel + Hydra + webcam segmentation sketch
```

**What attendees interact with:**
- Challenges 01-02: `snippets.js` files → copy-paste into `strudel.cc` REPL
- Challenges 03-04: `main.js` files → edit locally, refresh browser
- References: read-only cheatsheets, open in a tab alongside their work

**What organizer builds before event (via Claude Code):**
- All README files with challenge briefs and starter code
- `lib/optical-flow.js` — tested frame-delta utility
- `lib/seg-to-hydra.js` — tested segmentation-to-Hydra wiring
- `projector/ambient.js` — the ambient visual that runs all night
- All reference docs, verified against current API versions
- All `index.html` files with correct CDN imports for ml5.js v1.0, Hydra

---

## Existing Repos in github.com/vibecodingnights
- **portable-harnesses** — Models are model+harness pairs now. Swap one — watch it break. Measure the portability tax. Write the shim.
- **superhero-skill** — VCN #31 event package — Claude Code / OpenClaw skill + slides + persona template for superhero.com agents on æternity
- **vcn-32-slides** — VCN #32 — Trading agents on superhero.com (event deck)
- **auto-vcn** — 
- **reverse-engineering** — Your LLM can decompile a function. It cannot understand a binary.
- **metaprompting** — Configuration is solved. Taste isn't. Build the metaprompting loop nobody has built — Gemma 4 watches your aesthetic choices and writes the taste directives that shape the next session.
- **bob** — Finds hackathons. Enters them. Wins.
- **agent-teams** — Think in teams, not prompts.
- **agent-orchestration** — The coordination problems are fifty years old. The frameworks are new.
- **agent-harnesses** — The pattern isn't about code — it's about closing loops
- **information-primitives** — Exercises, primitives, and provocations for exploring how we structure and interact with information
- **design-interaction** — Design & Interaction
- **offensive-security** — AI Security Workshop: Prompt injection, memory poisoning, and MCP tool attacks

## Instructions
- **Name the repo** to match the org convention above (simple kebab-case topic
  names like `agent-harnesses`, `offensive-security`, `design-interaction`).
- Create the directory structure from the flow plan.
- Write the README in the event voice (short, direct, provocative).
- Challenge files should have clear instructions. Starter templates should be minimal and runnable.
- When ready, create the repo on GitHub: `gh repo create vibecodingnights/{name} --public`
- Stage everything and commit: `git add -A && git commit -m "scaffold: synthesia"`
- Push: `git push -u origin main`

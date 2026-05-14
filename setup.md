# SETUP (organizer only)

Day-of checklist for the host. Not for attendees.

---

## Venue

- [ ] **Projector laptop** running [`projector/index.html`](projector/index.html) — Strudel + Hydra + webcam ambient visual. The crowd sees themselves transformed in the projection as they walk in. This is the hook.
- [ ] **External webcam** mounted facing the room, plugged into projector laptop, pointed where most people will sit
- [ ] Webcam permissions tested in Chrome on projector laptop. Webcam requires `localhost` or HTTPS — run `npx serve` from repo root and open `http://localhost:3000/projector/`
- [ ] `strudel.cc` confirmed loading on venue WiFi. If WiFi is unreliable, write the URL `strudel.cc/try` on the whiteboard as backup.
- [ ] Whiteboard: `github.com/vibecodingnights/synthesia`
- [ ] Headphone splitters at 2–3 tables for people who want to jam
- [ ] Spare 3.5mm → USB-C dongles (3–4)

## Repo readiness (do before event)

- [ ] All challenge READMEs read end-to-end, snippets copy-paste cleanly into `strudel.cc`
- [ ] `projector/ambient.js` tested end-to-end with the actual venue webcam
- [ ] `lib/optical-flow.js` smoke-tested in Chrome
- [ ] All `index.html` files in challenges 03/04 load without console errors from `npx serve`
- [ ] `references/sharp-edges.md` reviewed against current Strudel + ml5 versions

## Optional

- [ ] [Flok](https://flok.cc) session created — write URL on whiteboard for opt-in multiplayer live coding
- [ ] [Strudel MCP server](https://github.com/williamzujkowski/strudel-mcp-server) installed on a demo laptop for people using Claude Code to generate patterns

---

## Projector boot sequence

1. Plug projector laptop into HDMI. Mirror or extend — your call.
2. Plug in external webcam (USB). Verify it shows up in `chrome://settings/content/camera`.
3. `cd synthesia && npx serve .`
4. Open `http://localhost:3000/projector/` in Chrome, fullscreen with `F`.
5. Click once to satisfy the AudioContext gesture requirement. Sound should kick in.
6. If the webcam shows the wrong camera, click the camera icon in the URL bar and pick the right one.

If Hydra crashes to black: refresh. Don't try to debug live. The ambient sketch should be boring-stable.

## Intro (5 minutes — say it once, then sit down)

> "What's on the projector is Strudel and Hydra running in a browser tab with your webcam piped through it. Strudel is a pattern engine — it knows what note is playing, where it sits in the sequence, what transformations have been applied. We're using that structure to drive visuals instead of raw FFT. The repo has four challenges. First two need nothing but `strudel.cc` open in your browser. Last two use your webcam. Repo's on the board. Headphones on the tables. Go."

Point at whiteboard. Sit down.

## During build time

- Walk the room every 20–30 min
- If someone has headphones off and looks stuck → "what are you trying to do?"
- If someone asks "where do I start?" → Challenge 01
- If someone is in flow → do not approach
- Projector stays on the whole time

## Demos (9:30–10:00)

Announce at 9:28:
> "If you want to show what you built or what you got stuck on, come up in two minutes. Two to three minutes each. No pressure."

- Laptop plugs into projector. Have HDMI + USB-C dongle on the demo table.
- 2–3 min max per demo. No queue, walk up to go next.
- "I got stuck on X" is as valid as "I built Y".
- If nobody walks up: end the night. That's fine.

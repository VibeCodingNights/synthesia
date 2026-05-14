// CHALLENGE 04 — CLOSED LOOP
//
// Pipeline:
//   webcam → ml5 mask → s0 → Hydra → screen
//                   └→ optical flow → window.motionValue ─┐
//                                                         ├→ Strudel → audio
//                                            Hydra params ┘
//
// Scroll to "=== YOUR CODE BELOW ===" to edit the interesting part.

import { initStrudel } from 'https://unpkg.com/@strudel/web@1.0.3/dist/index.mjs';
import { computeFlow } from '../../lib/optical-flow.js';

const statusEl = document.getElementById('status');
const setStatus = (msg) => { statusEl.textContent = msg; };

// ─── WEBCAM ─────────────────────────────────────────────────────────
const video = document.getElementById('webcam');
async function startWebcam() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480, facingMode: 'user' },
    audio: false,
  });
  video.srcObject = stream;
  await new Promise((r) => { video.onloadedmetadata = () => { video.play(); r(); }; });
}

// ─── MASK ───────────────────────────────────────────────────────────
const maskCanvas = document.getElementById('mask-canvas');
const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

let prevMaskData = null;

// Exposed as control signals
window.motionValue = 0;   // smoothed magnitude, 0..~1
window.motionX     = 0;   // smoothed direction X, -1..1
window.motionY     = 0;   // smoothed direction Y, -1..1

// EMA constants — higher = laggier
const SMOOTH_MAG = 0.85;
const SMOOTH_DIR = 0.9;

// HUD elements
const hudMag = document.getElementById('hud-mag');
const hudBar = document.getElementById('hud-bar');
const hudDx  = document.getElementById('hud-dx');
const hudDy  = document.getElementById('hud-dy');

function onSegFrame(result) {
  if (!result || !result.mask) return;
  const src = result.mask.canvas || result.mask;
  maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
  maskCtx.drawImage(src, 0, 0, maskCanvas.width, maskCanvas.height);

  const currMaskData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);

  if (prevMaskData) {
    const flow = computeFlow(prevMaskData, currMaskData);
    window.motionValue = SMOOTH_MAG * window.motionValue + (1 - SMOOTH_MAG) * flow.magnitude;
    window.motionX     = SMOOTH_DIR * window.motionX     + (1 - SMOOTH_DIR) * flow.directionX;
    window.motionY     = SMOOTH_DIR * window.motionY     + (1 - SMOOTH_DIR) * flow.directionY;

    hudMag.textContent = window.motionValue.toFixed(3);
    hudBar.style.width = Math.min(160, window.motionValue * 320) + 'px';
    hudDx.textContent  = (window.motionX >= 0 ? '+' : '') + window.motionX.toFixed(2);
    hudDy.textContent  = (window.motionY >= 0 ? '+' : '') + window.motionY.toFixed(2);
  }
  prevMaskData = currMaskData;
}

// ─── SEGMENTATION ───────────────────────────────────────────────────
async function startSegmentation() {
  setStatus('loading segmentation model…');
  return new Promise((resolve, reject) => {
    const seg = ml5.bodySegmentation(
      'SelfieSegmentation',
      { maskType: 'person', runtime: 'tfjs' },
      () => {
        setStatus('segmentation running');
        seg.detectStart(video, onSegFrame);
        resolve(seg);
      }
    );
    setTimeout(() => {
      if (!seg.model) reject(new Error('segmentation load timed out'));
    }, 20000);
  });
}

// ─── HYDRA ──────────────────────────────────────────────────────────
function startHydra() {
  const c = document.getElementById('hydra-canvas');
  c.width = c.clientWidth;
  c.height = c.clientHeight;
  new Hydra({ canvas: c, detectAudio: false, enableStreamCapture: false });
  s0.init({ src: maskCanvas });
}

// ─── STRUDEL ────────────────────────────────────────────────────────
async function startStrudel() {
  await initStrudel({
    prebake: () => samples('github:tidalcycles/dirt-samples'),
  });
}

// ─── BOOT ───────────────────────────────────────────────────────────
(async () => {
  try {
    await startWebcam();
    setStatus('webcam ok');
    await startSegmentation();
    startHydra();
    await startStrudel();
    setStatus('ready — click anywhere to start audio');
    document.body.addEventListener('click', () => {
      try { silence.play(); } catch (_) {}
      runScene();
    }, { once: true });
  } catch (err) {
    console.error(err);
    setStatus('error: ' + err.message);
  }
})();


// ════════════════════════════════════════════════════════════════════
// === YOUR CODE BELOW ===
// Live signals available:
//   window.motionValue  — smoothed magnitude, 0..1
//   window.motionX      — smoothed dir X, -1..1
//   window.motionY      — smoothed dir Y, -1..1
//
// For Hydra: wrap in `() => window.motionValue` so it re-reads per frame.
// For Strudel: Strudel re-evaluates per cycle; `window.motionValue`
//              inline is fine for slow-changing parameters, wrap in a
//              function for tighter coupling: `.lpf(() => 400 + window.motionValue * 2000)`
// ════════════════════════════════════════════════════════════════════

function runScene () {

  // -------- Hydra --------
  src(s0)
    .colorama(() => window.motionValue * 0.3)
    .modulate(noise(2, 0.1), () => window.motionValue * 0.1)
    .scale(() => 1 + window.motionValue * 0.2)
    .rotate(0, () => window.motionX * 0.5)
    .out(o0)

  // -------- Strudel --------
  // Still room → ambient drone. Active room → faster, brighter pattern.
  stack(

    // The drone: always there, fades out when active
    note("<c2 g2 eb2 bb2>")
      .s("sawtooth")
      .lpf(300)
      .room(1)
      .slow(4)
      .gain(() => 0.5 * (1 - Math.min(1, window.motionValue * 2))),

    // The pattern: emerges with motion
    stack(
      s("bd*2, ~ cp").bank("RolandTR909"),
      note("<c3 eb3 g3 bb3>*4").s("triangle").lpf(1200).room(0.5),
    )
      .fast(() => 1 + window.motionValue * 2)
      .gain(() => Math.min(1, window.motionValue * 2)),

  )
}

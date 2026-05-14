// CHALLENGE 03 — CROWD AS TEXTURE
//
// Pipeline:
//   webcam → ml5 bodySegmentation → mask canvas (s0)
//                                       ↓
//                                    Hydra chain → screen
//                                       ↑
//                              Strudel pattern (H/P)
//
// Scroll to "=== YOUR CODE BELOW ===" to edit the interesting part.

import { initStrudel } from 'https://unpkg.com/@strudel/web@1.0.3/dist/index.mjs';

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
  await new Promise((resolve) => {
    video.onloadedmetadata = () => { video.play(); resolve(); };
  });
}

// ─── SEGMENTATION MASK CANVAS ───────────────────────────────────────
const maskCanvas = document.getElementById('mask-canvas');
const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

let latestMaskImage = null; // ImageData of the latest mask

function drawMask(result) {
  if (!result || !result.mask) return;
  // result.mask is a p5.Image-like wrapper; .canvas is the underlying canvas
  const src = result.mask.canvas || result.mask;
  maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
  maskCtx.drawImage(src, 0, 0, maskCanvas.width, maskCanvas.height);
  latestMaskImage = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
}

// expose for Challenge 04 / debugging
window.getLatestMask = () => latestMaskImage;

// ─── ml5 BODY SEGMENTATION ──────────────────────────────────────────
async function startSegmentation() {
  setStatus('loading segmentation model…');
  return new Promise((resolve, reject) => {
    const seg = ml5.bodySegmentation(
      'SelfieSegmentation',
      { maskType: 'person', runtime: 'tfjs' },
      () => {
        setStatus('segmentation running');
        seg.detectStart(video, drawMask);
        resolve(seg);
      }
    );
    // ml5 doesn't always reject; surface load errors via console
    setTimeout(() => {
      if (!seg.model) reject(new Error('segmentation load timed out'));
    }, 20000);
  });
}

// ─── HYDRA ──────────────────────────────────────────────────────────
function startHydra() {
  const hydraCanvas = document.getElementById('hydra-canvas');
  // size the backbuffer to the canvas
  hydraCanvas.width = hydraCanvas.clientWidth;
  hydraCanvas.height = hydraCanvas.clientHeight;
  const hydra = new Hydra({
    canvas: hydraCanvas,
    detectAudio: false,
    enableStreamCapture: false,
  });
  // s0 reads the mask canvas
  s0.init({ src: maskCanvas });
  return hydra;
}

// ─── STRUDEL ────────────────────────────────────────────────────────
// initStrudel() pulls the core scheduler + mini-notation + samples
// into the global scope so you can call note(), s(), stack(), etc.
async function startStrudel() {
  await initStrudel({
    prebake: () => samples('github:tidalcycles/dirt-samples'),
  });
}

// ─── BOOT ───────────────────────────────────────────────────────────
(async () => {
  try {
    await startWebcam();
    setStatus('webcam started');
    await startSegmentation();
    startHydra();
    await startStrudel();
    setStatus('ready — click anywhere to start audio');

    // AudioContext needs a user gesture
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
// Edit this function. Reload the page to apply changes.
// You have access to:
//   - Hydra globals:   osc, shape, noise, voronoi, gradient, solid, src,
//                      s0, s1, s2, s3, o0, o1, o2, o3, render
//   - Strudel globals: note, n, s, stack, silence, sine, perlin, rev, ...
//   - The bridge:      H("pattern"), P("pattern")  ← step / smoothed
// ════════════════════════════════════════════════════════════════════

function runScene () {

  // -------- Hydra chain --------
  // s0 is the segmentation mask. White where people are, black elsewhere.

  let p = "3 4 5 [6 7]*2"

  src(s0)
    .color(1, 0.4, 0.9)
    .modulate(noise(2, 0.1), 0.02)
    .kaleid(H(p))
    .scale(P(p).range(0.8, 1.2))
    .out(o0)

  // -------- Strudel pattern --------
  // The same `p` mini-pattern that drives the visual also picks the notes.

  n(p)
    .scale("A:minor")
    .s("triangle")
    .room(0.7)
    .delay(0.4)
    .lpf(P(p).range(400, 2000))
    .gain(0.5)

}

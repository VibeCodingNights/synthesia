// ambient.js — runs all night on the venue projector.
//
// People walk in. The room is on the wall. The wall responds to the room.
// A slow Strudel pattern drives both the audio and the visual deformation.
// The whole sketch is designed to stay interesting for hours without
// touching it.
//
// Goals:
//   - boring-stable: no crash paths, no fragile feedback loops
//   - low audio volume: it's ambient, not a DJ set
//   - movement-aware: when the crowd moves, the visual subtly thickens
//   - never freezes: if seg fails, the sketch keeps drawing

import { initStrudel } from 'https://unpkg.com/@strudel/web@1.0.3/dist/index.mjs';
import { computeFlow } from '../lib/optical-flow.js';

const video = document.getElementById('webcam');
const maskCanvas = document.getElementById('mask-canvas');
const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

let prevMaskData = null;
window.motionValue = 0;

async function startWebcam() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480, facingMode: 'user' },
    audio: false,
  });
  video.srcObject = stream;
  await new Promise((r) => { video.onloadedmetadata = () => { video.play(); r(); }; });
}

async function startSegmentation() {
  return new Promise((resolve) => {
    const seg = ml5.bodySegmentation(
      'SelfieSegmentation',
      { maskType: 'person', runtime: 'tfjs' },
      () => {
        seg.detectStart(video, (result) => {
          if (!result || !result.mask) return;
          const src = result.mask.canvas || result.mask;
          maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
          maskCtx.drawImage(src, 0, 0, maskCanvas.width, maskCanvas.height);
          const curr = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
          if (prevMaskData) {
            const flow = computeFlow(prevMaskData, curr);
            window.motionValue = 0.9 * window.motionValue + 0.1 * flow.magnitude;
          }
          prevMaskData = curr;
        });
        resolve(seg);
      }
    );
  });
}

function startHydra() {
  const c = document.getElementById('hydra-canvas');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  window.addEventListener('resize', () => {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
  });
  new Hydra({ canvas: c, detectAudio: false, enableStreamCapture: false });
  s0.init({ src: maskCanvas });
}

async function startStrudel() {
  await initStrudel({
    prebake: () => samples('github:tidalcycles/dirt-samples'),
  });
}

function paint() {

  // ── Audio: slow ambient chord progression with subtle pulse ───────
  stack(

    // pad — always there
    note("<[c3,eb3,g3] [bb2,d3,f3] [ab2,c3,eb3] [g2,b2,d3]>")
      .s("sawtooth")
      .lpf(() => 400 + window.motionValue * 800)
      .room(1)
      .gain(0.35)
      .slow(8),

    // sub — appears when the room is active
    note("<c2 c2 ab1 g1>")
      .s("sine")
      .gain(() => Math.min(0.4, window.motionValue * 0.8))
      .slow(8),

    // hat-like top end
    s("hh*8")
      .gain(() => Math.min(0.3, window.motionValue * 0.5))
      .pan(sine.range(0.2, 0.8).slow(4))
      .lpf(4000)

  )

  // ── Visual: webcam silhouettes, drifting, color-rotating ──────────
  // Two-output feedback loop. o1 is the slow-decay trail, o0 is the
  // live mask on top.

  src(s0)
    .color(0.4, 0.8, 1.0)
    .modulate(noise(2, 0.05), 0.02)
    .out(o0)

  src(o0)
    .blend(src(o1).scale(0.995), 0.94)             // long fade trails
    .colorama(() => 0.001 + window.motionValue * 0.05)
    .modulateRotate(noise(1, 0.03), () => 0.05 + window.motionValue * 0.3)
    .out(o1)

  render(o1)
}

const curtain = document.getElementById('curtain');

(async () => {
  curtain.textContent = 'LOADING…';
  try {
    await startWebcam();
    await startSegmentation();
    startHydra();
    await startStrudel();

    curtain.textContent = 'CLICK TO BEGIN';
    curtain.addEventListener('click', () => {
      try { silence.play(); } catch (_) {}
      paint();
      curtain.classList.add('gone');
    }, { once: true });
  } catch (err) {
    console.error(err);
    curtain.textContent = 'ERROR — see console';
  }
})();

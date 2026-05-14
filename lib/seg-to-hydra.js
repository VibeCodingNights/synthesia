// seg-to-hydra.js
//
// Convenience wiring for ml5 bodySegmentation → Hydra source.
// You can use Challenge 03/04 directly, but this module pulls the
// boilerplate out so your own project can do the same in 5 lines.
//
// Usage:
//
//   import { startSegToHydra } from '/lib/seg-to-hydra.js';
//
//   const { maskCanvas, segmentation } = await startSegToHydra({
//     videoEl: document.getElementById('webcam'),
//     hydraSource: s0,                       // already initialized
//     modelName: 'SelfieSegmentation',       // or 'BodyPix'
//     maskType: 'person',                    // 'person' | 'background' | 'parts'
//     onFrame: (result) => {},               // optional, called every seg frame
//   });
//
// Assumes Hydra is already running in the page (so `s0`/`o0` exist
// globally) and ml5 v1.0 is loaded.

export async function startSegToHydra({
  videoEl,
  hydraSource,
  modelName = 'SelfieSegmentation',
  maskType  = 'person',
  width     = 640,
  height    = 480,
  onFrame   = null,
} = {}) {
  if (!videoEl)      throw new Error('startSegToHydra: videoEl is required');
  if (!hydraSource)  throw new Error('startSegToHydra: hydraSource is required');
  if (typeof ml5 === 'undefined') throw new Error('startSegToHydra: ml5 not loaded');

  // Mask canvas that Hydra will read.
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const ctx = maskCanvas.getContext('2d', { willReadFrequently: true });

  // Load segmentation and start.
  const segmentation = await new Promise((resolve, reject) => {
    const seg = ml5.bodySegmentation(
      modelName,
      { maskType, runtime: 'tfjs' },
      () => resolve(seg)
    );
    setTimeout(() => reject(new Error('segmentation load timed out')), 20000);
  });

  segmentation.detectStart(videoEl, (result) => {
    if (result && result.mask) {
      const src = result.mask.canvas || result.mask;
      ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      ctx.drawImage(src, 0, 0, maskCanvas.width, maskCanvas.height);
    }
    if (onFrame) onFrame(result);
  });

  // Point the Hydra source at the mask canvas.
  hydraSource.init({ src: maskCanvas });

  return { maskCanvas, segmentation };
}

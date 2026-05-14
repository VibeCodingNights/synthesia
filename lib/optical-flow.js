// optical-flow.js
//
// Cheap, mask-friendly optical flow. Frame-to-frame diff with a moment
// estimate, so you get one magnitude + a 2D direction vector per frame
// without doing real Lucas-Kanade.
//
// This is intentionally not "correct" optical flow. It's a reactive
// signal that tracks aggregate motion across the segmentation mask —
// good enough to feel coupled, fast enough to run alongside ml5 and
// Hydra in the same tab.
//
// Inputs are ImageData (from canvas.getImageData). The function reads
// the red channel — fine for the binary masks ml5 produces, since R=G=B.
//
// Returned values:
//   magnitude  : 0..~1  (fraction of mask pixels that changed)
//   directionX : -1..1  (negative = motion biased left, positive = right)
//   directionY : -1..1  (negative = motion biased up,   positive = down)
//
// Notes:
//   - Caller is responsible for smoothing. These values jitter frame to
//     frame; use an EMA in your render loop.
//   - Both ImageData objects must be the same dimensions. We return
//     zeros if they aren't.
//   - We subsample by `STEP` to keep this O(pixels / STEP^2). At STEP=4
//     and a 640×480 mask, that's ~19k samples — under a millisecond.

const STEP = 4;
const DIFF_THRESHOLD = 32;   // |Δ| above this counts as a changed pixel

export function computeFlow(prev, curr) {
  if (!prev || !curr) return zero();
  if (prev.width !== curr.width || prev.height !== curr.height) return zero();

  const w = curr.width;
  const h = curr.height;
  const pa = prev.data;
  const ca = curr.data;

  let changed = 0;
  let total   = 0;
  let sumX    = 0;
  let sumY    = 0;
  let sumW    = 0;

  for (let y = 0; y < h; y += STEP) {
    for (let x = 0; x < w; x += STEP) {
      const i = (y * w + x) * 4;
      const dp = ca[i] - pa[i]; // red channel diff
      const ad = dp < 0 ? -dp : dp;
      total++;
      if (ad > DIFF_THRESHOLD) {
        changed++;
        // weight by the diff magnitude; centroid in normalized coords
        const nx = (x / w) * 2 - 1;   // -1..1
        const ny = (y / h) * 2 - 1;
        sumX += nx * ad;
        sumY += ny * ad;
        sumW += ad;
      }
    }
  }

  const magnitude = total > 0 ? changed / total : 0;
  // boost — typical "wave at camera" lands around 0.05–0.15 raw
  const boosted = Math.min(1, magnitude * 6);

  const directionX = sumW > 0 ? sumX / sumW : 0;
  const directionY = sumW > 0 ? sumY / sumW : 0;

  return { magnitude: boosted, directionX, directionY };
}

function zero() {
  return { magnitude: 0, directionX: 0, directionY: 0 };
}

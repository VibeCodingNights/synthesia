# ml5.js bodySegmentation (v1.0)

The old `ml5.poseNet()` API is **gone**. If you find a tutorial that uses it, it's outdated. Use `ml5.bodySegmentation()`, `ml5.bodyPose()`, etc.

Full docs: <https://docs.ml5js.org/#/reference/body-segmentation>

---

## Load

CDN:
```html
<script src="https://unpkg.com/ml5@1/dist/ml5.min.js"></script>
```

## Init

```javascript
const seg = ml5.bodySegmentation(
  modelName,    // "SelfieSegmentation" | "BodyPix"
  options,
  () => { /* model loaded */ }
);
```

`modelName`:
- `"SelfieSegmentation"` — MediaPipe model. Fast, mobile-friendly, only does person/background.
- `"BodyPix"` — TensorFlow model. Slower, can do body parts.

`options`:
```javascript
{
  maskType: "person",       // "person" | "background" | "parts"
  runtime: "tfjs",          // or "mediapipe"
  modelType: "general",     // BodyPix only: "general" | "landscape"
  segmentationThreshold: 0.5,
}
```

## Detect

Continuous (every frame from a video):
```javascript
seg.detectStart(videoElement, callback);
seg.detectStop();
```

One-shot:
```javascript
seg.detect(image, callback);
```

## Callback `result`

```javascript
{
  mask: <p5.Image>,        // mask as p5.Image-style (has .canvas inside)
  maskImageData: <ImageData>,
  raw: <Float32Array>,     // raw segmentation values 0..1
  body: <ImageData>        // body cutout (BodyPix only)
}
```

The shape of `mask` depends on the model:
- `SelfieSegmentation`: a 2-class mask (person/background). White inside the silhouette.
- `BodyPix` with `maskType: "person"`: same idea.
- `BodyPix` with `maskType: "parts"`: each body part gets a distinct grayscale value (head=10, torso=20, etc.).

In practice you want `result.mask.canvas` — that's the underlying `<canvas>` you can pass to Hydra:

```javascript
const src = result.mask.canvas || result.mask;
const ctx = myCanvas.getContext('2d');
ctx.drawImage(src, 0, 0, myCanvas.width, myCanvas.height);
```

## Wiring into Hydra

The mask canvas plugs in as a Hydra source:

```javascript
s0.init({ src: maskCanvas });
src(s0).out(o0);
```

For the negative space:
```javascript
ml5.bodySegmentation("SelfieSegmentation", { maskType: "background" }, ...);
// mask is now white where the *background* is, black where people are
```

For colored body parts:
```javascript
ml5.bodySegmentation("BodyPix", { maskType: "parts" }, ...);
// route different luma values to different effects via .thresh(...).mask(...)
```

---

## Performance

- First load downloads ~5MB of weights. Allow 3–8s on cold start.
- SelfieSegmentation runs at 30+ fps on M-series Macs.
- BodyPix with `runtime: "tfjs"` is 10–20 fps on the same hardware.
- Set `videoElement` to 640×480, not higher. The model resizes internally — bigger input doesn't give bigger output.
- `getImageData()` is *slow*. Call it once per seg-callback, not per render frame.

## Gotchas

- **Async load**: `ml5.bodySegmentation(...)` returns *before* the model is ready. Use the callback. The repo's challenge files wait for the callback before starting detection.
- **`detectStart` vs `detect`**: `detectStart` polls continuously. `detect` is one-shot. For webcam pipelines, use `detectStart`.
- **`runtime: "mediapipe"`**: MediaPipe-backed SelfieSegmentation is faster but ships from a CDN and can fail to load on flaky WiFi. `tfjs` is safer for events.
- **Mirror issue**: webcam is naturally mirrored. The mask is *not* — it's in the same orientation as the video element. If you flip the video with `transform: scaleX(-1)`, also flip the mask canvas the same way so they line up. The repo's challenge HTML does this.
- **Old API removal**: `ml5.bodyPix()` and `ml5.poseNet()` are gone in v1.0. Don't bring tutorials that use them.

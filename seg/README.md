# Organs on the user's CT (experiment)

An anatomy exercise. Everything runs in the browser; the CT is not sent anywhere. Not for diagnosis or measurement, so the page shows no volumes.

- `organs-6mm.onnx`: TotalSegmentator v2, task `total`, 6 mm model (Dataset298), converted to ONNX with 16-bit weights by `tools/seg/export.py`. Apache-2.0, see `LICENSE-TotalSegmentator.txt`. Wasserthal J et al., Radiology: Artificial Intelligence 2023, https://doi.org/10.1148/ryai.230024
- `ort.wasm.bundle.min.mjs`, `ort-wasm-simd-threaded.wasm`: onnxruntime-web 1.31.1, MIT, see `LICENSE-onnxruntime.txt`.
- `core.mjs`: resampling, passes, clean-up and display. `worker.mjs`: download with SHA-256 check, then the network.

## How well it does

Measured with the shipped code (`tools/seg/evaluate.mjs`) on five contrast CTs, Dice against TotalSegmentator at full resolution. That reference is the same family of models, not an expert, and some of these CTs may be in its training data, so read the numbers as an upper estimate. The structures shown are the ones with a median of at least 0.80.

| Structure | Median | Lowest | CTs |
| --- | --- | --- | --- |
| Liver | 0.96 | 0.95 | 5 |
| Spleen | 0.95 | 0.91 | 5 |
| Right kidney | 0.93 | 0.90 | 5 |
| Left kidney | 0.92 | 0.89 | 5 |
| Stomach | 0.90 | 0.79 | 5 |
| Pancreas | 0.80 | 0.75 | 5 |
| Left upper lobe | 0.91 | 0.48 | 5 |
| Left lower lobe | 0.94 | 0.89 | 5 |
| Right upper lobe | 0.93 | 0.92 | 3 |
| Middle lobe | 0.91 | 0.89 | 5 |
| Right lower lobe | 0.95 | 0.93 | 5 |
| Heart | 0.94 | 0.86 | 5 |
| Aorta | 0.87 | 0.70 | 5 |
| Inferior vena cava | 0.84 | 0.81 | 5 |
| Superior vena cava | 0.85 | 0.48 | 3 |
| Trachea | 0.81 | 0.78 | 3 |
| Spine and sacrum | 0.83 | 0.82 | 5 |
| Spinal cord | 0.85 | 0.82 | 5 |
| Hip bones | 0.91 | 0.81 | 5 |
| Femurs | 0.94 | 0.93 | 4 |

Against expert outlines: liver including metastases and vessels 0.94, with a volume 8% too large (one CT); both kidneys including the renal mass 0.87 (one CT).

Hidden because they were below 0.80: gallbladder, duodenum, colon, small bowel, bladder, portal vein, oesophagus, thyroid, adrenals. Hidden because they could not be measured: prostate, brain.

One pass takes about 8 s on a desktop processor with one thread; the test volumes needed 1 to 3 passes (8 to 28 s). Not tested on real phones.

Weak spots: a lobe or vessel cut by the edge of the volume (left upper lobe 0.48 on an abdominal CT) and small vessels (superior vena cava 0.48 in one case).

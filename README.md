# Atlas CT — v0.8 Fast Mobile

An experimental bilingual educational atlas. Not validated for diagnosis, staging or treatment planning.

## GitHub Pages
Extract this archive. Upload its contents (not the ZIP) to the root of your repository on the main branch. In Settings > Pages, choose Deploy from a branch, main, /(root), and Save. All files including the two .bin assets must remain together. No build is required. The .nojekyll marker is optional for these filenames but included to bypass Jekyll.

The first connected visit downloads the compressed reference volume. The 3D preparation is deferred on mobile. Browser storage and offline access are best-effort. Actual device performance remains unverified.

## Attribution and limitations
Reference: male CT case s0050 from Yongcheng Yao, TotalSegmentator-CT-Lite, derived from Wasserthal et al., University Hospital Basel, TotalSegmentator CT dataset (https://doi.org/10.5281/zenodo.10047292). Source: https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite . Source CT and supplied segmentation labels are licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The images were cropped, windowed, compressed and relabelled for this educational viewer.
Additional inferred liver and airway masks use TotalSegmentator (https://github.com/wasserth/TotalSegmentator). Upstream lists the liver_segments and lung_vessels subtasks as Apache-2.0; exact model weight versions and any additional conditions should be verified before public release. The atlas does not include model weights. Bronchopulmonary territories are schematic, lymph node station markers are teaching guides, and internal segment boundaries and predictions have not been independently clinically validated. No patient uploads.

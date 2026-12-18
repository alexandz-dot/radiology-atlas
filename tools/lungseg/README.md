# Bronchopulmonary segments (s1380)

Builds `lungseg/s1380.bin`, `lungseg/s1380.mesh` and the manifest in `lung.js`. Run from the work folder used for
`tools/regions` (it needs `vol/`, `nodes/lung_vessels/lung_airways.nii.gz` and `nodes/codes.json`), with `lm.py` from
`tools/regions` next to the scripts:

```bash
python lung_segments.py                    # nodes/lung_segments.npy and nodes/lung_segments.json
python pack_lung.py ../radiology-atlas     # writes lungseg/ and prints box, hash and items for lung.js
python regview.py lung 215,255,295 20,40,270,200 2 axial.png
python regview.py lung 115,135,150 20,170,270,320 2 coronal.png coronal
```

There is no open model for bronchopulmonary segments, so they are estimated by rule. For each lobe, the lobar root is
the airway voxel closest (along the airway tree) to the trachea, beyond the carina. Each segment has an expected centre
in coordinates normalised to the lobe's box (lateral, posterior, inferior). A voxel takes the segment whose centre lies
in the most similar direction from the root, so segments are pyramids with their apex at the hilum, as in the anatomy.
Borders are smoothed and each segment keeps its largest piece. The left lung uses S1+2 and S7+8.

The fissures come from the lobe masks, but the planes between segments are an approximation: real intersegmental
planes follow the veins and vary between people. Not reviewed by a radiologist.

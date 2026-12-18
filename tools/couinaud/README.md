# Couinaud segments

Rebuilds `couinaud/*.bin` and `couinaud/*.mesh` from the atlas files.

```bash
python -I decode.py ../.. vol                      # atlas blocks -> vol/s1380.nii.gz, vol/amos0358.nii.gz (+ labels)
TotalSegmentator -i vol/s1380.nii.gz -o out_s1380 --task liver_segments --ml
TotalSegmentator -i vol/amos0358.nii.gz -o out_amos0358 --task liver_segments --ml
python -I pack.py s1380 5 out_s1380.nii ../../couinaud        # prints the entry for liver.js
python -I pack.py amos0358 6 out_amos0358.nii ../../couinaud
python -I qa.py s1380 300,315,330,350,375 '{"box": [53, 71, 292, 121, 97, 124]}'
```

Needs numpy, nibabel, scipy, vtk, Pillow and TotalSegmentator 2.x (CPU is enough, about 2 minutes per case).
`pack.py` gives every voxel of the atlas liver mask the nearest TotalSegmentator segment, so the outline stays the atlas outline.

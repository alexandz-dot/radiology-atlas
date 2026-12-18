# Estimated nodal territories (s1380)

Neck levels, IASLC stations and the atlas's abdominal and pelvic groups.

Builds `regions/s1380-neck.bin`, `regions/s1380-chest.bin` and `regions.js`: the neck levels (Grégoire 2014) and the
IASLC 2009 mediastinal stations as label volumes, made by rules from open segmentation masks. Run from a work folder
that holds `vol/` (from `tools/couinaud/decode.py`):

```bash
for t in headneck_bones_vessels headneck_muscles head_glands_cavities trunk_cavities lung_vessels; do
  TotalSegmentator -i vol/s1380.nii.gz -o nodes/$t --task $t --device cpu
done
python build_nodes.py            # nodes/regions_neck.npy, nodes/regions_chest.npy, nodes/codes.json
python build_abdomen.py           # nodes/regions_abdomen.npy, nodes/regions_pelvis.npy, adds to codes.json
python pack_regions.py           # writes the atlas files
python regview.py neck 140,160,175 70,40,220,190 2      # QA strip: slices, crop x0,y0,x1,y1, scale
```

`lm.py` loads the atlas labels, the HU volume and every mask under `nodes/`. Run the scripts from that folder without
`python -I`, so that `lm.py` can be imported. Needs numpy, nibabel, scipy, scikit-image, Pillow and TotalSegmentator 2.x.

How it works:

- Nodes can lie only in fat and soft tissue (HU −200…120 in the neck) outside every segmented organ, vessel, muscle and bone.
  The chest uses a looser mask (−250…250 HU, small lung vessels allowed) and grows each station up to 1 cm into free
  mediastinal and hilar tissue, because this patient has little mediastinal fat.
- Cranio-caudal limits come from landmarks: C1, hyoid body, cricoid, the clavicles, the manubrium, the aortic arch, the
  left brachiocephalic vein, the carina, the left pulmonary artery and the liver dome (standing in for the diaphragm).
- Each slice has its own frame, from the vertebral body towards the airway. Left/right and front/back are judged in that frame.
- Abdomen and pelvis (`build_abdomen.py`): limits come from T11–T12, L1, the aortic bifurcation, S1 (common iliac
  division) and the femoral heads (inguinal ligament). Groups follow the aorta, IVC, portal and splenic veins, pancreas,
  stomach, iliac vessels, the bony pelvic wall, the sacrum and the rectum (colon near the midline and the sacrum).
- Levels VII–X, station 9, 11–14, axillary and internal mammary groups have no territory: they keep their arrow only.

These are teaching approximations, not validated contours, and they have not been reviewed by a radiologist.

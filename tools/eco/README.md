# Ecografie: datele

## Abdomen

`eco/abdomen-*.bin` și `eco/abdomen.json` vin dintr-un singur CT public: ABD_LYMPH_084, colecția CT Lymph Nodes (TCIA, CC BY 3.0, https://doi.org/10.7937/K9/TCIA.2015.AQIIDCNM), cu contrast, reeșantionat la 1,5 mm și decupat.

```bash
TotalSegmentator -i ct.nii.gz -o seg.nii.gz --ml --task total     # sarcina deschisă, 1,5 mm; circa 10 minute pe CPU
python -I tools/eco/build.py WORK eco                             # țesuturi, etichete, CT pe 8 biți, modele 3D
node tools/eco/windows.mjs abdomen                                    # pozițiile sondei pentru ferestre
```

`WORK` conține `ct.npy`, `seg.nii.gz` și `names.json`; formatul este descris în `build.py`. Python are nevoie de numpy, scipy, nibabel și scikit-image.

## Gât

`eco/neck-*.bin` și `eco/neck.json` vin din CT-ul „Neck 2.0” al pacientului AP-RMFZ, colecția VAREPOP-APOLLO (TCIA, CC BY 4.0, https://doi.org/10.7937/GHKN-MD15), cu contrast, decupat sub gură și reeșantionat la 0,8 mm. Pacientul are o formațiune la nivelul laringelui, iar istmul tiroidian nu se distinge.

```bash
for task in total headneck_bones_vessels head_glands_cavities headneck_muscles; do TotalSegmentator -i raw.nii.gz -o s_$task.nii.gz --ml --task $task; done
python -I tools/eco/build_neck.py WORK eco
node tools/eco/windows.mjs neck
```

Toate cele patru sarcini au licență deschisă. `WORK` este descris în `build_neck.py`.

## Comun

- `ids`: eticheta fiecărui voxel. La abdomen, 118 = vase fără etichetă proprie și 119 = vase hepatice. La gât, 120–150 sunt structurile adăugate (lista din `build_neck.py`), iar 151 = alte vase. Vasele fără etichetă sunt separate după densitate.
- `tissue`: tipul de țesut, în ordinea din `sono.js`. De el depind ecogenitatea, atenuarea și reflexiile.
- `common.py`: masca de corp, modelele 3D și scrierea fișierelor. Un `probe: linear` în `.json` alege sonda liniară din `sono.js`.
- Pozițiile sondei sunt căutate automat și trebuie aprobate de un radiolog.
- `vendor/three-r170` este three.js r170 (MIT), nemodificat; în `OrbitControls.js` este schimbată doar calea de import.

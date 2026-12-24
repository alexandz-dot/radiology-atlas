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

## Pelvis

`eco/pelvism-*` (bărbat) și `eco/pelvisf-*` (femeie) vin din ABD_LYMPH_077 și ABD_LYMPH_076, aceeași colecție ca la abdomen (CT Lymph Nodes, TCIA, CC BY 3.0), reeșantionate la 1,2 mm.

```bash
TotalSegmentator -i raw.nii.gz -o s_total.nii.gz --ml --task total
python -I tools/eco/build_pelvis.py pelvism WORK_077 eco
python -I tools/eco/build_pelvis.py pelvisf WORK_076 eco
node tools/eco/windows.mjs pelvism
node tools/eco/windows.mjs pelvisf
```

- `WORK` conține `raw.nii.gz`, `s_total.nii.gz` și `names.json`. Un al patrulea argument, `labels.npy`, salvează etichetele pe secțiunile originale, pentru verificare.
- `pelvis-contours.json` conține contururile făcute de mână: uter, endometru, vagin, ovar drept, vezicule seminale, vene femurale. Foliculul este separat de ovar după densitate.
- Nivelurile la care se împart vasele iliace și la care încep vasele femurale sunt citite pe CT și scrise în `CUT`.
- Ovarul stâng nu se distinge sigur și nu este marcat. Venele nu au contrast.
- La bărbat, organele genitale externe sunt scoase din corp. Sonda nu ajunge acolo.
- `settle` din `.json` reduce întărirea din spatele vezicii pline, cum face examinatorul din amplificarea pe adâncime.

## Comun

- `ids`: eticheta fiecărui voxel. La abdomen, 118 = vase fără etichetă proprie și 119 = vase hepatice. La gât, 120–150 sunt structurile adăugate (lista din `build_neck.py`), iar 151 = alte vase. La pelvis, 160–181 sunt structurile adăugate (lista din `build_pelvis.py`). Vasele fără etichetă sunt separate după densitate.
- `tissue`: tipul de țesut, în ordinea din `sono.js`. De el depind ecogenitatea, atenuarea și reflexiile.
- `common.py`: masca de corp, modelele 3D și scrierea fișierelor. Un `probe: linear` în `.json` alege sonda liniară din `sono.js`.
- Pozițiile sondei sunt căutate automat și trebuie aprobate de un radiolog.
- `vendor/three-r170` este three.js r170 (MIT), nemodificat; în `OrbitControls.js` este schimbată doar calea de import.

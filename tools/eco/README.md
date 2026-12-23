# Ecografie: datele

`eco/abdomen-*.bin` și `eco/abdomen.json` vin dintr-un singur CT public: ABD_LYMPH_084, colecția CT Lymph Nodes (TCIA, CC BY 3.0, https://doi.org/10.7937/K9/TCIA.2015.AQIIDCNM), cu contrast, reeșantionat la 1,5 mm și decupat.

```bash
TotalSegmentator -i ct.nii.gz -o seg.nii.gz --ml --task total     # sarcina deschisă, 1,5 mm; circa 10 minute pe CPU
python -I tools/eco/build.py WORK eco                             # țesuturi, etichete, CT pe 8 biți, modele 3D
node tools/eco/windows.mjs                                        # pozițiile sondei pentru ferestre
```

`WORK` conține `ct.npy`, `seg.nii.gz` și `names.json`; formatul este descris în `build.py`. Python are nevoie de numpy, scipy, nibabel și scikit-image.

- `ids`: eticheta fiecărui voxel. 118 = vase abdominale fără etichetă proprie, 119 = vase hepatice; ambele separate după densitate.
- `tissue`: tipul de țesut, în ordinea din `sono.js`. De el depind ecogenitatea, atenuarea și reflexiile.
- Pozițiile sondei sunt căutate automat și trebuie aprobate de un radiolog.
- `vendor/three-r170` este three.js r170 (MIT), nemodificat; în `OrbitControls.js` este schimbată doar calea de import.

# Atlas 3D: datele

`atlas3d/*.bin` și `atlas3d/body.json` vin din [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html), © The Database Center for Life Science, CC BY 4.0 (licența verificată pe pagina oficială, actualizată la 27.02.2025).

## Reconstruire

Într-un director `SRC` se pun, de pe `https://dbarchive.biosciencedbc.jp/data/bodyparts3d/`:

- din `LATEST/`: `isa_BP3D_4.0_obj_99.zip` și `{isa,partof}_{element_parts,inclusion_relation_list}.txt`;
- din `20110915/`: `BodyParts3D_3.0_obj_99.zip`, salvat ca `v3.zip`, și `parts_list_e.txt`, salvat ca `pl_20110915.txt`.

```bash
pip install numpy scipy scikit-image fast-simplification
python -I tools/atlas3d/build.py SRC atlas3d      # circa 1 minut
```

## Ce face `build.py`

1. Fiecare model primește numele celui mai mic concept FMA care îl conține, cu partea (stânga, dreapta) dacă sursa o știe. Copiile identice și părul se elimină.
2. `names-ro.txt` dă numele românesc, acordul cuvântului „drept/stâng” și, unde numele sursei este greoi, un nume englezesc mai bun. Vertebrele, coastele, discurile și falangele sunt numite prin reguli.
3. Versiunea 4.0 nu are 81 de structuri pe care versiunea 3.0 le are (lobii pulmonari, dreptul abdominal, marele dorsal, maseterul și altele). Corpul este același, în altă postură. Fiecare os comun dă o transformare afină, iar deplasările lor, mediate după distanță, mută structurile lipsă la locul lor.
4. Sursa conține unele structuri de două ori, uneori sub alt nume; a doua copie se elimină (`COPIES` și `same()`). La ficat, `FJ2816`–`FJ2824` sunt segmentele în ordine, dar `FJ2823` (VII) este trecut în sursă la VIII, iar „IX” și „VII” sunt copii ale segmentelor VII și VI (peste 98% volum comun).
5. Măduva spinării lipsește din sursă. Este reconstruită ca un tub oval prin mijlocul canalului vertebral, până la L2.
6. Modelele se simplifică după grosimea fiecărei structuri și se salvează pe o grilă de 0,1 mm, câte un fișier pe sistem. `cut3d.js` le citește. După reconstruire, pune în `atlas3d.js` primele 12 caractere din SHA-256 al lui `body.json` (`body.json?h=…`); `tests/atlas3d.test.cjs` verifică.

## Limite

Un singur bărbat adult, idealizat. Lipsesc tiroida, ganglionii limfatici, glandele parotide, nervii membrelor, meniscurile, ligamentele genunchiului și anatomia feminină. Numele și alinierea structurilor din 3.0 nu sunt încă verificate de un radiolog.

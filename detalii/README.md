# Atlas v0.9.1 — Atlas CT

Atlas educațional experimental în română și engleză. Fără validare clinică. Nu utilizați pentru diagnostic, stadializare sau planificarea tratamentului.

## Pornire

Dezarhivați pachetul. Pentru test local, rulați din directorul extras `python -m http.server 8242 --bind 127.0.0.1` și deschideți http://127.0.0.1:8242/ într-un browser modern cu DecompressionStream. Pentru GitHub Pages copiați în rădăcina site-ului index.html, toate cele 36 de fișiere .bin, sw.js, manifest.webmanifest, ambele pictograme, README.md și .nojekyll. Folosiți HTTPS. Nu este necesară compilarea. Prima încărcare necesită conexiune. Stocarea offline depinde de spațiul disponibil și politica browserului.

## Interfața v0.9.1

Pe telefon folosiți bara de jos. Pe desktop aceleași trei file se află în stânga.

1. În **Structuri**, căutați un nume în română sau engleză, chiar și fără diacritice. Selectați numele pentru localizare. Comutatorul schimbă vizibilitatea fără deplasare. Pe desktop Ctrl/Cmd + K deschide căutarea.
2. Apăsați **Izolează** pentru a păstra structura selectată și **Restabilește** pentru a readuce măștile anterioare. **Doar CT** ascunde suprapunerile pe secțiuni. **Reper** activează liniile de poziționare.
3. În **Straturi** combinați categorii și alegeți modul etichetelor axiale. În **Afișare** reglați opacitatea și contururile. Pe telefon aici se află și fereastra CT, limba și resetarea.
4. Pe telefon alegeți planul deasupra imaginii. Pe desktop folosiți pictograma de extindere din dreptul imaginii pentru a o mări și Escape pentru revenire.

Verificări v0.9.1 în Chromium, în pixeli CSS la 320 × 620, 390 × 844, 844 × 390, 1024 × 768 și 1440 × 900. Am testat căutarea aortei, izolarea și restaurarea unui strat, limba, capitolele, resetarea, planurile și reîncărcarea offline în profilul de 390 × 844. Aceste verificări nu includ un telefon fizic.

## Utilizare

- Schimbați capitolul din meniul superior. Bifați structuri individuale sau deschideți „Straturi suplimentare” și combinați cele nouă categorii. Un strat suplimentar rămâne activ când schimbați capitolul. Pentru izolare completă, eliminați întâi straturile suplimentare.
- Etichetele axiale se pot limita la selecție sau la straturile suplimentare. Modul automat prioritizează selecția și reduce numărul de etichete în funcție de spațiu. În timpul derulării, etichetele se ascund temporar.
- Atingeți o poziție pentru a sincroniza planurile. Valoarea HU este cea a voxelului selectat înainte de aplicarea ferestrei. În afara câmpului sursă apare o liniuță. Glisați vertical pentru navigare. Pe mobil, modelul 3D se pregătește la cerere după încărcarea volumului.
- În timpul navigării se folosește grila de 1,5 mm. După o pauză de 145 ms se solicită redesenarea la 640 × 640 axial și 640 × 576 coronal și sagital. Interpolarea biliniară se aplică intensităților înainte de fereastră. Măștile folosesc vecinul cel mai apropiat. Interpolarea nu adaugă detaliu anatomic achiziționat.

## Proveniență și integritate

Fișierul separat s0050.nii.gz provine din Images.zip, Images/s0050.nii.gz, TotalSegmentator-CT-Lite. Verificarea CRC a trecut la extracție. SHA-256 al fișierului comprimat este b91c15392d408c1273bbb0f41ce654c49179f15fb061127d6a1331e15b41c561.

NIfTI conține 261 × 182 × 399 voxeli, Int16, factor 1, deplasare 0, valori între −1216 și 3214, pas de 1,5 mm pe toate axele. Nu sunt disponibile seriile DICOM originale. Atlasul folosește secțiunile 398 până la 111 inclusiv, în ordine descrescătoare, cu axele X și Y inversate pentru concordanță cu v0.8. Restul de 111 secțiuni nu au măști în acest proiect. Poziția imaginii în planul 320 × 320 este x=29, y=69, cu indexare de la zero.

Toți cei 13.680.576 de voxeli incluși au fost comparați cu sursa. Aplicarea conversiei v0.8 a reprodus exact intensitățile vechi din câmpul imaginii. Fiecare bloc gzip conține 8 secțiuni Int16 little-endian urmate de trei volume Uint8 de măști. Browserul verifică dimensiunea și, când Web Crypto este disponibil, SHA-256. Zonele încă neîncărcate rămân întunecate.

Pentru verificare instalați NumPy și rulați `python verify.py /cale/s0050.nii.gz`. Opțional, adăugați ca al doilea argument calea către volume-v08.bin.
## Attribution and limitations
Reference: male CT case s0050 from Yongcheng Yao, TotalSegmentator-CT-Lite, derived from Wasserthal et al., University Hospital Basel, TotalSegmentator CT dataset (https://doi.org/10.5281/zenodo.10047292). Source: https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite . Source CT and supplied segmentation labels are licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The images were cropped, reoriented, compressed and relabelled for this educational viewer.
Additional inferred liver and airway masks use TotalSegmentator (https://github.com/wasserth/TotalSegmentator). Upstream lists the liver_segments and lung_vessels subtasks as Apache-2.0; exact model weight versions and any additional conditions should be verified before public release. The atlas does not include model weights. Bronchopulmonary territories are schematic, lymph node station markers are teaching guides, and internal segment boundaries and predictions have not been independently clinically validated. No patient uploads.

## Teste de performanță ale versiunii anterioare v0.9

Chromium 158 headless, server local, sesiune nouă, fără limitare a rețelei. O rulare pe profil. Mobil simulat la 390 × 844, DPR 2, procesor încetinit de 4 ori. Desktop la 1440 × 900. Timpii variază cu dispozitivul și rețeaua.

| Măsură | Mobil simulat | Desktop |
|---|---:|---:|
| Primul bloc disponibil | 1,47 s | 0,29 s |
| 36 de blocuri disponibile | 10,59 s | 1,54 s |
| Memorie pentru CT și măști | 65,2 MiB | 65,2 MiB |
| Memorie suplimentară pentru punctele 3D | 3,9 MiB | 31,3 MiB |

În profilul mobil, timpul de execuție sincron pentru navigare a fost de aproximativ 19 ms axial, 32 ms coronal și 66 ms sagital, folosind eșantionul 13 din 24 după sortare. Nu include prezentarea cadrului pe ecran. Derularea sagitală poate fi sacadată. Alocările totale pentru zonele de date raportate de Chromium la încărcarea ultimului bloc au fost de circa 116 MiB pe profilul mobil. Memoria procesului, consumul GPU și comportamentul pe telefon fizic nu au fost măsurate.

Am verificat schimbarea capitolelor, păstrarea straturilor, limitarea etichetelor la selecție, valoarea HU la reperul inițial, activarea 3D și reîncărcarea offline. Pentru repetare, cu serverul local pornit și Playwright pentru Python plus Chromium instalate, rulați `python benchmark.py` și `python benchmark.py desktop`. Jurnalele includ timpi cumulați de la pornire și valori de memorie în octeți.

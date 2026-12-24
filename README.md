# Voxira · Atlas 3D, CT, ecografie și cazuri oncologice

[Deschide aplicația](https://alexandz-dot.github.io/radiology-atlas/) · [English](https://alexandz-dot.github.io/radiology-atlas/?lang=en) · [Ghid de raport](https://alexandz-dot.github.io/radiology-atlas/guide.html#report) · [Despre: surse, licențe, limite](https://alexandz-dot.github.io/radiology-atlas/about.html)

[PET/CT și comparații](https://alexandz-dot.github.io/radiology-atlas/?pet=1) · [Criterii](https://alexandz-dot.github.io/radiology-atlas/?pet=criteria) · [Raport fictiv](https://alexandz-dot.github.io/radiology-atlas/?pet=report) · [CT normal și patologic](https://alexandz-dot.github.io/radiology-atlas/?compare=brain)

Exemple statice din Wikimedia Commons, încărcate la cerere. Sursele și licențele sunt afișate pentru fiecare imagine. Comparațiile sunt între cazuri diferite. Exercițiile sunt separate de rapoartele CT. Pagina aceasta de comparații nu calculează SUV; SUV-ul real se citește la cazurile PET/CT din [Cazuri](./native.html).

Instrument de studiu pe cazuri de referință. Fără validare clinică. Nu se folosește pentru diagnostic, stadializare, planificare, măsurători clinice sau decizii terapeutice. Nu introduceți date identificabile. Imaginile de referință pot include patologie.

## Spațiul de lucru

- **W** deschide panoul contextual. **F** păstrează CT-ul și instrumentele de măsură pe ecran. **Esc** revine la vizualizarea precedentă.
- [Torace](./?read=chest&desk=path) include pași, căutare în cazul activ, măști vecine pe secțiune, opacități și formulări editabile în română sau engleză. Textul este adăugat în raport doar după verificare.
- [Ganglioni](./?desk=nodes) folosește măștile estimate și reperele din s1380. Proiecția 3D traversează structurile. Selecțiile după sediu sunt parțiale, fără deducerea drenajului ori a stadiului.
- [Criterii](./?desk=ref) oferă exerciții limitate la nucleul N pulmonar, nodulul solid unic incidental ori de screening inițial, morfologia unei mase renale chistice, criterii majore LR-5 și profunzimea unei lacerații splenice izolate. Verificați aplicabilitatea, ediția și sursele indicate în fiecare fișă. Nu există validare clinică.
- [Variante și comparații](./?hub=compare) solicită imaginile externe numai după acțiunea utilizatorului. Autorii, licențele și fișierele originale sunt indicate la fiecare imagine. Cazurile nu sunt înregistrate anatomic.
- [CT de înaltă rezoluție](./native.html) încarcă la cerere exemplele NiiVue CT_Electrodes și CT_Philips de pe GitHub sau citește local o serie DICOM (folder sau fișiere) ori un NIfTI-1 tridimensional pe 16 biți, în mm, fără oblicitate. Folosiți exclusiv date educaționale dezidentificate. Nu există legătură cu dosare clinice. Verificați orientarea și scalarea. Pasul voxelizării nu confirmă grosimea de achiziție. MIP folosește maximul din secțiunile aflate în banda selectată, limitată la capetele volumului. Rigla funcționează numai pe MPR.
- Reținerea progresului este opțională. Stocarea locală conține identificatori de trasee, poziții și bife pentru cele două cazuri de studiu. Dezactivarea opțiunii șterge progresul stocat. Niciun text de raport sau fișier local nu este inclus.

[Ecografie](./eco.html) (`eco.js`, `eco-regions.js`, `sono.js`) mută o sondă virtuală pe corpul unui pacient real, la abdomen și la pelvis, bărbat sau femeie (sondă convexă), ori la gât (sondă liniară). Corpul 3D, secțiunea CT și ecografia simulată vin din același CT etichetat, construit cu `tools/eco`.

[Atlas 3D](./atlas3d.html) (`atlas3d.js`, `cut3d.js`) arată corpul întreg din BodyParts3D: peste 1.700 de structuri cu nume în română și engleză, căutare, straturi, secțiuni axiale, coronale și sagitale la orice nivel și un test. Tiroida, partea superioară a carotidelor comune și a jugularelor interne și 66 de teritorii ganglionare lipsesc din sursă și sunt adăugate de Voxira; stațiile se văd cu **Ganglioni** și au descrierea din `nodes.js`. Datele sunt construite cu `tools/atlas3d`. `?s=Right%20kidney` deschide o structură după numele englezesc, iar `?mode=cut` și `?mode=quiz` deschid un mod.

**Identitate.** Numele, iconițele la instalare, imaginea de partajare și fotografiile de pe prima pagină se refac din aplicație cu `node tools/brand/build.cjs http://localhost:8123/ W`, apoi `python tools/brand/webp.py W`. O fereastră ecografică are link direct: `eco.html?region=neck&view=<cheia ferestrei>`.

**Reîncărcarea pe telefon** (`refresh.js`). Atlasul și pagina de start ocupă tot ecranul, iar aplicația instalată pe iPhone nu are buton de refresh, așa că tragerea în jos este făcută de aplicație. După reîncărcare, atlasul revine la aceeași imagine, în aceeași filă.

Pagina [Despre](./about.html) (`about.js`) adună sursele, licențele, originea contururilor, edițiile criteriilor și limitele. Un caz sau un prag nou trebuie adăugat și acolo; `tests/about.test.cjs` verifică.

Testele de calcul se rulează cu `node --test tests/*.cjs`.

## Interfața

În **Read** selectați CT-ul feminin sau masculin și unul dintre cele opt trasee. Fiecare caz are raport și inventar proprii. **Reference** permite căutarea în română sau engleză și filtrarea după domeniu. Butonul din fișă deschide pasul de lectură asociat în cazul activ.

Tasta **O** deschide inventarul oncologic, iar **R** deschide raportul. Controalele se introduc manual. Exemplul fictiv este separat de caz. Datele introduse se pierd la reîncărcare. Exportați raportul înainte de a închide fila.

Pe ecrane mari, **Secțiuni cheie** afișează miniaturi din regiunea curentă. Folosiți **Toate** pentru lista completă. Pe telefon, lista și modelul 3D se deschid din bara de deasupra imaginii. În lista de straturi se pot restrânge sau extinde toate grupele deodată. Lista filtrată după secțiune ține cont de planul curent.

**Test de anatomie** propune până la cinci structuri din regiunea activă, pe imagini axiale din cazul curent. Răspunsurile sunt comparate cu măștile disponibile, care pot fi incomplete sau inexacte. La final, fiecare întrebare deschide imaginea în atlas. Scorul este temporar. Testul nu evaluează competența clinică.

Selectați cazul din antet, apoi regiunea din bara de deasupra imaginii CT.

- **Antet: trei moduri.** **Anatomie** (lista de structuri), **[Segmente](https://alexandz-dot.github.io/radiology-atlas/?module=liver)** (comutator **Ficat** / **Plămâni** în panoul din stânga; plămânii sunt pe s1380) și **[Ganglioni](https://alexandz-dot.github.io/radiology-atlas/?nod=7)** (harta). În dreapta: căutarea rapidă, **Fișă** și **Ajutor**. Ghidurile sunt disponibile în **Mai mult** și în **Ajutor**, unde se poate schimba și limba interfeței. Pe telefon, modurile apar ca pictograme.
- **Panoul din stânga** permite căutarea în modul activ. În Segmente și Ganglioni, panoul de sub modelul 3D arată detalii despre reperul selectat și permite parcurgerea reperelor în ordine. **În secțiune** limitează lista la structurile din imaginea curentă.
- **Bara de jos, un rând:** Explorează · **Fereastră** (preseturi, lățime, nivel, opacitate și ajustarea prin glisare) · Mută · **Măsoară** (distanță sau ROI) · CT / Contur / Color · Etichete · **Mai mult** (linii de referință, comparare, aspect, model 3D mare, salvarea vizualizării, resetare). Pe telefon, CT / Contur / Color e un singur buton care comută între ele, iar Mută e în Mai mult.
- Pe imagine apar cel mult 4 etichete, structura selectată prima. Pe desktop, aspectul implicit este CT + model 3D; alegeți planul din bara de deasupra imaginii sau **Aspect** pentru afișare simultană.
- **Compară** sau **C** activează separatorul mobil: în stânga CT-ul simplu, în dreapta straturile.
- **Ctrl / ⌘ K** caută în toate examinările, în secțiuni cheie, stații ganglionare și ferestre. **G** sau numărul secțiunii deschide saltul la secțiune.
- **B** sau marcajul de lângă numărul secțiunii salvează vizualizarea. Miniaturile apar în **Raport → Note**, sub „Vizualizări salvate”, separat pe cazuri, doar în fila curentă.

### Încărcarea CT-ului

La deschidere se descarcă numai secțiunile din jurul poziției curente; restul se descarcă pe măsură ce derulați. Planurile coronal și sagital cer tot volumul. Pentru folosire fără internet, alegeți **Descarcă CT-ul pentru offline** în pagina de start. Silueta din stânga (`scout-*.webp`) este calculată dinainte din același CT.

### Temă, fereastră automată și colecții

- **Temă deschisă**: butonul soare/lună din antet. Zonele cu imagini rămân întunecate. `light.css` și `native-light.css` sunt generate: după orice modificare a stilurilor rulați `node tools/light.mjs` (testele verifică acest lucru).
- **Fereastră automată după regiune**: la derulare în altă regiune se aplică fereastra ei. Alegerea manuală a ferestrei o oprește; se repornește din **Fereastră**.
- **Colecții**: în pagina cazurilor, **Pregătește o colecție** creează un link de forma `native.html?list=liver,followup&name=Seminar`. Progresul rămâne pe dispozitivul studentului.

### Test de anatomie pe regiuni

În **Acasă → Anatomie**, fiecare regiune are un test de 6 întrebări: structuri conturate pe CT și întrebări de raționament oncologic, cu explicație la fiecare răspuns. Greșelile revin la repetare după 1, 3, 7 și 21 de zile, ca la cazuri, doar pe dispozitivul respectiv. Conținutul este în `quiz.js`; cheile întrebărilor nu se refolosesc, pentru că lista de repetare le păstrează.

### Atlasul lângă cazul cu patologie

În cazurile cu o singură examinare, **Compară cu atlasul** arată CT-ul de referință s1380 la nivelul corespunzător, cu aceleași culori pentru reperele comune. Nivelul se aliniază după organul studiat (`tools/levels/levels.py`), nu după vertebre: poziția organelor față de coloană diferă cu câțiva centimetri între pacienți. Pe reperele nefolosite la aliniere, abaterea mediană este de 8 mm la cazul pulmonar și de 14 mm la limfom și la ficat. La cazul renal alinierea este valabilă doar pentru rinichiul stâng. CT-ul de referință este nativ, deci se compară forma și poziția, nu captarea.

### Organe pe CT-ul propriu (experiment)

În pagina **Cazuri CT**, după deschiderea propriului CT, **Organe · experiment** estimează 20 de structuri cu modelul TotalSegmentator de 6 mm, direct în browser. Este un exercițiu de anatomie: nu afișează volume și nu se folosește pentru diagnostic. Calitatea măsurată, limitele și licențele sunt în [seg/README.md](./seg/README.md).

### Praguri pentru o măsurătoare

După o distanță trasă pe CT, **Praguri** arată în ce interval de mărime cade valoarea. Butonul apare lângă măsurătoare în atlas, în fila **Măsurători** la cazuri și în panoul **Măsurători și raport** la CT-ul propriu. Cititorul alege ce a măsurat; la cazuri alegerea pornește de la numele leziunii și se poate schimba. Sunt incluse RECIST 1.1, Lugano 2014, Fleischner 2017, Lung-RADS v2022, LI-RADS v2018 (doar mărimea), T după mărime la plămân (TNM 9), rinichi și pancreas (TNM 8), componenta R din scorul R.E.N.A.L. și pragurile ACR 2015 pentru noduli tiroidieni incidentali. Nodulii pulmonari cer două axe. În atlas, valorile pot trece mai departe în exercițiul interactiv, unde condițiile de aplicare rămân nebifate. Aplicația nu scrie nicio categorie în raport.

Regulile sunt în `sizes.js`, în zecimi de milimetru, iar marginile fiecărui interval sunt verificate în `tests/sizes.test.cjs`.

### Unelte pe CT-ul propriu

- **Distanță** și **Densitate**. Densitatea arată media, abaterea standard, intervalul și aria într-un cerc tras din centru spre margine. Valorile sunt marcate HU la DICOM și la cazuri; un fișier NIfTI nu spune ce unitate are.
- **Mărire** până la 800%: butoanele − și +, Ctrl și rotița sau două degete. Imaginea mărită se mută cu Shift sau cu butonul drept.
- **Măsurători și raport** (`own.js`): listă cu nume, suma diametrelor alese, praguri de mărime și un text care se poate copia, descărca sau tipări.

Măsurătorile și textul rămân doar în memoria filei și dispar la închiderea CT-ului, pentru că pot descrie un pacient real. Aplicația cere confirmare înainte de închidere. Densitatea și mărirea merg și în cazuri.

### Caz de urmărire RECIST

**Citire fără indicii.** Din pagina [Cazuri CT](./native.html?reading=1) alegi un caz descris neutru (regiune, tehnică, vârstă) și îl citești fără titlu, contururi, listă sau sursă. Marchezi leziunile suspecte (butonul „Marchează” sau tasta M), pe CT sau pe PET/CT, apoi vezi ce ai găsit, ce ai omis, ce ai marcat în plus, timpul și ce parte din secțiunile axiale a fost pe ecran. Un marcaj se potrivește cu leziunea cea mai apropiată, la cel mult 10 mm de contur. Marcajele în plus apar ca „neconturate în setul de date”, nu ca greșeli. Pe lângă cele șase cazuri cu lecție, lista are șase cazuri doar pentru citire (`patho/r1` … `r6`, construite cu `tools/reading/build.py`): gât și torace fără leziuni, ganglion axilar mic, noduli pulmonari mici, metastaze hepatice, pancreas, ganglioni inghinali și iliaci. Ele nu au întrebări sau raport model și nu apar în lista de cazuri, în examen sau în colecții; un caz poate să nu aibă nicio leziune. Ultimul rezultat al fiecărui caz rămâne doar pe dispozitiv (`voxira.read.v1`), dacă salvarea locală este pornită. Codul este în `reader.js`.

**PET/CT real.** Cazurile [plămân](./native.html?case=lung) și [limfom](./native.html?case=lymphoma) (FDG-PET-CT-Lesions) și [prostată](./native.html?case=psma) (PSMA-PET-CT-Lesions, ⁶⁸Ga-PSMA, CT nativ cu doză redusă) au și PET-ul original al aceluiași examen (CC BY 4.0), încărcat la cerere (aproximativ 2 MB). Comutatorul CT / Fuziune / PET / Alături (tasta P) schimbă imaginea; butonul SUV (tasta S) măsoară SUVmax și SUVpeak într-o sferă. Fila PET/CT are MIP-ul întregului corp, fișa „Ce e sub reper” (structură, densitate, captare obișnuită, ce cauți pe CT, capcană) și exercițiul „Leziune sau capcană?”. SUV este raportat la greutate, din DICOM. Etichetele anatomice sunt automate, iar focarele fiziologice (grăsime brună) sunt alese după densitatea de pe CT, simetrie și lipsa conturului în setul de date; nu există confirmare clinică. La prostată, conturul leziunilor este cel de pe PET, iar dimensiunile sunt măsurate de noi pe CT. Fișierele se refac cu `tools/pet/crop.py` (CT și etichete) și `tools/pet/build.py` (PET). Doar educațional.

[Control oncologic](./native.html?case=followup): două CT-uri ale aceluiași pacient (EAY131-6905086, [EAY131](https://doi.org/10.7937/c5ke-yx42) și [EAY131-Tumor-Annotations](https://doi.org/10.7937/q9rn-m510), CC BY 4.0). Comutați între examinări sau comparați-le la același nivel, măsurați țintele pe ambele, iar aplicația calculează sumele, diferența și procentul. Răspunsul afișat privește numai țintele alese. Contururile inițiale ale nodulilor pulmonari sunt automate, nu fac parte din setul de date.

## Alegerea examinării

**[Feminin](https://alexandz-dot.github.io/radiology-atlas/?case=s1380)** și **[Masculin](https://alexandz-dot.github.io/radiology-atlas/?case=s1397)** deschid două CT-uri independente din [TotalSegmentator-CT-Lite](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite). Câmpurile gender și study_type din [meta.csv](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/blob/6f14b84ecf8ad7592fd7ad06c57c26d34ee61067/meta.csv) indică f și m, respectiv ct whole body. Ambele includ capul, gâtul, toracele, abdomenul, pelvisul și coapsele proximale, fără acoperirea completă a membrelor inferioare. Cazul s1397 este marcat în metadate cu patologie tumorală osoasă. Niciun caz nu este un etalon de normalitate.

Butoanele de regiune deschid câte o secțiune de referință cu fereastra și straturile potrivite. Schimbarea între **F** și **M** păstrează regiunea sau localizează structura selectată, dacă există și pe celălalt CT. Corespondența este orientativă. Volumele nu sunt înregistrate anatomic între ele. Nu se transferă puncte, măsurători, note ori marcaje de la un caz la altul.

| Caz | Grilă afișată | Pas între centrele voxelilor | Structuri |
| --- | --- | --- | --- |
| s1380, feminin | 288 × 224 × 543 | 1,5 × 1,5 × 1,5 mm | 113 |
| s1397, masculin | 320 × 320 × 547 | 1,5 × 1,5 × 1,5 mm | 115 |

Din cazul masculin, Segmente și Ganglioni indică explicit când o hartă avansată necesită trecerea la s1380. Modelele acelui caz nu se suprapun pe s1397. Legăturile pot indica o regiune, de exemplu [pelvis masculin](https://alexandz-dot.github.io/radiology-atlas/?case=s1397&region=pelvis). Parametrul region acceptă head, neck, chest, abdomen și pelvis.

### Date s1397

Y. Yao, TotalSegmentator-CT-Lite, derivat din [Wasserthal et al., TotalSegmentator](https://doi.org/10.5281/zenodo.10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptare pentru afișare radiologică prin inversarea axelor x, y și z ale imaginii și măștii, fără reeșantionare. Secțiunile sunt împachetate în blocuri gzip, cu intensități HU int16 și etichete de 8 biți. Suprafețele 3D provin din măștile acestui caz prin extragere, simplificare și netezire. Reperele de navigare și suprafețele sunt orientative.

- Images/s1397.nii.gz, SHA-256 3a1c65375bab90a4387bc468dd6e433d434d5304d346f0b737aa4e3e21941c82
- Masks/s1397.nii.gz, SHA-256 2e5a786061ce2373581f629dae546d2f82a50e7b97d09faf4197b9a9cd4d3a6f

Pasul axial este cel din fișierele NIfTI publicate. Grosimea și protocolul de achiziție DICOM nu sunt confirmate. Nu se prezintă interpolarea drept o achiziție mai fină. Cazul s0050 este disponibil separat în Ghiduri.

## Ganglioni pe CT

Apăsați **Ganglioni** și alegeți regiunea. Reperele sunt pe s1380. Căutarea include codurile, numele și reperele în română sau engleză.

- [Cap și gât · IIa](https://alexandz-dot.github.io/radiology-atlas/?nod=IIa) — [Grégoire et al.](https://pubmed.ncbi.nlm.nih.gov/24183870/), nivelurile I–X.
- [Torace · 7](https://alexandz-dot.github.io/radiology-atlas/?nod=7) — [harta IASLC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4499584/). Stațiile 12–14 au un reper bronșic comun. [Axila și lanțul mamar intern](https://alexandz-dot.github.io/radiology-atlas/?nod=AxII) sunt prezentate separat conform [UCLA Radiology](https://www.uclahealth.org/departments/radiology/education/breast-imaging-teaching-resources/screening-mammogram/breast-anatomy).
- [Abdomen · AC](https://alexandz-dot.github.io/radiology-atlas/?nod=AC) — [Kumar et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9200479/). [Pelvis · OB](https://alexandz-dot.github.io/radiology-atlas/?nod=OB) — [anatomia peretelui pelvin](https://pmc.ncbi.nlm.nih.gov/articles/PMC11693842/). Prescurtările abdominopelvine sunt locale și nu codifică stadii.

Săgeata aurie arată orientativ un teritoriu sau un reper anatomic. Apăsați un cod albastru pentru o altă grupă de pe aceeași imagine. După schimbarea planului sau derulare, apăsați numele de sub imagine pentru a reveni. Butonul de informații oferă explicații, bibliografia și un link către poziția de referință. Butonul de fișă de lângă el adaugă o notă la **Sistem limfatic**. Lateralitatea și axul scurt în mm se pot completa manual, opțional. Notele rămân separate pentru fiecare caz, doar în fila curentă.

Pozițiile au fost alese pe secțiunile axiale ale cazului s1380 și pot ilustra o singură parte. Nu reprezintă ganglioni detectați, limite de segmentare sau volume de tratament. Contururile și modelele 3D aparțin structurilor învecinate. Reperele nu au validare clinică.

### Teritorii estimate pe s1380

Pe cazul feminin s1380, nivelurile cervicale I–VI, stațiile IASLC 1–8 și 10 și toate grupele abdominale și pelvine au și un teritoriu tridimensional. Zona aurie umple teritoriul grupei alese pe orice secțiune și în toate planurile, iar grupele vecine apar cu contur punctat. Derulați pentru a urmări extinderea; sub imagine apare intervalul axial al teritoriului. În afara secțiunii de referință, codurile sunt scrise direct pe teritorii.

Pe s1380 se poate adăuga o notă oriunde în teritoriu, nu doar pe secțiunea de referință: apăsați în teritoriu, iar sub imagine apare „În teritoriul 4L”. În **Fișă**, secțiunea **Sistem limfatic** listează grupele în ordinea hărții și începe cu un rezumat: grupele notate și ganglionii cu ax scurt ≥ 10 mm. Pragul este orientativ; criteriile diferă pe regiuni.

Teritoriile au fost construite automat prin reguli din măștile deschise ale [TotalSegmentator](https://github.com/wasserth/TotalSegmentator): repere osoase, vasculare, musculare și ale căilor aeriene, după Grégoire 2014, IASLC 2009 și reperele vasculare și osoase ale grupelor abdominopelvine. Ele cuprind doar grăsimea și țesutul moale din afara organelor, vaselor și mușchilor segmentați. Sunt aproximări didactice, nu contururi validate, și nu au fost verificate de un radiolog. Scripturile se află în `tools/regions`.

## Segmente hepatice Couinaud

Selectați **Ficat**, apoi **Segmente Couinaud**, sau deschideți grupul „Ficat · segmente Couinaud” din **Anatomie**. Segmentele I–VIII apar pe s1380, în cele trei planuri și pe modelul 3D. Descrierea segmentului selectat apare sub listă. **Ficat întreg** revine la masca inițială.

Segmentele provin din modelul `liver_segments` al [TotalSegmentator](https://github.com/wasserth/TotalSegmentator) (Apache-2.0, [lucrarea de referință](https://doi.org/10.1007/978-3-030-32692-0_32)), rulat pe volumele reconstruite din fișierele atlasului. Fiecare voxel al măștii ficatului primește segmentul cel mai apropiat, deci conturul ficatului rămâne cel inițial. Concordanța modelului în interiorul măștii este 98,6 % pentru s1380. Segmentul IV nu este împărțit în IVa și IVb. Limitele sunt o estimare: teritoriile portale reale variază, iar modelul a fost antrenat pe un set mic de date. Segmentarea nu a fost verificată de un radiolog. Scripturile se află în `tools/couinaud`.

## Segmente bronhopulmonare

Pe cazul feminin s1380, selectați un lob pulmonar și apăsați **Segmente bronhopulmonare**, sau deschideți grupul „Plămâni · segmente bronhopulmonare” din **Anatomie**. Cei cinci lobi se împart în 18 segmente (S1–S10 la dreapta; S1+2, S3–S6, S7+8, S9 și S10 la stânga), în cele trei planuri și pe modelul 3D, cu fereastra pulmonară. **Lobi pulmonari** revine la lobi. Segmentele pot fi afișate împreună cu segmentele Couinaud.

Nu există un model deschis pentru segmentele pulmonare, așa că segmentele au fost estimate prin reguli din lobii TotalSegmentator și arborele bronșic (`lung_vessels`). Fiecare segment este o piramidă cu vârful la bronhia lobară, orientată spre poziția anatomică așteptată. Scizurile provin din măștile lobilor, dar planurile intersegmentare sunt aproximative și nu au fost verificate de un radiolog. Scripturile se află în `tools/lungseg`.

## Vizualizator

- **Anatomie** caută în română sau engleză. Numele localizează structura, ochiul schimbă vizibilitatea. **Sari la o secțiune cheie** deschide secțiuni cu grupuri și ferestre prestabilite. Pe telefon, deschideți **Listă**.
- Derulați cu rotița, săgețile sau prin glisare verticală pe CT. Apăsați eticheta sau selectați un punct pentru identificarea structurii și sincronizarea planurilor. Tastele 1, 2 și 3 schimbă planul. Țineți Space pe imagine pentru a ascunde adnotările. Folosiți Ctrl/Cmd și rotița pentru zoom.
- **Contur** și **Color** permit compararea cu imaginea fără adnotări. **Fereastră** deschide preseturile, lățimea, nivelul și opacitatea; „Ajustează prin glisare” modifică lățimea pe orizontală și nivelul pe verticală. **Mută** deplasează imaginea.
- **Model 3D** folosește suprafețe din măștile aceluiași caz. Rotiți prin tragere, măriți cu rotița. Alegeți o structură pentru salt la secțiunea sa de referință. Puteți izola structura, extinde modelul și comuta planul de referință. Pe telefon și tabletă, apăsați 3D.
- **Măsoară → Distanță** măsoară între centrele voxelilor în planul curent pe baza pasului pe cele două axe. **Măsoară → ROI** trasează un cerc cu centrul în primul punct și raza până la al doilea. Sunt afișate media, deviația standard a populației și numărul voxelilor cu centrul în cerc. Măsurătorile folosesc grila sursă, indiferent de zoom, interpolare și fereastră. Pe MPR așteptați încărcarea integrală.
- **Raport → Note** păstrează observațiile, marcajul și poziția. Selectați pictograma de lângă rezultat pentru a include o măsurătoare. Selectați nota pentru revenire. Exportați TXT înainte de închiderea sau reîncărcarea filei. Opțiunea PNG salvează vizualizarea CT a secțiunii, cu atribuire. Nu se trimit note pe server.
- **Ajutor → Ghiduri** deschide în filă separată parcursul de raport, sistemul limfatic și selecțiile avansate s1380. **CT + 3D** din ghid deschide aceeași poziție s1380 cu planul, fereastra și straturile active. Fișele și schița ghidului sunt separate. Poziția se transmite prin parametri numerici în adresă, fără notele scrise.

## Proveniență și procesare

Reconstrucția folosește raporturile fizice și, la mărire, interpolare cubică limitată la valorile locale înainte de aplicarea ferestrei. Etichetele folosesc grila discretă. Contururile se netezesc numai pentru afișare. Suprafețele 3D sunt generate cu VTK din măștile sursă prin filtrare, extragere de izosuprafețe, netezire și reducere a numărului de triunghiuri. Detaliile mici pot dispărea, iar suprafețele nu coincid perfect cu contururile. Adnotările din sursă pot fi incomplete sau inexacte.

## Verificări tehnice

- Testarea celor opt trasee în fiecare caz, a separării rapoartelor și a deschiderii reperelor de referință.
- Vizualizare în Chromium cu ferestre desktop, tabletă și telefon simulate. Fără validare pe dispozitive medicale sau telefoane fizice.

La fiecare push, GitHub Actions rulează automat:

- **Testele de calcul:** `node --test tests/*.cjs`.
- **Versiunile fișierelor:** `node tools/versions.mjs`. Un script sau un stil modificat trebuie să primească un număr `?v=` nou în pagină, iar `sw.js` un nume nou pentru cache.
- **Verificările în browser** (`tests/browser`, Chromium): fiecare pagină și fiecare caz, pe ecran de calculator și de telefon, fără erori, fără cereri către alte site-uri și fără încălcări de accesibilitate; apoi măsurători și praguri, note în raport, testul de anatomie, examenul, urmărirea RECIST, CT-ul propriu cu segmentarea organelor și folosirea offline. La un eșec, capturile rămân 7 zile în pagina rulării.

Pe calculator, verificările în browser se pornesc din `tests/browser`:

```bash
npm ci && npx playwright install chromium && npx playwright test
```

Pentru site-ul publicat, se adaugă `SITE=https://alexandz-dot.github.io/radiology-atlas/` înaintea ultimei comenzi. Aplicația în sine nu are dependențe.

## Pornire

Porniți din directorul extras un server local cu `python -m http.server 8248 --bind 127.0.0.1` și deschideți http://127.0.0.1:8248/. Folosiți un browser actual cu DecompressionStream. Pentru un site static păstrați structura directoarelor.

## Ghidurile s1380

[Ghidurile](https://alexandz-dot.github.io/radiology-atlas/guide.html) se deschid în filă separată, pe cazul de corp întreg s1380. Cuprind exercițiul de raportare, grupurile anatomice și explorarea pe regiuni.

### Exercițiu de raportare

- „Raport” deschide 25 de secțiuni de la context, tehnică și comparație până la concluzii. Selectați o secțiune sau navigați cu Page Up și Page Down. Pe telefon deschideți „Secțiuni”. Bifa înregistrează doar progresul.
- În secțiunile ganglionare, „Vezi grupele” deschide regiunea corespunzătoare. „Înapoi la raport” readuce secțiunea de pornire. În „Limfatic” aveți acces direct la 40 de grupe sau regiuni și 5 repere pentru drenaj. Căutarea include toate regiunile. Nivelurile cervicale urmează convenția Grégoire 2013, stațiile pulmonare și mediastinale folosesc IASLC. Abrevierile abdominale și pelvine sunt interne. Sursele se găsesc în panoul de informații.
- Secțiunile sunt orientative. Culorile arată structuri vecine segmentate. Ganglionii și ductele nu sunt segmentate. Atlasul nu detectează leziuni, nu măsoară automat și nu face stadializare.
- „Notă” adaugă text la pasul curent. Pentru grupe ganglionare se pot introduce lateralitatea și axul scurt în mm. „Schiță” ordonează notele pe regiuni. Selectați o notă pentru a reveni la poziția memorată sau creionul pentru modificare și ștergere. Exportați TXT înainte de reîncărcare sau închiderea filei. Notele și progresul sunt temporare. Nu introduceți date identificabile. Exclusiv educațional, fără validare clinică.

### Grupuri anatomice

- În modul Atlas este selectat grupul „Plămâni și trahee”. Cele 17 grupuri sunt organizate pe regiuni. Numele grupului deschide o secțiune reprezentativă și setează fereastra. Plus adaugă un grup fără a schimba poziția. Bifa îl elimină. Structurile comune rămân vizibile dacă sunt incluse și în alt grup activ.
- În „Structuri” folosiți + pentru a personaliza selecția. Alegeți un nume pentru localizare. Căutarea include toate regiunile. „În secțiune” folosește secțiunea axială curentă.
- Steaua salvează grupul, poziția și fereastra în browserul folosit. Lista „Salvate” permite revenirea și ștergerea. Nu introduceți date personale în numele grupurilor.
- Banda colorată de sub glisor aproximează intervalul axial al structurii sau selecției. Butonul cu pin revine la reper. Pe telefon, grupurile din regiunea curentă sunt accesibile și prin glisarea orizontală a listei de sub planuri, dacă înălțimea ecranului permite.
- „Etichete” activează denumirile structurilor vizibile, prioritizând selecția. „Contur” păstrează doar marginile măștilor. Comutatorul de deplasare apare după mărire. Pe desktop tasta / deschide căutarea, iar Space ținut apăsat ascunde temporar măștile.
- Miniaturile sunt proiecții ilustrative ale măștilor cazului s1380. Grupurile sunt selecții educaționale, fără pretenția de a cuprinde toate structurile unei regiuni.

### Explorare

- Selectați Cap, Gât, Torace, Abdomen sau Pelvis. Limitele sunt repere de navigare aproximative.
- Derulați cu rotița sau prin glisare verticală. Selectați o structură din imagine sau căutați după nume în română sau engleză. Comanda / deschide căutarea. Lista „În secțiune” folosește secțiunea axială curentă.
- „Izolează” limitează suprapunerea la masca selectată. „Doar CT” ascunde măștile. „Reper” indică punctul sincronizat. Mărirea este centrată pe punctul selectat. Resetarea readuce regiunea la poziția inițială.
- Fereastra cerebrală folosește opțional media a trei secțiuni axiale adiacente, dacă sunt disponibile. HU reprezintă voxelul central. Ferestrele și interpolarea de afișare nu modifică valorile stocate.
- „Module 3D” deschide alt caz, s0050. Folosiți legătura s1380 pentru revenire. Modulele hepatice, pulmonare și ganglionare nu sunt înregistrate pe s1380.

## Date și limite

Atlas educațional, fără validare clinică. Nu se folosește pentru diagnostic, stadializare sau tratament. CT de corp, detaliu cerebral limitat. Regiunea facială este parțial estompată în sursă. Măștile de creier și craniu nu delimitează structurile intracraniene individuale.

Sursa s1380 este Yongcheng Yao, TotalSegmentator-CT-Lite, https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite, derivat din Wasserthal et al., University Hospital Basel, TotalSegmentator, https://doi.org/10.5281/zenodo.10047292. Imagini și măști sub CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Atribuirea și limitele s0050 se află în detalii/README.md.

S-au folosit Images/s1380.nii.gz și Masks/s1380.nii.gz. Geometria NIfTI coincide. Am inversat cele trei axe pentru afișare radiologică, păstrând toate cele 543 de secțiuni de 1,5 mm și câmpul x=[16,304), y=[24,248) din planul reorientat de 320 × 320. Toți voxelii etichetați au fost păstrați. Am tradus etichetele și comprimat datele în 34 de blocuri gzip, fiecare cu cel mult 16 secțiuni Int16 little-endian HU și măști Uint8. Memorie brută aproximativ 100 MiB, suplimentar față de afișare. Au fost verificate 113 puncte de navigare în măștile corespunzătoare. Aceasta este verificare tehnică, nu validare medicală.

SHA-256 imagini 3b287499a0e25a7d901062b69c69b5c8d2575cf381bd669cd4554a6e2a43ef6a
SHA-256 măști e96006b69c31fdaa7a12c55b7aa784f50d6914ff75e671974b1eb0460800b872

Modele de interacțiune consultate
- https://support.imaios.com/hc/en-us/articles/23085476905885-First-steps-with-e-Anatomy
- https://docs.ohif.org/user-guide/viewer/mpr/

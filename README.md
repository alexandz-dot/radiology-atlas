# Atlas CT · 2.3 · CT și anatomie 3D

[Deschide aplicația](https://alexandz-dot.github.io/radiology-atlas/) · [English](https://alexandz-dot.github.io/radiology-atlas/?lang=en) · [Ghid de raport](https://alexandz-dot.github.io/radiology-atlas/guide.html#report)

Instrument de studiu pe cazuri de referință. Fără validare clinică. Nu se folosește pentru diagnostic, stadializare, planificare, măsurători clinice sau decizii terapeutice. Nu introduceți date identificabile. Imaginile de referință pot include patologie.

## Interfața 2.3

Pe ecrane mari, **Secțiuni cheie** afișează miniaturi din regiunea curentă. Folosiți **Toate** pentru lista completă. Pe telefon, lista și modelul 3D se deschid din bara de deasupra imaginii. În lista de straturi se pot restrânge sau extinde toate grupele deodată. Lista filtrată după secțiune ține cont de planul curent.

**Test de anatomie** propune până la cinci structuri din regiunea activă, pe imagini axiale din cazul curent. Răspunsurile sunt comparate cu măștile disponibile, care pot fi incomplete sau inexacte. La final, fiecare întrebare deschide imaginea în atlas. Scorul este temporar. Testul nu evaluează competența clinică.

Selectați cazul din antet, apoi regiunea din bara de deasupra imaginii CT.

- **Antet: trei moduri.** **Anatomie** (lista de structuri), **[Segmente](https://alexandz-dot.github.io/radiology-atlas/?module=liver)** (comutator **Ficat** / **Plămâni** în panoul din stânga; plămânii sunt pe s1380) și **[Ganglioni](https://alexandz-dot.github.io/radiology-atlas/?nod=7)** (harta). În dreapta: căutarea rapidă, **Fișă** și **Ajutor**. Ghidurile sunt disponibile în **Mai mult** și în **Ajutor**, unde se poate schimba și limba interfeței. Pe telefon, modurile apar ca pictograme.
- **Panoul din stânga** permite căutarea în modul activ. În Segmente și Ganglioni, panoul de sub modelul 3D arată detalii despre reperul selectat și permite parcurgerea reperelor în ordine. **În secțiune** limitează lista la structurile din imaginea curentă.
- **Bara de jos, un rând:** Explorează · **Fereastră** (preseturi, lățime, nivel, opacitate și ajustarea prin glisare) · Mută · **Măsoară** (distanță sau ROI) · CT / Contur / Color · Etichete · **Mai mult** (linii de referință, comparare, aspect, model 3D mare, salvarea vizualizării, resetare). Pe telefon, CT / Contur / Color e un singur buton care comută între ele, iar Mută e în Mai mult.
- Pe imagine apar cel mult 4 etichete, structura selectată prima. Pe desktop, aspectul implicit este CT + model 3D; alegeți planul din bara de deasupra imaginii sau **Aspect** pentru afișare simultană.
- **Compară** sau **C** activează separatorul mobil: în stânga CT-ul simplu, în dreapta straturile.
- **Ctrl / ⌘ K** caută în toate examinările, în secțiuni cheie, stații ganglionare și ferestre. **G** sau numărul secțiunii deschide saltul la secțiune.
- **B** sau marcajul de lângă numărul secțiunii salvează vizualizarea. Miniaturile apar în **Fișă**, sub „Vizualizări salvate”, separat pe cazuri, doar în fila curentă.

## Alegerea examinării

**[Feminin](https://alexandz-dot.github.io/radiology-atlas/?case=s1380)** și **[Masculin](https://alexandz-dot.github.io/radiology-atlas/?case=s1397)** deschid două CT-uri independente din [TotalSegmentator-CT-Lite](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite). Câmpurile gender și study_type din [meta.csv](https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/blob/6f14b84ecf8ad7592fd7ad06c57c26d34ee61067/meta.csv) indică f și m, respectiv ct whole body. Ambele includ capul, gâtul, toracele, abdomenul, pelvisul și coapsele proximale, fără acoperirea completă a membrelor inferioare. Cazul s1397 este marcat în metadate cu patologie tumorală osoasă. Niciun caz nu este un etalon de normalitate.

Butoanele de regiune deschid câte o secțiune de referință cu fereastra și straturile potrivite. Schimbarea între **F** și **M** păstrează regiunea sau localizează structura selectată, dacă există și pe celălalt CT. Corespondența este orientativă. Volumele nu sunt înregistrate anatomic între ele. Nu se transferă puncte, măsurători, note ori marcaje de la un caz la altul.

| Caz | Grilă afișată | Pas între centrele voxelilor | Structuri |
| --- | --- | --- | --- |
| s1380, feminin | 288 × 224 × 543 | 1,5 × 1,5 × 1,5 mm | 113 |
| s1397, masculin | 320 × 320 × 547 | 1,5 × 1,5 × 1,5 mm | 115 |
| [AMOS 0358, serie suplimentară](https://alexandz-dot.github.io/radiology-atlas/?case=amos) | 512 × 512 × 321 | 0,61914 × 0,61914 × 1,25 mm | 15 |

Meniul de lângă selectoarele de caz păstrează seria abdominopelvină AMOS. Din cazul masculin, Segmente și Ganglioni indică explicit când o hartă avansată necesită trecerea la s1380. Modelele acelui caz nu se suprapun pe s1397. Legăturile pot indica o regiune, de exemplu [pelvis masculin](https://alexandz-dot.github.io/radiology-atlas/?case=s1397&region=pelvis). Parametrul region acceptă head, neck, chest, abdomen și pelvis.

### Date s1397

Y. Yao, TotalSegmentator-CT-Lite, derivat din [Wasserthal et al., TotalSegmentator](https://doi.org/10.5281/zenodo.10047292), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptare pentru afișare radiologică prin inversarea axelor x, y și z ale imaginii și măștii, fără reeșantionare. Secțiunile sunt împachetate în blocuri gzip, cu intensități HU int16 și etichete de 8 biți. Suprafețele 3D provin din măștile acestui caz prin extragere, simplificare și netezire. Reperele de navigare și suprafețele sunt orientative.

- Images/s1397.nii.gz, SHA-256 3a1c65375bab90a4387bc468dd6e433d434d5304d346f0b737aa4e3e21941c82
- Masks/s1397.nii.gz, SHA-256 2e5a786061ce2373581f629dae546d2f82a50e7b97d09faf4197b9a9cd4d3a6f

Pasul axial este cel din fișierele NIfTI publicate. Grosimea și protocolul de achiziție DICOM nu sunt confirmate. Nu se prezintă interpolarea drept o achiziție mai fină. Cazul s0050 este disponibil separat în Ghiduri.

## Ganglioni pe CT

Apăsați **Ganglioni** și alegeți regiunea. Sunt 58 de intrări cu 76 de poziții de referință, dintre care 18 sunt disponibile pe s1380 și AMOS 0358. Căutarea include codurile, numele și reperele în română sau engleză. În lista de rezultate, s1380 indică trecerea de la AMOS la cazul de corp întreg.

- [Cap și gât · IIa](https://alexandz-dot.github.io/radiology-atlas/?nod=IIa) — [Grégoire et al.](https://pubmed.ncbi.nlm.nih.gov/24183870/), nivelurile I–X.
- [Torace · 7](https://alexandz-dot.github.io/radiology-atlas/?nod=7) — [harta IASLC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4499584/). Stațiile 12–14 au un reper bronșic comun. [Axila și lanțul mamar intern](https://alexandz-dot.github.io/radiology-atlas/?nod=AxII) sunt prezentate separat conform [UCLA Radiology](https://www.uclahealth.org/departments/radiology/education/breast-imaging-teaching-resources/screening-mammogram/breast-anatomy).
- [Abdomen · AC](https://alexandz-dot.github.io/radiology-atlas/?nod=AC) — [Kumar et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9200479/). [Pelvis · OB](https://alexandz-dot.github.io/radiology-atlas/?nod=OB) — [anatomia peretelui pelvin](https://pmc.ncbi.nlm.nih.gov/articles/PMC11693842/). Prescurtările abdominopelvine sunt locale și nu codifică stadii.

Săgeata aurie arată orientativ un teritoriu sau un reper anatomic. Apăsați un cod albastru pentru o altă grupă de pe aceeași imagine. După schimbarea planului sau derulare, apăsați numele de sub imagine pentru a reveni. Butonul de informații oferă explicații, bibliografia și un link către poziția de referință. Butonul de fișă de lângă el adaugă o notă la **Sistem limfatic**. Lateralitatea și axul scurt în mm se pot completa manual, opțional. Notele rămân separate pentru fiecare caz, doar în fila curentă.

Pozițiile au fost alese pe secțiunile axiale ale acestor cazuri și pot ilustra o singură parte. Nu reprezintă ganglioni detectați, limite de segmentare sau volume de tratament. Contururile și modelele 3D aparțin structurilor învecinate. Reperele nu au validare clinică.

### Teritorii estimate pe s1380

Pe cazul feminin s1380, nivelurile cervicale I–VI, stațiile IASLC 1–8 și 10 și toate grupele abdominale și pelvine au și un teritoriu tridimensional. Zona aurie umple teritoriul grupei alese pe orice secțiune și în toate planurile, iar grupele vecine apar cu contur punctat. Derulați pentru a urmări extinderea; sub imagine apare intervalul axial al teritoriului. În afara secțiunii de referință, codurile sunt scrise direct pe teritorii.

Pe s1380 se poate adăuga o notă oriunde în teritoriu, nu doar pe secțiunea de referință: apăsați în teritoriu, iar sub imagine apare „În teritoriul 4L”. În **Fișă**, secțiunea **Sistem limfatic** listează grupele în ordinea hărții și începe cu un rezumat: grupele notate și ganglionii cu ax scurt ≥ 10 mm. Pragul este orientativ; criteriile diferă pe regiuni.

Teritoriile au fost construite automat prin reguli din măștile deschise ale [TotalSegmentator](https://github.com/wasserth/TotalSegmentator): repere osoase, vasculare, musculare și ale căilor aeriene, după Grégoire 2014, IASLC 2009 și reperele vasculare și osoase ale grupelor abdominopelvine. Ele cuprind doar grăsimea și țesutul moale din afara organelor, vaselor și mușchilor segmentați. Sunt aproximări didactice, nu contururi validate, și nu au fost verificate de un radiolog. Scripturile se află în `tools/regions`.

## Segmente hepatice Couinaud

Selectați **Ficat**, apoi **Segmente Couinaud**, sau deschideți grupul „Ficat · segmente Couinaud” din **Anatomie**. Segmentele I–VIII apar pe s1380 și AMOS 0358, în cele trei planuri și pe modelul 3D. Descrierea segmentului selectat apare sub listă. **Ficat întreg** revine la masca inițială.

Segmentele provin din modelul `liver_segments` al [TotalSegmentator](https://github.com/wasserth/TotalSegmentator) (Apache-2.0, [lucrarea de referință](https://doi.org/10.1007/978-3-030-32692-0_32)), rulat pe volumele reconstruite din fișierele atlasului. Fiecare voxel al măștii ficatului primește segmentul cel mai apropiat, deci conturul ficatului rămâne cel inițial. Concordanța modelului în interiorul măștii este 98,6 % pentru s1380 și 97,3 % pentru AMOS 0358. Segmentul IV nu este împărțit în IVa și IVb. Limitele sunt o estimare: teritoriile portale reale variază, iar modelul a fost antrenat pe un set mic de date. Segmentarea nu a fost verificată de un radiolog. Scripturile se află în `tools/couinaud`.

## Segmente bronhopulmonare

Pe cazul feminin s1380, selectați un lob pulmonar și apăsați **Segmente bronhopulmonare**, sau deschideți grupul „Plămâni · segmente bronhopulmonare” din **Anatomie**. Cei cinci lobi se împart în 18 segmente (S1–S10 la dreapta; S1+2, S3–S6, S7+8, S9 și S10 la stânga), în cele trei planuri și pe modelul 3D, cu fereastra pulmonară. **Lobi pulmonari** revine la lobi. Segmentele pot fi afișate împreună cu segmentele Couinaud.

Nu există un model deschis pentru segmentele pulmonare, așa că segmentele au fost estimate prin reguli din lobii TotalSegmentator și arborele bronșic (`lung_vessels`). Fiecare segment este o piramidă cu vârful la bronhia lobară, orientată spre poziția anatomică așteptată. Scizurile provin din măștile lobilor, dar planurile intersegmentare sunt aproximative și nu au fost verificate de un radiolog. Scripturile se află în `tools/lungseg`.

## Vizualizator

- **Anatomie** caută în română sau engleză. Numele localizează structura, ochiul schimbă vizibilitatea. **Sari la o secțiune cheie** deschide secțiuni cu grupuri și ferestre prestabilite. Pe telefon, deschideți **Listă**.
- Derulați cu rotița, săgețile sau prin glisare verticală pe CT. Apăsați eticheta sau selectați un punct pentru identificarea structurii și sincronizarea planurilor. Tastele 1, 2 și 3 schimbă planul. Țineți Space pe imagine pentru a ascunde adnotările. Folosiți Ctrl/Cmd și rotița pentru zoom.
- **Contur** și **Color** permit compararea cu imaginea fără adnotări. **Fereastră** deschide preseturile, lățimea, nivelul și opacitatea; „Ajustează prin glisare” modifică lățimea pe orizontală și nivelul pe verticală. **Mută** deplasează imaginea.
- **Model 3D** folosește suprafețe din măștile aceluiași caz. Rotiți prin tragere, măriți cu rotița. Alegeți o structură pentru salt la secțiunea sa de referință. Puteți izola structura, extinde modelul și comuta planul de referință. Pe telefon și tabletă, apăsați 3D. În modul axial, la selecția completă, modelul AMOS comută între abdomen și pelvis după poziție. Pentru ambele regiuni simultan alegeți planul coronal sau sagital.
- **Măsoară → Distanță** măsoară între centrele voxelilor în planul curent pe baza pasului pe cele două axe. **Măsoară → ROI** trasează un cerc cu centrul în primul punct și raza până la al doilea. Sunt afișate media, deviația standard a populației și numărul voxelilor cu centrul în cerc. Măsurătorile folosesc grila sursă, indiferent de zoom, interpolare și fereastră. Valorile de umplere AMOS de −3024 sunt excluse din citire și invalidează o regiune care le intersectează. Pe MPR așteptați încărcarea integrală.
- **Fișă** păstrează în memorie observațiile, marcajul și poziția. Selectați pictograma de lângă rezultat pentru a include o măsurătoare. Selectați nota pentru revenire. Exportați TXT înainte de închiderea sau reîncărcarea filei. Opțiunea PNG salvează vizualizarea CT a secțiunii, cu atribuire. Nu se trimit note pe server.
- **Ajutor → Ghiduri** deschide în filă separată parcursul de raport, sistemul limfatic și selecțiile avansate s1380. **CT + 3D** din ghid deschide aceeași poziție s1380 cu planul, fereastra și straturile active. Fișele și schița ghidului sunt separate. Poziția se transmite prin parametri numerici în adresă, fără notele scrise.

## Proveniență și procesare

AMOS 0358 provine de la Yuanfeng Ji et al., *AMOS: A Large-Scale Abdominal Multi-Organ Benchmark for Versatile Medical Image Segmentation*, NeurIPS 2022, [Zenodo](https://doi.org/10.5281/zenodo.7262581), prin [MedOtter, AMOS22 CT](https://huggingface.co/datasets/MedOtter/amos22-ct-dataset). Imagine și adnotări sub [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atlas CT a reorientat datele, convertit valorile în HU, tradus etichetele, realizat miniaturile, generat suprafețele și comprimat volumele. Atribuirea s1380 este mai jos.

- train/imagesTr/amos_0358.nii.gz · SHA-256 7396e93a8c6cedfc662c09ea5b9931e67341a91b0e6f6e808cc17d8a122dc305
- train/labelsTr/amos_0358.nii.gz · SHA-256 7a5109302b9ad0be158ecfc6bed71641ac4d9bce8ac7ce9ccbd616c3b14e5477

Grile și transformări qform concordante. Am inversat axele y și z pentru afișarea radiologică și am aplicat factorul 1 și interceptul −1024. Fără antete clinice în fișierele livrate. Cele 41 de blocuri gzip conțin până la 8 secțiuni fiecare, diferențe orizontale codificate ZigZag pe 16 biți, octeți inferiori apoi superiori, plus câte două etichete de 4 biți pe octet. La încărcare se verifică dimensiunea și SHA-256 dacă este disponibil Web Crypto. Încărcarea prioritizează poziția curentă. Volumul complet ocupă circa 201 MiB pentru intensități și etichete, plus memoria pentru afișare și model. Dispozitivele cu memorie redusă pot avea dificultăți.

Reconstrucția folosește raporturile fizice și, la mărire, interpolare cubică limitată la valorile locale înainte de aplicarea ferestrei. Etichetele folosesc grila discretă. Contururile se netezesc numai pentru afișare. Suprafețele 3D sunt generate cu VTK din măștile sursă prin filtrare, extragere de izosuprafețe, netezire și reducere a numărului de triunghiuri. Detaliile mici pot dispărea, iar suprafețele nu coincid perfect cu contururile. Adnotările din sursă pot fi incomplete sau inexacte. Clasa AMOS 15 este eticheta comună uter/prostată. Nu se deduce sexul sau diagnosticul.

## Verificări tehnice

- Verificare integrală după comprimare a intensităților și etichetelor AMOS. Eșantion suplimentar în Chromium de 1.200 de voxeli comparat cu NIfTI.
- Verificarea punctelor de navigare pentru 15 și 113 structuri în măștile corespunzătoare. Comparație independentă a distanțelor și statisticilor ROI pe cele trei planuri.
- Vizualizare în Chromium cu ferestre desktop, tabletă și telefon simulate. Fără validare pe dispozitive medicale sau telefoane fizice.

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

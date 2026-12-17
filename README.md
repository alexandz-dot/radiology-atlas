# Atlas CT · 1.2 · Raport și sistem limfatic

## Pornire

Porniți din directorul extras un server local cu `python -m http.server 8248 --bind 127.0.0.1` și deschideți http://127.0.0.1:8248/. Folosiți un browser actual cu DecompressionStream. Pentru un site static păstrați structura directoarelor.

## Exercițiu de raportare

- „Raport” deschide 25 de secțiuni de la context, tehnică și comparație până la concluzii. Selectați o secțiune sau navigați cu Page Up și Page Down. Pe telefon deschideți „Secțiuni”. Bifa înregistrează doar progresul.
- În secțiunile ganglionare, „Vezi grupele” deschide regiunea corespunzătoare. „Înapoi la raport” readuce secțiunea de pornire. În „Limfatic” aveți acces direct la 40 de grupe sau regiuni și 5 repere pentru drenaj. Căutarea include toate regiunile. Nivelurile cervicale urmează convenția Grégoire 2013, stațiile pulmonare și mediastinale folosesc IASLC. Abrevierile abdominale și pelvine sunt interne. Sursele se găsesc în panoul de informații.
- Secțiunile sunt orientative. Culorile arată structuri vecine segmentate. Ganglionii și ductele nu sunt segmentate. Atlasul nu detectează leziuni, nu măsoară automat și nu face stadializare.
- „Notă” adaugă text la pasul curent. Pentru grupe ganglionare se pot introduce lateralitatea și axul scurt în mm. „Schiță” ordonează notele pe regiuni. Selectați o notă pentru a reveni la poziția memorată sau creionul pentru modificare și ștergere. Exportați TXT înainte de reîncărcare sau închiderea filei. Notele și progresul sunt temporare. Nu introduceți date identificabile. Exclusiv educațional, fără validare clinică.

## Grupuri anatomice

- În modul Atlas este selectat grupul „Plămâni și trahee”. Cele 17 grupuri sunt organizate pe regiuni. Numele grupului deschide o secțiune reprezentativă și setează fereastra. Plus adaugă un grup fără a schimba poziția. Bifa îl elimină. Structurile comune rămân vizibile dacă sunt incluse și în alt grup activ.
- În „Structuri” folosiți + pentru a personaliza selecția. Alegeți un nume pentru localizare. Căutarea include toate regiunile. „În secțiune” folosește secțiunea axială curentă.
- Steaua salvează grupul, poziția și fereastra în browserul folosit. Lista „Salvate” permite revenirea și ștergerea. Nu introduceți date personale în numele grupurilor.
- Banda colorată de sub glisor aproximează intervalul axial al structurii sau selecției. Butonul cu pin revine la reper. Pe telefon, grupurile din regiunea curentă sunt accesibile și prin glisarea orizontală a listei de sub planuri, dacă înălțimea ecranului permite.
- „Etichete” activează denumirile structurilor vizibile, prioritizând selecția. „Contur” păstrează doar marginile măștilor. Comutatorul de deplasare apare după mărire. Pe desktop tasta / deschide căutarea, iar Space ținut apăsat ascunde temporar măștile.
- Miniaturile sunt proiecții ilustrative ale măștilor cazului s1380. Grupurile sunt selecții educaționale, fără pretenția de a cuprinde toate structurile unei regiuni.

## Explorare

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

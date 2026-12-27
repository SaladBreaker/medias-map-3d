# Licențele datelor și ale resurselor

[LICENSE.md](LICENSE.md) (PolyForm Noncommercial 1.0.0) acoperă codul și grafica originală. Fișierele de mai jos vin, cel puțin în parte, de la alții și rămân sub termenii lor. Licența proiectului nu restrânge drepturile pe care le ai asupra lor.

| Fișiere | Surse | Licență |
|---|---|---|
| `public/data/map.json`, `streets.json`, `curti.json` | [Overture Maps](https://docs.overturemaps.org/attribution/), ediția din decembrie 2026: © contribuitorii OpenStreetMap; locurile (magazine, instituții) din tema Places | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); Places: CDLA Permissive 2.0 sau Apache 2.0, după sursă |
| `public/data/buildings.json`: contururi, nume, acoperișuri, nivelul terenului | Overture Maps: © contribuitorii OpenStreetMap, Microsoft, Esri Community Maps | ODbL 1.0 |
| `public/data/inaltimi.json`: înălțimea și tipul fiecărei clădiri | [GlobalBuildingAtlas LoD1](https://github.com/zhu-xlab/GlobalBuildingAtlas), Zhu et al., TU München, recalibrate | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `public/data/terrain.json` | Copernicus DEM GLO-30, © DLR e.V. 2010-2014 și © Airbus Defence and Space GmbH 2014-2018, oferit prin COPERNICUS de Uniunea Europeană și ESA; toate drepturile rezervate | licența Copernicus DEM |
| `public/tex/teren.webp`, pozițiile copacilor din `map.json` | Meta și World Resources Institute, Canopy Height; ESA WorldCover 2021; date Copernicus Sentinel-2 modificate, 2026 | CC BY 4.0; CC BY 4.0; termenii Copernicus Sentinel |
| `public/oameni/*` | MakeHuman, prin pachetul ara3d-data | CC0 |
| `public/tex/0_*` … `7_*` | generate de proiect, prin calcul | licența proiectului |

Încărcate din rețea, neincluse aici: [three.js](https://github.com/mrdoob/three.js) (MIT), fonturile Alegreya Sans și Grenze Gotisch (SIL OFL 1.1).

Clădirile modelate de mână urmează fotografii de pe Wikimedia Commons și din presa locală, folosite doar pentru privit. Nicio fotografie nu este inclusă.

## De ce sunt înălțimile clădirilor într-un fișier separat

Contururile sunt ODbL, care cere ca baza derivată să rămână ODbL. Înălțimile sunt CC BY-NC, care interzice folosirea comercială. Cele două nu se pot amesteca într-o singură bază, așa că și autorii GlobalBuildingAtlas le publică separat. Aici `inaltimi.json` are câte o valoare pentru fiecare rând din `buildings.json`, iar jocul le unește doar în memorie, la încărcare. Te rugăm să nu le pui la loc într-un singur fișier.

O urmă rămâne: la pregătirea datelor, înălțimea a ajutat la alegerea tipului unor clădiri, iar de tip depinde forma acoperișului. Tot ea a ajutat la alegerea unor contururi de blocuri și hale care au fost îngustate după imaginile din satelit. Valorile înălțimilor nu apar însă în `buildings.json`.

Schimbările față de surse: decupare la zona Mediaș, conversie la coordonate locale în metri, simplificare, îmbinare, corecturi de mână și elemente inventate. Ce este real și ce este inventat scrie în joc, la Meniu → Despre.

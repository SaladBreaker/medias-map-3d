# Mediaș, iarna

[![CI](https://github.com/SaladBreaker/medias-map-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/SaladBreaker/medias-map-3d/actions/workflows/ci.yml)

Joc 3D în browser cu Mediașul sub zăpadă, construit din date reale de hartă: 12.103 clădiri, străzile, relieful și pădurile din jur. Te plimbi prin orașul vechi, vorbești cu oamenii, conduci, zbori cu elicopterul și urmezi povestea „Semnalul uitat”.

**[Joacă](https://medias-iarna-production.up.railway.app)**. Ai nevoie de un browser cu WebGL 2.

*A 3D open-world browser game of Mediaș, Romania, in winter, built from open map data with three.js. The interface is in Romanian. Source-available for noncommercial use.*

## Rulează local

```bash
npm start
```

Apoi deschide http://127.0.0.1:8000. Îți trebuie Node 22 sau mai nou și internet, pentru three.js și fonturi. Nu există pas de build și nimic de instalat.

Verificările: `npm ci` o dată, apoi `npm test`.

## Ce e în repo

- `public/`: jocul (`js/`, `css/`, `data/` harta, `tex/` materialele, `oameni/` chipurile)
- `tools/`: serverul local și verificările
- `Dockerfile`, `Caddyfile`: serverul de pe Railway. Fiecare push pe `main` publică jocul.

## Contribuie

Citește [CONTRIBUTING.md](CONTRIBUTING.md). Pentru probleme și idei, deschide un issue.

## Licență

Codul și grafica originală: [PolyForm Noncommercial 1.0.0](LICENSE.md). Le poți folosi, schimba și distribui în scop necomercial. Fiindcă interzice folosirea comercială, nu este o licență „open source” în sensul OSI.

Datele de hartă și chipurile au licențele lor: [DATA-LICENSES.md](DATA-LICENSES.md).

# Cum contribui

1. Pentru o schimbare mare, deschide întâi un issue, ca să nu lucrezi degeaba.
2. Fă un fork și o ramură nouă. Pe `main` nu se lucrează direct.
3. Pornește jocul cu `npm start` și deschide http://127.0.0.1:8000. Nu există pas de build.
4. Înainte de PR rulează `npm ci` o dată, apoi `npm test`. Testul de pornire folosește Chrome-ul instalat.
5. Deschide PR-ul spre `main` și completează șablonul.

## Reguli pentru PR-uri

- Un PR face un singur lucru.
- Toate cele patru verificări CI trebuie să fie verzi, iar @SaladBreaker aprobă. Se îmbină prin squash, deci titlul PR-ului devine mesajul commitului.
- Ce ajunge pe `main` se publică automat pe site.
- Jocul rămâne module ES simple, fără framework și fără dependențe noi în `public/`. `package.json` este doar pentru verificări.
- Textele din joc sunt în română. Codul și comentariile pot fi în engleză.
- Un fișier din `public/` are cel mult 5 MB.

## Surse

- Fotografiile se folosesc doar pentru privit. Nu copia texturi sau imagini din ele.
- Nu folosi Google Maps sau Street View: termenii lor nu permit asta.
- Orice date sau resurse noi au nevoie de o licență compatibilă și de un rând în [DATA-LICENSES.md](DATA-LICENSES.md).
- Fișierele din `public/data/` sunt generate. Scripturile care le fac nu sunt încă în repo, așa că pentru o corectură de hartă deschide un issue.

## Licența contribuției

Prin trimiterea unui PR confirmi că munca este a ta și accepți să fie publicată sub [licența proiectului](LICENSE.md). Datele rămân sub licențele lor.

Fii politicos. Comentariile jignitoare se șterg, iar cine insistă este blocat.

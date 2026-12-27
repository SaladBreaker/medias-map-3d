import * as THREE from 'three';
import {clamp,lerp,hash,angDiff} from './util.js';
import {Dogs} from './dogs.js';
import {PLACES} from './places.js';
/* The people with names remember. What the player does becomes a story that goes from one to another: whoever was helped tells the others,
   and each of them brings it up once. Every day in the game has its own weather or occasion and three small favours: something to carry,
   something to find, somebody to walk with. Enough good turns and a person becomes a friend, who gives something useful for good.
   All of them are invented. A is the activity keeper. */
const $=i=>document.getElementById(i),H=Math.hypot,PI=Math.PI,pick=a=>a[Math.random()*a.length|0];
const RANK=[[0,'Încă nu vă știți'],[1,'Te știe din vedere'],[3,'Se bazează pe tine'],[6,'Prietenie la toartă']],FULL=6;
export const rank=p=>{let r=0;RANK.forEach((q,i)=>{if(p>=q[0])r=i});return r};
/* id: name, hello when known by sight, when relied upon, when friends; the present: name, what the person says, what it does */
const MEN={
  borc:{h:['Bună, bună! Ai mâncat ceva azi?','Pe tine te aștept mereu cu ceva cald.','Uite cine vine! Intră la căldură măcar o clipă.'],g:['Borcanul de zacuscă','Ăsta nu e pentru soră-mea, e pentru tine. Când ți-e greu, iei o lingură și îți trece.','Îți revii de trei ori mai repede.']},
  lemne:{h:['Noroc! Frig, frig, da’ castanele merg.','Bun venit la foc! Încălzește-ți mâinile.','Pentru tine am ținut castanele alea mari.'],g:['Mănușile lui Nea Vasile','Le am din armată. Cu ele arunci bulgărele până peste drum.','Bulgării zboară mai departe.']},
  azor:{h:['Salut! Azor doarme, dar te-a simțit.','Hei! Azor te știe după pași!','Bravo că ai venit! Azor a stat cu ochii pe drum.'],g:['Fluierul lui Azor','Când fluieri, vine Azor. Dar să mi-l aduci înapoi la cină!','Azor te însoțește pe jos. Îl chemi din telefon, la Oameni.']},
  brad:{h:['Bună ziua! Ce frumos e orașul azi.','Ce bine că te văd! Mereu vii când trebuie.','Of, exact la tine mă gândeam!'],g:['Rețeta de cozonac','E de la bunica. O dai la vânzătoare și te plătește altfel, ascultă-mă pe mine.','Primești 40 de lei în plus la fiecare cozonac livrat.']},
  plug:{h:['Servus! Ai grijă, sub zăpadă e gheață.','Servus! Cu tine aș pleca oricând la drum.','Servus, prietene! Cum merge mașina?'],g:['Anvelopele domnului Weber','Pe astea le-am ținut pentru cineva care știe să conducă. Tu știi. Aproape.','Orice mașină conduci ține mai bine drumul.']},
  colind:{h:['Bună! Ai voce azi?','Fără tine, ceata parcă nu sună la fel.','A venit și vocea care ne lipsea!'],g:['Steaua cetei','Ții tu steaua anul ăsta. Se deschid altfel porțile când o văd.','La colindat primești cu jumătate mai mult.']},
  sora:{h:['Bună ziua! De la Mediaș vii pe jos?','Hai, stai un pic, că doar nu dau turcii!','Bine ai venit acasă, că aici ești acasă.'],g:['Lada cu paie','Să pui borcanele în ea. Soră-mea nu știe să împacheteze, dar nu-i spune.','Borcanele se sparg doar la lovituri tari.']},
  gheata:{h:['Salut! Gheața e bună azi.','Uite patinatorul meu preferat, adică persoana. Hai pe gheață!','Pentru tine e deschis și după program.'],g:['Patinele ascuțite','Le-am dat eu pe piatră, ca pentru concurs. Ține-te bine!','Patinezi mai repede.']},
  tir:{h:['Hai la țintă! Ori ți-e frig la mâini?','Țintele tremură când te văd. Ori tremur eu, de frig.','Să știi că pe tine te-aș pune la casă.'],g:['Ceasul lui Ticu','Merge în urmă. La tir asta înseamnă că ai mai mult timp. Nu spune la nimeni.','Rundele de tir țin 15 secunde în plus.']},
  elisabeta:{h:['Bună ziua! Cărțile te salută și ele.','Mă bucur că treci. E liniște azi, prea liniște.','Pentru tine ușa bibliotecii e mereu descuiată.'],g:['Lupa Elisabetei','Cu ea citesc eu ce au șters alții. Tu o să vezi ce au pierdut alții.','Globurile aurii din apropiere apar pe harta mică.']},
  otto:{h:['Bună ziua. Știați că Oberth a fost profesor aici, în oraș?','Bună ziua. La cineva ca dumneavoastră merită să explic de două ori.','A, cel mai bun elev al meu, fără catalog.'],g:['Harta domnului Otto','Am însemnat pe ea tot ce merită văzut. Restul e tot frumos, dar n-a mai încăput.','Locurile pe care nu le-ai descoperit apar pe harta mică.']},
  pescuit:{h:['Noroc! Vorbește mai încet, că aud peștii.','Hai, că ți-am păstrat copca bună.','Cu tine și tăcerea e mai scurtă.'],g:['Termosul lui Nea Gică','Ceai cu ce trebuie. Cu el nu te mai ia frigul de pe gheață așa repede.','La pescuit ai cu 30 de secunde mai mult.']},
  rosca:{h:['Salut, șefu’! Boi te-a mirosit de la colț.','Uite-l pe omul nostru! Ca de obicei?','Pentru tine se face loc la bar, chiar dacă nu e.'],g:['Cuvântul lui Roșca','Le-am zis tuturor că ești om de treabă. Cine nu crede, nu mai bea aici.','Rugămințile zilei aduc 20 de lei în plus.']},
  ionut:{h:['A, tu ești! Azi nu fug.','Hei! Vrei să ne dăm cu sania?','Tu ești din gașca mea acum.'],g:['Ceara lui Ionuț','E secret! O dai pe tălpile saniei și nu te mai prinde nimeni. Nici eu.','Sania alunecă mai repede.']}};
MEN.gheata.h[1]='Uite cine vine! Gheața te așteaptă.';MEN.otto.h[2]='A, iată pe cineva care chiar ascultă.';MEN.plug.h[2]='Servus! Mașina merge? Dar tu, tu mergi?';
/* what goes round: [id of who was helped, what that person says, what the others say] */
const TALE={
  borc:['borc','A sunat soră-mea: a ajuns zacusca! N-am cuvinte.',['Am auzit că ai dus zacusca până în Gura Câmpului. Frumos din partea ta.','Tanti Ileana povestește la toată piața de borcanele alea.']],
  lemne:['lemne','Focul ține și azi, din lemnele strânse de tine.',['Nea Vasile zice că fără tine nu mai mânca nimeni castane anul ăsta.']],
  azor:['azor','Azor dă din coadă când te vede. Uite-l!',['Tu l-ai găsit pe Azor? Radu nu mai tace de bucurie.','Am auzit de câinele lui Radu. Bravo, să știi.']],
  brad:['brad','Bradul stă drept, ca în reviste. Copiii te pomenesc mereu.',['Se zice că ai dus un brad pe mașină. A râs toată strada, dar de drag.']],
  plug:['plug','Strada curățată de tine e cea mai bună din tot cartierul.',['În sfârșit s-a putut ieși cu mașina. Tu ai fost pe plug, nu?']],
  colind:['colind','Lumea încă fredonează după noi. Mai mergem?',['Am auzit că ați fost la colindat. Mai treceți și pe la noi!']],
  gheata:['gheata','Patinatorii mei încă vorbesc despre steluțele tale.',['Zice Mihai că pe gheață te descurci bine de tot.']],
  tir:['tir','Am reparat trei ținte după tine. Trei!',['Ticu zice că ai mână bună la bulgări. Eu stau mai în spate, să nu te superi.']],
  drift:['','',['Se zice că faci cercuri cu mașina în curtea aia. Eu nu zic nimic.']],
  inele:['','',['Cică ai trecut cu elicopterul prin inele. Mie mi se strânge stomacul numai când aud.']],
  pescuit:['pescuit','Peștii pe care i-ai prins tu îi povestesc și eu. La mine cresc.',['Am auzit că ai prins pește la copcă, pe heleșteu. Cât de mare? Nu, nu arăta, că exagerezi.']],
  cursa:['','',['Ai câștigat o cursă? S-a auzit motorul până aici.']],
  lumini:['','',['De când s-au aprins luminile $, ies seara numai ca să mă uit.','E lumină ca în povești $. Umblă vorba că tu ai umblat la tablou.']],
  final:['elisabeta','Am scris semnalul la loc, în caiet. Cu numele tău lângă.',['Semnalul din turn, la miezul nopții... Am plâns, să știi. Și nu plâng ușor.','Tot orașul a ieșit la geam când ai sunat. Bunicul zicea că l-a mai auzit o dată.']],
  spital:['','',['Am auzit că ai ajuns la spital. Ai grijă de tine, te rog.']],
  casa:['','',['Se zice că ți-ai luat casă pe la noi. Bine ai venit între vecini!']],
  fav:['','',['$ mi-a zis că ai dat o mână de ajutor. La noi se află repede.','Umblă vorba că $ se laudă cu tine.']],
  masina:['me','Data trecută era să dai cu mașina peste mine. Azi vii pe jos, sper.',[]],
  bulgar:['me','Bulgărele ăla l-am ținut minte. Nu-i nimic, mai e iarnă destulă.',[]]};
/* a few say it in their own way; Domnul Otto keeps his distance and leaves the rest out */
const OWN={sora:{borc:'Din zacusca adusă de tine am mâncat toată săptămâna.'},otto:{final:'Am auzit semnalul din turn. Vă mărturisesc că am stat în picioare până la capăt.',lumini:'S-au aprins luminile. Am înțeles că dumneavoastră ați reparat tabloul. Curat lucrat.',azor:'L-ați găsit pe câinele lui Radu. Băiatul vorbește numai despre asta.',fav:'Se vorbește frumos despre dumneavoastră în oraș. Pe drept.'}};
OWN.rosca={final:'Bunicul ar fi plâns dacă te auzea din turn. Bine, și ar fi cerut o bere.',fav:'Se bea în cinstea ta, aici, la bar. Pe caiet, dar se bea.',inele:'Cică zbori cu elicopterul prin inele. Aici, după trei beri, toți zboară.'};OWN.pescuit={lumini:'Se vede lumina orașului până aici, pe gheață. Peștii s-au mutat în partea astălaltă.'};
const YES={otto:['Vă mulțumesc. Știam că pot conta pe dumneavoastră.','Foarte frumos din partea dumneavoastră.'],azor:['Super, mersi mult!','Știam eu că mă ajuți!']};
/* what each errand is worth to whom */
const WHO={borc:['borc','sora'],lemne:['lemne'],azor:['azor'],brad:['brad'],plug:['plug'],colind:['colind'],gheata:['gheata'],tir:['tir'],pescuit:['pescuit']};
/* the favours. d carry, c find, i walk with */
const at=id=>{const p=PLACES.find(q=>q.id===id);return p&&[p.x,p.z]};
const FAV={
  ceai:{k:'d',a:'borc',b:'gheata',w:'termosul cu ceai',s:'Mihai stă toată ziua pe gheață și n-a băut nimic cald. Îi duci tu termosul ăsta?',e:'De la Tanti Ileana? Cu lămâie și miere! Mulțumesc.',p:50},
  castane:{k:'d',a:'lemne',b:'otto',w:'castanele calde',t:300,s:'Domnul Otto a plătit castanele și a plecat fără ele. Du-i-le tu, până sunt calde!',e:'Castanele mele! Vedeți, am calculat rachete, dar castanele le uit.',l:'S-au răcit, dar le încălzesc pe sobă. Mulțumesc frumos.',p:120},
  carte:{k:'d',a:'otto',b:'azor',w:'cartea despre rachete',s:'I-am promis lui Radu o carte despre rachete. Genunchii mei zic că e departe. Ai putea dumneavoastră?',e:'Uau, are și desene! Spune-i că o citesc până mâine. Aproape toată.',p:110},
  note:{k:'d',a:'brad',b:'colind',w:'partiturile',s:'Am găsit partiturile vechi ale corului. Ana sigur are nevoie de ele. I le duci?',e:'Partiturile de la Doamna Doina! Diseară cântăm pe trei voci.',p:50},
  sticle:{k:'d',a:'sora',b:'borc',w:'borcanele goale',s:'Du-i soră-mii borcanele goale, că iar zice că nu i le dau înapoi. Sunt spălate!',e:'Borcanele! Știam eu că le are. Mulțumesc, om bun la suflet.',p:110},
  scrisoare:{k:'d',a:'elisabeta',b:'otto',w:'scrisoarea veche',s:'Am găsit o scrisoare plină de formule. Nu pricep nimic, deci e pentru Domnul Otto. I-o duci?',e:'O scrisoare cu formule? Ah. Aici e o greșeală la virgulă. Din 1931. Minunat!',p:110},
  ursulet:{k:'d',a:'tir',b:'azor',w:'ursulețul de pluș',s:'Radu a doborât zece ținte ieri și a fugit fără premiu. Du-i tu ursulețul, că eu nu pot lăsa taraba.',e:'Ursulețul! Îl pun lângă Azor. Dacă nu-l mănâncă.',p:60},
  lopata:{k:'d',a:'plug',b:'lemne',w:'lopata',s:'Nea Vasile mi-a împrumutat lopata acum doi ani. Mi-e rușine. I-o duci tu? Zi că am fost bolnav.',e:'Lopata mea! Doi ani a fost bolnav, zici? Săracul de el.',p:60},
  patine:{k:'d',a:'gheata',b:'brad',w:'patinele mici',s:'Am patine mici pentru nepotul Doamnei Doina. Poți să i le duci? Eu nu pot pleca de aici.',e:'Ce mici și ce frumoase sunt! O să doarmă cu ele în brațe.',p:50},
  colaci:{k:'d',a:'colind',b:'sora',w:'colacii',s:'Am primit la colindat mai mulți colaci decât putem mânca. Îi duci lui Tanti Maria, în Gura Câmpului?',e:'Colaci de la colindători! Ăștia poartă noroc tot anul.',p:110},
  peste:{k:'d',a:'pescuit',b:'rosca',w:'peștele',t:600,r:['proaspăt','a obosit pe drum'],s:'I-am promis lui Roșca un crap pentru Crăciun și nu mă pot rupe de copcă. I-l duci cât e proaspăt?',e:'Crapul de la Nea Gică! Lasă-l la mine, că Boi l-a și văzut.',l:'A obosit pe drum, dar îl facem saramură. Mulțumesc!',p:190},
  halba:{k:'d',a:'sora',b:'rosca',w:'borcanele cu murături',s:'Roșca mi-a cerut murături pentru bar. Zice că plătește. Zice de trei ani. I le duci?',e:'Murăturile! Spune-i că plătesc. Săptămâna viitoare.',p:60},
  sosete:{k:'d',a:'borc',b:'pescuit',w:'șosetele de lână',s:'Nea Gică stă cu picioarele pe gheață toată ziua. Am împletit ceva pentru el. I le duci la heleșteu, dincolo de oraș?',e:'Șosete de lână! Să nu afle peștii că m-am înmuiat.',p:200},
  muste:{k:'c',a:'pescuit',w:'cutia cu cârlige',s:'Mi-a zburat vântul cutia cu cârlige peste gheață. E pe undeva pe aici, pe gheață sau pe mal. O cauți tu?',e:'Cârligele mele! Pe unul scrie 1987. A prins mai mult decât mine.',p:90},
  clopotel:{k:'c',a:'colind',w:'clopoțelul',s:'Am pierdut clopoțelul cetei pe undeva pe aici, prin zăpadă. Mă ajuți să-l caut?',e:'Clopoțelul! Fără el nu ne deschide nimeni. Mulțumesc!',p:70},
  ochelari:{k:'c',a:'otto',w:'ochelarii',s:'Mi-au căzut ochelarii în zăpadă. Știu că sună ciudat, dar nu-i văd. Îi căutați dumneavoastră?',e:'Ah, acum vă văd! Vă imaginam cu totul altfel. Mulțumesc.',p:70},
  manusa:{k:'c',a:'azor',w:'mănușa',s:'Azor mi-a furat o mănușă și a îngropat-o. Numai el știe unde, și nu zice. O cauți cu mine?',e:'Mănușa! E un pic roasă, dar e a mea.',p:70},
  cheia:{k:'c',a:'brad',w:'cheia',s:'Mi-a căzut cheia de la casă când am scuturat covorul. E pe undeva pe aproape. Te uiți și tu?',e:'Cheia mea! Mă și vedeam intrând pe geam. Îți mulțumesc!',p:70},
  caciula:{k:'c',a:'lemne',w:'căciula',s:'A luat vântul căciula mea bună, de miel. N-a ajuns departe. Mi-o cauți? Eu nu pot lăsa focul.',e:'Căciula! Uite, mi-au și înghețat gândurile fără ea.',p:70},
  fluturas:{k:'c',a:'tir',w:'cutia cu bile',s:'Mi-a căzut o cutie cu bile de tablă din mașină. Pe undeva pe aici. O găsești tu?',e:'Bilele mele! Unora le lipsesc, mie nu mai.',p:70},
  vinfiert:{k:'i',a:'otto',to:[-9,34],n:'Piața Regele Ferdinand I',s:'Aș merge până în piață, la lumini, dar pe gheață mi-e teamă singur. Mă însoțiți? Merge și cu mașina.',e:'Ce lume, ce lumini! De aici mă descurc. A fost o plimbare foarte plăcută.',v:['Pe strada asta mergeam la școală. Iarna aveam zăpadă până la brâu.','Hermann Oberth a locuit chiar în casa lângă care m-ați găsit.'],p:140},
  slujba:{k:'i',a:'borc',to:()=>at('margareta'),n:'biserica Sfânta Margareta',s:'Vreau să aprind o lumânare la Sfânta Margareta, dar e lunecuș. Mă ții de braț până acolo?',e:'Am ajuns. Aprind una și pentru tine. Să fii bine!',v:['Încet, încet, că n-am douăzeci de ani. Am treizeci. Pe un picior.','Bunica mea îmi zicea că turnul e strâmb de la vânt.'],p:70},
  patinoar:{k:'i',a:'azor',to:A=>A.mihai&&[A.mihai.x,A.mihai.z],n:'patinoar',s:'Mama mă lasă la patinoar doar dacă merge cineva mare cu mine. Tu ești mare, nu?',e:'Am ajuns! Mihai! Mihai, am venit! Mulțumesc!',v:['Azor nu are voie pe gheață. A încercat. A fost rău.','Cât mai e? Mai e mult? Acum mai e mult?'],p:90},
  bradgc:{k:'i',a:'sora',to:[-896,-500],n:'bradul din Gura Câmpului',s:'Zice lumea că au pus brad mare la noi în cartier. Hai cu mine să-l văd, că singură parcă n-are haz.',e:'Măi, ce mândru e! Merita drumul. Mulțumesc că ai avut răbdare.',v:['Bunica zicea că pe vremuri aici era numai câmp.'],p:50},
  concert:{k:'i',a:'brad',to:[-9,34],n:'Piața Regele Ferdinand I',s:'În piață se cântă colinde și n-am cu cine merge. Vii cu mine?',e:'Auzi ce frumos e! Rămân aici un pic. Mulțumesc pentru companie.',v:['Când eram fată, dansam în piață până la miezul nopții.','Ești o companie plăcută, să știi. Nu vorbești mult.'],p:60},
  carti:{k:'i',a:'elisabeta',to:()=>at('oberth'),n:'Casa Oberth',s:'I-am promis Domnului Otto că trec pe la el, să-i văd biblioteca. Mă însoțești?',e:'Am ajuns. Dacă nu ies într-o oră, ne certăm pe virgule. Mulțumesc!',v:['La fiecare poartă de aici știu câte o poveste. Unele sunt și adevărate.','Mergi mai încet, să văd și eu ferestrele.'],p:140}};
/* the days: name, what it brings, which pay is doubled, snowfall */
const DAYS=[['Zi obișnuită','Orașul își vede de treabă. Cine are nevoie de tine te așteaptă.',[],null],
  ['Zi de târg','Borcanele, lemnele și brazii se plătesc dublu.',['borc','lemne','brad'],null],
  ['Ninsoare mare','Ninge de nu se vede. Plugul și oamenii de zăpadă se plătesc dublu.',['plug','om'],1],
  ['Seara colindelor','Colindatul se plătește dublu. Începe pe la 16:30.',['colind'],null],
  ['Ger uscat','Cer senin și gheață tare. Patinoarul și pescuitul se plătesc dublu.',['gheata','pescuit'],0],
  ['Zi de joacă','Tirul cu bulgări și derapajele se plătesc dublu.',['tir','drift'],null]];

export class Prieteni{
  constructor(A){this.A=A;this.g=A.g;this.L=A.L;const s=this.st=Object.assign({zi:1,t:0,m:{},ev:[],f:[],ok:[]},A.g.store.get('oameni',{}));this.home=new Map();s.gifts??=[];
    /* a new visit after some hours is a new day in town */if(s.t&&Date.now()-s.t>3*36e5)s.zi++;s.t=Date.now();this.lh=null;this.say=2;this.cd=0;this.tone=0;
    const G=new THREE.OctahedronGeometry(.13);this.it=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd76a').multiplyScalar(1.3)}));this.it.visible=false;this.g.scene.add(this.it);this.save()}
  /* on the first step, when everybody is in place */
  start(){this.on=1;for(const m of this.A.men)if(MEN[m.id]){this.home.set(m,[m.x,m.z,m.r0]);m.yes=YES[m.id]}const s=this.st;s.f=s.f.filter(k=>FAV[k]);if(s.fz!==s.zi)this.roll();this.save()}
  save(){this.st.t=Date.now();this.g.store.set('oameni',this.st)}
  /* Roșca stands behind his bar; for the errands he comes to the door */
  man(id){if(id==='rosca'){const R=this.A.pv?.pub;return R&&(this.ro??=(p=>({id:'rosca',n:'Roșca',x:p[0],z:p[1],s:1}))(R.Wd(R.dx,-1.6)))}return this.A.men.find(m=>m.id===id)}
  hello(id){const r=rank(this.p(id));return r?MEN[id].h[Math.min(2,r-1)]:null}
  nm(id){return this.man(id)?.n.split(',')[0]||''}
  p(id){return this.st.m[id]?.p||0}
  has(id){return this.p(id)>=FULL}
  get day(){return DAYS[(this.st.zi-1)*5%6]}
  mult(id){let k=this.day[2].includes(id)?2:1;if(id==='colind'&&this.has('colind'))k*=1.5;return k}
  known(id){return id!=='ionut'||this.A.pv?.st.pas>3}
  /* three favours, one of each kind, by different people, and not the same as yesterday */
  roll(){const s=this.st,old=s.f,out=[],who=new Set();for(const k of['d','c','i']){const L=Object.keys(FAV).filter(q=>{const f=FAV[q];return f.k===k&&this.man(f.a)&&(!f.b||this.man(f.b))&&!old.includes(q)&&!who.has(f.a)});if(!L.length)continue;const q=L[Math.floor(hash(s.zi*7+13,k.charCodeAt(0))*L.length)];out.push(q);who.add(FAV[q].a)}s.f=out;s.ok=out.map(()=>0);s.fz=s.zi}
  nextDay(){const s=this.st;s.zi++;this.save();this.say=1.5}
  /* something happened that people will talk about */
  note(k,n=''){const s=this.st;if(!TALE[k])return;s.ev=s.ev.filter(e=>!(e.k===k&&e.n===n));s.ev.unshift({k,n,d:s.zi,by:[]});s.ev.length=Math.min(s.ev.length,14);this.save()}
  /* an errand finished: the news, and the thanks of those it was for, once in a real day */
  done(id,again){this.note(id);if(!again)(WHO[id]||[]).forEach((w,i)=>this.add(w,i?1:2))}
  /* a point for stopping by, not more often than every twenty minutes however the clock is turned */
  visit(id){const q=this.st.m[id]??={p:0};q.z=this.st.zi;if(Date.now()-(q.rt||0)<12e5)return;q.rt=Date.now();this.add(id,1)}
  add(id,n){const s=this.st;if(!MEN[id]||!this.man(id))return;const m=s.m[id]??={p:0},r=rank(m.p),had=m.p>=FULL;m.p+=n;this.save();if(m.p>=FULL&&!had){s.gifts.push(id);this.gt=2.6;this.save()}else if(rank(m.p)>r)this.L.pop(this.nm(id)+': '+RANK[rank(m.p)][1].toLowerCase(),1)}
  /* a present: a parchment, once */
  present(){const id=this.st.gifts.shift(),g=MEN[id].g;this.gt=1.5;this.save();this.g.snd.fanfare();this.g.keys.clear();this.A.pv.sheet({t:g[0],p:['„'+g[1]+'”',g[2],'*Un dar de la '+this.nm(id)+'. Rămâne al tău.'],b:[['Mulțumesc']]});this.A.medals()}
  tale(id){const s=this.st;for(const e of s.ev){if(e.by.includes(id))continue;const q=TALE[e.k];let l=null;if(q[0]==='me'){if(e.n===id)l=q[1]}else if(q[0]===id)l=q[1];else if(OWN[id]?.[e.k])l=OWN[id][e.k];else if(id!=='otto'&&!(e.k==='fav'&&e.n===this.nm(id)))l=q[2].length?pick(q[2]).replace('$',e.n):null;if(l){e.by.push(id);this.save();return l}}return null}
  /* said without being asked, once a day, when the player comes near on foot */
  greet(m){const s=this.st,q=s.m[m.id]??={p:0},l=this.tale(m.id);const r=rank(q.p);this.visit(m.id);if(!l&&!r)return;m.tk=5;this.g.say(m.n,l||MEN[m.id].h[Math.min(2,r-1)])}
  /* the story needs this person now */
  busy(m){const s=this.A.pv.st;return m.id==='otto'&&s.pas===2||m.id==='elisabeta'&&[0,8,9].includes(s.pas)||m.id==='ionut'&&s.pas===3||m.id==='sora'&&(s.pas===6&&s.sub===1||this.A.cur?.id==='borc')}
  /* the button next to a person; true: dealt with here */
  talk(m){const s=this.st,A=this.A;if(!MEN[m.id]||this.busy(m))return false;if((s.m[m.id]??={p:0}).z!==s.zi)this.visit(m.id);const c=A.cur;if(c?.fav){if(c.a===m){this.g.say(m.n,c.hint());return true}if(c.b===m)return false}
    const i=s.f.findIndex((k,j)=>!s.ok[j]&&FAV[k].a===m.id);const a=A.ask?.m===m?A.ask:null;if(a&&!a.fav)return false;if(i>=0&&!c&&(a||!m.fo)){m.fo=1;const k=s.f[i],f=FAV[k];A.offerTo(m,'fav',f.s,'Accept: '+(f.k==='d'?'duc '+f.w:f.k==='c'?'caut '+f.w:'mergem împreună'),()=>this.go(i));if(A.ask)A.ask.fav=1;return true}m.fo=0;
    if(m.id==='ionut'){this.g.say('Ionuț',pick(['Azi nu fug. Am obosit de ieri.','Dacă sufli în trâmbiță, aud până la noi acasă!','Bunica zice că fila aia era sub saltea la străbunica. Eu am zis că am găsit-o eu.']));return true}
    if(m.id==='sora'||m.id==='elisabeta'||m.id==='otto'){const l=this.tale(m.id);if(l){this.g.say(m.n,l);return true}}return false}
  go(i){const s=this.st,A=this.A,k=s.f[i],f=FAV[k],m=this.man(f.a),{P,W}=this.g,fin=(line,who=m)=>{this.g.say(who.n,line);s.ok[i]=1;const n=(c.late?Math.round(f.p*.6):f.p)+(this.has('rosca')?20:0);A.done(c,'f_'+k,n,'O mână de ajutor',f.k==='d'?'A ajuns la destinație':f.k==='c'?'Pierdut și găsit':'Ați ajuns','Ai ajutat: '+this.nm(f.a)+'.');this.add(f.a,2);if(f.b)this.add(f.b,1);this.note('fav',this.nm(f.a));this.save()};
    const near=q=>q.id==='rosca'&&P.room&&P.room===A.pv.pub?(p=>H(p[0]-P.x,p[1]-P.z)<3.2)(P.room.Wd(1.2,6)):!P.heli&&!P.room&&!P.train&&H(q.x-P.x,q.z-P.z)<(P.car?6:q.id==='rosca'?3.6:2.4)&&A.slowly();let c;
    if(f.k==='d'){const b=this.man(f.b),give=()=>fin(c.late&&f.l||f.e,b);let t=f.t||0;c=A.begin({id:'fav',fav:k,n:'Du '+f.w,err:1,a:m,b,hint:()=>'Du '+f.w+' la '+b.n.split(',')[0]+(b.id==='rosca'?', în bar sau la ușa barului.':'. Îl vezi pe harta mică.'),status:()=>'Du '+f.w+' la '+b.n.split(',')[0]+(f.t?t>0?' · '+(f.r||['calde','s-au răcit'])[0]+' încă '+Math.ceil(t)+' s':' · '+(f.r||['calde','s-au răcit'])[1]:''),use:()=>!P.car&&near(b)?{n:'Dă '+f.w,go:give}:null,step:dt=>{if(f.t&&t>0&&(t-=dt)<=0){c.late=1;this.L.pop(f.r?'Peștele a obosit':'S-au răcit')}A.aim(b.x,b.z,b.n);if(P.car&&near(b))give()}});A.aim(b.x,b.z,b.n)}
    else if(f.k==='c'){const q=this.lose(m);const I=this.it;I.position.set(q[0],W.ground(q[0],q[1])+.24,q[1]);let got=0;
      c=A.begin({id:'fav',fav:k,n:'Caută '+f.w,err:1,free:1,a:m,off:()=>{I.visible=false},hint:()=>got?'Ai găsit? Arată!':'Pe aici pe undeva. Când sclipește zăpada, acolo e.',status:()=>{if(got)return'Du '+f.w+' înapoi la '+this.nm(f.a);const d=A.far(q[0],q[1]);return'Caută '+f.w+': '+(d>45?'rece':d>26?'căldicel':d>12?'cald':'foarte cald')},use:()=>got&&!P.car&&near(m)?{n:'Dă înapoi '+f.w,go:()=>fin(f.e)}:null,step:(dt,t)=>{if(got){A.aim(m.x,m.z,m.n);if(P.car&&near(m))fin(f.e);return}const d=A.far(q[0],q[1]);I.visible=d<14;I.rotation.y=t*2;if(d<1.7&&!P.car&&!P.heli&&!P.room){got=1;I.visible=false;this.g.snd.chime();this.L.pop('Ai găsit '+f.w,1)}}});this.g.toast('Caută '+f.w,'Mergi pe jos prin jur. Sus vezi dacă te apropii, iar de aproape sclipește.',5)}
    else{const T=typeof f.to==='function'?f.to(A):f.to,o=T&&A.open(T[0],T[1],.7,{r0:2.5,road:.4})||T;let v=14,vi=0;c=A.begin({id:'fav',fav:k,n:'Însoțește: '+this.nm(f.a),err:1,a:m,off:()=>{m.fol=0;m.hide=0;m.v=0;if(P.car&&H(m.x-P.x,m.z-P.z)<1){const s=A.open(P.x,P.z,.5,{road:.3,n:400});if(s)[m.x,m.z]=s}m.y=W.ground(m.x,m.z);m.away=1},hint:()=>pick(['Merg cu tine, nu te grăbi.','Hai, că mai e puțin!']),status:()=>'Mergeți împreună: '+f.n+', '+Math.round(H(o[0]-P.x,o[1]-P.z)/10)*10+' m',step:dt=>{this.follow(m,dt);if((v-=dt)<0&&f.v[vi]&&!P.heli&&!P.room){v=28;this.g.say(m.n,f.v[vi++])}if(!P.heli&&!P.room&&!P.train&&H(o[0]-P.x,o[1]-P.z)<(P.car?9:5)&&A.slowly()&&(P.car||H(m.x-P.x,m.z-P.z)<9))fin(f.e)}});m.fol=1;A.aim(o[0],o[1],f.n);this.g.say(m.n,f.a==='otto'?'Mulțumesc. Să mergem, dar nu prea repede.':'Hai, să mergem!');this.g.toast('Mergeți împreună','Vine după tine pe jos și urcă în mașină cu tine.',5)}}
  /* a spot 18 to 44 m off that can be walked to from here */
  lose(m){const{col,W,inRiver,bounded}=this.g,D=.6,seen=new Set(['0,0']),Q=[[0,0]],far=[];for(let i=0;i<Q.length&&i<16000;i++){const[a,b]=Q[i],d=H(a,b)*D;if(d>18&&d<44)far.push(Q[i]);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+u)+','+(b+v);if(seen.has(k))continue;seen.add(k);const x=m.x+(a+u)*D,z=m.z+(b+v)*D;if(H(a+u,b+v)*D>44||col.inside(x,z)||col.resolve(x,z,.35)[4]||inRiver(x,z)||!bounded(x,z))continue;Q.push([a+u,b+v])}}for(let i=0;i<80&&far.length;i++){const[a,b]=pick(far),o=this.A.open(m.x+a*D,m.z+b*D,.5,{n:1,road:.3});if(o)return o}const[a,b]=pick(far.length?far:Q);return[m.x+a*D,m.z+b*D]}
  /* a person walks behind the player, or rides along */
  follow(m,dt){const{P,W,col}=this.g;if(P.car||P.heli||P.train||P.sled){m.x=P.x;m.z=P.z;m.hide=1;m.in=1;return}if(P.room){m.v=0;return}if(m.in){m.in=0;m.hide=0;m.x=P.x-Math.cos(P.ry)*1.1;m.z=P.z+Math.sin(P.ry)*1.1}const ex=P.x-m.x,ez=P.z-m.z,l=H(ex,ez);if(l>40){m.x=P.x-Math.sin(P.ry)*1.6;m.z=P.z-Math.cos(P.ry)*1.6}const want=l>2?Math.min(6.6,(l-1.7)*1.9):0;m.fv=lerp(m.fv||0,want,Math.min(1,dt*4));if(l>.4)m.r0+=angDiff(m.r0,Math.atan2(ex,ez))*Math.min(1,dt*6);if(m.fv>.15){const r=col.resolve(m.x+Math.sin(m.r0)*m.fv*dt,m.z+Math.cos(m.r0)*m.fv*dt,.26);this.stuck(m,H(r[0]-m.x,r[1]-m.z)<m.fv*dt*.35&&l>2.6,dt)||([m.x,m.z]=r)}m.v=m.fv>.3?m.fv:0;m.y=W.ground(m.x,m.z,m.y+.6)}
  /* held by a hedge or a wall: after a second and a half it has found the way round */
  stuck(o,b,dt){o.bl=b?(o.bl||0)+dt:Math.max(0,(o.bl||0)-dt*2);if(o.bl<1.5)return false;const{P,col}=this.g;for(const d of[1.6,1,.4]){const x=P.x-Math.sin(P.ry)*d,z=P.z-Math.cos(P.ry)*d;if(!col.inside(x,z)&&col.ray(P.x,P.z,x,z)>=1){o.x=x;o.z=z;o.bl=0;return true}}return false}
  /* the dog trots behind, once Radu has given the whistle */
  azor(on){this.dg=on?{x:this.g.P.x-1.5,z:this.g.P.z,y:0,ry:0,s:.95,c1:2,c2:5,ears:1,fat:.4,seed:.31,ph:0,amp:0,sit:0,lie:0,hd:0,nose:0,wag:1,wt:0,owner:null,collar:1,v:0}:null;if(on){this.kn??=new Dogs(this.g.scene,1);this.g.snd.bark(1,.5);this.L.pop('Azor vine cu tine',1)}else this.kn?.draw([],this.g.W,this.g.P,1)}
  heel(dt){const D=this.dg,{P,W,cam,col}=this.g;if(!D)return;const gone=P.car||P.heli||P.train||P.sled||P.room||this.A.cur?.id==='azor';if(gone){if(!D.hid){D.hid=1;this.kn.draw([],W,cam.position,120)}return}if(D.hid){D.hid=0;D.x=P.x+1;D.z=P.z}D.wt+=dt*9;D.ph+=dt*(4+D.v*2.2);const ex=P.x-D.x,ez=P.z-D.z,l=H(ex,ez);if(l>45){D.x=P.x-Math.sin(P.ry)*1.5;D.z=P.z-Math.cos(P.ry)*1.5}const v=l>1.7?Math.min(7,(l-1.2)*2.4):0;D.v=lerp(D.v,v,Math.min(1,dt*5));if(l>.3)D.ry+=angDiff(D.ry,Math.atan2(ex,ez))*Math.min(1,dt*7);const r=col.resolve(D.x+Math.sin(D.ry)*D.v*dt,D.z+Math.cos(D.ry)*D.v*dt,.22);this.stuck(D,H(r[0]-D.x,r[1]-D.z)<D.v*dt*.35&&l>2.6,dt)||([D.x,D.z]=r);D.sit=lerp(D.sit,D.v<.1?1:0,Math.min(1,dt*3));D.y=W.ground(D.x,D.z);D.amp=clamp(D.v/2.2,0,2.2);this.kn.draw([D],W,cam.position,120)}
  hit(b){for(const m of this.A.men){if(m.hide||H(b.x-m.x,b.z-m.z)>.45||b.y<m.y||b.y>m.y+1.85*m.s)continue;m.tk=4;if(MEN[m.id]&&!(m.au>performance.now())){m.au=performance.now()+6000;this.g.say(m.n,pick(['Hei! Cine aruncă?','Au! Bună ochire, dar nu în mine!','Lasă că mă încălzesc și eu la mână!']));this.note('bulgar',m.id)}return true}return false}
  pins(){const s=this.st;return s.f.map((k,i)=>[k,i]).filter(([,i])=>!s.ok[i]).map(([k])=>{const m=this.man(FAV[k].a);return m&&!m.hide&&!this.busy(m)?{n:'Rugămintea zilei: '+this.nm(FAV[k].a),x:m.x,z:m.z}:null}).filter(Boolean)}
  /* small dots that two of the presents bring to the little map */
  dots(dot){const{P}=this.g;if(this.has('elisabeta'))for(const b of this.L.bb)if(!this.L.got.has(b.i)&&H(b.x-P.x,b.z-P.z)<220)dot(b.x,b.z,'#ffd23f',5);if(this.has('otto'))for(const p of PLACES)if(!this.g.seen().has(p.id))dot(p.x,p.z,'#ffffff',5)}
  step(dt){if(!this.on)this.start();const s=this.st,A=this.A,g=this.g,P=g.P,h=A.x.hour();if(this.lh!==null&&h<this.lh-1)this.nextDay();this.lh=h;this.heel(dt);
    const free=!A.pv.film&&!A.lu.film&&!A.sing&&!this.L.down&&!this.L.race&&!P.game&&$('carte').hidden&&$('tablou').hidden&&!A.tb.on;if(s.fz!==s.zi&&!A.cur?.fav){this.roll();this.save()}if((this.tk=(this.tk||0)+dt)>60){this.tk=0;this.save()}
    if(s.gifts.length&&free&&(!A.cur||A.cur.err)&&(this.gt=(this.gt??2)-dt)<0)this.present();
    /* the morning news */
    if(s.told!==s.zi&&free&&!A.cur&&!A.gd&&!A.wantG&&h>6&&(this.say-=dt)<0){s.told=s.zi;this.save();const d=this.day;if(d[3]!==null){g.snowTo(d[3]);s.wx=1}else if(s.wx){g.snowTo(.35);s.wx=0}const w=[...new Set(this.pins().map(p=>p.n.split(': ')[1]))];g.toast('Ziua '+s.zi+': '+d[0],d[1]+(w.length?' Te caută: '+w.join(', ').replace(/, ([^,]*)$/,' și $1')+'.':''),8)}
    if((this.cd-=dt)>0)return;this.cd=.2;
    const kid=this.man('ionut');if(kid&&A.pv.st.pas>3&&!kid.fol)kid.hide=0;
    for(const m of A.men){if(!MEN[m.id])continue;const d=H(m.x-P.x,m.z-P.z);if(m.away&&!m.fol){const q=this.home.get(m);if(d>30&&this.busy(m)||d>75&&H(q[0]-P.x,q[1]-P.z)>60){[m.x,m.z,m.r0]=q;m.y=g.W.ground(m.x,m.z);m.away=0}}
      if(P.car&&d<2.2&&Math.abs(P.car.vf)>3.5&&!m.hide&&!(m.au>performance.now())){m.au=performance.now()+20000;m.tk=4;g.say(m.n,pick(['Hei! Ușor cu mașina!','Uită-te pe unde mergi!','Vai de mine, era să mă lovești!']));this.note('masina',m.id)}
      if(free&&!m.hide&&!m.fol&&d<4.4&&(s.m[m.id]?.z!==s.zi)&&!P.car&&!P.heli&&!P.room&&!P.sled&&!P.train&&!A.ask&&!A.gd&&(!A.cur||A.cur.err)&&!this.busy(m)&&!$('say').classList.contains('on')){this.greet(m);this.cd=1.5;break}}}
  /* the page in the phone */
  page(){const s=this.st,A=this.A,L=this.L,P=this.g.P,d=this.day,R=[['Ziua '+s.zi+': '+d[0],d[1]]];const go=m=>()=>{L.phone(false);A.end(true);L.goto(m.x,m.z,m.n)};s.f.forEach((k,i)=>{const f=FAV[k],m=this.man(f.a);if(this.busy(m)&&!s.ok[i])return;R.push([this.nm(f.a)+' te roagă ceva',s.ok[i]?'Gata pe azi':A.cur?.fav===k?'În lucru':f.k==='d'?'Are ceva de trimis':f.k==='c'?'A pierdut ceva':'Vrea companie la drum',s.ok[i]||A.cur?.fav===k?undefined:go(m)])});
    if(this.has('azor'))R.push(['Azor',this.dg?'E cu tine. Atinge ca să-l trimiți acasă':'Fluieră după el',()=>{this.azor(!this.dg);L.phone(false)}]);
    for(const id in MEN){const m=this.man(id);if(!m||!this.known(id))continue;const p=this.p(id),r=rank(p),x=H(m.x-P.x,m.z-P.z);R.push([this.nm(id),RANK[r][1]+(p>=FULL?'. '+MEN[id].g[0]+'. '+MEN[id].g[2]:' · '+p+' din '+FULL+' · '+(x>950?(x/1000).toFixed(1).replace('.',',')+' km':Math.round(x/10)*10+' m')),go(m)])}L.list('Oameni',R)}
  get full(){return Object.keys(MEN).filter(id=>this.has(id)).length}
}

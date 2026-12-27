import * as THREE from 'three';
import {GB,col,clamp} from './util.js';
import {Room} from './rooms.js';
import {tex,quads} from './church.js';
/* The dining room of Hanul Greweln, and an evening as its waiter: take the orders, keep them in mind, carry them to the right table before the guests lose patience.
   The inn is real; no photograph of its inside was used, so the room, the people in it and the menu are invented. */
const PI=Math.PI,L0=[-398.5,-1845.6],R0=[-410.4,-1881.1],DOOR=18.7;
const C={wall:col('#d8ccb2'),beam:col('#3a2417'),wood:col('#7a4a28'),pale:col('#a87a48'),floor:col('#6e4a30'),stone:col('#8c8579'),black:col('#17171a'),brass:col('#b58a42'),red:col('#a3281f'),green:col('#1f5a34'),fir:col('#245a32'),lamp:col('#ffcf8a'),fire:col('#ff7a22'),ember:col('#ffb648'),plate:col('#e6e1d6'),clay:col('#8e4a2a'),steel:col('#a9adb2'),glass:col('#66797a'),day:col('#9fb6bd')};
/* what the kitchen cooks: name on the card, and how a guest asks for it */
export const MENU=[{n:'Ciorbă de burtă',a:'o ciorbă de burtă'},{n:'Sarmale cu mămăligă',a:'niște sarmale cu mămăligă'},{n:'Tochitură',a:'o tochitură'},{n:'Papanași',a:'papanași cu afine'},{n:'Vin fiert',a:'un vin fiert'},{n:'Ceai de cătină',a:'un ceai de cătină'}];
const RANK=[['Ucenic',0,2,2,1],['Ospătar',12,3,3,1.15],['Șef de sală',40,3,4,1.3]];/* name, dishes served so far, places on the tray, tables that call at once, tips */
const TABLES=[[-4.7,3.1,2],[-4.7,6.9,1],[-4.7,10.6,1],[4.7,3.1,1],[4.7,6.9,2],[4.7,10.6,1]];
const GUESTS=[['Domnul Mircea','#4a4438','#3a332c','#2f3b52',[0,0,0,0],'Am venit pe jos din oraș, prin pădure. Merit o ciorbă!'],['Un drumeț','#2f5a4a','#23262e','#d9a13a',[0,0,0,0],'Mașina o las aici. La munte se urcă pe jos.'],['O profesoară','#6b3d6e','#2b2622','#e9e2d2',[0,0,1,0],'Miroase a lemn ars și a scorțișoară. Așa miroase iarna.'],
  ['Un pădurar','#3a4a2c','#2a2a22','#6a7a4a',[0,0,0,0],'Azi-noapte a trecut o căprioară pe lângă gard.'],['Doamna Rodica','#7a2f38','#2e2a30','#e2dccb',[0,0,1,0],'Eu vin de douăzeci de ani la aceeași masă.'],['Un student','#2d3a4c','#1c2430','#c23a2e',[0,0,0,0],'Am zis că beau doar un ceai. Am zis eu multe.']];
const MATES=[['Soția domnului Mircea','#5a2a4a','#2b2622','#d9c9a4',[0,0,1,0],'El vorbește de ciorbă de când am plecat de acasă.'],['Domnul Sorin','#574738','#3a332c','#2f4f6e',[0,0,0,0],'Rodica alege și pentru mine. E mai simplu.']];
/* one dish, standing at the origin of the builder */
function dish(b,k){const S=s=>{b.slot=s};
  const plate=(r,c=C.plate)=>{S(6);b.lathe([[.001,.004],[r*.6,.006],[r,.022],[r,.028],[r*.6,.014],[.001,.012]],18,c)};
  const bowl=(c,l)=>{S(6);b.lathe([[.045,0],[.05,.012],[.085,.05],[.095,.085],[.087,.085],[.078,.05]],16,c);b.lathe([[.084,.072],[.001,.076]],16,l)};
  const cup=(c,l,glass)=>{S(glass?3:6);b.lathe([[.032,0],[.036,.01],[.042,.10],[.038,.10]],12,c);S(6);b.lathe([[.038,.082],[.001,.084]],12,l);b.tube([.04,.075,0],[.066,.06,0],.006,.006,5,c);b.tube([.066,.06,0],[.04,.025,0],.006,.006,5,c)};
  if(k===0){plate(.13);bowl(C.clay,col('#e0c27c'));S(6);b.ball(.02,.08,.01,.02,.006,.014,col('#f3ead2'),8,5);b.ball(-.03,.08,-.02,.012,.005,.009,col('#c23a2e'),6,4)}
  if(k===1){plate(.15);S(6);for(const[x,z,r]of[[-.05,-.03,.3],[-.02,.04,.1],[-.09,.02,.5]]){b.at(x,.035,z,r);b.ball(0,0,0,.05,.022,.022,col('#7d7a34'),10,6);b.pop()}b.ball(.07,.03,0,.05,.035,.055,col('#e2b23a'),12,7);b.ball(.07,.068,0,.02,.008,.02,col('#f3ead2'),8,5)}
  if(k===2){plate(.15);S(6);for(let i=0;i<7;i++)b.ball(-.05+Math.sin(i*2.4)*.045,.035,Math.cos(i*2.4)*.05,.022,.016,.02,col(i%2?'#6e2f1c':'#8a3f22'),8,5);b.ball(.07,.03,.02,.045,.03,.045,col('#e2b23a'),12,7);b.ball(.05,.05,-.06,.03,.01,.028,col('#f1efe6'),10,5);b.ball(.05,.058,-.06,.012,.008,.012,col('#eba52a'),8,5)}
  if(k===3){plate(.14);S(6);for(const s of[-1,1]){b.ball(s*.055,.04,0,.045,.026,.045,col('#b8722c'),12,7);b.ball(s*.055,.068,0,.03,.014,.03,col('#f4efe4'),10,5);b.ball(s*.055,.084,0,.02,.01,.02,col('#4a2150'),8,5)}}
  if(k===4)cup(C.glass,col('#6a1524'),1);if(k===5){plate(.08);cup(C.plate,col('#c07a1a'))}}
const plural=(n,a,b)=>n===1?'un '+a:n+(n%100>19||n&&n%100===0?' de ':' ')+b,lei=n=>n+(n%100>19||n&&n%100===0?' de':'')+' lei',ms=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
export function hanRoom(rooms,B){const o=B.find(q=>q.k==='greweln');if(!o)return;const api=rooms.api,l=Math.hypot(R0[0]-L0[0],R0[1]-L0[1]),dx=(R0[0]-L0[0])/l,dz=(R0[1]-L0[1])/l,ox=-dz,oz=dx,W=16,D=16.3,H=3.5,CZ=13.55;
  const at=(u,v)=>[L0[0]+dx*u+ox*v,L0[1]+dz*u+oz*v],f=at(DOOR,4);
  const tip=(e)=>'Vorbește cu doamna Ana, lângă ușă, ca să fii ospătar pentru o seară. '+e+' la tejghea mănânci ceva cald.';
  const R=new Room({id:'han',door:0,n:'Hanul Greweln',tip:tip('Cu E'),tipT:tip('Cu butonul de acțiune'),ox:f[0],oz:f[1],oy:o.b+.55,ry:Math.atan2(-ox,-oz),w:W,d:D,h:H,dx:0,amb:[.20,.155,.105],cam:3.2});R.dw=R.Wd(0,-1.9);rooms.list.push(R);
  const FL=[W/2*-1+1.2,.9,8.75,[1,.52,.2],0,7];R.lights=[FL,[-4.7,2.3,3.1,[1,.76,.45],0,3.4],[4.7,2.3,3.1,[1,.76,.45],0,3.4],[-4.7,2.3,10.6,[1,.76,.45],0,3.4],[4.7,2.3,10.6,[1,.76,.45],0,3.4],[0,2.9,6.9,[1,.80,.52],0,4.5],[0,2.7,14.6,[1,.88,.7],0,6],[0,2,1.2,[.84,.93,1],1,7]];
  const M=[];/* dishes ready to be drawn anywhere */
  const T=TABLES.map(([x,z,n],i)=>({i,x,z,n,st:0,w:0,W:1,need:[],cd:0,g:GUESTS[i]}));
  const folk=[{n:'Doamna Ana',x:1.75,z:1.7,ry:PI-.5,pose:0,seed:.61,u:.3,look:['#7d2f2a','#23262e','#e9e2d2',[0,0,1,0]]},{n:'Bucătarul',x:.6,z:15.1,ry:PI,pose:0,seed:.42,u:.7,look:['#d8d6cf','#2a2a2e','#d8d6cf',[0,0,0,0]]}];
  T.forEach((t,i)=>{const s=Math.sign(t.x);t.f={n:t.g[0],x:t.x+s*1.08,z:t.z,up:0,ry:-s*PI/2,pose:2,seed:.13+i*.14,u:(i*.37+.2)%1,look:t.g.slice(1,5),say:[t.g[5],'Aici se mănâncă bine. Întreabă la tejghea.']};folk.push(t.f)});
  [0,4].forEach((k,i)=>{const t=T[k],s=Math.sign(t.x),m=MATES[i];folk.push(t.m={n:m[0],x:t.x-s*1.08,z:t.z,up:0,ry:s*PI/2,pose:2,seed:.27+i*.4,u:.45+i*.2,look:m.slice(1,5),say:[m[5]]})});R.folk=folk;
  for(const t of T){R.solid.push([t.x-.74,t.z-.42,t.x+.74,t.z+.42]);R.posts.push([t.x-1.12,t.z,.24],[t.x+1.12,t.z,.24])}
  R.solid.push([-5.9,CZ-.3,5.9,CZ+.35],[-W/2,7.75,-W/2+1.0,9.75,2.2],[-W/2,CZ-.3,-5.9,D,3],[5.9,CZ-.3,W/2,D,3]);R.posts.push([6.9,1.2,.62],[1.75,1.7,.25]);
  const cx=i=>-4.6+i*1.84;
  R.build=()=>{const b=new GB(),S=s=>{b.slot=s;return b},w=W/2;
    const face=(P,c)=>b.poly(P,c);
    S(10);face([[-w,0,D],[w,0,D],[w,0,0],[-w,0,0]],C.floor);S(14);face([[-w,H,0],[w,H,0],[w,H,D],[-w,H,D]],C.wall);
    face([[-w,0,0],[w,0,0],[w,H,0],[-w,H,0]],C.wall);face([[w,0,D],[-w,0,D],[-w,H,D],[w,H,D]],C.wall);face([[-w,0,D],[-w,0,0],[-w,H,0],[-w,H,D]],C.wall);face([[w,0,0],[w,0,D],[w,H,D],[w,H,0]],C.wall);
    /* timber: beams under the ceiling, posts and braces in the walls, a boarded lower part */
    S(1);for(let i=0;i<7;i++)b.box(0,H-.26,1.3+i*2.3,W,.26,.2,C.beam);for(const x of[-2.6,2.6])b.box(x,H-.46,D/2,.24,.22,D,C.beam);
    for(const s of[-1,1]){const x=s*(w-.05);for(const z of[.1,3.6,7.2,9.95,13.1,D-.1])if(!(s<0&&z>7.6&&z<9.9))b.box(x,0,z,.12,H,.2,C.beam);b.box(x,1.0,D/2,.1,.12,D,C.beam);b.box(x,H-.5,D/2,.1,.16,D,C.beam);for(const z of[1.85,5.4,11.5])if(s>0||z<11.6)b.box(x+s*.02,0,z,.06,1.0,3.3,C.pale)}
    for(const z of[.05,D-.05]){for(const x of[-w+.1,-4.6,-1.35,1.35,4.6,w-.1])b.box(x,0,z,.2,H,.12,C.beam);b.box(0,H-.5,z,W,.16,.1,C.beam)}for(const x of[-6.3,-3,3,6.3])b.box(x,0,.05,3.1,.95,.06,C.pale);
    /* the door, windows with small panes */
    S(1);b.box(0,0,.1,2.3,2.5,.12,C.beam);b.box(0,.02,.17,1.95,2.3,.06,C.wood);S(17);for(const s of[-1,1])b.box(s*.49,1.05,.21,.62,.95,.02,C.day);S(4);b.box(.1,1.0,.24,.05,.18,.05,C.brass);
    const wn=(x,z,r)=>{b.at(x,0,z,r);S(17);b.box(0,1.15,.02,1.5,1.25,.03,C.day);S(1);b.box(0,1.05,.06,1.75,.1,.16,C.wood);b.box(0,2.4,.05,1.75,.12,.12,C.wood);for(const u of[-.82,0,.82])b.box(u,1.1,.05,u?.12:.07,1.35,.1,C.wood);b.box(0,1.76,.05,1.6,.05,.08,C.wood);for(const s of[-1,1]){S(5);b.box(s*.7,1.2,.13,.3,1.2,.03,C.red)}S(6);b.box(0,2.42,.16,1.9,.05,.06,C.fir);for(let i=0;i<13;i++)b.ball(-.9+i*.15,2.42-.05*Math.sin(PI*i/12),.18,.09,.06,.06,C.fir,6,4);S(11);for(let i=0;i<7;i++)b.ball(-.8+i*.27,2.36,.23,.022,.022,.022,[[1,.2,.1],[1,.7,.1],[.2,.5,1]][i%3],6,4);b.pop()};
    for(const x of[-6.3,-3,3,6.3])wn(x,.02,0);wn(w-.03,5.4,-PI/2);wn(w-.03,11.5,-PI/2);wn(-w+.03,5.4,PI/2);wn(-w+.03,11.5,PI/2);
    /* tables with checked cloths, chairs, candles, lamps above */
    const chair=(x,z,r)=>{b.at(x,0,z,r);S(1);for(const u of[-.19,.19])for(const v of[-.18,.18])b.box(u,0,v,.045,.44,.045,C.beam);b.box(0,.43,0,.46,.04,.45,C.wood);for(const u of[-.19,.19])b.box(u,.46,-.2,.045,.55,.04,C.beam);b.box(0,.72,-.2,.42,.28,.025,C.wood);b.pop()};
    for(const t of T){b.at(t.x,0,t.z);S(1);b.box(0,.70,0,1.46,.045,.82,C.wood);for(const u of[-.6,.6])for(const v of[-.3,.3])b.box(u,0,v,.08,.7,.08,C.beam);S(5);b.at(0,.748,0,0);b.box(0,0,0,.95,.006,.84,t.i%2?C.green:C.red);b.pop();for(const s of[-1,1])b.box(0,.58,s*.421,.95,.17,.005,t.i%2?C.green:C.red);S(6);b.lathe([[.04,.755],[.045,.765],[.02,.775],[.018,.84],[.001,.845]],10,C.plate);S(7);b.ball(0,.862,0,.008,.018,.008,C.ember,6,5);
      S(4);b.tube([0,H-.05,0],[0,2.35,0],.008,.008,5,C.black);b.lathe([[.24,2.1],[.2,2.2],[.06,2.34],[.02,2.37]],16,C.black);S(7);b.ball(0,2.12,0,.06,.06,.06,C.lamp,10,8);b.pop();chair(t.x-1.12,t.z,PI/2);chair(t.x+1.12,t.z,-PI/2)}
    /* a woven runner from the door to the counter, another by the fire */
    S(6);const RG=['#4e1a18','#1a1614','#8a6c34','#4e1a18','#a89c84','#22362c'].map(col);for(let i=0;i<115;i++)b.box(0,.004,1.0+i*.096,1.6,.012,.096,RG[[0,0,0,1,2,1,0,0,0,0,4,5,5,4,0,0,1,4,1,0][i%20]]);for(let i=0;i<9;i++)b.box(-w+1.35+i*.1,.004,8.75,.1,.012,2.1,RG[[0,1,2,4,5,4,2,1,0][i]]);
    /* the fireplace */
    b.at(-w,0,8.75);S(12);b.box(.45,0,-.82,.9,1.25,.36,C.stone);b.box(.45,0,.82,.9,1.25,.36,C.stone);b.box(.5,-.05,0,1.0,.17,2.0,C.stone);b.box(.38,1.55,0,.76,H-1.55,1.5,C.stone);S(6);b.box(.04,.1,0,.06,1.3,1.3,C.black);S(1);b.box(.5,1.25,0,1.08,.3,2.15,C.beam);S(10);for(const[x,z,r,y]of[[.45,-.1,.25,.17],[.42,.12,-.3,.17],[.45,.02,.05,.28]]){b.at(x,y,z,r);b.tube([0,0,-.4],[0,0,.4],.07,.06,8,C.beam);b.pop()}
    S(4);for(const z of[-.5,0,.5])b.box(.93,.12,z,.02,.42,.02,C.black);b.box(.93,.5,0,.03,.03,1.1,C.black);S(6);for(let i=0;i<5;i++){const z=-.8+i*.4;b.at(.75,1.55,z);b.lathe(i%2?[[.06,0],[.07,.08],[.04,.16],[.045,.2]]:[[.05,0],[.09,.1],[.03,.2],[.035,.23]],12,i%2?C.clay:C.green);b.pop()}b.pop();
    for(let i=0;i<11;i++){S(10);b.tube([-w+.2,.09+(i/4|0)*.13,10.25+(i%4)*.13],[-w+.75,.09+(i/4|0)*.13,10.25+(i%4)*.13],.062,.058,8,C.beam)}
    /* the counter: six places, one for each dish; the kitchen behind it */
    S(1);b.box(0,0,CZ+.05,11.8,.98,.5,C.wood);b.box(0,.98,CZ,11.9,.06,.72,C.pale);for(let i=0;i<=6;i++)b.box(-5.52+i*1.84,0,CZ-.21,.08,.98,.04,C.beam);for(const s of[-1,1]){S(14);b.box(s*6.95,0,CZ+.05,2.1,H,.2,C.wall);S(1);b.box(s*5.92,0,CZ+.02,.18,H,.3,C.beam)}b.box(0,2.55,CZ+.05,11.8,.2,.26,C.beam);S(14);b.box(0,2.72,CZ+.05,11.8,H-2.72,.2,C.wall);
    for(let i=0;i<6;i++){for(const u of[-.5,.5]){b.at(cx(i)+u,1.04,CZ+.1);dish(b,i);b.pop()}}
    S(18);b.box(0,0,D-.06,11.6,2.1,.04,C.plate);S(4);b.box(-3.6,0,D-.45,2.2,.9,.75,C.steel);b.box(3.4,0,D-.45,3.2,.9,.75,C.steel);b.box(-3.6,1.95,D-.5,2.4,.35,.85,C.steel);b.tube([-3.6,2.3,D-.5],[-3.6,H,D-.5],.18,.18,10,C.steel);S(6);for(const[x,r]of[[-4.1,.2],[-3.2,.24]]){b.at(x,.9,D-.45);b.lathe([[r,0],[r,.26],[r*.9,.26],[r*.9,.22],[.001,.22]],16,C.clay);b.pop()}S(1);b.box(.6,1.5,D-.18,3,.05,.28,C.wood);b.box(.6,1.95,D-.18,3,.05,.28,C.wood);S(6);for(let i=0;i<9;i++){b.at(-.7+i*.33,i%2?1.55:2.0,D-.18);b.lathe([[.06,0],[.09,.07],[.08,.07],[.05,.01]],12,[C.plate,C.clay,C.green][i%3]);b.pop()}
    /* a fir by the wall, a coat stand by the door, a painted cupboard */
    b.at(6.9,0,1.2);S(6);b.lathe([[.2,0],[.24,.3],[.21,.3],[.001,.28]],12,C.red);b.lathe([[.05,.2],[.04,.6]],6,C.beam);for(let k=0;k<9;k++)b.lathe([[.68-.068*k,.5+k*.25],[.05,.95+k*.25]],13,k%2?C.fir:C.green,false);S(11);for(let i=0;i<48;i++){const y=.6+i*.045,r=(2.95-y)*.27;b.ball(Math.sin(i*2.4)*r,y,Math.cos(i*2.4)*r,.022,.022,.022,[[1,.2,.1],[1,.7,.1],[.2,.5,1]][i%3],7,5)}S(13);b.ball(0,3.0,0,.07,.1,.04,C.brass,6,4);b.pop();
    b.at(-1.75,0,.55);S(1);b.tube([0,0,0],[0,1.85,0],.03,.025,8,C.beam);b.box(0,0,0,.45,.05,.45,C.beam);S(6);for(const[a,c]of[[.3,'#2d3a4c'],[2.4,'#574738'],[4.4,'#6b3d6e']])b.limb([[.85,.10,.13,Math.sin(a)*.13,Math.cos(a)*.13],[1.3,.09,.12,Math.sin(a)*.12,Math.cos(a)*.12],[1.68,.03,.04,Math.sin(a)*.06,Math.cos(a)*.06]],10,8,col(c));b.pop();
    /* chandelier: a cart wheel */
    b.at(0,2.72,6.9);S(1);for(let i=0;i<20;i++){const a=i/20*2*PI,c=(i+1)/20*2*PI;b.tube([Math.sin(a)*.9,0,Math.cos(a)*.9],[Math.sin(c)*.9,0,Math.cos(c)*.9],.045,.045,6,C.beam)}for(let i=0;i<4;i++){const a=i/4*PI;b.tube([-Math.sin(a)*.9,0,-Math.cos(a)*.9],[Math.sin(a)*.9,0,Math.cos(a)*.9],.03,.03,6,C.wood)}for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;S(6);b.box(Math.sin(a)*.9,.04,Math.cos(a)*.9,.05,.1,.05,C.plate);S(7);b.ball(Math.sin(a)*.9,.18,Math.cos(a)*.9,.03,.05,.03,C.lamp,8,6)}S(4);b.tube([0,0,0],[0,.75,0],.015,.015,6,C.black);b.pop();
    const mesh=new THREE.Mesh(b.geo('aS'),rooms.mat);mesh.receiveShadow=true;R.g.add(mesh);
    /* flames: a few tongues that breathe */
    {const q=new GB();q.slot=7;for(const[z,h,r]of[[-.24,.34,.08],[-.08,.52,.1],[.1,.44,.09],[.26,.3,.07]])q.lathe([[r*.7,0],[r,h*.25],[r*.55,h*.65],[.002,h]],8,z*h>0?C.ember:C.fire);const g=q.geo('aS');R.flame=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(g,rooms.mat);m.position.set(-w+.45,.3,8.75-.28+i*.28);R.g.add(m);R.flame.push(m)}}
    /* name cards on the counter and the board over it */
    const card=tex(512,6*80,(x,w,h)=>{for(let i=0;i<6;i++){x.fillStyle='#efe6d0';x.fillRect(0,i*80,w,80);x.strokeStyle='#8a5a30';x.lineWidth=6;x.strokeRect(4,i*80+4,w-8,72);x.fillStyle='#2a1c12';x.font='600 42px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(MENU[i].n,w/2,i*80+42)}});R.g.add(quads(MENU.map((_,i)=>({x:cx(i),y:.74,z:CZ-.235,ry:PI,w:1.45,h:.227,a:[0,1-(i+1)/6,1,1-i/6]})),card,{dim:1}));
    R.g.add(quads([{x:0,y:3.05,z:CZ-.07,ry:PI,w:5,h:.55}],tex(1024,112,(x,w,h)=>{x.fillStyle='#3a2417';x.fillRect(0,0,w,h);x.fillStyle='#efdcb0';x.font='600 66px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Hanul Greweln',w/2,h/2+4)}),{dim:1}));
    for(let k=0;k<6;k++){const q=new GB();dish(q,k);M[k]=q.geo('aS')}
    {const q=new GB();q.slot=1;q.lathe([[.001,0],[.23,0],[.25,.03],[.235,.03],[.22,.012],[.001,.012]],22,C.wood);R.tray=new THREE.Group();R.tray.add(new THREE.Mesh(q.geo('aS'),rooms.mat));R.tm=[0,1,2].map(i=>{const m=new THREE.Mesh(M[0],rooms.mat);const a=i*2.094;m.position.set(Math.sin(a)*.1,.014,Math.cos(a)*.1);m.scale.setScalar(.82);m.visible=false;R.tray.add(m);return m});R.tray.visible=false;R.g.add(R.tray)}
    for(const t of T){t.d=[0,1].map(i=>{const m=new THREE.Mesh(M[0],rooms.mat);m.visible=false;m.position.set(t.x+Math.sign(t.x)*(i?-.42:.42),.755,t.z);R.g.add(m);return m});t.c=document.createElement('canvas');t.c.width=t.c.height=128;t.tx=new THREE.CanvasTexture(t.c);t.tx.colorSpace=THREE.SRGBColorSpace;t.s=new THREE.Sprite(new THREE.SpriteMaterial({map:t.tx,transparent:true,depthWrite:false,fog:false,toneMapped:false}));t.s.scale.setScalar(.46);t.s.position.set(t.x+Math.sign(t.x)*.75,1.78,t.z);t.s.visible=false;R.g.add(t.s)}};
  /* the sign over a table: a ring that empties with the patience, a bell sign or three dots */
  const mark=t=>{const x=t.c.getContext('2d'),k=clamp(t.w/t.W,0,1);x.clearRect(0,0,128,128);x.beginPath();x.arc(64,64,56,0,7);x.fillStyle='rgba(20,16,12,.82)';x.fill();x.lineWidth=11;x.strokeStyle=k>.5?'#7fc26a':k>.25?'#f0b03a':'#e2533a';x.beginPath();x.arc(64,64,49,-PI/2,-PI/2+2*PI*k);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 62px sans-serif';if(t.st===1)x.fillText('!',64,68);else for(let i=0;i<3;i++){x.beginPath();x.arc(42+i*22,64,7,0,7);x.fill()}t.tx.needsUpdate=true};
  const st=()=>api.store.get('han',{s:0,b:0}),rank=()=>{const s=st().s;let r=0;RANK.forEach((q,i)=>{if(s>=q[1])r=i});return r};
  const J=R.J={c:null,tray:[],rk:0};
  const draw=()=>{if(!R.tm)return;R.tm.forEach((m,i)=>{const k=J.tray[i];m.visible=k!==undefined;if(m.visible)m.geometry=M[k]})};
  const clear=()=>{J.c=null;J.tray=[];R.sp=undefined;R.carry=0;if(R.tray)R.tray.visible=false;for(const t of T){t.st=0;t.need=[];if(t.s){t.s.visible=false;for(const m of t.d)m.visible=false}}draw()};
  const ask=t=>{const a=t.need.map(k=>MENU[k].a);return a.length>1?a[0]+' și '+a[1]:a[0]};
  /* however the evening ends, by the door, by the stop button or by a fall, what was earned is paid */
  const off=()=>{const c=J.c,A=api.acts(),n=J.lei;if(c&&!c.paid&&J.ok){c.paid=1;tally();const[k]=A.reward('han',n,'Ospătar la han');A.add('han');setTimeout(()=>api.toast('Ai plecat din tură','Ai servit '+plural(J.ok,'fel','feluri')+' și ai primit '+lei(k)+'.',5),0)}clear()};
  const tally=()=>{const s=st();s.s+=J.ok;s.b=Math.max(s.b,J.lei);api.store.set('han',s);return s};
  const start=()=>{const A=api.acts();if(!A)return;const r=J.rk=rank(),q=RANK[r];clear();J.lei=0;J.ok=0;J.lost=0;J.sp=1.2;
    const c=A.begin({id:'han',n:'Ospătar la han',T:150,off,status:()=>(J.tray.length?'Tava: '+J.tray.map(k=>MENU[k].n.split(' ')[0].toLowerCase()).join(', '):'Tava e goală')+' · '+lei(J.lei)+' · '+ms(c.T),step:dt=>{if(api.room()!==R){A.end(true);return}c.T-=dt;if(c.T<=0){finish(c);return}serve(dt)}});J.c=c;R.sp=3.3;R.carry=1;R.tray.visible=true;
    api.toast(q[0]+' la han','Ia comanda de la masa cu semnul exclamării, apoi du felurile de la tejghea. Pe tavă încap '+q[2]+'.'+(A.again('han')?' Azi ai mai lucrat, deci plata e mai mică.':''),7)};
  const finish=c=>{const A=api.acts(),r0=rank(),rec=J.lei>st().b,s=tally();c.paid=1;const r1=rank(),nx=RANK[r1+1];const up=r1>r0?' De acum ești '+RANK[r1][0].toLowerCase()+'!':nx?' Până la '+nx[0].toLowerCase()+' mai ai '+(nx[1]-s.s)+'.':'';folk[0].talk=5;
    api.say('Doamna Ana',J.ok?r1>r0?'M-ai convins. Bun venit în echipă!':J.lost?'Bine lucrat! Unii au plecat flămânzi, dar data viitoare îi prinzi și pe ei.':'Toți sunt mulțumiți. Mai vino!':'Nu-i nimic, toți am început așa.');
    A.done(c,'han',J.lei,'Ospătar la han',rec&&J.ok?'Record nou la han':'Tura s-a terminat','Ai servit '+plural(J.ok,'fel','feluri')+'.'+up)};
  const serve=dt=>{const q=RANK[J.rk];J.sp-=dt;const on=T.filter(t=>t.st===1||t.st===2).length;if(J.sp<0&&on<q[3]){const F=T.filter(t=>!t.st&&t.cd<=0);if(F.length){const t=F[Math.random()*F.length|0];t.st=1;t.W=t.w=38-J.rk*3;t.f.talk=2;t.k=0;rooms.snd.hit();J.sp=on?7-J.rk:3}}
    for(const t of T){t.cd=Math.max(0,t.cd-dt);if(!t.st){t.s.visible=false;continue}t.w-=dt;if(t.st===3){t.s.visible=false;if(t.w<0){t.st=0;t.cd=5;for(const m of t.d)m.visible=false}continue}
      if(t.w<0){t.st=0;t.cd=14;t.need=[];J.lost++;for(const m of t.d)m.visible=false;t.s.visible=false;t.f.talk=4;api.say(t.g[0],'Am așteptat destul. Lasă, nu mai vreau nimic.');rooms.snd.burst(220,.8,.2,.25,'lowpass');continue}
      t.s.visible=true;t.k-=dt;if(t.k<=0){t.k=.25;mark(t)}t.s.position.y=1.78+(t.st===1?.05*Math.abs(Math.sin(t.w*4)):0)}};
  R.target=P=>{const[x,z]=R.L(P.x,P.z);let q=null,bd=9;const t=(a,c,r,o)=>{const d=Math.hypot(x-a,z-c);if(d<r&&d<bd){bd=d;q=o}},on=!!J.c;t(0,.3,1.4,{out:1,n:'Ieși din han'});{const an=on?J.c.T<138&&{stop:1,b:'Termină',n:'Termină tura mai devreme'}:{job:1,b:'Lucrează',n:'Lucrează ca ospătar o seară'};if(an)t(folk[0].x,folk[0].z,1.8,an)}
    if(on){for(const m of T){const d=Math.max(0,Math.hypot(Math.max(0,Math.abs(x-m.x)-.74),Math.max(0,Math.abs(z-m.z)-.42)));if(d>1.15||d>=bd||m.st<1||m.st>2)continue;bd=d;q=m.st===1?{ord:m,n:'Ia comanda: '+m.g[0]}:J.tray.length?{put:m,n:'Servește masa: '+m.g[0]}:{rep:m,b:'Întreabă',n:'Mai întreabă o dată: '+m.g[0]}}
      if(z>CZ-1.5&&Math.abs(x)<5.9){const i=clamp(Math.round((x+4.6)/1.84),0,5);q=J.tray.includes(i)?{back:i,b:'Înapoi',n:'Pune înapoi: '+MENU[i].n}:J.tray.length>=RANK[J.rk][2]?{drop:1,b:'Golește',n:'Tava e plină. Pune totul înapoi'}:{take:i,n:'Ia: '+MENU[i].n}}}
    else{for(const f of folk)if(f.say)t(f.x,f.z,1.7,{who:f,n:'Vorbește: '+f.n});if(z>CZ-1.4&&Math.abs(x)<5.9){const i=clamp(Math.round((x+4.6)/1.84),0,5);q={eat:i,n:'Mănâncă: '+MENU[i].n+', 15 lei'}}}return q};
  R.use=(t,P)=>{const s=rooms.snd;if(t.who){const q=t.who;q.i=((q.i??-1)+1)%q.say.length;q.talk=5;api.say(q.n,q.say[q.i])}
    else if(t.job){folk[0].talk=5;const r=rank(),n=st();api.say('Doamna Ana',n.s?['Iar ai venit? Bine, că am sala plină!','Ospătarul meu preferat! Hai, că te așteaptă.','Șefule, sala e a ta!'][r]:'Mi-a plecat ospătarul în concediu și am sala plină. Mă ajuți în seara asta? Bacșișul e al tău.');start()}
    else if(t.stop)finish(J.c);
    else if(t.ord){const m=t.ord,n=m.n>1&&J.rk>0||m.n>1&&J.ok>4?2:1;m.need=[];m.tip=0;while(m.need.length<n){const k=Math.random()*6|0;if(!m.need.includes(k))m.need.push(k)}m.tot=n;m.st=2;m.W=m.w=(n>1?52:44)-J.rk*3;m.k=0;m.f.talk=4;api.say(m.g[0],['Eu aș vrea ','Pentru mine ','Aș dori '][Math.random()*3|0]+ask(m)+', te rog.');s.chime()}
    else if(t.rep){const m=t.rep;m.w=Math.max(4,m.w-5);m.f.talk=4;api.say(m.g[0],'Am spus: '+ask(m)+'.')}
    else if(t.take!==undefined){J.tray.push(t.take);draw();s.burst(2400,3,.10,.09)}
    else if(t.back!==undefined){J.tray.splice(J.tray.indexOf(t.back),1);draw();s.burst(900,1,.12,.12)}
    else if(t.drop){J.tray=[];draw();s.burst(900,1,.12,.12);api.say('Bucătarul','Hotărăște-te, că se răcesc!')}
    else if(t.put){const m=t.put,i=J.tray.findIndex(k=>m.need.includes(k));if(i<0){m.w=Math.max(3,m.w-6);m.f.talk=4;api.say(m.g[0],'Nu asta am cerut. Am spus: '+ask(m)+'.');s.burst(260,.8,.16,.18,'lowpass');return}
      const k=J.tray.splice(i,1)[0],g=m.d[m.tot-m.need.length];m.need.splice(m.need.indexOf(k),1);g.geometry=M[k];g.visible=true;const v=Math.round((5+6*m.w/m.W)*RANK[J.rk][4]);J.lei+=v;m.tip=(m.tip||0)+v;J.ok++;draw();s.chime();if(!m.need.length){m.st=3;m.w=9;m.f.talk=3;api.say(m.g[0],['Mulțumesc! Arată minunat.','Repede te-ai mai mișcat! Mulțumesc.','Exact ce voiam.','Poftă bună și mie!'][Math.random()*4|0]+' Bacșiș: '+lei(m.tip)+'.');m.tip=0}else{m.w=Math.min(m.W,m.w+8);api.say(m.g[0],'Mulțumesc! Mai lipsește '+ask(m)+'.')}}
    else if(t.eat!==undefined){const A=api.acts();if(!A)return;if(!A.L.pay(15))return;A.L.hp=100;P.drunk=0;rooms.sip=2.6;folk[1].talk=4;s.gulp?.();api.say('Bucătarul','Poftă bună! Te pune pe picioare.');api.toast(MENU[t.eat].n,'Ți-a prins bine. Ești din nou în puteri.',4)}};
  R.exit=()=>{const A=api.acts();if(J.c&&A?.cur===J.c)A.end(true);else clear()};R.enter=()=>{clear()};
  let ck=0;R.step=(dt,P,time)=>{const n=.8+.2*Math.sin(time*9.1)*Math.sin(time*5.3)+.08*Math.sin(time*23);FL[5]=7*n;R.flame?.forEach((m,i)=>{m.scale.set(1+.12*Math.sin(time*8+i*2),.85+.3*Math.abs(Math.sin(time*5.1+i*1.7)),1);m.rotation.y=time*(.6+i*.3)});if((ck-=dt)<0){ck=.15+Math.random()*.9;const[x,z]=R.L(P.x,P.z),d=Math.hypot(x+7,z-8.75);rooms.snd.burst(1500+Math.random()*2600,4,.05*clamp(1.2-d/11,.1,1),.03)}
    if(R.carry&&R.tray){const[x,z]=R.L(P.x,P.z),a=P.ry-R.ry;R.tray.position.set(x+Math.sin(a)*.38,1.24+.012*Math.sin(P.ph*2)*Math.min(1,P.amp*3),z+Math.cos(a)*.38);R.tray.rotation.y=a}}}

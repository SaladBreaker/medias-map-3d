import * as THREE from 'three';
import {GB,clamp,lerp,col,angDiff} from './util.js';
import {standard} from './shade.js';
import {scatter} from './props.js';
/* The trolleybus lines of Mediaș. Stops in the order given in the timetable of the operator (T1, T2, T3),
   places of the stops from the map; the way between two stops is the shortest one along the streets.
   One contact line for each direction, on brackets from concrete poles beside the road. */
const V=[-1518.8,-154.2,'1 Decembrie'],
 /* from Gura Câmpului to the market */
 A=[V,[-1167.3,-339.5,'Clujului'],[-853.3,-566.1,'Complex Vechi'],[-586.3,-796.7,'Baznei'],[-305.2,-431.4,'Emailul']],
 /* and back */
 Z=[[-419.8,-814.3,'Baznei'],[-938.9,-814.3,'Nucului'],[-1357.1,-588.9,'Govora']],
 E1=[[606.4,-164.8,'Văsia'],[1083,-318,'Traian Vuia'],[1472.7,-471.6,'Romanelec'],[1776.3,-578.8,'Automecanica'],[2259.5,-884.2,'Fabrica de Oxigen']],
 E2=[[1815,-608.8,'Automecanica'],[1526.6,-479.2,'Brazilor'],[1147.9,-325.6,'Aurel Vlaicu'],[583.8,-143.9,'Văsia']],
 S1=[[-462.1,696,'Casa Hermann Oberth'],[-748.5,926.9,'Romgaz'],[-1152.7,1174.4,'Iacob Pisso'],[-1502.9,1401.8,'Ilarie Chendi'],[-1576.8,1881.8,'Vidraru']],
 S2=[[-1574.6,1826.7,'Milcov'],[-1388,1688.2,'Blajului'],[-1311.6,1336.6,'Iacob Pisso'],[-1147.1,1182.1,'Lidl'],[-814.1,955.1,'Romgaz'],[-578.9,816.8,'Muzeul Gazului']],
 PI=[-210.8,-33.7,'Piața Agroalimentară'],PR=[-224.6,-78.6,'Piața Agroalimentară'],G=[-129.6,388.9,'Gara'],PO=[-95.7,274.9,'Pompieri'],K0=[-2148,2062,''],K=[-2083,1978,'Kaufland'],P1=[252,379.6,'Pod CFR'],P2=[225.9,378.9,'Pod CFR'],F1=[352.1,192.5,'Școala Sportivă'],F2=[343.6,182.5,'Turnul Forkesch'];
const S3=S2.slice(3),S4=S1.slice(0,3),B1=[-344,-831,'Stadionului',7],B2=[168,-1048,'Greweln',7],B3=[757,-1111,'Vasile Pârvan',7],M=[[441,474,'Nicolae Filipescu'],[759,964,'Dealului'],[1087,1494,'Șipoțele'],[1363,1834,'Angărul de Jos'],[1332,2172,'Angărul de Sus'],[1287,2857,'Graia de Sus'],[1596,3488,'Hotar Brașoveana']].map(p=>[...p,7]);
const LINES=[
 {n:'T1',a:'Str. 1 Decembrie',b:'Str. Aurel Vlaicu',m:'Fabrica de Oxigen',w:[...A,PI,F1,...E1,...E2,F2,PR,...Z]},
 {n:'T2',a:'Str. 1 Decembrie',b:'Kaufland',m:'Kaufland',w:[...A,PI,G,P1,...S1,K0,K,...S2,P2,PO,PR,...Z]},
 {n:'T3',a:'Str. Milcov',b:'Str. Aurel Vlaicu',m:'Fabrica de Oxigen',w:[S2[0],...S2.slice(1),F1,...E1,...E2,F2,...S1]},
 /* the two lines opened in November 2025; only their ends are published, the stops between are placed at the larger side streets */
 {n:'T4',a:'Kaufland',b:'Bachmann',m:'Bachmann',r:.45,w:[K,...S3,P2,PO,PR,[-276.1,-601,'Carpați'],B1,B2,B3,[1365,-1675,'Bachmann'],B3,B2,B1,A[4],PI,G,P1,...S4,K0]},
 {n:'T5',a:'Kaufland',b:'Heleșteu',m:'Heleșteu',r:.45,w:[K,...S3,P2,G,...M,[1874,3784,'Heleșteu'],...[...M].reverse(),G,P1,...S4,K0]}];
/* the stops as the operator writes them */
const NM={'Stația Stadionului':'Stadionului','Capat Linie 1 Decembrie':'1 Decembrie','Fab. Vasia':'Văsia','Vasia':'Văsia','Stația Baznei':'Baznei','Stația Nucului':'Nucului','Carpati':'Carpați','Automecanica T':'Automecanica','Automecanica R':'Automecanica','Piata':'Piața Agroalimentară','Piata R':'Piața Agroalimentară','Turn Forkesch':'Turnul Forkesch','Scoala Sportiva':'Școala Sportivă','Pompierilor':'Pompieri','Pod CFR MOL':'Pod CFR','I. Chendi':'Ilarie Chendi','Milcov CL':'Milcov','Vidraru CL':'Vidraru','STTM CL':'Fabrica de Oxigen'};
export class Troleu{
  constructor(W,scene,T,parked){this.W=W;this.pk=parked;this.T=T;T.tro=this;this.buses=T.cars.filter(c=>c.t==='bus');this.lines=[];
    for(const L of LINES){const q=this.trace(L);if(q)this.lines.push(q)}
    /* where it really calls: the stops on the side it drives on, and those of the timetable that the map does not have.
       Places are metres along the round; a stop right behind a corner is moved a few metres on */
    for(const L of this.lines){L.cum=[0];for(const[e]of L.way)L.cum.push(L.cum.at(-1)+e.L);L.len=L.cum.at(-1);L.turn=L.stops[Math.max(L.mid,0)].i;const C=[],add=(i,s,n,own)=>{const[e,d]=L.way[i],m=Math.min(8,e.L/2),u=clamp(d>0?s:e.L-s,m,e.L-Math.min(5,e.L/2));C.push({i,s:d>0?u:e.L-u,at:L.cum[i]+u,n,own})};
      L.way.forEach(([e,d],i)=>{for(const b of e.bs||[])if(b.sd===d)add(i,b.s,Math.abs(b.x+1357)<5?'Govora':Math.abs(b.x-157.5)<1?'Greweln':NM[b.n]||b.n||'stația următoare')});
      const gap=(a,b)=>Math.min(Math.abs(a-b),L.len-Math.abs(a-b));for(const t of L.stops){if(!t.n)continue;const[e,d]=L.way[t.i],a=L.cum[t.i]+(d>0?t.s:e.L-t.s);if(!C.some(c=>gap(c.at,a)<140))add(t.i,t.s,t.n,1)}
      C.sort((a,b)=>a.at-b.at);L.calls=C.filter((c,i)=>!C.some((o,j)=>j<i&&gap(o.at,c.at)<55))}
    if(!this.lines.length)return;this.wires(scene);this.signs(scene);this.dress(scene)}
  /* the closed round of a line as [street, direction], one after the other */
  trace(L){const W=this.W,T=this.T,ok=e=>e.drive&&T.adj.has(e.a)&&T.adj.get(e.a).includes(e);const way=[],stops=[];
    const at=p=>{const n=W.near(p[0],p[1],p[3]?e=>ok(e)&&e.w>=p[3]:ok);if(!n||n.d>28)return null;const sd=((p[0]-n.x)*-n.dz+(p[1]-n.z)*n.dx)>=0?1:-1;return{e:n.e,d:n.e.one?1:sd,s:n.s,n:p[2]}};
    const P=L.w.map(at).filter(Boolean);if(P.length<4)return null;
    /* the map knows most stops on one side of the street only, so the side is left open; the round closes where it began */
    const run=d=>{let a={...P[0],d};const o=[],S=[];for(let i=0;i<P.length;i++){const b=P[(i+1)%P.length],q=this.path(a,b,i===P.length-1?d:0);if(!q)return null;S.push({i:o.length,n:a.n,s:a.s});o.push(...q.way.slice(0,-1));a={...b,d:q.d};o.c=(o.c||0)+q.c}return{o,S,c:o.c}};
    const R=[run(P[0].d),P[0].e.one?null:run(-P[0].d)].filter(Boolean).sort((a,b)=>a.c-b.c)[0];if(!R)return null;way.push(...R.o);stops.push(...R.S);
    return{n:L.n,a:L.a,b:L.b,r:L.r||1,mid:stops.findIndex(s=>s.n===L.m),way,stops}}
  cost(e){return e.tc??=e.L*({primary:1,secondary:1,tertiary:1.1}[e.c]||1.6)*(e.w<5.4?6:1)*(this.T.roomy(e,true)?1:9)+3}
  path(a,b,want=0){const T=this.T,W=this.W,key=(e,d)=>e.i*2+(d>0?1:0),D=new Map(),F=new Map(),H=[[0,a.e,a.d]];D.set(key(a.e,a.d),0);
    if(a.e===b.e&&(!want||want===a.d)&&(b.s-a.s)*a.d>0)return{way:[[a.e,a.d]],d:a.d,c:0};
    while(H.length){let m=0;for(let i=1;i<H.length;i++)if(H[i][0]<H[m][0])m=i;const[c,e,d]=H.splice(m,1)[0],k=key(e,d);if(c>D.get(k))continue;if(e===b.e&&(!want||d===want)&&F.has(k)){const o=[];let q=k;do{const f=F.get(q);o.push(f.to);q=f.k}while(q!==key(a.e,a.d)&&o.length<999);o.push([a.e,a.d]);return{way:o.reverse(),d,c}}
      const nd=d>0?e.b:e.a,u=W.at(e,d>0?e.L:0);for(const f of T.adj.get(nd)||[]){if(f.one&&f.a!==nd)continue;const g=f===e?-d:f.a===nd?1:-1,v=W.at(f,g>0?0:f.L),st=(u[2]*v[2]+u[3]*v[3])*d*g,end=(T.adj.get(nd)||[]).length<2;const n=c+this.cost(f)+(f===e?(end?250:2500):st<-.6?1500:(1-st)*14),q=key(f,g);if(n<(D.get(q)??1e9)||f===b.e&&!F.has(q)){D.set(q,n);F.set(q,{k,to:[f,g]});H.push([n,f,g])}}}
    return null}
  /* the lines above the road, sampled along the lanes the vehicles use */
  wires(scene){const W=this.W,T=this.T,C=W.col,bus={t:'bus'},CO=col('#8d8f8c'),WI=col('#23262a'),poles=[],arms=[],taken=[],seg=new Map(),cells=new Map();
    for(const L of this.lines){const P=[];L.way.forEach(([e,d],i)=>{const n=Math.max(1,Math.round(e.L/3)),m=e.L>14?Math.min(4.5,e.L*.2):0;for(let k=0;k<=n;k++){const u=lerp(m,e.L-m,k/n),q=T.lane(bus,d>0?u:e.L-u,e,d);P.push({x:q[0],z:q[1],i,e,d,u,o:W.at(e,d>0?u:e.L-u)})}});
      const N=P.length;for(let r=0;r<7;r++){let a=P[N-1].x,b=P[N-1].z;for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N],x=p.x,z=p.z;p.x=(a+2*x+q.x)/4;p.z=(b+2*z+q.z)/4;a=x;b=z}}
      for(const p of P)p.y=W.ground(p.x,p.z)+5.55;for(let r=0;r<3;r++)for(let i=0;i<N;i++)P[i].y=(P[(i+N-1)%N].y+2*P[i].y+P[(i+1)%N].y)/4;L.P=P;L.at=new Int32Array(L.way.length).fill(-1);P.forEach((p,i)=>{if(L.at[p.i]<0)L.at[p.i]=i});
      for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],l=Math.hypot(b.x-a.x,b.z-a.z);a.tx=l>.01?(b.x-a.x)/l:P[(i+N-1)%N].tx||0;a.tz=l>.01?(b.z-a.z)/l:P[(i+N-1)%N].tz||1}
      let since=20;for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],k=a.e.i*2+(a.d>0?1:0)+':'+(a.i===b.i?Math.round(a.u):'>'+(b.e.i*2+(b.d>0?1:0)));const S=seg.get(k)||[];/* the same piece of street, and really the same curve */if(S.some(q=>Math.hypot(q[0]-a.x,q[1]-a.z)<.22&&Math.hypot(q[2]-b.x,q[3]-b.z)<.22)){since=20;continue}S.push([a.x,a.z,b.x,b.z]);seg.set(k,S);if(S.length>1)since=0;if(C.inPass(a.x,a.z)||C.inPass(b.x,b.z))continue;const l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.02)continue;
        const c=Math.floor(a.x/400)+','+Math.floor(a.z/400);let g=cells.get(c);if(!g)cells.set(c,g=new GB());for(const s of[-.3,.3])g.tube([a.x-a.tz*s,a.y,a.z+a.tx*s],[b.x-b.tz*s,b.y,b.z+b.tx*s],.012,.012,3,WI);
        since+=l;if(since<27||a.i!==b.i)continue;const[ox,oz,dx,dz]=a.o,ux=dx*a.d,uz=dz*a.d;let put=null;for(const o of[a.e.w/2+.55,a.e.w/2+1,a.e.w/2+1.7,a.e.w/2+2.6]){const x=ox-uz*o,z=oz+ux*o;if(W.strip(x,z)<4.2||C.inside(x,z)||C.inside(x-uz*.3,z+ux*.3)||C.resolve(x,z,.2)[4]||W.deck(x,z)!==null||W.onRail?.(x,z))continue;const n=W.near(x,z,q=>q.drive&&q!==a.e);if(n&&n.d<n.e.w/2+.35)continue;const f=W.near(x,z,q=>!q.drive);if(f&&f.d<.9&&f.e.c!=='path')continue;if(this.pk?.around(x,z).some(p=>{const s=Math.sin(p.ry),k=Math.cos(p.ry),u=(x-p.x)*s+(z-p.z)*k,l=(x-p.x)*k-(z-p.z)*s;return Math.abs(u)<2.7&&Math.abs(l)<1.15}))continue;if(taken.some(t=>Math.abs(t[0]-x)<9&&Math.abs(t[1]-z)<9&&Math.hypot(t[0]-x,t[1]-z)<9)||W.lamps.some(t=>Math.abs(t[0]-x)<1.2&&Math.abs(t[1]-z)<1.2)||(W.crossings||[]).some(X=>Math.hypot(X.x-x,X.z-z)<7))continue;put=[x,z,o];break}
        if(!put)continue;since=0;taken.push(put);const[x,z]=put,y=W.h(x,z),r=Math.hypot(a.x-x,a.z-z)+.45,ry=Math.atan2(a.x-x,a.z-z),top=a.y+.42;poles.push(new THREE.Matrix4().makeTranslation(x,y-.3,z));C.addPost(x,z,.16);arms.push(new THREE.Matrix4().makeRotationY(ry).scale(new THREE.Vector3(1,1,r)).setPosition(x,top,z))}}
    const mat=standard({},{roughness:.8});for(const g of cells.values()){const m=g.mesh(mat,false);m.geometry.computeBoundingSphere();m.boundingSphere=m.geometry.boundingSphere;scene.add(m);W.thin.push({m,d:110})}
    const p=new GB();p.lathe([[.165,0],[.105,7.6],[.02,7.63]],8,CO);const a=new GB();a.tube([0,0,0],[0,.02,1],.028,.022,5,col('#54595d'));a.tube([0,.95,0],[0,.03,.72],.009,.009,3,WI);a.box(0,-.4,.955,.72,.05,.012,col('#3a3d40'));for(const s of[-.3,.3])a.box(s,-.43,.955,.03,.42,.008,col('#5b2f22'));
    for(const m of scatter(scene,p.geo(),mat,poles,true,null,1300))W.thin.push({m,d:300});for(const m of scatter(scene,a.geo(),mat,arms,false,null,1300))W.thin.push({m,d:120});this.np=poles.length}
  /* a sign where the map has no stop of its own */
  signs(scene){const W=this.W,b=new GB(),IR=col('#7d8388'),BL=col('#1f62b8'),WH=col('#eef1f4'),done=[];for(const L of this.lines)for(const k of L.calls)if(k.own){const[e,d]=L.way[k.i],[x0,z0,dx,dz]=W.at(e,k.s),ux=dx*d,uz=dz*d;for(const o of[e.w/2+.7,e.w/2+1.3,e.w/2+2.2]){const x=x0-uz*o,z=z0+ux*o;if(done.some(q=>Math.hypot(q[0]-x,q[1]-z)<20))break;const r=W.near(x,z,q=>q.drive&&q!==e);if(W.col.inside(x,z)||W.col.resolve(x,z,.2)[4]||r&&r.d<r.e.w/2+.3)continue;done.push([x,z]);b.at(x,W.h(x,z),z,Math.atan2(-ux,-uz));b.tube([0,-.2,0],[0,2.75,0],.035,.035,7,IR);b.box(0,2.1,.05,.52,.62,.03,BL);b.box(0,2.34,.07,.36,.24,.012,WH);b.box(0,2.2,.07,.36,.06,.012,WH);b.box(0,1.25,.05,.34,.46,.03,WH);b.pop();W.col.addPost(x,z,.07);break}}
    if(!b.p.length)return;const m=b.mesh(standard({},{roughness:.6}),true);scene.add(m)}
  /* what each vehicle wears besides its body: name, line, trolley poles */
  dress(scene){const pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
    const name=pic(1024,72,g=>{g.fillStyle='#fff';g.font='italic 600 50px Georgia,serif';g.textBaseline='middle';g.fillText('Primăria Municipiului Mediaș',86,38);g.fillStyle='#e8c33a';g.beginPath();g.moveTo(26,10);g.lineTo(62,10);g.lineTo(62,40);g.quadraticCurveTo(60,58,44,64);g.quadraticCurveTo(28,58,26,40);g.fill();g.fillStyle='#2a4d8f';g.fillRect(32,16,24,20);g.fillStyle='#fff';g.font='600 40px sans-serif';g.fillText('meditur',850,38)});
    const mk=(t,w,h,lit)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),lit?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshStandardMaterial({map:t,roughness:.5,transparent:true,depthWrite:false}));
    const bar=new THREE.MeshStandardMaterial({color:'#34383c',roughness:.6}),rod=new THREE.CylinderGeometry(.022,.035,1,6).translate(0,.5,0).rotateX(Math.PI/2);
    const sign={};this.sign=(L,back)=>sign[L.n+back]??=new THREE.MeshBasicMaterial({map:pic(512,80,g=>{g.fillStyle='#0b0c0d';g.fillRect(0,0,512,80);g.fillStyle='#ffb436';g.textBaseline='middle';g.font='700 58px sans-serif';g.fillText(L.n,16,43);g.font='600 42px sans-serif';g.fillText((back?L.a:L.b).replace('Str. ',''),120,43,380)})});
    this.wear=this.buses.map((c,i)=>{const o=new THREE.Group();for(const s of[1,-1]){const m=mk(name,6.2,.436);m.position.set(s*1.262,2.715,-1.1);m.rotation.y=s*Math.PI/2;o.add(m)}
      const f=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.28),bar);f.position.set(0,2.66,6.075);const q=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.17),bar);q.position.set(0,2.62,-6.075);q.rotation.y=Math.PI;o.add(f,q);
      const pl=[-1,1].map(()=>{const m=new THREE.Mesh(rod,bar);m.castShadow=true;m.matrixAutoUpdate=false;scene.add(m);return m});o.visible=false;scene.add(o);c.line=i%this.lines.length;return{c,o,f,q,pl,ln:-1}});this.v=new THREE.Vector3();this.m=new THREE.Matrix4();this.UP=new THREE.Vector3(0,1,0)}
  /* a line at random, the busy ones more often */
  some(){let u=Math.random()*this.lines.reduce((a,l)=>a+l.r,0);return Math.max(0,this.lines.findIndex(l=>(u-=l.r)<0))}
  /* a place for a vehicle to come into being: on its line, facing along it */
  start(c,px,pz,lo){const q=this.up;if(q&&c===q.c){this.up=null;return q}const L=this.lines[c.line=this.some()],k=(Math.random()*L.way.length)|0;for(let t=0;t<L.way.length;t++){const i=(k+t)%L.way.length,[e,d]=L.way[i];if(e.L<16||!this.T.roomy(e,true))continue;const s=e.L*(.3+.4*Math.random()),[x,z]=this.W.at(e,s),D=Math.hypot(x-px,z-pz);if(D>330||D<lo)continue;return{e,d,s,i,x,z}}return null}
  next(c){const L=this.lines[c.line];if(!L)return null;if(c.ri===undefined||L.way[c.ri][0]!==c.e||L.way[c.ri][1]!==c.dir){const i=L.way.findIndex(w=>w[0]===c.e&&w[1]===c.dir);if(i<0)return null;c.ri=i}const i=(c.ri+1)%L.way.length,[e,d]=L.way[i],W=this.W,p=W.at(c.e,c.dir>0?c.e.L:0),q=W.at(e,d>0?0:e.L),ux=p[2]*c.dir,uz=p[3]*c.dir,qx=q[2]*d,qz=q[3]*d;return{e,d,st:qx*ux+qz*uz,rt:qx*-uz+qz*ux,ri:i}}
  /* the stop ahead */
  call(c,back=1){const L=this.lines[c.line];if(!L||c.ri===undefined)return null;const a=L.cum[c.ri]+(c.dir>0?c.s:c.e.L-c.s);let b=null,bd=1e9;for(const k of L.calls){if(k===c.done)continue;const g=((k.at-a+back)%L.len+L.len)%L.len-back;if(g<bd){bd=g;b=k}}return b&&{k:b,g:bd}}
  ahead(c){const L=this.lines[c.line],q=this.call(c,c.dw>0?-1.5:1);return q?{n:q.k.n,to:c.ri<L.turn?L.b:L.a,line:L.n}:null}
  /* somebody waits at a stop: the next vehicle is not far, a few hundred metres back along its line */
  come(p){const off=this.T.H<5.2||this.T.H>23;if(!p||p.car||p.air>4){this.wt=0;return}let b=null;for(let l=0;l<this.lines.length;l++)for(const k of this.lines[l].calls){k.p??=this.T.lane({t:'bus'},k.s,...this.lines[l].way[k.i]);if(Math.hypot(k.p[0]-p.x,k.p[1]-p.z)<9)(b??=[]).push([l,k])}if(!b){this.wt=0;this.told=0;return}
    /* one stands here: the following one takes its time */
    if(this.buses.some(c=>c.on&&c.dw>0&&Math.hypot(c.x-p.x,c.z-p.z)<16)){this.wt=-22;return}
    this.wt=(this.wt||0)+1;if(this.wt<8)return;if(off){if(!this.told){this.told=1;this.say?.('Nu mai vine troleibuzul','Circulă între 5 și 23.',4)}return}
    /* one that is on its way and moving is enough */
    if(this.wt<95)for(const c of this.buses)if(c.on&&!(c.stuck>5)&&c.ri!==undefined)for(const[l,k]of b)if(c.line===l&&k!==c.done){const L=this.lines[l],a=L.cum[c.ri]+(c.dir>0?c.s:c.e.L-c.s);if(((k.at-a)%L.len+L.len)%L.len<460)return}
    const C=this.buses.filter(c=>!c.ride&&(!c.on||(d=>d>60&&!this.T.seen(c)||d>(this.wt>20?150:220))(Math.hypot(c.x-p.x,c.z-p.z)))).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z));if(!C.length)return;const c=C[0],o=Math.random()*b.length|0;
    for(let j=0;j<b.length;j++){const[l,k]=b[(o+j)%b.length],L=this.lines[l],n=L.way.length;for(let D=140;D<440;D+=25){const a=((k.at-D)%L.len+L.len)%L.len;let i=0;while(i<n-1&&L.cum[i+1]<a)i++;const[e,d]=L.way[i];if(e.L<12)continue;const u=clamp(a-L.cum[i],3,e.L-3),s=d>0?u:e.L-u,[x,z]=this.W.at(e,s),h=Math.hypot(x-p.x,z-p.z);if(h<100||h>325)continue;const was=c.line;c.line=l;this.up={c,e,d,s,i,x,z};if(this.T.spawn(c,p.x,p.z,95)){this.wt=20;return}this.up=null;c.line=was}}}
  update(p,dt=0){if(!this.wear)return;if((this.ct=(this.ct||0)-dt)<0){this.ct=1;this.come(p)}const v=this.v;for(const w of this.wear){const c=w.c,on=c.on&&c.m,L=this.lines[c.line];w.o.visible=!!on;for(const p of w.pl)p.visible=!!on;if(!on)continue;w.o.matrixAutoUpdate=false;w.o.matrix.copy(c.m);w.o.matrixWorldNeedsUpdate=true;
      const S=this.ahead(c),ln=c.line*2+(S&&S.to===L.a?1:0);if(ln!==w.ln){w.ln=ln;w.f.material=this.sign(L,ln&1);w.q.material=w.f.material}
      /* the shoes run on the wire some way behind the roots of the poles */
      const s=Math.sin(c.ry),k=Math.cos(c.ry),P=L.P,N=P.length;let b=null,bd=16;const bx=c.x-s*7,bz=c.z-k*7,i0=c.ri!==undefined?L.at[c.ri]:0;for(let j=-14;j<150;j++){const p=P[(i0+j+N)%N],d=(p.x-bx)**2+(p.z-bz)**2;if(d<bd){bd=d;b=p}}
      const y=c.m.elements[13];w.tx=b?lerp(w.tx??0,clamp((b.x-bx)*k-(b.z-bz)*s,-3.4,3.4),.15):lerp(w.tx??0,0,.1);w.ty=lerp(w.ty??5.5,b?clamp(b.y-y,4.2,6.4):4.2,.15);
      w.pl.forEach((p,i)=>{const o=i?.3:-.3;v.set(o,3.42,-1.2);v.applyMatrix4(c.m);const X=bx+k*(w.tx+o),Z=bz-s*(w.tx+o),Y=y+w.ty,l=Math.hypot(X-v.x,Y-v.y,Z-v.z);this.m.lookAt(new THREE.Vector3(X,Y,Z),v,this.UP);p.matrix.copy(this.m).scale(new THREE.Vector3(1,1,l)).setPosition(v);p.matrixWorldNeedsUpdate=true})}}
  /* on a bend somebody at the kerb is straight ahead and still not on the way the vehicle will take */
  clear(c,p){const L=this.lines[c.line];if(!L||c.ri===undefined)return false;const P=L.P,N=P.length,i0=L.at[c.ri];let b=1e9;for(let j=-4;j<24;j++){const q=P[(i0+j+N)%N];b=Math.min(b,Math.hypot(q.x-p.x,q.z-p.z))}return b>2.5&&b<9}
  /* a vehicle one can get into: standing, within reach of its right side */
  near(x,z){for(const c of this.buses)if(c.on&&c.v<.4){const s=Math.sin(c.ry),k=Math.cos(c.ry),u=(x-c.x)*s+(z-c.z)*k,l=(x-c.x)*k-(z-c.z)*s;const r=Math.hypot(Math.max(0,Math.abs(u)-6),Math.max(0,Math.abs(l)-1.27));if(l<2.6&&r<(c.dw>0?5.4:3.5))return c}return null}
}

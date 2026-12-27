import {col} from './util.js';
/* Public buildings that everyone in town uses, on their measured outlines, after photographs in the archive of the local television (Nova TV Mediaș, 2016-2026,
   looked at only): the courthouse, the trade unions' house of culture, the Romgaz head office, the office of the Emailul works, the Mediensis cinema, the Mihai Eminescu school,
   the halls of the central market, the coach station, the Axente Sever and Automecanica high schools. The sides that no photograph shows are estimates, and so is the
   side of the entrance at Romgaz, at the cinema and at Automecanica. */
const PI=Math.PI,near=(B,x,z)=>B.find(o=>Math.hypot(o.r[0][0]-x,o.r[0][1]-z)<1.2);
/* the outline, turned so that every side runs from its left end to its right end as seen from outside */
const turned=r=>{let a=0;r.forEach((p,i)=>{const q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]});return a>0?[...r].reverse():r};
const RG={x:-787.3,z:995.4,R:22.9,ry:Math.atan2(-.49,-.87)};
const local=(x,z,ry)=>(u,v)=>[x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v];
const CIN={L:[-300.3,249.1],R:[-317.5,229.9]};
export const CLADIRI_SIGNS=[['JUDECĂTORIA MEDIAȘ','#e8e4d8','#3a2a22',10],['CASA DE CULTURĂ','','#1d1b19',8.6],['A SINDICATELOR','','#1d1b19',8],['ROMGAZ','','#17348c',4.4],['EMAILUL','','#e6c04a',4.6],['CINEMA','#17181a','#e8e6df',4.2],['Mediensis','#17181a','#e8e6df',4.6],
  ['ȘCOALA MIHAI EMINESCU','','#4a3226',12],['PIAȚA CENTRALĂ','','#6a2a22',8],['AUTOGARA','','#23324a',5.2],['LICEUL AXENTE SEVER','','#4a3a26',11],['AUTOMECANICA','','#5a2a22',7.4],['HAN','','#efece4',2.4],['GREWELN','','#efece4',4.6],['COLEGIUL TEHNIC MEDIENSIS','#22336a','#e8e6df',15],['TRANSGAZ','#1b2126','#f1f1ec',6.4]];
/* the paved lane between the market halls and the street */
export const PIATA=[[-204.6,-189],[-187.5,-190],[-206,-119],[-222,-119],[-223.5,-134],[-219.5,-154],[-213.5,-160],[-206.5,-181]];
export function settleCladiri(B){
  const set=(x,z,k,h,n)=>{const o=near(B,x,z);if(!o)return;o.k=k;o.h=h;o.top=o.b+h;o.s=9;o.fx=1;if(n)o.n=n;return o};
  set(217.4,300.1,'judecatoria',11.4,'Judecătoria Mediaș');set(-244.6,183.5,'sindicate',10.6,'Casa de Cultură a Sindicatelor');set(-332.9,-392.7,'emailul',17.4,'Emailul');
  set(246.1,-346.1,'eminescu',9.6,'Școala Mihai Eminescu');set(-241.1,-159.3,'piata_c',9.6,'Piața Centrală');set(21.7,353.1,'autogara',5,'Autogara Mediaș');
  set(487.1,596.7,'axente',11,'Liceul Teoretic Axente Sever');set(2255.2,-760.8,'automec',14.4,'Liceul Tehnologic Automecanica');
  const ring=(o,r)=>{o.r=r;o.rings=[r];o.rv=[];o.rt=[];o.gb=[]};
  /* Romgaz: the leaning stair tower belongs to the outline */
  {const o=set(-810,992.7,'romgaz',16.6,'Romgaz');if(o){const p=local(RG.x,RG.z,RG.ry),r=[];for(let i=0;i<=20;i++){const a=.62+i/20*(2*PI-1.0);r.push(p(Math.cos(a)*RG.R,Math.sin(a)*RG.R))}r.push(p(33,8.4),p(33,13.4));ring(o,r)}}
  set(-316.8,258.1,'cinema',8.2,'Cinema Mediensis');
  /* Transgaz: matched by its shape and its address on the same square as Romgaz, no map names it */
  set(-925.5,1064.2,'transgaz',18.6,'Transgaz');
  set(-746.3,1222.4,'medtehnic',11,'Colegiul Tehnic Mediensis');{const o=set(-424.9,-1876.3,'greweln',3.1,'Hanul Greweln');if(o)ring(o,[[-398.5,-1845.6],[-402.5,-1857.5],[-398.6,-1858.8],[-402.2,-1869.5],[-406.1,-1868.2],[-410.4,-1881.1],[-424.9,-1876.3],[-413.1,-1840.8]])}
}
export function cladiri(ctx){
  const{b,S,C,B,W,arc,ring,sign}=ctx,by=k=>B.find(o=>o.k===k),GL=C.glass,WH=col('#dcdad2'),DK=col('#26282b'),FELT=col('#6d6a64'),BRW=col('#4f3426');
  /* raised floors and stairs in front of a wall: rectangles in the frame of that wall (u along it, v outwards), with the height of the floor there */
  W.pads=[];W.clear=[];const pads=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L,at=(u,v)=>[p[0]+dx*u-dz*v,p[1]+dz*u+dx*v];return{at,
    add(u0,u1,v0,v1,y){const c=at((u0+u1)/2,(v0+v1)/2);W.pads.push({x:c[0],z:c[1],r:Math.hypot(u1-u0,v1-v0)/2,f:(x,z)=>{const a=x-p[0],b=z-p[1],u=a*dx+b*dz,v=-a*dz+b*dx;return u<u0||u>u1||v<v0||v>v1?null:typeof y==='number'?y:y(u,v)}})},
    wall(u0,v0,u1,v1,t=.12){const a=at(u0,v0),b=at(u1,v1);W.col.addSeg(a[0],a[1],b[0],b[1],t,1)},post(u,v,t){const a=at(u,v);W.col.addPost(a[0],a[1],t)}}};
  const rnd=(i,s)=>{const h=Math.sin(s*37.7+i*91.7)*4375.5;return h-Math.floor(h)};let N=0;
  /* the frame of a wall: x from its left end as seen from outside, z outwards */
  const side=(p,q,y)=>{const w=Math.hypot(q[0]-p[0],q[1]-p[1]);b.at(p[0],y,p[1],Math.atan2(-(q[1]-p[1])/w,(q[0]-p[0])/w));return w};
  const glass=(x,y,z,w,h,p=.3)=>{S(rnd(++N,3.7)<p?2.3:5);b.box(x,y,z,w,h,.08,GL)};
  /* a framed window: n upright bars, one bar across at t of its height */
  const win=(x,y,w,h,f,o={})=>{const z=o.z||0,t=o.t||0;S(9);b.box(x,y-.08,z+.02,w+.18,h+.16,.09,f);glass(x,y,z+.045,w,h,o.p);S(9);const n=o.n??1;for(let i=1;i<=n;i++)b.box(x-w/2+w*i/(n+1),y,z+.075,.07,h,.07,f);if(t)b.box(x,y+h*t,z+.075,w,.07,.07,f);if(o.sill){S(7);b.box(x,y-.2,z+.12,w+.4,.12,.3,o.sill)}};
  /* walls over a ring of corners, with f(length, number of the side) called in the frame of each side */
  const walls=(P,y0,y1,c,b0,f,slot=.2)=>{const R=turned(P);R.forEach((p,i)=>{const q=R[(i+1)%R.length],w=side(p,q,b0);S(slot);b.poly([[0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]],c);f?.(w,i,p,q);b.pop()})};
  const flat=(P,y,c,b0)=>{const R=turned(P),x=R.reduce((s,p)=>s+p[0],0)/R.length,z=R.reduce((s,p)=>s+p[1],0)/R.length;S(9);b.at(0,b0,0);R.forEach((p,i)=>{const q=R[(i+1)%R.length];b.poly([[p[0],y,p[1]],[q[0],y,q[1]],[x,y,z]],c)});b.pop()};
  /* a roof that rises from a ring to a smaller one above the middle m */
  const crown=(P,y0,y1,k,c,b0,out=.9,m)=>{const R=turned(P),x=m?m[0]:R.reduce((s,p)=>s+p[0],0)/R.length,z=m?m[1]:R.reduce((s,p)=>s+p[1],0)/R.length,O=R.map(p=>{const d=Math.hypot(p[0]-x,p[1]-z);return[p[0]+(p[0]-x)/d*out,p[1]+(p[1]-z)/d*out]}),I=R.map(p=>[x+(p[0]-x)*k,z+(p[1]-z)*k]);b.at(0,b0,0);
    R.forEach((p,i)=>{const j=(i+1)%R.length;S(3);b.poly([[O[i][0],y0,O[i][1]],[O[j][0],y0,O[j][1]],[I[j][0],y1,I[j][1]],[I[i][0],y1,I[i][1]]],c);b.poly([[I[i][0],y1,I[i][1]],[I[j][0],y1,I[j][1]],[x,y1+.5,z]],c);S(9);b.poly([[O[i][0],y0-.22,O[i][1]],[O[j][0],y0-.22,O[j][1]],[O[j][0],y0,O[j][1]],[O[i][0],y0,O[i][1]]],BRW);b.poly([[O[j][0],y0-.22,O[j][1]],[O[i][0],y0-.22,O[i][1]],[p[0],y0-.22,p[1]],[R[j][0],y0-.22,R[j][1]]],BRW)});b.pop()};
  /* a hipped roof over x0..x1, z0..z1 */
  const hip=(x0,x1,z0,z1,y,rise,c,e=.7)=>{const a=(x1-x0)/2+e,d=(z1-z0)/2+e;b.at((x0+x1)/2,0,(z0+z1)/2);S(9);b.box(0,y-.22,0,a*2,.24,d*2,C.trim);S(3);b.taper([[y,a,d],a>d?[y+rise,Math.max(.08,a-d*1.02),.05]:[y+rise,.05,Math.max(.08,d-a*1.02)]],c);b.pop()};
  const steps=(x,w,n,z=0,r=.16)=>{S(7);for(let i=0;i<n;i++)b.box(x,-2,z+(n-i)*.17,w,2+(i+1)*r,(n-i)*.34,C.stone)};
  /* a plain body in the frame of its front: x0..x1, z0..z1, with four walls handed to f(length, side) */
  const body=(x0,x1,z0,z1,y0,y1,c,f,slot=.2)=>{const X=(x0+x1)/2,Z=(z0+z1)/2,w=x1-x0,d=z1-z0;S(slot);b.box(X,y0,Z,w,y1-y0,d,c);if(f)[[x0,z1,0,w],[x1,z1,PI/2,d],[x1,z0,PI,w],[x0,z0,-PI/2,d]].forEach(([x,z,r,l],i)=>{b.at(x,0,z,r);f(l,i);b.pop()})};
  const flag=(x,y,z,c)=>{S(5);b.tube([x,y,z],[x,y+1.7,z+.9],.03,.025,6,C.dark);S(9);c.forEach((q,j)=>{const w=.27,u=.04+j*w,P=[[x+u,y+.55-j*.1,z+.82],[x+u+w,y+.45-j*.1,z+.82],[x+u+w,y+1.5-j*.1,z+.86],[x+u,y+1.6-j*.1,z+.86]];b.poly(P,col(q));b.poly(P.slice().reverse(),col(q))})},RO=['#1c3f94','#e8c21a','#b3261e'],EU=['#1c3f94','#1c3f94','#1c3f94'];

  /* ---- the courthouse on Strada Unirii: brick piers and arches round white panels, two corner blocks with a parapet, a coat of arms over the left one ---- */
  {const o=by('judecatoria');if(o){const L=[217.4,300.1],R=[172.2,324.3],BK=col('#70493c'),B2=col('#5f3e34'),PL=col('#ddd6c2'),RF=col('#a3553c'),FR=col('#3a2a24'),H=10.4,w=side(L,R,o.b),E=9.6;
    /* an arched window in a brick ring */
    const aw=(x,y,ww,h,z=0)=>{S(6);b.at(x,y,z);ring(ww,h,.32,.14,BK,8);b.pop();S(rnd(++N,2.1)<.3?2.3:5);b.poly(arc(ww,h,8).map(p=>[x+p[0],y+p[1],z+.04]),GL);S(9);b.box(x,y,z+.07,.08,h,.06,FR);b.box(x,y+h*.58,z+.07,ww,.08,.06,FR);S(7);b.box(x,y-.2,z+.12,ww+.7,.18,.3,B2)};
    /* one storeyed wall between brick piers: n bays from x0 to x1 */
    const bays=(x0,x1,n,z,door,brick)=>{const s=(x1-x0)/n,W0=x1-x0,X=(x0+x1)/2;S(6);if(brick)b.box(X,.9,z,W0,4.0,.1,BK);b.box(X,4.75,z,W0,.42,.2,B2);b.box(X,6.05,z,W0,.22,.18,BK);b.box(X,9.35,z,W0,1.05,.16,BK);b.box(X,-2,z,W0,3.0,.24,B2);
      for(let i=0;i<=n;i++)b.box(x0+i*s,.9,z,.5,8.5,.14,BK);
      /* the small round arches under the eaves */
      S(.2);for(let i=0,m=Math.round(W0/.62);i<m;i++)b.box(x0+(i+.5)*W0/m,9.28,z+.03,.34,.42,.14,PL);S(6);for(let i=0,m=Math.round(W0/.42);i<m;i++)b.box(x0+(i+.5)*W0/m,10.05,z+.12,.22,.24,.2,B2);b.box(X,10.28,z+.1,W0+.1,.2,.4,B2);
      for(let i=0;i<n;i++){const x=x0+(i+.5)*s;S(.2);b.box(x,5.25,z+.04,s-1.3,.74,.1,PL);aw(x,6.4,1.3,2.55,z);if(door===i){S(6);b.box(x,-.5,z,2.7,5.1,.3,BK);S(4);b.poly(arc(2.0,3.7,9).map(p=>[x+p[0],p[1],z+.17]),FR);S(2.3);for(const u of[-.48,.48])b.box(x+u,1.1,z+.18,.6,1.4,.05,GL);b.box(x,2.75,z+.18,1.5,.5,.05,GL);S(5);b.box(x,0,z+.2,.06,2.7,.05,DK)}
        else{aw(x,1.55,1.35,2.45,brick?z+.07:z);S(.2);for(const u of[-.75,-.25,.25,.75])b.box(x+u,1.0,z+.1,.3,.34,.1,PL)}}};
    body(0,w,-15,0,-3,H,PL,(l,i)=>{if(i===0){bays(E,w-E,8,0,4);return}if(i===2)return;bays(0,l,4,0)});
    for(const[x0,x1]of[[-.25,E],[w-E,w+.25]]){body(x0,x1,-9,.45,-3,H,PL);bays(x0+.15,x1-.15,2,.45,x0<0?0:-1,1);b.at(x0<0?x0:x1,0,x0<0?-9:.45,x0<0?-PI/2:PI/2);bays(.1,9.35,2,0,-1);b.pop();
      /* the parapet with its white panels and stone balls */
      const m=(x0+x1)/2;S(6);b.box(m,H,.3,x1-x0+.1,1.25,.4,BK);b.box(x0<0?x0+.05:x1-.05,H,-4.3,.4,1.25,9.3,BK);S(.2);for(const u of[-3.1,0,3.1])if(u||x0>0)b.box(m+u,H+.3,.5,2.3,.6,.06,PL);S(7);for(const x of[x0+.2,x1-.2]){b.box(x,H,.3,.6,1.5,.6,B2);b.lathe?.([[0,H+1.5],[.3,H+1.7],[.32,H+1.9],[.2,H+2.12],[0,H+2.2]].map(p=>p),8,C.stone)}}
    S(7);b.at((E-.25)/2,H,.55);b.box(0,0,0,2.1,2.0,.3,C.stone);b.poly([[-.75,2.0,.15],[.75,2.0,.15],[.45,2.7,.15],[-.45,2.7,.15]],C.stone);S(9);b.poly([[-.6,.35,.17],[0,.1,.17],[.6,.35,.17],[.6,1.5,.17],[-.6,1.5,.17]],col('#a9a497'));b.pop();
    /* wings round the yard */
    const plain=(l,i)=>{if(i===0)return;const n=Math.max(1,Math.round(l/4.2));for(let k=0;k<n;k++){const x=(k+.5)*l/n;win(x,1.5,1.2,2.2,FR,{t:.6});win(x,6.3,1.2,2.2,FR,{t:.6})}S(6);b.box(l/2,4.75,.03,l,.4,.12,BK);b.box(l/2,H-.5,.03,l,.5,.16,BK);b.box(l/2,-2,.03,l,2.8,.12,B2)};
    body(-1.4,10.6,-36.4,-14.5,-3,H,PL,plain);body(w-12,w,-27.4,-14.5,-3,H,PL,plain);body(10.6,w-12,-26.4,-14.5,-3,4.2,PL,(l,i)=>{if(i===2)for(let k=0;k<6;k++)win((k+.5)*l/6,1.2,1.3,1.8,FR)});S(9);b.box((w-1.4)/2,4.2,-20.6,w-22,.2,12.4,FELT);
    hip(0,w,-15,0,H+.3,5.6,RF,.6);hip(-1.4,10.6,-36.4,-9,H+.3,4.6,RF,.55);hip(w-12,w,-27.4,-9,H+.3,4.6,RF,.55);
    /* roof windows in pairs */
    for(let i=0;i<5;i++)for(const u of[-.6,.6]){const t=.42,z=.6-8.1*t,y=H+.3+5.6*t;b.at(E+3+i*(w-2*E-6)/4+u,y,z,0,-.97);S(5);b.box(0,-.5,-.02,.95,1.4,.14,FELT);S(2.3);b.box(0,-.42,.06,.78,1.22,.06,GL);b.pop()}
    steps(2.45,3.4,4,.5);flag(E+18.5,5.0,.3,EU);flag(E+20.4,5.0,.3,RO);sign('JUDECĂTORIA MEDIAȘ',E+2+w*.0+4.0*2.5,5.62,.17,.95);
    /* the brick gateway to the yard, on the left */
    {const F=pads(L,R);F.post(-6.7,-1.2,.5);F.post(-1.5,-1.2,.5)}b.at(-4.1,0,-1.2);S(6);for(const s of[-1,1])b.box(s*2.6,-2,0,.9,5.2,.8,BK);b.at(0,0,0);ring(4.3,4.2,.75,.4,BK,12);b.pop();S(5);for(let i=0;i<9;i++)b.box(-1.9+i*.47,2.9,0,.05,1.1,.05,DK);b.box(0,2.85,0,4.3,.08,.08,DK);b.pop();b.pop()}}

  /* ---- the house of culture: a white front between slim ochre pillars, a heavy white canopy, a wall of pierced concrete with the name ---- */
  {const o=by('sindicate');if(o){const w=side([-244.6,183.5],[-264.8,203.7],o.b),D=47.2,H=10.2,OC=col('#9d8c72'),WA=col('#d6d5cf'),K=w/28.5,X=[0,4.1,7.9,11.8,15.7,19.7,28.5].map(x=>x*K),FL=.75;
    body(0,w,-D,-2.4,-3,H-.4,WA,(l,i)=>{if(!i)return;const n=Math.round(l/4.6);for(let k=0;k<n;k++){const x=(k+.5)*l/n;if(i===2&&k%2)continue;win(x,6.1,3.0,1.7,DK,{n:3});if(i!==2&&k%3===1)win(x,1.7,2.4,1.7,WH,{n:2})}S(9);b.box(l/2,H-1.5,.3,l,1.5,.6,WA)});
    S(9);b.box(w/2,H-.4,-D/2-1,w+.4,.4,D-2,FELT);body(w*.2,w*.86,-D+4,-11,H-.4,H+3.2,WA);S(9);b.box(w*.53,H+3.2,-D/2-3.5,w*.68,.3,D-14.6,FELT);b.box(w*.44,H,-6,w*.36,.7,6,OC);
    /* the platform and its railing */
    S(7);b.box(w/2,-2.5,1.2,w+.6,2.5+FL-.05,7.4,C.stone);for(let k=0;k<4;k++)b.box(X[5]/2,-2.5,4.9+(3-k)*.34,X[5],2.5+(k+1)*.17,.36,C.stone);S(5);for(let x=.6;x<w;x+=1.55)if(!(x>X[1]+2.8&&x<X[2]+3)){b.box(x,FL,4.6,.05,1,.05,DK)}for(const[a,c]of[[.3,X[1]+2.8],[X[2]+3,w]])for(const y of[.55,1])b.box((a+c)/2,FL+y,4.6,c-a,.05,.05,DK);
    {const F=pads([-244.6,183.5],[-264.8,203.7]),t=o.b+FL-.05;F.add(-.3,w+.3,-2.4,4.9,t);F.add(0,X[5],4.9,6.3,(u,v)=>t-(v-4.9)*.5);F.wall(.3,4.6,X[1]+2.8,4.6);F.wall(X[2]+3,4.6,w+.3,4.6);F.wall(-.3,-2.4,-.3,4.9);F.wall(w+.3,-2.4,w+.3,4.9);for(let i=1;i<6;i++)F.post(X[i],-.5,.35)}
    /* pillars and canopy */
    for(let i=0;i<7;i++){const x=Math.min(w-.35,Math.max(.35,X[i]));S(9);b.box(x,FL-.1,-.5,.5,H-1.9,.75,OC);b.box(x,H-2,.35,.62,1.2,2.5,OC)}
    for(let i=0;i<6;i++){const a=X[i]+(i?.2:-.3),c=X[i+1]-(i<5?.2:-.3);S(9);b.box((a+c)/2,H-1.5,.1,c-a,1.55,4.2,WA)}
    for(let i=0;i<5;i++){const x=(X[i]+X[i+1])/2,l=X[i+1]-X[i]-.55;b.at(x,0,-2.4);S(9);b.box(0,5.1,.03,l+.1,.16,.2,OC);b.box(0,7.55,.03,l+.1,.16,.2,OC);win(0,5.32,l-.1,2.15,col('#6a5a48'),{n:3,p:.4});
      if(i===1){S(4);b.box(0,FL,.05,l-.1,2.5,.12,col('#4a2a20'));S(2.3);for(const u of[-1.1,-.4,.4,1.1])b.box(u*l/3.4,FL+.75,.13,.42,1.4,.05,GL)}else{win(0,FL+.05,l-.1,2.5,WH,{n:3,p:.55,t:.3})}
      S(5);b.box(0,3.35,.04,l-.1,.75,.1,i===0?col('#1f3f86'):i===1?col('#a82a24'):DK);b.pop()}
    /* the pierced wall */
    {const a=X[5]+1.75*K,c=X[6]-2.4*K,l=c-a,x=(a+c)/2;S(9);b.box((X[5]+w)/2,FL,-1.35,w-X[5]-.5,H-2,2.1,WA);b.box(x,FL+.2,-.28,l+.4,8.0,.14,OC);b.box(x,FL+.35,-.2,l,7.7,.1,DK);for(let k=0;k<30;k++)b.box(x,FL+.4+k*.258,-.1,l,.13,.16,WH);for(let k=0;k<=9;k++)b.box(a+k*l/9,FL+.35,-.08,.11,7.7,.2,WH);S(9);b.box(x,FL+3.3,.02,l+.1,2.05,.1,WH);sign('CASA DE CULTURĂ',x,FL+4.8,.09,.92);sign('A SINDICATELOR',x,FL+3.85,.09,.92)}b.pop()}}

  /* ---- Romgaz: a round body of glass and white bands on dark columns, a leaning stair tower clad in sand-coloured stone beside the entrance ---- */
  {const o=by('romgaz');if(o){const R=RG.R,ST=col('#c0a57c'),SD=col('#a88c62'),WB=col('#cfd1d2'),MT=col('#8b9094'),CL=col('#4c423a'),n=60,F0=5.2,F=3.55;b.at(RG.x,o.b,RG.z,RG.ry);
    const band=(r0,y0,r1,y1,c,s,from=0,to=n)=>{S(s);for(let i=from;i<to;i++){const a=i/n*2*PI,e=(i+1)/n*2*PI;b.poly([[Math.cos(e)*r0,y0,Math.sin(e)*r0],[Math.cos(a)*r0,y0,Math.sin(a)*r0],[Math.cos(a)*r1,y1,Math.sin(a)*r1],[Math.cos(e)*r1,y1,Math.sin(e)*r1]],c)}};
    const disc=(r,y,c,up=1)=>{S(9);for(let i=0;i<n;i++){const a=i/n*2*PI,e=(i+1)/n*2*PI,P=[[Math.cos(a)*r,y,Math.sin(a)*r],[0,y,0],[Math.cos(e)*r,y,Math.sin(e)*r]];b.poly(up?P:P.reverse(),c)}};
    /* the stone base, the glazed ground floor set back, the columns */
    band(R+.3,-4,R+.3,.02,ST,7);disc(R+.3,.02,col('#a59a88'));band(R-4.2,0,R-4.2,F0,GL,2.3);S(5);for(let i=0;i<n;i+=1){const a=i/n*2*PI;b.at(Math.cos(a)*(R-4.15),0,Math.sin(a)*(R-4.15),PI/2-a);b.box(0,0,0,.1,F0,.12,DK);b.pop()}
    S(7);for(let i=0;i<20;i++){const a=(i+.5)/20*2*PI;b.tube([Math.cos(a)*(R-1.7),0,Math.sin(a)*(R-1.7)],[Math.cos(a)*(R-1.7),F0,Math.sin(a)*(R-1.7)],.48,.48,12,CL)}disc(R-.35,F0,col('#b9b6ae'),0);
    band(R-.35,F0,R,F0+.35,MT,9);for(let f=0;f<3;f++){const y=F0+.35+f*F;band(R,y,R,y+1.45,WB,9);band(R+.12,y+1.42,R+.12,y+1.54,MT,5);for(let i=0;i<n;i++)band(R-.12,y+1.5,R-.12,y+F-.12,GL,rnd(i*7+f*131,5.1)<.3?2.3:5,i,i+1);band(R+.12,y+F-.14,R+.12,y+F+.02,MT,5);S(5);for(let i=0;i<n;i++){const a=i/n*2*PI;b.at(Math.cos(a)*R,y+1.5,Math.sin(a)*R,PI/2-a);b.box(0,0,0,.09,F-1.6,.14,MT);b.pop()}}
    const T=F0+.35+3*F;band(R+.35,T,R+.35,T+.8,WB,9);band(R+.35,T+.8,R-2.5,T+1.5,MT,9);disc(R-2.5,T+1.5,FELT);S(9);b.box(-3,T+1.4,-4,9,2.2,7,WB);
    /* the stone portal with its wide stairs, towards the road */
    S(7);b.box(0,0,R-3.7,13,F0-.05,1,ST);for(let y=.6;y<F0-.3;y+=.65)b.box(0,y,R-3.18,13,.07,.06,SD);S(2.3);b.box(-.2,.05,R-3.15,4.4,3.5,.1,GL);S(5);for(let k=0;k<=4;k++)b.box(-2.4+k*1.1,.05,R-3.08,.1,3.5,.08,BRW);S(5);b.box(-.2,4.2,R-.6,7.5,.14,3.4,MT);for(let i=0;i<8;i++)b.box(-3.6+i,3.95,R-.6,.12,.3,3.4,MT);
    S(7);for(let i=0;i<9;i++)b.box(0,-3,R+.1+(8-i)*.19,15+(8-i)*.5,3+(i-8)*.17,1+(8-i)*.38,C.stone);S(5);for(const x of[-2.2,2.2]){b.tube([x,.95,R+.4],[x,-.45,R+3.7],.035,.035,6,MT);for(let i=0;i<4;i++)b.box(x,-2,R+.45+i*1.05,.05,2.93-i*.445,.05,MT)}
    /* the stair tower: a wedge, its long edge sloping down to the right under a strip of glass */
    {const x0=17.6,x1=33,h=T+3.6,lo=1.6,z0=8.4,z1=13.4,zt=x=>h+(lo-h)*(x-x0-2.6)/(x1-x0-2.6),q=(P,c,s=7)=>{S(s);b.poly(P,c)},fr=[[x0,-4],[x1,-4],[x1,lo],[x0+2.6,h],[x0,h]];
      q(fr.map(p=>[p[0],p[1],z1]),ST);q([...fr].reverse().map(p=>[p[0],p[1],z0]),ST);q([[x0,-4,z0],[x0,-4,z1],[x0,h,z1],[x0,h,z0]],ST);q([[x0,h,z1],[x0+2.6,h,z1],[x0+2.6,h,z0],[x0,h,z0]],SD);q([[x0+2.6,h,z1],[x1,lo,z1],[x1,lo,z0],[x0+2.6,h,z0]],SD);q([[x1,-4,z1],[x1,-4,z0],[x1,lo,z0],[x1,lo,z1]],ST);
      const m=16;for(let i=0;i<m;i++){const a=x0+3.1+(x1-x0-3.5)*i/m,c=a+(x1-x0-3.5)/m-.12;q([[a,zt(a)+.06,z1-1.1],[c,zt(c)+.06,z1-1.1],[c,zt(c)+.06,z0+1.1],[a,zt(a)+.06,z0+1.1]],col('#5d7f99'),rnd(i,8)<.4?2.3:5)}
      /* stone courses */S(7);for(let y=.5;y<h-.4;y+=.75){const e=y<lo?x1:x0+2.6+(h-y)/(h-lo)*(x1-x0-2.6);b.box((x0+e)/2,y,z1+.01,e-x0,.05,.04,SD)}sign('ROMGAZ',x0+5.6,3.7,z1+.08,1.9)}
    b.pop()}}

  /* ---- the Transgaz head office: a hollow curtain of mirror glass on round columns, a set-back floor under a bent roof, red frames, a round stair tower ---- */
  {const o=by('transgaz');if(o){const L=[-893.8,1031.4],R=[-932.3,1051.9],RD=col('#7d3428'),R2=col('#64291f'),GR=col('#4a4e52'),SN=col('#7d6f60'),RB=col('#c9ccce'),BL=col('#3d5566'),w=side(L,R,o.b),F0=3.7,F=3.0,T=F0+4*F,E=34.6,n=16,rec=u=>-.2-1.9*Math.sin(PI*Math.min(1,Math.max(0,u/E)));
    /* four floors of glass bent inwards */
    const gl=(P,p)=>{S(rnd(++N,6.3)<p?2.3:2.4);b.poly(P,BL)},pane=(x,y,z,w,h,p)=>{S(rnd(++N,3.7)<p?2.3:2.1);b.box(x,y,z,w,h,.08,GL)};
    for(let i=0;i<n;i++){const a=i*E/n,c=(i+1)*E/n,za=rec(a),zc=rec(c),q=(y0,y1,d,cc,s)=>{S(s);b.poly([[a,y0,za+d],[c,y0,zc+d],[c,y1,zc+d],[a,y1,za+d]],cc)};
      for(let f=0;f<4;f++){const y=F0+.3+f*F;gl([[a,y,za],[c,y,zc],[c,y+F,zc],[a,y+F,za]],.1);S(5);b.at((a+c)/2,y,(za+zc)/2,Math.atan2(za-zc,c-a));b.box(0,0,.04,c-a,.07,.08,GR);b.box(0,1.0,.04,c-a,.05,.07,GR);if((i+f*3)%4===1){b.box(0,1.05,.06,1.1,1.5,.08,DK);S(2.3);b.box(0,1.13,.09,.94,1.34,.06,GL);S(5)}b.box(-(c-a)/2,0,.05,.08,F,.1,GR);b.pop()}
      q(T+.3,T+1.2,.12,GR,9);q(F0-.35,F0+.3,.1,GR,9);S(9);b.poly([[a,F0-.35,za+.1],[a,F0-.35,-13],[c,F0-.35,-13],[c,F0-.35,zc+.1]],col('#9a9c9c'));b.poly([[a,T+1.2,za+.12],[c,T+1.2,zc+.12],[c,T+1.2,-14],[a,T+1.2,-14]],FELT)}
    /* the slab's sides and back */
    S(9);b.poly([[0,F0-.35,-14],[0,F0-.35,rec(0)],[0,T+1.2,rec(0)],[0,T+1.2,-14]],GR);b.poly([[E,-3,-14],[0,-3,-14],[0,T+1.2,-14],[E,T+1.2,-14]],GR);
    /* the ground floor set back, behind six round columns */
    body(0,E,-14,-5.4,-3,F0-.3,SN,(l,i)=>{if(i===0){S(7);for(let y=.7;y<F0-.6;y+=.7)b.box(l/2,y,.02,l,.05,.05,col('#5d5247'));for(let k=0;k<13;k++)if(k<8||k>10)win((k+.5)*l/13,1.3,1.15,1.2,GR,{p:.4});S(2.3);b.box(9.5*l/13,.05,.06,6.2,2.7,.1,GL);S(5);for(let k=0;k<=5;k++)b.box(9.5*l/13-3.1+k*1.24,.05,.12,.09,2.7,.08,DK)}},7);S(7);b.box(E/2,-3,-3.5,E+.6,3.04,5,C.stone);S(9);for(let i=0;i<6;i++){const u=2.2+i*(E-4.4)/5;b.tube([u,0,rec(u)-1],[u,F0-.3,rec(u)-1],.42,.42,14,GR)}
    /* the top floor under the bent roof on steel trusses */
    body(3,E-3,-13,-6,T+1.1,T+3.5,RB,(l,i)=>{if(i<2||i===3)for(let k=0,m=Math.round(l/2.4);k<m;k++)win((k+.5)*l/m,T+1.7,l/m-.35,1.4,GR,{p:.12})},9);
    {const m=10,y=t=>T+3.6+1.2*Math.sin(PI*(.1+.8*t)),z=t=>-14.4+10.6*t;for(let k=0;k<m;k++){const a=k/m,c=(k+1)/m,P=[[1,y(c),z(c)],[E-1,y(c),z(c)],[E-1,y(a),z(a)],[1,y(a),z(a)]];S(3);b.poly(P,GR);S(9);b.poly([...P].reverse().map(p=>[p[0],p[1]-.14,p[2]]),GR);b.box(E/2,y((a+c)/2)-.2,z((a+c)/2),.01,.01,.01,GR)}S(5);for(let i=0;i<=8;i++){const u=1.2+i*(E-2.4)/8;b.tube([u,T+1.2,-5],[u,y(.92)-.1,-4.5],.05,.05,6,RB);b.tube([u,T+1.6,-5.9],[u,y(.95)-.1,-4.2],.04,.04,6,RB)}}
    /* the red frame at the right end, with dark glass and black balconies, and the block behind it */
    body(E,w,-14,-.6,-3,T+3.4,RD,(l,i)=>{if(i===3)return;S(9);for(let y=1;y<T+3;y+=1.2)b.box(l/2,y,.01,l,.04,.04,R2);if(i===0){S(5);b.box(l/2,F0,.06,l-2.2,T-F0+1.4,.1,DK);for(let f=0;f<4;f++){const y=F0+.3+f*F;for(let k=0;k<4;k++)pane(1.1+(k+.5)*(l-2.2)/4,y+.15,.13,(l-2.2)/4-.12,F-.4,.18);S(5);b.box(l/2,y+.02,.75,l-2.4,.1,1.3,DK);b.box(l/2,y+.98,1.36,l-2.4,.06,.05,DK);for(let k=0;k<=18;k++)b.box(1.25+k*(l-2.5)/18,y+.1,1.36,.03,.9,.03,DK)}}else for(let f=0;f<5;f++)for(let k=0,m=Math.round(l/3.2);k<m;k++)win((k+.5)*l/m,1.4+f*F*1.04,1.7,1.5,GR,{p:.15});S(9);b.box(l/2,T+3.0,.1,l+.2,.6,.3,R2)},9);S(9);b.box((E+w)/2,T+3.4,-7.3,w-E,.2,13.2,FELT);S(5);for(const u of[-.6,.6])b.box((E+w)/2,F0-.3,.9,w-E-1,.12,2.8,GR);
    sign('TRANSGAZ',(E+w)/2,2.5,-.5,1.5);
    /* the round stair tower of glass, with its dark cap */
    b.at(1.9,0,-16.6);{const r=2.9,m=20,Y=T+3;for(let i=0;i<m;i++){const a=i/m*2*PI,c=(i+1)/m*2*PI,p=(t,k=r)=>[Math.sin(t)*k,Math.cos(t)*k];const A=p(a),D=p(c);for(let f=0;f<6;f++){const y=f*3.1;gl([[A[0],y,A[1]],[D[0],y,D[1]],[D[0],y+3,D[1]],[A[0],y+3,A[1]]],.25);S(9);b.poly([[A[0]*1.01,y+2.85,A[1]*1.01],[D[0]*1.01,y+2.85,D[1]*1.01],[D[0]*1.01,y+3.12,D[1]*1.01],[A[0]*1.01,y+3.12,A[1]*1.01]],RB)}}S(9);b.lathe([[r*1.01,-3],[r*1.01,.1]],m,SN);b.lathe([[r*1.02,Y-.2],[r*1.1,Y-.1],[r*1.1,Y+1.1],[.05,Y+1.7]],m,DK)}b.pop();
    /* the passage and the taller wing behind: dark glass, a red band at the top, a folded red pier */
    body(4.4,26,-24.5,-14,-3,T,col('#8d9194'),(l,i)=>{if(i===0||i===2)return;for(let f=0;f<5;f++){S(5);b.box(l/2,1.1+f*F,.05,l-.6,1.7,.08,GR);for(let k=0,m=Math.round(l/1.8);k<m;k++)pane(.4+(k+.5)*(l-.8)/m,1.2+f*F,.08,(l-.8)/m-.1,1.5,.18)}},9);S(9);b.box(15.2,T,-19.2,21.8,.35,10.7,FELT);
    const P=[[-4.5,-23.9],[10.2,-23.9],[26.2,-24],[26.3,-39.6],[16.1,-38.8],[-4.8,-38.5]].map(([u,v])=>[L[0]-.8827*u-.4700*v,L[1]+.4700*u-.8827*v]);b.pop();
    walls(P,-3,T+3.2,col('#565b60'),o.b,(l,i)=>{for(let f=0;f<6;f++){const m=Math.max(2,Math.round(l/1.9)),y=.7+f*(F-.02);S(9);b.box(l/2,y-.75,.04,l-.2,.6,.1,f?GR:SN);for(let k=0;k<m;k++)pane(.25+(k+.5)*(l-.5)/m,y,.05,(l-.5)/m-.1,2.1,.16)}S(9);b.box(l/2,T+1.7,.12,l+.24,1.6,.34,RD);if(l>14){const u=l*.72;b.box(u-1,0,.35,1.6,T+1.8,.7,RD);b.box(u+.8,0,.15,1.4,T+1.8,.3,R2)}},9);flat(P,T+3.2,FELT,o.b);
    side(L,R,o.b);S(9);b.box(6,T+3.2,-31,7,2.4,6,GR);S(5);b.tube([7,T+5.6,-31],[7,T+15,-31],.09,.04,6,col('#b9402f'));for(let k=0;k<3;k++)b.tube([6.2,T+8+k*2.2,-31],[7.8,T+8+k*2.2,-31],.03,.03,5,RB);
    /* flags, a row of thujas and the glass pyramids on the lawn */
    for(const[i,c]of[RO,['#e9ecef','#1f5fa8','#e9ecef'],EU].entries()){const u=E+1.4+i*2.2,g=W.h(...[L[0]-.8827*u-.4700*6,L[1]+.4700*u-.8827*6])-o.b;S(5);b.tube([u,g-.3,6],[u,g+7.4,6],.06,.04,8,RB);S(9);c.forEach((q,j)=>{const P=[[u+.06+j*.5,g+5.9-j*.12,6.02],[u+.56+j*.5,g+5.78-j*.12,6.02],[u+.56+j*.5,g+6.98-j*.12,6.02],[u+.06+j*.5,g+7.1-j*.12,6.02]];b.poly(P,col(q));b.poly(P.slice().reverse(),col(q))})}
    const pd=pads(L,R),gy=(u,v)=>{const q=pd.at(u,v);return W.h(q[0],q[1])-o.b};
    S(9);for(let i=0;i<9;i++){const u=1+i*1.9,g=gy(u,2.2);b.at(u,g-.1,2.2);b.taper([[0,.42,.42],[1.1,.34,.34],[2.0,.03,.03]],col('#2f4a34'));b.pop()}
    for(let i=0;i<6;i++){const u=3+i*3.1,g=gy(u,6.6);b.at(u,g,6.6);S(7);b.box(0,-.6,0,2.3,.8,2.3,C.stone);S(2.4);b.taper([[.2,1.05,1.05],[1.45,.02,.02]],BL);b.pop();for(const s of[-1,1]){pd.wall(u-1.15,6.6+s*1.1,u+1.15,6.6+s*1.1,.06);pd.wall(u+s*1.1,5.5,u+s*1.1,7.7,.06)}}
    W.clear.push([...pd.at(10,6),13],[...pd.at(32,6),12],[...pd.at(1.9,-17),6]);pd.wall(-1,-17,1.9,-19.4,.3);pd.wall(4.4,-19,4.4,-24,.3);for(let i=0;i<9;i++)pd.post(1+i*1.9,2.2,.3);for(let i=0;i<3;i++)pd.post(E+1.4+i*2.2,6,.1);b.pop()}}

  /* ---- the Emailul works: the green office block of five floors, the brown one beside it, the long hall behind ---- */
  {const o=by('emailul');if(o){const G1=col('#7c8a6d'),G2=col('#a3b08c'),BR=col('#64483e'),H=17,F=3.2;
    /* rows of windows between thin posts */
    const strip=(l,n0,fl,y0,c,c2,FR,h=1.9,p=3)=>{const n=Math.round(l/p);for(let f=n0;f<fl;f++){const y=y0+f*F;S(9);b.box(l/2,y-.95,.05,l-.2,.9,.12,c);for(let i=0;i<n;i++)win((i+.5)*l/n,y,l/n-.25,h,FR,{n:2,t:.62,p:.22})}S(9);for(let i=0;i<=n;i++)b.box(i*l/n,y0+n0*F-1,.12,.18,(fl-n0)*F,.3,c2)};
    const w=side([-323,-351.6],[-315.9,-389.5],o.b);S(.2);body(0,w,-17.3,0,-3,H,G1,(l,i)=>{if(i===3)return;if(i===0){strip(l,1,5,1.6,G1,G2,WH);for(let k=0;k<8;k++)if(k<3||k>4)win((k+.5)*l/8,.5,l/8-.6,2.2,WH,{n:3,p:.4});S(9);b.box(l/2,3.0,.9,l*.5,.22,1.9,G2);S(2.3);b.box(l/2,.1,.06,l/4-.4,2.6,.1,GL);S(5);for(let k=0;k<=4;k++)b.box(l/2+(k-2)*2.2,.1,.12,.1,2.6,.08,WH)}else strip(l,0,5,1.6,G1,G2,WH);S(9);b.box(l/2,H-.55,.15,l+.3,.8,.5,G1)},.2);S(9);b.box(w/2,H,-8.65,w-.4,.2,16.9,FELT);b.box(w*.3,H,-10,6,2.6,5,G2);sign('EMAILUL',w*.42,10.8,.5,2.1);b.pop();
    const P=[[-316.9,-358],[-302,-355.2],[-304.8,-340.2],[-319.7,-343]];walls(P,-3,15.6,BR,o.b,(l,i,p,q)=>{const m=(p[0]+q[0])/2;if(m<-317)return;strip(l,0,4,1.8,BR,col('#54332a'),col('#c9c4b6'));S(9);b.box(l/2,15.2,.1,l+.2,.6,.4,col('#54332a'))},6);flat(P,15.6,FELT,o.b);
    const Q=[[-323,-351.6],[-318.3,-350.7],[-318.2,-342.8],[-325.8,-302.6],[-349,-306.9],[-340.1,-354.8]];walls(Q,-3,12.8,col('#93a37a'),o.b,(l,i,p,q)=>{if(l<14)return;strip(l,0,3,1.7,col('#93a37a'),G2,col('#a9aaa2'),2.0,3.4);S(9);b.box(l/2,12.3,.1,l+.2,.6,.4,G2)});flat(Q,12.8,FELT,o.b)}}

  /* ---- the Mediensis cinema: a low pinkish house, a film strip for a sign, a terrace of pale bricks with wide stairs ---- */
  {const o=by('cinema');if(o){const PK=col('#b5a9a6'),PB=col('#c6c0b0'),FL=1.5,r=turned([[-316.8,258.1],[-319.4,255],[-323.1,258.7],[-332.1,248.7],[-328.7,245.7],[-331,243.1],[-317.5,229.9],[-300.3,249.1],[-304.6,253.1],[-307.6,249.6]]);
    walls(r,-3,6.6,PK,o.b,(l,i,p)=>{S(6);b.box(l/2,-3,.02,l,3+FL-.1,.1,PB);S(5);b.box(l/2,6.5,.06,l+.2,.2,.3,DK);if(Math.hypot(p[0]+300.3,p[1]-249.1)<.5)return;if(l>10){for(let k=0,n=Math.round(l/4.5);k<n;k++)win((k+.5)*l/n,FL+1.2,2.6,2.1,WH,{n:3,t:.7})}else if(l>4){win(l/2,FL+.9,Math.min(4.2,l-1.2),2.6,WH,{n:2,t:.7});if(l>5.4)sign('CINEMA',l/2,5.75,.12,.8)}});flat(r,6.6,FELT,o.b);
    /* the higher hall behind and the stair box */
    b.at(-318.5,o.b,245.6,Math.atan2(.745,-.667));S(.2);b.box(1.4,6.4,-3.2,13,2.4,13,PK);S(9);b.box(1.4,8.8,-3.2,13.3,.2,13.3,FELT);S(.2);b.box(9.6,4,5.4,3.2,5.6,3.4,PK);S(5);b.box(9.6,6.6,7.14,.7,2.2,.06,DK);b.box(9.6,9.6,5.4,3.4,.16,3.6,FELT);for(const x of[-2.5,-.6])b.box(x,8.9,1.6,1.4,1.1,1.1,col('#4c4f52'));b.pop();
    const w=side(CIN.L,CIN.R,o.b),T=17.1;/* the terrace stands on the right-hand part of the front */
    S(6);b.box(w-T/2,-3,2,T,3+FL,4,PB);b.box(w-T/2+1.6,FL,3.9,T-3.6,.85,.2,PB);S(7);b.box(w-T/2+1.6,FL+.85,3.9,T-3.4,.1,.36,C.stone);for(let k=0;k<8;k++)b.box(w-T-.2-(7-k)*.3,-3,2,.62+(7-k)*.6,3+(k+1)*FL/8,3.6,C.stone);S(9);b.box(w-T-2.6,-3,4,5.6,3+FL*.55,.3,PB);
    for(const x of[w-13.4,w-10.6]){S(5);b.box(x,FL,.05,2.2,2.5,.1,WH);S(2.3);for(const u of[-.55,.55])b.box(x+u,FL+.2,.12,.86,2.1,.05,GL)}win(w-5.6,FL+.9,4.4,1.7,WH,{n:3,p:.6});S(5);b.box(w-14.8+7,FL+.6,.05,1.1,1.5,.08,col('#5a2420'));
    {const F=pads(CIN.L,CIN.R),t=o.b+FL;F.add(w-T,w,0,4.1,t);F.add(w-T-2.6,w-T,0,3.8,u=>o.b+FL*(u-w+T+2.6)/2.6);F.wall(w-T+.1,3.9,w,3.9,.2);F.wall(w,0,w,4,.2);F.wall(w-T-2.6,3.95,w-T,3.95,.2)}
    /* the film strip */
    S(5);b.box(w/2,4.6,.12,w-.6,1.5,.2,DK);S(9);for(let k=0,n=Math.floor((w-1)/.42);k<n;k++)for(const y of[4.68,5.88])b.box(.6+k*.42,y,.23,.2,.14,.04,WH);sign('Mediensis',w*.32,5.35,.25,1.15);sign('CINEMA',w*.74,5.35,.25,1.2);b.pop()}}

  /* ---- the Mihai Eminescu school: cream plaster, two wings to the street with a small front garden between them ---- */
  {const o=by('eminescu');if(o){const CR=col('#d5c8ab'),PK=col('#c9b698'),TR=col('#dfd8c6'),PL=col('#7e685b'),FR=col('#5e4434'),RF=col('#a9543a'),H=9.3,F=4.4;
    const w=side([231.5,-336.2],[250.1,-309.6],o.b),QR=w=>w;/* the line of the street: x 0..32, the wings stand on it */
    const school=(l,i,m,o2={})=>{const n=m||Math.max(1,Math.round(l/3.3));S(9);b.box(l/2,F-.05,.06,l+.16,.26,.24,TR);b.box(l/2,H-.75,.03,l,.28,.12,TR);b.box(l/2,H-.3,.16,l+.5,.3,.6,TR);for(let k=0,q=Math.round(l/.55);k<q;k++)b.box((k+.5)*l/q,H-.5,.2,.2,.2,.42,TR);S(7);b.box(l/2,-3,.05,l+.1,3.9,.16,PL);S(9);for(const x of[.28,l-.28])for(let y=1.1;y<F-.3;y+=.52)b.box(x,y,.03,.5,.4,.1,PK);
      for(let k=0;k<n;k++){const x=(k+.5)*l/n;if(o2.gate===k){S(9);b.at(x,-.3,.02);ring(2.4,3.8,.28,.12,TR,10);S(4);b.poly(arc(2.4,3.8,10).map(p=>[p[0],p[1],.05]),col('#7a4a30'));b.pop()}else if(o2.door===k){S(9);b.box(x,0,.04,2.2,3.4,.2,TR);S(4);b.box(x,0,.1,1.5,2.7,.12,col('#54301f'));S(2.3);b.box(x,2.1,.17,1.2,.5,.05,GL)}else{win(x,1.35,1.2,2.15,FR,{t:.62});S(9);b.poly([[x-.2,3.55,.1],[x+.2,3.55,.1],[x+.3,4.15,.1],[x-.3,4.15,.1]],TR)}
        S(9);b.box(x,F+.75,.03,1.7,2.75,.1,TR);win(x,F+.85,1.2,2.2,FR,{t:.62,z:.05});b.box(x,F+3.35,.12,2.0,.16,.36,TR)}};
    const wing=(x0,x1,z0,z1,ex={},hid=[])=>{body(x0,x1,z0,z1,-3,H,CR,(l,i)=>{if(!hid.includes(i))school(l,i,0,i===0?ex:{})});hip(x0,x1,z0,z1,H,Math.min(x1-x0,z1-z0)*.27,RF,.65)};
    wing(0,9.6,-17.6,0,{gate:0},[1]);wing(w-11.7,w,-10.2,0,{},[3]);b.at(9.6,0,0,PI/2);school(4.6,1,1);b.pop();b.at(w-11.7,0,-4.6,-PI/2);school(4.6,3,1);b.pop();wing(9.4,w-9.5,-17.4,-4.6,{door:1},[1,3]);
    /* the long wing into the yard */
    wing(8.6,w-6.4,-41.5,-15.5,{},[0]);sign('ȘCOALA MIHAI EMINESCU',(9.6+w-11.7)/2,F-.44,-4.38,.78);flag(12.6,F+.3,-4.4,EU);flag(17.4,F+.3,-4.4,RO);
    /* the low fence of the garden */
    {const a=9.7,c=w-11.8,m=(a+c)/2,G=pads([231.5,-336.2],[250.1,-309.6]);G.wall(a,-.2,m-1.1,-.2);G.wall(m+1.1,-.2,c,-.2);for(const u of[-1.1,1.1])G.post(m+u,-.2,.3);S(7);for(const[p,q]of[[a,m-1.1],[m+1.1,c]]){b.box((p+q)/2,-1,-.2,q-p,1.55,.26,PL);S(5);for(let x=p+.1;x<q;x+=.17)b.box(x,.55,-.2,.035,.9,.035,col('#7a3a24'));b.box((p+q)/2,1.4,-.2,q-p,.05,.06,col('#7a3a24'));S(7)}for(const x of[m-1.1,m+1.1]){b.box(x,-1,-.2,.5,3.0,.5,PL);b.box(x,2,-.2,.64,.14,.64,TR)}S(8);S(9);for(const[p,q]of[[a+.4,m-1.6],[m+1.6,c-.4]])b.box((p+q)/2,-.3,-1.1,q-p,1.35,.7,col('#2f4a2c'))}
    /* chimneys */S(6);for(const[x,z]of[[4.6,-9.5],[16,-11],[27,-5]])b.box(x,H+1.6,z,.8,2.6,.6,TR);b.pop()}}

  /* ---- the central market: cream halls with cut corners under steep tiled roofs that meet ---- */
  {const o=by('piata_c');if(o){const CR=col('#d2c6aa'),ST=col('#8d867a'),RF=col('#9b4a38'),FR=col('#5a3426'),Y=4.1;
    const HALL=[[[-248.3,-180.1],[-236.9,-185.1],[-226.2,-188.8],[-211.7,-190.3],[-205.4,-181.5],[-211.3,-161.7],[-216.8,-159.3],[-239.7,-164.3],[-251.7,-165.2]],[[-251.2,-167],[-241.1,-161],[-218.2,-154.2],[-222.1,-136.7],[-229.4,-133.5],[-247,-137.4],[-256.8,-141.7]]];
    HALL.forEach((P,h)=>{walls(P,-3,Y,CR,o.b,(l,i)=>{S(6);b.box(l/2,-3,.04,l+.08,3.9,.14,ST);if(l<5)return;const n=Math.max(1,Math.round(l/4.6)),d=l>15?n>>1:-1;for(let k=0;k<n;k++){const x=(k+.5)*l/n;if(k===d||l>10&&l<=15&&k===0){S(4);b.box(x,0,.06,4.1,2.95,.16,FR);S(2.3);for(let u=0;u<4;u++)b.box(x-1.47+u*.98,.25,.15,.76,2.45,.05,GL);if(h===0||l>20)sign('PIAȚA CENTRALĂ',x,3.5,.14,.72)}else win(x,1.25,1.3,1.9,FR,{t:.65,p:.5})}});crown(P,Y,Y+6.3,.24,RF,o.b,1.1)});
    /* the snow guards that run round the roofs would be too fine to see; the rain pipes stand at the corners */
    S(5);b.at(0,o.b,0);for(const P of HALL)for(const p of P)b.tube([p[0],0,p[1]],[p[0],Y,p[1]],.06,.06,6,FR);b.pop()}}

  /* the open stalls along the street side of the market: yellow awnings with a scalloped edge on steel posts, tables of cast concrete, crates of winter goods */
  {const A=[-191.6,-183],Z=[-205.4,-138.1],L=Math.hypot(Z[0]-A[0],Z[1]-A[1]),ry=Math.atan2(-(Z[1]-A[1])/L,(Z[0]-A[0])/L),at=local(A[0],A[1],ry),n=8,s=L/n,YL=col('#c9a12c'),Y2=col('#a8841f'),BE=col('#a39f94'),MT=col('#8b9094'),CT=col('#5a4a38'),GD=['#a4552a','#7d8f3a','#b8a06a','#8a2f28','#d0c8b4','#5f7a3a','#c07a2c','#6a4a78'].map(col);W.piata=[];
    const NM=['Mere și nuci','Cartofi și ceapă','Murături','Miere','Brânză și smântână','Zarzavaturi'];
    for(let i=0;i<n;i++){const q=at((i+.5)*s,0),y=W.h(q[0],q[1]),l=s-.35;b.at(q[0],y,q[1],ry);
      /* the awning slopes towards the customers, on the hall's side */
      S(5);for(const u of[-l/2+.1,l/2-.1]){b.box(u,-.4,-1.3,.07,3.2,.07,MT);b.box(u,-.4,1.35,.07,2.8,.07,MT);b.tube([u,2.76,-1.3],[u,2.36,1.35],.03,.03,5,MT)}b.box(0,2.74,-1.3,l,.05,.05,MT);b.box(0,2.34,1.35,l,.05,.05,MT);
      S(9);const up=[[-l/2-.1,2.42,1.75],[l/2+.1,2.42,1.75],[l/2+.1,2.9,-1.5],[-l/2-.1,2.9,-1.5]];b.poly(up,YL);b.poly(up.map(p=>[p[0],p[1]-.03,p[2]]).reverse(),Y2);for(let k=0;k<14;k++){const w=(l+.2)/14,x=-l/2-.1+k*w,P=[[x,2.42,1.76],[x,2.2,1.78],[x+w*.25,2.13,1.785],[x+w*.75,2.13,1.785],[x+w,2.2,1.78],[x+w,2.42,1.76]];b.poly(P,k%2?YL:Y2);b.poly(P.slice().reverse().map(p=>[p[0],p[1],p[2]-.01]),Y2)}
      S(7);b.box(0,.78,.55,l-.5,.1,1.15,BE);for(const u of[-l/3,l/3]){b.box(u,-.4,.55,.24,1.2,.5,BE);b.box(u,-.05,.55,.34,.12,.95,BE)}
      const on=i%5!==4;if(on)for(let k=0;k<6;k++){const u=(k-2.5)*(l-.7)/6,c=GD[(i*5+k*3)%8];S(4);b.box(u,.88,.62,.68,.13,.8,CT);S(9);for(let m=0;m<6;m++)b.ball(u-.2+(m%3)*.2,1.03+(m%2)*.03,.42+(m>2?.36:0),.12,.09,.13,c,6,4)}
      if(on&&i%2)for(let k=0;k<3;k++){S(4);b.box(-l/2+.8+k*.72,-.02,1.5,.62,.34,.42,CT);S(9);for(let m=0;m<3;m++)b.ball(-l/2+.62+k*.72+m*.18,.36,1.5,.11,.08,.15,GD[(i+k*2+1)%8],6,4)}
      b.pop();const a=at((i+.08)*s,.55),c=at((i+.92)*s,.55);W.col.addSeg(a[0],a[1],c[0],c[1],.55,1);if(on&&W.piata.length<6){const v=at((i+.5)*s,-.55);W.piata.push({x:v[0],z:v[1],ry,n:NM[W.piata.length],cx:at((i+.42)*s,2.35)})}}}

  /* ---- the coach station: a white pavilion with a wide roof edge and a higher block of upright ribs ---- */
  {const o=by('autogara');if(o){o.b=297.35;o.top=o.b+o.h;const WA=col('#d9d8d2'),R=turned(o.r);walls(R,-2,3.5,WA,o.b,(l,i,p,q)=>{S(7);b.box(l/2,-2,.03,l,2.6,.1,C.stone);S(9);b.box(l/2,3.2,.35,l+.7,1.15,.8,WH);if(l<6)return;const n=Math.round(l/3.4);for(let k=0;k<n;k++){const x=(k+.5)*l/n;if(k===(n>>1)){S(2.3);b.box(x,.05,.05,2.3,2.7,.1,GL);S(5);for(const u of[-1.15,0,1.15])b.box(x+u,.05,.12,.09,2.7,.08,DK)}else win(x,.95,2.7,1.9,DK,{n:2,p:.5})}S(9);for(let k=0;k<=n;k++)b.box(k*l/n,0,.55,.34,3.2,.34,WH);if(Math.hypot(p[0]-13,p[1]-352.6)<.6)sign('AUTOGARA',l/2,3.78,.8,1.05);});flat(R,4.3,FELT,o.b);
    const c=[12.1,366],r=Math.atan2(-(353.1-360.3),21.7+2.8);b.at(c[0],o.b,c[1],r);S(.2);b.box(-3,4.2,-1,11,3.4,8,WA);S(9);for(const s of[-1,1])for(let i=0;i<=16;i++)b.box(-8.5+i*11/16,4.2,-1+s*4.05,.26,3.6,.4,WH);for(const s of[-1,1])for(let i=0;i<=11;i++)b.box(-3+s*5.55,4.2,-5+i*8/11,.4,3.6,.26,WH);b.box(-3,7.6,-1,11.3,.2,8.3,FELT);S(9);b.pop()}}

  /* ---- two high schools of the seventies: rows of wide windows, a porch, a hipped roof ---- */
  const lic=(k,L,R,D,fl,F,H,c,c2,fr,o2)=>{const o=by(k);if(!o)return;const w=side(L,R,o.b),n=o2.n,s=w/n,mid=o2.mid;
    body(0,w,-D,0,-3,H,c,(l,i)=>{S(7);b.box(l/2,-3,.03,l+.08,3.75,.12,C.plinth);S(9);b.box(l/2,H-.2,.2,l+.7,.3,.9,C.trim);if(i%2){for(let f=0;f<fl;f++)win(l/2,1.05+f*F,1.5,1.9,fr,{t:.65});return}for(let f=0;f<fl;f++)for(let q=0;q<n;q++){const x=(q+.5)*s,y=1.05+f*F;if(!i&&!f&&q===mid)continue;S(9);b.box(x,y-.12,.02,s-.45,2.14,.08,c2);for(const u of[-1,1])win(x+u*(s-.9)/4,y,(s-1.3)/2,1.9,fr,{t:.68,p:.35})}for(let q=0;q<=n;q++)if(o2.rib){S(9);b.box(q*s,.8,.06,.28,H-1.1,.2,c2)}});
    const x=(mid+.5)*s;S(9);b.box(x,2.95,1.6,s+1.6,.36,3.4,c2);for(const u of[-1,1])b.box(x+u*(s/2+.4),-1,2.9,.42,4,.42,c2);S(2.3);b.box(x,.05,.05,s-.8,2.75,.1,GL);S(5);for(let q=0;q<=4;q++)b.box(x-(s-.8)/2+q*(s-.8)/4,.05,.12,.09,2.75,.08,fr);
    /* the floor of the porch, with stairs down to the snow */
    {const F=pads(L,R),g=F.at(x,5),dy=Math.max(.2,o.b+.05-W.h(g[0],g[1])),m=Math.max(1,Math.round(dy/.16)),ww=s+2;S(7);b.box(x,-3,1.75,ww,3.05,3.5,C.stone);for(let i=1;i<m;i++)b.box(x,-3,3.5+i*.32-.16,ww,3.05-i*dy/m,.32,C.stone);F.add(x-ww/2,x+ww/2,0,3.5,o.b+.05);F.add(x-ww/2,x+ww/2,3.5,3.5+m*.32,(u,v)=>o.b+.05-(v-3.5)/(m*.32)*dy);for(const u of[-1,1])F.post(x+u*(s/2+.4),2.9,.3);for(const v of[6,11,16])W.clear.push([...F.at(x,v),4.5])}
    flag(x-s*.55,3.5,1.6,EU);flag(x+s*.42,3.5,1.6,RO);S(9);b.box(x,3.31,3.2,s+1.4,1.0,.1,c2);sign(o2.t,x,3.82,3.27,.85);
    hip(0,w,-D,0,H+.1,D*.24,o2.rf,.6);if(o2.gab)for(const u of[.27,.73]){const X=w*u,z=.62,y=H+.12,g=[[X-1.7,y,z],[X+1.7,y,z],[X,y+1.5,z]];S(9);b.poly(g,c2);S(3);const t=[X,y+1.5,z-D*.27];b.poly([[X+1.8,y,z+.05],[X+1.8,y,z],t,[X,y+1.6,z+.05]],o2.rf);b.poly([[X-1.8,y,z],[X-1.8,y,z+.05],[X,y+1.6,z+.05],t],o2.rf)}b.pop()};
  lic('axente',[487.1,596.7],[458.1,556.4],19.2,3,3.5,10.9,col('#cdbd96'),col('#dcd3ba'),col('#d8d5ca'),{n:12,mid:5,rf:col('#8c4a38'),t:'LICEUL AXENTE SEVER',ty:3.85,rib:1});
  lic('automec',[2281.4,-730],[2270,-765.5],15.6,4,3.4,13.9,col('#c9ab93'),col('#b48c76'),col('#d8d5ca'),{n:9,mid:4,rf:col('#8f4a38'),t:'AUTOMECANICA',ty:4.05,gab:1});

  /* ---- the Mediensis technical college on Strada Sticlei: a pink entrance block with three arched doors between two ochre wings (photographs of 2021 and 2024) ---- */
  {const o=by('medtehnic');if(o){const L=[-731.1,1199.2],R=[-744.2,1185.4],OC=col('#c7ac7c'),PK=col('#d6bfb2'),CR=col('#e2d8c4'),FR=col('#d9d7d0'),RF=col('#8a4a38'),WD=col('#4a3020'),w=side(L,R,o.b),F=3.45,H=10.7;
    const plain=skip=>(l,i)=>{if(skip.includes(i))return;const n=Math.max(1,Math.round(l/2.75));for(let k=0;k<n;k++)for(let f=0;f<3;f++)win((k+.5)*l/n,1.15+f*F,1.15,1.65,FR,{t:.68,sill:CR});S(7);b.box(l/2,-2.5,.03,l,3.15,.14,C.plinth);S(9);b.box(l/2,H-.45,.05,l,.45,.3,CR)};
    body(-19.1,.2,-14.8,-2.2,-3,H,OC,plain([1,3]));body(-31.7,-19.0,-16.4,-4.9,-3,H,OC,plain([1]));body(w-.2,30.5,-14.4,-4,-3,H,OC,plain([3]));
    body(-6.4,7,-27.2,-14.5,-3,7.2,OC,(l,i)=>{if(i%2)for(let k=0;k<4;k++)for(let f=0;f<2;f++)win((k+.5)*l/4,1.15+f*F,1.15,1.65,FR,{t:.68})});body(-8.9,24.2,-37.2,-26.2,-3,7.2,OC,(l,i)=>{const n=Math.round(l/2.9);for(let k=0;k<n;k++)for(let f=0;f<2;f++)win((k+.5)*l/n,1.15+f*F,1.15,1.65,FR,{t:.68})});
    hip(-31.7,30.5,-15.2,-3.4,H,4.6,RF,.6);hip(-8.9,24.2,-37.2,-26.2,7.2,3.8,RF,.6);hip(-6.4,7,-30,-12,7.2,3.6,RF,.4);
    const T=H+.7;body(0,w,-13,0,-3,T,PK);b.at(w,0,-14.75,PI);for(const x of[w-1.6,w-4.4])for(let f=0;f<3;f++)win(x,1.15+f*F,1.15,1.65,FR,{t:.68});b.pop();hip(0,w,-13,0,T,3.6,RF,.5);S(7);b.box(w/2,-2.5,.03,w,3.0,.16,C.plinth);S(9);b.box(w/2,T-.5,.08,w+.2,.5,.4,CR);b.box(w/2,2*F+.6,.05,w,.2,.2,CR);
    for(let f=1;f<3;f++)for(let i=0;i<5;i++){const x=w/2+(i-2)*2.55;win(x,f*F+1.2,1.35,1.7,FR,{t:.68,sill:CR});S(9);b.box(x-1.27,f*F+1.05,.05,.5,2.0,.1,CR);if(i===4)b.box(x+1.27,f*F+1.05,.05,.5,2.0,.1,CR);if(f===2){b.at(x,f*F+2.45,.02);ring(1.5,.95,.22,.12,CR,8);b.pop()}}
    for(const x of[-2.75,0,2.75]){b.at(w/2+x,.35,.02);S(9);ring(1.75,3.3,.36,.22,CR,10);b.pop();S(4);b.poly(arc(1.75,3.3,10).map(p=>[w/2+x+p[0],.35+p[1],.12]),WD);S(2.3);for(const u of[-.42,.42])for(let q=0;q<4;q++)b.box(w/2+x+u,1.0+q*.52,.13,.6,.42,.05,GL);S(5);b.box(w/2+x,.35,.16,.06,3.2,.05,DK)}
    for(const x of[2.1,w-2.1])win(x,1.2,1.5,1.3,FR,{t:.6});sign('COLEGIUL TEHNIC MEDIENSIS',w/2,F+.78,.14,.6);flag(w/2-1.7,F+.9,.2,RO);flag(w/2+1.3,F+.9,.2,EU);
    /* the landing before the doors and the stairs down to the yard */
    {const Q=pads(L,R),t=.35,p=Q.at(w/2,4.6),dy=Math.max(.3,o.b+t-W.h(p[0],p[1])),m=Math.max(2,Math.round(dy/.155)),r=.33,a=1.4,e=a+m*r;S(7);b.box(w/2,-3,a/2,9.4,3+t,a,C.stone);for(let i=1;i<m;i++)b.box(w/2,-3,a+i*r-r/2,9.4,3+t-i*dy/m,r,C.stone);Q.add(w/2-4.7,w/2+4.7,0,a,o.b+t);Q.add(w/2-4.7,w/2+4.7,a,e,(u,v)=>o.b+t-(v-a)/(e-a)*dy);for(const u of[-4.7,4.7])Q.wall(w/2+u,0,w/2+u,e-.6)}
    /* rubble pillars and iron railings along the pavement */
    const G=pads(L,R),zf=8.5,W0=-21.97,W1=28;const gy=u=>{const p=G.at(u,zf);return W.h(p[0],p[1])-o.b};for(let u=W0,i=0;u<=W1+.1;u+=3.3125,i++){const y=gy(u);S(7);b.box(u,y-.8,zf,.62,2.35,.62,C.stone);if(u+3.3<=W1+.1){const m=u+1.65,ym=gy(m),gate=i===9;if(!gate){S(7);b.box(m,ym-.8,zf,2.75,1.3,.36,C.stone);G.wall(u,zf,u+3.31,zf,.2)}else{G.post(u,zf,.32);G.post(u+3.31,zf,.32);W.clear.push([...G.at(m,zf-3),5],[...G.at(m,zf+4),5])}S(5);if(!gate){for(let q=0;q<9;q++)b.box(u+.45+q*.302,ym+.5,zf,.035,.95,.035,DK);b.box(m,ym+.62,zf,2.75,.05,.05,DK);b.box(m,ym+1.3,zf,2.75,.05,.05,DK)}}}
    b.pop()}}

  /* ---- Hanul Greweln at the edge of the wood: a long low house under a tiled roof, the timbered gable of the entrance in the middle (photograph of September 2021) ---- */
  {const o=by('greweln');if(o){const L=[-398.5,-1845.6],R=[-410.4,-1881.1],SM=col('#d8a184'),TM=col('#4a2820'),RF=col('#a8583c'),w=side(L,R,o.b),D=15.3,H=3.05,m=w/2;
    body(0,w,-D,0,-3,H,SM,(l,i)=>{S(7);b.box(l/2,-2.5,.03,l,3.05,.2,C.stone);const n=Math.round(l/2.9);for(let k=0;k<n;k++){const x=(k+.5)*l/n;if(i===0&&Math.abs(x-m)<6)continue;win(x,.95,1.7,1.45,TM,{t:.66,p:.7});if(i===0){S(9);b.box(x,.72,.3,1.6,.2,.26,TM)}}S(4);for(let k=0;k<=n;k++)b.box(k*l/n,.55,.03,.16,2.5,.12,TM);b.box(l/2,2.55,.04,l,.16,.14,TM)});
    /* the roof: two slopes and boarded gables */
    const rz=D/2+.9,ry=6.1,x0=-.8,x1=w+.8;S(3);b.poly([[x0,H-.35,.9],[x1,H-.35,.9],[x1,H+ry,-D/2],[x0,H+ry,-D/2]],RF);b.poly([[x1,H-.35,-D-.9],[x0,H-.35,-D-.9],[x0,H+ry,-D/2],[x1,H+ry,-D/2]],RF);S(9);b.poly([[x0,H-.4,-D-.9],[x1,H-.4,-D-.9],[x1,H-.4,.9],[x0,H-.4,.9]],TM);
    for(const[x,r]of[[0,-PI/2],[w,PI/2]]){b.at(x,0,-D/2,r);S(4);b.poly([[-D/2,H-.05,.02],[D/2,H-.05,.02],[0,H+ry-.35,.02]],col('#6a4030'));win(0,H+1,1.3,1.4,TM);b.pop()}
    /* roof windows */
    for(const u of[-14.5,-11,-7.6,7.6,11,14.5]){const t=.36;b.at(m+u,H-.35+(ry+.35)*t,.9-(D/2+.9)*t,0,-Math.atan2(D/2+.9,ry+.35));S(9);b.box(0,-.6,-.02,1.0,1.4,.12,DK);S(2.3);b.box(0,-.5,.05,.82,1.2,.06,GL);b.pop()}
    /* the gable of the entrance */
    b.at(m,0,0);const g=5.6,gd=4.1,gy=3.05,gh=5.0;S(.2);b.box(0,-3,gd/2,g*2,gy+3,gd,SM);b.poly([[-g,gy,gd],[g,gy,gd],[0,gy+gh,gd]],SM);S(7);b.box(0,-2.5,gd/2,g*2+.2,3.05,gd+.2,C.stone);
    const e=1.25,k=gh/g,ez=gd+1.3,A=[-g-e,gy-e*k],Q=[0,gy+gh+.12],Z=[g+e,gy-e*k];S(3);b.poly([[Q[0],Q[1],ez],[Q[0],Q[1],-7],[A[0],A[1],-7],[A[0],A[1],ez]],RF);b.poly([[Z[0],Z[1],ez],[Z[0],Z[1],-7],[Q[0],Q[1],-7],[Q[0],Q[1],ez]],RF);S(4);b.poly([[Q[0],Q[1]-.14,-1],[Q[0],Q[1]-.14,ez],[A[0],A[1]-.14,ez],[A[0],A[1]-.14,-1]],TM);b.poly([[Z[0],Z[1]-.14,-1],[Z[0],Z[1]-.14,ez],[Q[0],Q[1]-.14,ez],[Q[0],Q[1]-.14,-1]],TM);
    /* barge boards with a string of icicle lights */
    for(const[P0,P1]of[[A,Q],[Q,Z]]){S(4);b.poly([[P0[0],P0[1]-.62,ez+.02],[P1[0],P1[1]-.62,ez+.02],[P1[0],P1[1]+.04,ez+.02],[P0[0],P0[1]+.04,ez+.02]],TM);b.poly([[P1[0],P1[1]-.62,ez-.02],[P0[0],P0[1]-.62,ez-.02],[P0[0],P0[1]+.04,ez-.02],[P1[0],P1[1]+.04,ez-.02]],TM);S(9);for(let i=0;i<34;i++){const t=(i+.5)/34,l=.12+.3*rnd(i,P0[0]);b.box(P0[0]+(P1[0]-P0[0])*t,P0[1]+(P1[1]-P0[1])*t-.6-l,ez+.04,.025,l,.02,WH)}}
    S(4);for(const x of[-g+.1,-3.2,3.2,g-.1])b.box(x,.5,gd+.02,.2,x*x<20?gy+1.9-.5:gy-.5,.14,TM);b.box(0,gy+.35,gd+.02,.2,gh-.6,.14,TM);b.box(0,gy+.05,gd+.02,g*2,.2,.14,TM);b.box(0,gy+1.75,gd+.02,7.0,.18,.14,TM);
    S(4);b.box(0,.1,gd+.02,2.4,2.4,.16,TM);S(2.3);for(const u of[-.55,.55])b.box(u,.5,gd+.08,.85,1.85,.06,GL);b.at(0,0,gd+.02);S(7);ring(2.5,2.85,.6,.3,C.stone,9);b.pop();for(const u of[-4.3,4.3])win(u,.95,1.5,1.45,TM,{t:.66,z:gd,p:1});
    sign('HAN',0,gy+1.32,gd+.14,.66);sign('GREWELN',0,gy+.62,gd+.14,.66);b.pop();
    {const G=pads(L,R),l=G.at(m,14);W.clear.push([...G.at(m,8),6],[l[0],l[1],5])}
    /* lanterns by the door and firs in tubs */
    b.at(m,0,5.6);for(const s of[-1,1]){S(4);b.box(s*2.2,-.6,0,.7,1.1,.7,TM);S(9);b.at(s*2.2,.45,0);b.taper([[0,.5,.5],[1.7,.02,.02]],col('#2f4a34'));b.pop()}b.pop();b.pop()}}
}

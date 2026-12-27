import * as THREE from 'three';
import {obb,col} from './util.js';
import {lambert} from './shade.js';
import {square,SQ_SIGNS} from './square.js';
import {city,CITY_SIGNS} from './city.js';import {repere} from './repere.js';
/* The shops at the way out to Sibiu, the parish church in Gura Câmpului and the bell towers of the other churches.
   Positions and outlines are measured; the fronts are drawn after the general look of such buildings. */
const SIGN=[
 ['DEDEMAN','#d9772f','#1c3f86',9],['Dedeman','#1c3f86','#ffffff',4],['McDonald’s','#1d3a2a','#ffffff',5],['M','#1d3a2a','#f6b91a',1.1],
 ['Shopping Park Mediaș','#20262b','#ffffff',9],['ALTEX','#c8231f','#ffffff',4],['Flanco','#1b3f9c','#ffffff',4],['Sinsay','#141414','#ffffff',4],['CCC','#f4c21d','#161616',3],['C&A','#f1f1ee','#b5202a',3],['TAKKO','#f3cf1f','#1d1d1d',4],['dm','#f3f2ee','#26397a',2.4],['Hervis','#b9211f','#ffffff',4],['Noriel','#2f8fc4','#ffffff',4],
 ['JYSK','#1f3f77','#ffffff',4],['Pepco','#2554a0','#ffffff',4],['Deichmann','#1d6a45','#ffffff',5],['KiK','#f4f2ee','#c8231f',1.9],
 ['Kaufland','#c5211d','#ffffff',6],['Grădină și construcții','#e9e6df','#1c3f86',11.5],['McDrive','#1d3a2a','#f6b91a',3.4],['Intrare','#e9e6df','#1c3f86',3],['HOTEL CENTRAL','#8d2320','#ffffff',9],['CENTRAL','','#5d6266',9],['PRIMĂRIA MEDIAȘ','','#2a2622',10],['D','#1d7a45','#ffffff',1.9],...SQ_SIGNS,...CITY_SIGNS];
export function shops({b,S,C,B,W,scene,awin,ring,arc}){
  const PI=Math.PI,K=k=>B.find(o=>o.k===k),signs=[];
  /* one row of the sheet of lettering, w metres wide, h high, standing in front of the wall */
  const sign=(t,x,y,z,h,ry=0)=>{const i=SIGN.findIndex(s=>s[0]===t),w=h*SIGN[i][3]*.55;b.at(x,y,z,ry);signs.push([i,b.M.clone(),w,h]);b.pop();return w};
  /* a frame on the wall from p to q: x along it, z outwards, 0 in its middle */
  const wall=(o,p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),c=obb(o.r);let nx=(q[1]-p[1])/L,nz=-(q[0]-p[0])/L;const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2;if((mx-c.x)*nx+(mz-c.z)*nz<0){nx=-nx;nz=-nz}return{L,mx,mz,ry:Math.atan2(nx,nz)}};
  const edges=o=>o.r.map((p,i)=>wall(o,p,o.r[(i+1)%o.r.length]));
  const facing=(o,x,z)=>edges(o).filter(e=>e.L>12).sort((a,c)=>{const f=e=>{const dx=x-e.mx,dz=z-e.mz,l=Math.hypot(dx,dz);return-(dx*Math.sin(e.ry)+dz*Math.cos(e.ry))/l*Math.sqrt(e.L)};return f(a)-f(c)})[0];
  const GR=col('#8e9296'),DK=col('#3b4045'),WH=col('#c9c9c5'),BLU=col('#22396a'),ORA=col('#c8662a'),GN=col('#1f3b2b'),GL=C.glass,WD=col('#6b4a30'),RED=col('#8a3a34');
  /* a run of shop windows with doors, x0..x1 on the wall */
  const glaze=(x0,x1,h,door)=>{const n=Math.max(1,Math.round((x1-x0)/2.1)),s=(x1-x0)/n;S(2.3);b.box((x0+x1)/2,.15,.1,x1-x0,h,.1,GL);S(5);for(let i=0;i<=n;i++)b.box(x0+i*s,.1,.18,.09,h+.1,.1,DK);b.box((x0+x1)/2,.05,.2,x1-x0,.18,.12,DK);b.box((x0+x1)/2,h*.72,.18,x1-x0,.07,.08,DK);if(door!==undefined){for(const e of[-1.25,1.25])b.box(door+e,.1,.24,.12,2.5,.14,WH);b.box(door,2.5,.3,3.1,.16,1.2,WH)}};
  /* the signs are square boxes that stand up over the edge of the roof on a steel frame */
  const cube=(t,x,h)=>{const bg=col(SIGN.find(s=>s[0]===t)[1]);S(5);b.box(x,h-1.9,.75,3.9,3.9,.5,bg);for(const e of[-2.05,2.05]){b.box(x+e,.1,.75,.14,h+2,.14,GR);b.box(x+e,h-.4,.4,.1,.1,.8,GR)}const k=SIGN.find(s=>s[0]===t)[3]*.55;sign(t,x,h+.05,1.03,Math.min(2.6,3.5/k))};
  const base=(o,e)=>W.h(e.mx+Math.sin(e.ry)*2,e.mz+Math.cos(e.ry)*2);
  const cart=(x,z)=>{S(5);b.at(x,0,z);b.box(0,2.2,0,2.6,.06,5,WH);for(const u of[-1.2,1.2])for(const v of[-2.3,0,2.3])b.tube([u,0,v],[u,2.2,v],.03,.03,6,DK);for(let i=0;i<9;i++){const v=-2.1+i*.42;b.box(0,.5,v,.5,.03,.03,GR);b.box(0,.95,v,.54,.03,.03,GR);b.box(-.25,.45,v,.02,.52,.02,GR);b.box(.25,.45,v,.02,.52,.02,GR)}b.pop()};
  {const o=K('dedeman');if(o){const e=facing(o,-2400,2140),h=o.h,y=base(o,e);b.at(e.mx,y,e.mz,e.ry);const L=e.L;
    S(5);for(let x=-L/2+.6;x<L/2;x+=1.2)b.box(x,3.9,.09,1.16,h-3.25,.1,BLU);b.box(0,0,.1,L,.7,.16,DK);b.box(0,h+.35,.12,L+.3,.5,.4,DK);b.box(0,h-.9,.16,L,.55,.2,ORA);b.box(0,3.44,.16,L,.3,.2,WH);
    glaze(-L/2+8,L/2-26,3.2);
    for(const[px,t,w]of[[-L*.16,'DEDEMAN',24],[L*.27,'Grădină și construcții',18]]){S(5);b.box(px,0,1.1,w,h+1.6,2.2,ORA);b.box(px,h+1.6,1.15,w+.3,.3,2.5,BLU);b.at(px,0,2.2);S(5);b.box(0,0,-.2,w*.5,3.5,.5,DK);glaze(-w*.24,w*.24,3.1,0);b.pop();sign(t,px,h-1.6,2.3,t==='DEDEMAN'?4:1.8)}
    for(const x of[-L*.36,L*.08]){cart(x,9)}
    b.pop();
    // rooflights and the covered yard behind
    const q=obb(o.r);b.at(q.x,o.top,q.z,q.ry);S(5);const lo=q.hu>q.hv;for(let i=-4;i<=4;i++){if(lo)b.box(i*q.hu*.2,.3,0,1.6,.5,q.hv*1.5,WH);else b.box(0,.3,i*q.hv*.2,q.hu*1.5,.5,1.6,WH)}b.pop();
    }}
  {const o=K('shopping');if(o){const e=facing(o,-2130,2110),h=o.h,y=base(o,e),L=e.L;b.at(e.mx,y,e.mz,e.ry);S(5);for(let x=-L/2+.75;x<L/2;x+=1.5)b.box(x,4,.09,1.46,h-3.35,.1,x*7%5>2?WH:GR);b.box(0,h+.35,.12,L+.3,.45,.4,DK);b.box(0,3.35,1.3,L,.28,2.6,DK);for(let x=-L/2+2;x<L/2;x+=9)b.tube([x,0,2.4],[x,3.4,2.4],.07,.07,8,DK);
    const T=['KiK','ALTEX','Sinsay','CCC','C&A'],s=L/T.length;T.forEach((t,i)=>{const x=-L/2+(i+.5)*s;glaze(x-s/2+.7,x+s/2-.7,3.05,x);cube(t,x,h)});b.pop()}}
  {const o=B.find(o=>o.s===3&&Math.hypot(o.x+2148,o.z-2157)<14);if(o){const e=facing(o,-2090,2140),h=o.h,y=base(o,e),L=e.L;b.at(e.mx,y,e.mz,e.ry);S(5);for(let x=-L/2+.75;x<L/2;x+=1.5)b.box(x,3.9,.09,1.46,Math.max(.6,h-3.2),.1,GR);b.box(0,h+.35,.12,L+.3,.45,.4,DK);b.box(0,3.35,1.2,L,.25,2.4,DK);const T=['D','TAKKO','Flanco','Pepco','dm','JYSK'],s=L/6;T.forEach((t,i)=>{const x=-L/2+(i+.5)*s;glaze(x-s/2+.7,x+s/2-.7,3,x);cube(t,x,h)});b.pop()}}
  {const o=K('kaufland');if(o){const e=facing(o,-2040,2200),h=o.h,y=base(o,e),L=e.L;b.at(e.mx,y,e.mz,e.ry);S(5);b.box(0,3.6,.12,L,Math.max(1,h-3),.16,WH);b.box(0,h+.35,.12,L+.3,.45,.4,RED);b.box(0,3.3,1.3,L*.8,.3,2.6,RED);glaze(-L*.38,L*.38,3,L*.18);sign('Kaufland',L*.18,h+1.4,.4,2.6);S(5);b.box(L*.18,h,.1,9.4,3,.3,RED);cart(-L*.3,7);b.pop()}}
  {const o=K('mcd');if(o){const q=obb(o.r),h=o.h,y=W.h(q.x,q.z);b.at(q.x,y,q.z,q.ry);const a=q.hu,c=q.hv;S(5);b.box(0,h-.9,0,a*2+.3,1.15,c*2+.3,GN);b.box(0,h-1.25,0,a*2+1.6,.32,c*2+1.6,WH);S(4);for(const s of[1,-1]){b.box(a*.55,0,s*c,a*.8,h-.9,.24,WD);b.box(s*a,0,0,.24,h-.9,c*1.1,WD)}
      for(const s of[1,-1]){b.at(0,0,s*c,s>0?0:PI);glaze(s>0?-a+.5:-a*.1,s>0?a*.1:a-.5,2.9,s>0?-a*.45:undefined);sign('McDonald’s',s>0?a*.5:-a*.45,h-.35,.28,1);b.pop();b.at(s*a,0,0,s*PI/2);S(5);b.box(0,1.1,.3,1.8,1.3,.5,DK);S(2.3);b.box(0,1.25,.52,1.5,1,.1,GL);sign('McDrive',0,h-.35,.28,.85);b.pop()}
      S(5);b.box(-a*.3,h+.3,0,3,1.1,2,GR);b.box(a*.4,h+.3,c*.2,2,.8,1.6,GR);b.pop();
      // the tall mast by the road and the order boards on the lane
      const mx=-2302,mz=2222,my=W.h(mx,mz);b.at(mx,my,mz,-.7);S(5);b.box(0,-.5,0,1.5,13.5,.5,GN);b.box(0,13,0,2.1,2.1,.52,GN);sign('M',0,14,.3,1.9);sign('M',0,14,-.3,1.9,PI);b.pop();W.col.addPost(mx,mz,.3);
      for(const[x,z]of[[-2334,2196],[-2328,2189]]){b.at(x,W.h(x,z),z,2.4);S(5);b.box(0,0,0,.12,1,.12,DK);b.box(0,.9,0,1.5,1.5,.14,DK);S(2.3);b.box(0,1,.08,1.35,1.3,.04,GL);b.pop();W.col.addPost(x,z,.3)}}}

  /* ---- the parish church "Buna Vestire" ---- */
  const cross=(y,s=1)=>{S(5);b.box(0,y,0,.09*s,1.7*s,.09*s,C.gold);b.box(0,y+1*s,0,.8*s,.09*s,.09*s,C.gold)};
  const helmet=(r,y,h,cl,n=12)=>{S(5);b.lathe([[r*1.12,y-.12],[r*1.1,y+.1*h],[r*.95,y+.3*h],[r*.62,y+.55*h],[r*.24,y+.76*h],[r*.1,y+.9*h],[.04,y+h]],n,cl,false)};
  {const o=K('bunavestire');if(o){const RF=col('#4d3631'),WT=col('#dcd8ce'),ST=col('#a8926a'),MT=col('#b9bcbe'),q=obb(o.r),A=[-989.3,-508.8],Z=[-967.5,-485.1],dx=Z[0]-A[0],dz=Z[1]-A[1];
    const crs=(y,s)=>{S(5);b.ball(0,y,0,.2*s,.2*s,.2*s,MT,10,8);b.box(0,y,0,.09*s,1.7*s,.09*s,MT);b.box(0,y+1*s,0,.85*s,.09*s,.09*s,MT)};
    /* a steep square roof that turns out at the eaves */
    const spire=(a,y,h)=>{S(3);b.taper([[y,a+.75,a+.75],[y+h*.10,a+.28,a+.28],[y+h*.26,a*.74,a*.74],[y+h*.6,a*.36,a*.36],[y+h,.05,.05]],RF);S(4);b.box(0,y-.12,0,a*2+1.5,.14,a*2+1.5,RF)};
    /* x runs from the door to the altar */
    b.at(q.x,o.b-.15,q.z,-Math.atan2(dz,dx));const hl=14.2,w=6.4,H=8.4;
    S(7);b.box(0,-1.8,0,hl*2-3,2.3,w*2+.3,C.plinth);S(9);b.box(-1.5,.4,0,hl*2-3-.4,H-.4,w*2,WT);
    // the altar apse and the round choirs on the sides
    const apse=(x,z,r,ry,n)=>{b.at(x,0,z,ry);S(7);b.lathe([[r+.15,-1.8],[r+.15,.5]],20,C.plinth,false);S(9);b.lathe([[r,.4],[r,H-1.2]],20,WT,false);b.lathe([[r+.02,H-2.75],[r+.1,H-2.7],[r+.1,H-2.6],[r+.02,H-2.55]],20,WT,false);S(4);b.lathe([[r,H-1.25],[r+.75,H-1.15],[r+.75,H-1]],20,RF,false);S(3);b.lathe([[r+.75,H-1.0],[r*.55,H+.6],[.1,H+1.7]],20,RF,false);
      for(let k=0;k<n;k++){const t=(k+.5)/n*PI-PI/2;awin(Math.sin(t)*(r-.03),1.7,Math.cos(t)*(r-.03),.42,3.6,t,0,.1,.12,9)}for(let k=0;k<11;k++){const t=(k+.5)/11*PI-PI/2;awin(Math.sin(t)*(r-.03),H-2.35,Math.cos(t)*(r-.03),.3,.75,t,0,.07,.1,9)}b.pop()};
    apse(hl-3,0,4.7,PI/2,3);for(const s of[1,-1])apse(2,s*(w-.6),4.1,s>0?0:PI,3);
    for(const s of[1,-1]){const r=s>0?0:PI;S(4);b.box(-1.5,H-.1,s*(w+.35),hl*2-2.6,.16,1,RF);for(const x of[-9,-7,-5])awin(x,1.7,s*(w-.02),.5,4.4,r,0,.12,.14,9);for(const x of[8.2])awin(x,1.7,s*(w-.02),.5,4.4,r,0,.12,.14,9);S(9);for(const x of[-10,-8,-6,-4])b.box(x,.4,s*(w+.04),.3,H-.6,.16,WT)}
    S(3);const ridge=2.7;b.poly([[-hl-.1,H+.05,w+.8],[hl-3,H+.05,w+.8],[hl-3,H+ridge,0],[-hl-.1,H+ridge,0]],RF);b.poly([[hl-3,H+.05,-w-.8],[-hl-.1,H+.05,-w-.8],[-hl-.1,H+ridge,0],[hl-3,H+ridge,0]],RF);S(9);b.poly([[hl-3,H,w],[hl-3,H,-w],[hl-3,H+ridge-.1,0]],WT);
    // the low tower over the middle, in two steps
    b.at(2,0,0);S(9);b.box(0,H,0,8.2,2.5,8.2,WT);for(let k=0;k<4;k++){const r=k*PI/2;for(let i=0;i<7;i++){const x=(i-3)*1.02;awin(Math.sin(r)*4.08+Math.cos(r)*x,H+1.35,Math.cos(r)*4.08-Math.sin(r)*x,.3,.85,r,0,.07,.1,9)}}S(3);b.taper([[H+2.4,4.9,4.9],[H+3.9,2.6,2.6]],RF);S(9);b.lathe([[3.05,H+2.9],[3.05,H+5.6]],8,WT,false,PI/8);for(let k=0;k<8;k++){const t=k/8*PI*2,R=3.05*Math.cos(PI/8);awin(Math.sin(t)*R,H+4.1,Math.cos(t)*R,.45,1.15,t,0,.09,.1,9)}S(4);b.lathe([[3.0,H+5.5],[3.8,H+5.6],[3.8,H+5.75]],8,RF,false,PI/8);S(3);b.lathe([[3.8,H+5.75],[2.9,H+6.5],[1.3,H+8.4],[.06,H+10.4]],8,RF,false,PI/8);crs(H+10.5,1);b.pop();
    // two square towers either side of the door
    for(const s of[1,-1]){b.at(-hl+1.9,0,s*(w-1.35));const a=1.95,T=16.4;S(7);b.box(0,-1.8,0,a*2+.2,2.3,a*2+.2,C.plinth);S(9);b.box(0,.4,0,a*2,T-.4,a*2,WT);for(const y of[6.6,9.7,12.6])b.box(0,y,0,a*2+.1,.12,a*2+.1,WT);
      for(let k=0;k<4;k++){const r=k*PI/2,X=Math.sin(r)*a,Zz=Math.cos(r)*a;b.at(X,0,Zz,r);awin(0,1.6,-.02,.34,4,0,0,.09,.12,9);awin(0,7.4,-.02,.46,1.35,0,0,.12,.12,9);awin(0,10.4,-.02,.46,1.35,0,0,.12,.12,9);S(9);b.box(0,13.0,.02,2.3,3.0,.05,WT);for(const x of[-1.2,1.2])b.box(x,13.0,.05,.1,3,.14,WT);b.box(0,15.95,.05,2.5,.1,.14,WT);for(const x of[-.7,0,.7]){awin(x,13.95,.03,.36,1.75,0,0,.08,.1,9);S(9);for(let j=0;j<4;j++)b.box(x-.26+j*.17,13.15,.07,.06,.6,.06,WT)}b.box(0,13.75,.08,2.3,.08,.12,WT);b.pop()}
      spire(a,T,5.8);crs(T+5.9,.95);b.pop()}
    // the front: a half-round gable between the towers
    b.at(-hl+1.0,0,0,-PI/2);S(9);b.box(0,.4,0,w*2-6.4,10.2,1,WT);b.box(0,10.5,.05,6.6,.16,1.1,WT);{const R=3.1,n=18;for(let i=0;i<n;i++){const t=i/n*PI,u=(i+1)/n*PI,P=[Math.cos(t)*R,10.6+Math.sin(t)*R*.86],Q=[Math.cos(u)*R,10.6+Math.sin(u)*R*.86];b.poly([[0,10.6,.35],[P[0],P[1],.35],[Q[0],Q[1],.35]],WT);b.poly([[0,10.6,-.4],[Q[0],Q[1],-.4],[P[0],P[1],-.4]],WT);b.poly([[P[0],P[1],.5],[P[0],P[1],-.5],[Q[0],Q[1],-.5],[Q[0],Q[1],.5]],RF);const k=.9;b.poly([[P[0]*k,10.6+(P[1]-10.6)*k,.5],[P[0],P[1],.5],[Q[0],Q[1],.5],[Q[0]*k,10.6+(Q[1]-10.6)*k,.5]],WT)}}
    // the porch on two levels: lobed arches on yellow stone columns, an open balcony above
    const X=[-4.1,-1.5,1.5,4.1],D0=1.2,D1=5.0,Y1=4.1,Y2=7.0;S(7);b.box(0,-1.2,3.2,9.4,1.45,4.6,C.stone);for(const k of[0,1,2])b.box(0,-1.2,5.6+k*.35,5,1.25-k*.25,.5,C.stone);
    const arc3=(x,z,wd,ry)=>{b.at(x,0,z,ry);S(9);const h=wd/2,lb=[];for(let i=0;i<=5;i++){const t=i/5*PI/2;lb.push([h-.02-Math.sin(t)*h*.42,2.75+(1-Math.cos(t))*.32+Math.sin(t)*.12])}for(let i=0;i<=8;i++){const t=i/8*PI;lb.push([Math.cos(t)*h*.56,3.2+Math.sin(t)*h*.5])}for(let i=5;i>=0;i--){const p=lb[i];lb.push([-p[0],p[1]])}for(const e of[.16,-.16])for(let i=0;i<lb.length-1;i++){const p=lb[i],q=lb[i+1];if(Math.abs(p[0]-q[0])<1e-3)continue;const P=[[p[0],p[1],e],[p[0],Y1,e],[q[0],Y1,e],[q[0],q[1],e]];b.poly(e>0?P:P.reverse(),WT)}for(let i=0;i<lb.length-1;i++){const p=lb[i],q=lb[i+1];b.poly([[p[0],p[1],.16],[q[0],q[1],.16],[q[0],q[1],-.16],[p[0],p[1],-.16]],WT)}b.pop()};
    for(let i=0;i<3;i++)arc3((X[i]+X[i+1])/2,D1,X[i+1]-X[i]-.3,0);for(const x of[X[0],X[3]])arc3(x,(D0+D1)/2,D1-D0-.3,PI/2);
    const posts=[];for(const x of X)posts.push([x,D1]);for(const x of posts){b.at(x[0],0,x[1]);S(7);b.lathe([[.3,.2],[.3,.4],[.2,.5],[.19,2.4],[.3,2.6]],12,ST);b.box(0,2.6,0,.62,.16,.62,ST);S(9);b.box(0,2.74,0,.34,Y1-2.74,.34,WT);b.box(0,Y1,0,.36,Y2-Y1,.36,WT);b.pop();const P=new THREE.Vector3(x[0],0,x[1]).applyMatrix4(b.M);W.col.addPost(P.x,P.z,.3)}
    S(9);b.box(0,Y1,(D0+D1)/2,8.7,.24,D1-D0+.5,WT);b.box(0,Y1+.2,D1,8.5,.95,.16,WT);for(const x of[X[0],X[3]])b.box(x,Y1+.2,(D0+D1)/2,.16,.95,D1-D0,WT);b.box(0,Y2-.35,D1,8.5,.35,.34,WT);for(const x of[X[0],X[3]])b.box(x,Y2-.35,(D0+D1)/2,.34,.35,D1-D0,WT);S(4);b.box(0,Y2-.02,3.0,9.7,.16,5.4,RF);S(3);b.poly([[-4.9,Y2+.14,5.75],[4.9,Y2+.14,5.75],[2.3,Y2+2.3,.6],[-2.3,Y2+2.3,.6]],RF);b.poly([[4.9,Y2+.14,5.75],[4.9,Y2+.14,.4],[2.3,Y2+2.3,.6]],RF);b.poly([[-4.9,Y2+.14,.4],[-4.9,Y2+.14,5.75],[-2.3,Y2+2.3,.6]],RF);
    // painted wall and the red-brown door behind the columns
    S(4);const DR=col('#7a3322');b.box(0,.25,.98,1.9,2.9,.16,DR);b.box(0,.25,1.07,.05,2.9,.05,C.dark);for(const x of[-.48,.48])for(const y of[.5,1.8])b.box(x,y,1.06,.62,1.05,.05,col('#8e4028'));S(9);const PC=['#4d5a60','#6f5f45','#5f463e','#525c4e','#7d7052'].map(col);for(let k=0;k<4;k++){const x=[-3.2,-2,2,3.2][k];b.box(x,.9,.87,.95,2.3,.06,PC[k]);b.box(x,Y1+.9,.87,.95,1.7,.06,PC[(k+2)%5]);for(const y of[2.35,Y1+1.95])b.ball(x,y,.93,.2,.2,.03,C.gold,12,8);b.box(x,1.1,.91,.42,1.15,.04,PC[(k+1)%5]);b.box(x,Y1+1.05,.91,.42,.8,.04,PC[(k+3)%5])}b.box(0,3.3,1.0,1.9,.7,.05,PC[4]);S(2);b.box(0,Y1+.3,.85,1.2,2.1,.08,C.glass);
    // carved wooden shrine beside the steps
    b.at(-3.6,-.1,7.2);S(4);for(const x of[-.6,.6])b.box(x,0,0,.14,2.3,.14,C.wood);b.box(0,.9,0,1.2,.1,.5,C.wood);b.box(0,1,-.08,1.1,1.2,.06,PC[1]);b.poly([[-.95,2.2,.4],[.95,2.2,.4],[0,3.2,.4]],C.wood);S(3);b.poly([[-1,2.15,.45],[0,3.25,.45],[0,3.25,-.45],[-1,2.15,-.45]].reverse(),RF);b.poly([[1,2.15,.45],[0,3.25,.45],[0,3.25,-.45],[1,2.15,-.45]],RF);b.pop();
    b.pop();
    /* the fence: white pillars and black ironwork on a grey footing; it leaves the streets and the gate free */
    {const x0=-hl-7.4,x1=hl+4.4,zz=w+5.6,R=[[x0,-zz],[x1,-zz],[x1,zz],[x0,zz],[x0,-zz]],IR=col('#1d1d1f'),GY=col('#7c7a76');for(let e=0;e<4;e++){const[p,r]=[R[e],R[e+1]],L=Math.hypot(r[0]-p[0],r[1]-p[1]),n=Math.round(L/2.7),al=e%2===0;let pr=null;for(let i=0;i<=n;i++){const x=p[0]+(r[0]-p[0])*i/n,zv=p[1]+(r[1]-p[1])*i/n,P=new THREE.Vector3(x,0,zv).applyMatrix4(b.M),nr=W.near(P.x,P.z);if(nr&&nr.d<nr.e.w/2+.6||W.col.inside(P.x,P.z)||e===3&&Math.abs(zv)<1.6){pr=null;continue}const y=W.h(P.x,P.z)-o.b+.15;
        S(9);b.box(x,y-.4,zv,.46,2.25,.46,WT);S(4);b.box(x,y+1.85,zv,.62,.12,.62,RF);W.col.addPost(P.x,P.z,.28);if(pr){const mx=(x+pr[0])/2,mz=(zv+pr[1])/2,ln=L/n,my=Math.min(y,pr[2]);b.at(mx,0,mz,al?0:PI/2);S(7);b.box(0,my-.5,0,ln,.95+Math.abs(y-pr[2]),.3,GY);S(5);for(const h of[.62,1.5])b.box(0,my+h,0,ln-.4,.04,.04,IR);for(let k=0;k<13;k++){const u=(k-6)*(ln-.6)/13;b.box(u,my+.45,0,.028,1.3,.028,IR);if(k%3===1)b.lathe([[.0,my+1.72],[.05,my+1.78],[.0,my+1.92]].map(v=>v),4,IR,false)}b.pop();W.col.addSeg(pr[3],pr[4],P.x,P.z,.18,1)}pr=[x,zv,y,P.x,P.z]}}}
    b.pop()}}
  /* ---- a bell tower, an altar apse and crosses for the other churches ---- */
  const TW=[col('#8d9a8f'),col('#54403c'),col('#55585c'),col('#7a8f86')];let ci=0;
  for(const o of B){if(o.k!=='chapel')continue;const q=obb(o.r);let hu=q.hu,hv=q.hv,ry=q.ry;if(hv>hu){[hu,hv]=[hv,hu];ry+=PI/2}
    if(Math.cos(ry)<0||Math.abs(Math.cos(ry))<.35&&Math.sin(ry)>0)ry+=PI;const i=ci++,cl=TW[i%4],h=o.h,wc=o.wc||C.white,rg=Math.min(6,hv*1.1);b.at(q.x,o.b-.1,q.z,ry);
    const beth=/Betel/.test(o.n||'');
    if(beth){S(5);b.at(-hu,0,0,-PI/2);S(0);b.box(0,h+1.6,.2,.22,2.6,.1,C.dark);b.box(0,h+3.1,.2,1.5,.22,.1,C.dark);b.pop()}
    else if(q.hu*q.hv*4<110){b.at(-hu*.45,h+rg*.62,0);S(4);b.box(0,0,0,1.3,1.9,1.3,C.wood);S(5);b.lathe([[1.1,1.8],[.9,2.3],[.35,3.3],[.04,4]],8,cl,false);cross(3.9,.6);b.pop()}
    else{const t=Math.min(2.1,Math.max(1.5,hv*.3)),H=h+rg*.7+3.6;b.at(-hu+t*.3,0,0);S(6);b.box(0,-1.6,0,t*2+.4,2.5,t*2+.4,C.plinth);S(0,1);b.box(0,.8,0,t*2,H-.8,t*2,wc);S(9,1);b.box(0,h,0,t*2+.35,.3,t*2+.35,C.trim);b.box(0,H-.1,0,t*2+.5,.4,t*2+.5,C.trim);
      for(let k=0;k<4;k++){const r=k*PI/2,X=Math.sin(r)*t*.99,Zz=Math.cos(r)*t*.99;awin(X,H-3.1,Zz,t*.5,2.2,r,1,.14,.14)}helmet(t*1.12,H+.3,t*2.6,cl);cross(H+t*2.6+.1,.8);
      b.at(-t,0,0,-PI/2);S(9,1);b.at(0,.1,0);ring(1.4,2.7,.25,.2,C.trim,10);S(4);b.poly(arc(1.4,2.7,10).map(p=>[p[0],p[1],.05]),C.wood);b.pop();b.pop();b.pop();
      const a=Math.min(3.6,hv*.62);b.at(hu-.4,0,0);S(6);b.lathe([[a+.2,-1.6],[a+.2,.8]],10,C.plinth,false);S(0,1);b.lathe([[a,.8],[a,h*.86]],10,wc,false);S(5);b.lathe([[a+.35,h*.85],[a*.7,h*.86+1],[.1,h*.86+2]],10,cl,false);b.pop()}
    b.pop()}
  /* ---- the town hall: bands of windows, a tiled mansard, a taller block with the entrance ---- */
  /* a band of windows by rooms: in the evening only some of them are lit */
  const rib=(L,y,z,d,sd)=>{const n=Math.max(1,Math.round(L/3.1));for(let i=0;i<n;i++){const h=Math.sin(sd*37.7+i*91.7)*4375.5;S(h-Math.floor(h)<.3?2.3:5);b.box((i+.5-n/2)*L/n,y,z,L/n,1.55,d,GL)}};
  {const o=K('primaria');if(o){const q=obb(o.r),TL=col('#7a4335'),CW=col('#d6d2c8'),h=o.h;b.at(q.x,o.b,q.z,q.ry);S(3);b.taper([[h-.1,q.hu+.7,q.hv+.7],[h+1.9,q.hu-2.6,q.hv-2.6]],TL);S(8);b.box(0,h-.3,0,q.hu*2+1.1,.3,q.hv*2+1.1,WH);b.pop();
    const m=edges(o).reduce((a,e)=>Math.hypot(e.mx+306,e.mz-151)<Math.hypot(a.mx+306,a.mz-151)?e:a);
    for(const e of edges(o)){const L=e.L,fr=e.mx===m.mx&&e.mz===m.mz;b.at(e.mx,o.b,e.mz,e.ry);S(9);b.box(0,-.6,.06,L+.2,h+.4,.14,CW);for(let f=0;f<4;f++){const y=f*2.9+.95;rib(L-1.6,y,.09,.12,f+L);S(5);const n=Math.round((L-1.6)/1.5);for(let i=0;i<=n;i++)b.box(-(L-1.6)/2+i*(L-1.6)/n,y,.13,i%4?.1:.42,1.55,.12,WH);S(8);b.box(0,y-.16,.16,L-1.4,.14,.24,C.trim);if(f<3){S(9);b.box(0,y+1.72,.12,L-1.6,.5,.1,col('#96553c'))}}
      if(fr){/* the taller part stands to the right of the middle, under its own steep tiled roof */
        b.at(L*.2,0,0);const T=h+2.6;S(9);b.box(0,4,1.9,16,T-4,4,CW);b.box(0,T,1.9,17,.4,5,C.trim);S(3);b.taper([[T+.3,8.9,3.2],[T+5.6,5.2,1.2]].map(v=>v),TL);S(7);for(const x of[-7.5,-3.8,3.8,7.5])b.box(x,-.6,3.5,.7,4.7,.7,C.stone);S(2.3);b.box(0,0,.3,15,3.7,.2,GL);S(5);for(let i=0;i<=8;i++)b.box(-7.5+i*1.875,0,.44,.1,3.7,.1,WH);
        S(2.3);for(const f of[0,1,2]){for(const s of[-1,1])b.box(s*6.1,5+f*2.9,3.9,2.6,1.6,.1,GL);b.box(0,4.6+f*2.9,3.9,7,2.2,.1,GL)}S(9);for(const x of[-7.7,-4.4,4.4,7.7])b.box(x,4,3.98,.55,T-4,.3,CW);for(const f of[0,1,2])b.box(0,4+f*2.9,4.5,f?8.2:10.5,1.05,f?1.1:1.9,CW);b.box(0,h+.4,3.95,8.4,2.2,.24,CW);
        sign('PRIMĂRIA MEDIAȘ',0,h+.75,4.12,.62);S(9);b.ball(0,h+1.85,4.08,.5,.62,.08,col('#2f3a56'),16,10);b.ball(0,h+1.8,4.14,.2,.3,.06,C.gold,12,8);S(7);for(let k=0;k<3;k++)b.box(0,-1.5,3.6+(2-k)*.35,16,1.1+k*.16,3.4+(2-k)*.7,C.stone);
        for(const x of[-3,0,3]){S(5);b.tube([x,4.9,5.4],[x*1.05,7.4,6.6],.03,.02,6,GR);S(9);b.box(x*1.05,5.9,6.5,.04,1.4,1,[col('#26397a'),col('#b79a2e'),col('#8a2320')][(x+3)/3])}
        for(const x of[-7.5,-3.8,3.8,7.5]){const P=new THREE.Vector3(x,0,3.5).applyMatrix4(b.M);W.col.addPost(P.x,P.z,.42)}b.pop()}b.pop()}}}
  /* ---- Hotel Central: six floors, upright red bands, the name on the roof ---- */
  {const o=K('hotel');if(o){const h=o.h,CW=col('#cbc9c2'),RB=col('#a5483a'),E=edges(o),m=E.reduce((a,e)=>Math.hypot(e.mx+280,e.mz-185)<Math.hypot(a.mx+280,a.mz-185)&&e.L>30?e:a);for(const e of E){const L=e.L,big=e.L>30;b.at(e.mx,o.b,e.mz,e.ry);S(9);b.box(0,3.2,.06,L+.2,h-3.1,.14,CW);b.box(0,3.15,.14,L+.3,.4,.4,CW);
      if(big){const n=Math.round((L-1.6)/1.55),w=(L-1.6)/n;for(let f=0;f<5;f++){const y=4.2+f*2.62;rib(L-1.6,y,.1,.1,f+L)}S(5);for(let i=0;i<=n;i++)b.box(-(L-1.6)/2+i*w,3.6,.2,.1,h-2.9,.26,i%2?WH:RB);b.box(0,h+.35,.25,L+.3,.42,.6,RB);b.box(0,h-1.9,.22,L-1.2,.16,.3,RB)}else{S(2.3);for(let f=0;f<5;f++)b.box(0,4.2+f*2.62,.1,1.6,1.5,.1,GL);S(5);b.box(0,h+.35,.25,L+.3,.42,.6,RB)}
      if(big&&e===m){glaze(-L/2+1.5,L/2-1.5,2.8,L*.2);S(5);b.box(0,3.0,1.7,L-1,.22,3.2,DK);b.box(L*.2,3.2,2.6,12,.8,5,CW);for(const x of[-5.6,5.6]){b.tube([L*.2+x,0,4.8],[L*.2+x,3.3,4.8],.1,.1,8,DK);const P=new THREE.Vector3(L*.2+x,0,4.8).applyMatrix4(b.M);W.col.addPost(P.x,P.z,.16)}sign('HOTEL CENTRAL',L*.2,3.6,5.13,.62);
        S(5);b.box(-L*.16,h+.75,-.6,13,.06,.08,DK);b.box(-L*.16,h+2.3,-.6,13,.06,.08,DK);for(let i=0;i<7;i++)b.box(-L*.16-6.4+i*2.13,h+.5,-.6,.07,2.4,.07,DK);sign('CENTRAL',-L*.16,h+1.55,-.52,2.3);sign('CENTRAL',-L*.16,h+1.55,-.68,2.3,PI)}b.pop()}}}
  square({b,S,C,B,W,arc,ring,sign});city({b,S,C,B,W,arc,ring,sign});repere({b,S,C,B,W,arc,ring,sign});
  /* the lettering, lit from inside once it gets dark */
  const n=SIGN.length,cv=document.createElement('canvas');cv.width=1024;cv.height=n*96;const x=cv.getContext('2d');SIGN.forEach(([t,bg,fg,a],i)=>{const w=Math.min(1024,Math.round(96*a*.55));if(bg){x.fillStyle=bg;x.fillRect(0,i*96,1024,96)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let fs=74;do{x.font=`800 ${fs}px "Alegreya Sans",Arial,sans-serif`;fs-=3}while(x.measureText(t).width>w-12&&fs>20);x.fillText(t,w/2,i*96+51)});
  const P=[],N=[],T=[],I=[],v=new THREE.Vector3();for(const[i,M,w,h]of signs){const o=P.length/3,u=Math.min(1024,Math.round(96*SIGN[i][3]*.55))/1024,nn=v.set(0,0,1).transformDirection(M).toArray();for(const[a,c]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){v.set(a*w,c*h,0).applyMatrix4(M);P.push(v.x,v.y,v.z);N.push(...nn);T.push((a+.5)*u,1-(i+.5-c*.98)/n)}I.push(o,o+1,o+2,o,o+2,o+3)}
  if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    scene.add(new THREE.Mesh(g,lambert({sign2:1,fNormal:'gSnow=0.;',fOut:'outgoingLight+=diffuseColor.rgb*uNight*.85;'},{map:tx,vertexColors:false,alphaTest:.45})))}
}

import * as THREE from 'three';
import {GB,rng,hash,col,obb} from './util.js';
import {lambert} from './shade.js';
import {scatter} from './props.js';
/* Gravestones in the cemeteries on the hill. The Jewish cemetery on Aleea Tușnad follows photographs on Wikimedia Commons that carry their
   place ("Jewish cemetery Mediaș Panorama 1-3", "... mort house", "... path facing city", "... Shoa memorial grave front"; looked at only):
   a pale stone wall along the road, a path from the mortuary towards the town, low desk-shaped stones and rounded ones on the road side,
   tall dark ones uphill. Which stone stands where is a guess, there and in the other cemeteries; nothing is written on any of them. */
const PI=Math.PI,H=Math.hypot;
const inR=(r,x,z)=>{let c=false;for(let k=0,j=r.length-1;k<r.length;j=k++)if((r[k][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[k][0])*(z-r[k][1])/(r[j][1]-r[k][1])+r[k][0])c=!c;return c};
/* a standing slab, rounded, stepped or straight at the top; the back is closed */
function slab(b,w,y0,h,t,top,c,z=0){const p=[[-w/2,y0],[w/2,y0]];if(top==='o')for(let i=0;i<=7;i++){const a=PI*i/7;p.push([Math.cos(a)*w/2,y0+h-w*.36+Math.sin(a)*w*.36])}else if(top==='s'){p.push([w/2,y0+h*.8],[w*.33,y0+h*.84]);for(let i=0;i<=5;i++){const a=PI*i/5;p.push([Math.cos(a)*w*.31,y0+h*.86+Math.sin(a)*h*.14])}p.push([-w*.33,y0+h*.84],[-w/2,y0+h*.8])}else if(top==='v')p.push([w/2,y0+h*.86],[0,y0+h],[-w/2,y0+h*.86]);else p.push([w/2,y0+h],[-w/2,y0+h]);
  b.poly(p.map(q=>[q[0],q[1],z+t/2]),c);b.poly(p.map(q=>[-q[0],q[1],z-t/2]),c);for(let i=1;i<p.length;i++){const a=p[i],d=p[(i+1)%p.length];b.poly([[a[0],a[1],z+t/2],[a[0],a[1],z-t/2],[d[0],d[1],z-t/2],[d[0],d[1],z+t/2]],c)}}
/* the low stone frame of a grave, lying in front of the stone */
function frame(b,c,w=.95,l=1.95){for(const s of[-1,1])b.box(s*(w/2-.06),-.35,l/2+.1,.12,.53,l,c);b.box(0,-.35,l+.04,w,.53,.12,c);/* filled with snow to the brim */b.box(0,-.35,l/2+.1,w-.2,.5,l-.16,[.90,.92,.95])}
const LT=[.66,.66,.64],GR=[.55,.55,.54],DK=[.15,.15,.16],PALE=[.84,.84,.81];
const KIND={
  rotund:b=>{b.box(0,-.4,0,.78,.62,.34,GR);slab(b,.62,.22,.98,.15,'o',LT);slab(b,.44,.32,.76,.02,'o',PALE,.085)},
  trepte:b=>{b.box(0,-.4,0,.98,.72,.42,GR);slab(b,.84,.32,1.22,.22,'s',GR);slab(b,.58,.42,.92,.03,'o',PALE,.12)},
  pupitru:b=>{b.taper([[-.4,.40,.2],[.62,.52,.19]],GR,false);b.box(0,.62,0,1.18,.12,.52,GR);b.poly([[-.32,.12,.215],[.32,.12,.215],[.34,.55,.208],[-.34,.55,.208]],PALE)},
  obelisc:b=>{b.box(0,-.4,0,.86,.78,.62,[.35,.35,.35]);b.box(0,.38,0,.68,.22,.5,DK);b.taper([[.6,.27,.2],[1.95,.21,.15],[2.12,.0,.0]],DK)},
  veche:b=>slab(b,.58,-.35,1.38,.13,'o',[.62,.60,.54]),
  cruce:b=>{frame(b,GR);b.box(0,-.4,0,.62,.72,.34,GR);b.box(0,.32,0,.15,1.05,.13,LT);b.box(0,.86,0,.58,.15,.13,LT)},
  placa:b=>{frame(b,DK);b.box(0,-.4,0,.95,.55,.3,DK);slab(b,.78,.15,.88,.09,'v',DK)},
  mozaic:b=>{frame(b,LT);b.box(0,-.4,0,.95,.55,.3,LT);slab(b,.72,.15,.82,.12,'s',LT);b.box(0,.97,0,.06,.34,.06,DK);b.box(0,1.15,0,.24,.06,.06,DK)},
  lemn:b=>{b.box(0,-.3,0,.09,1.5,.07,[.33,.23,.16]);b.box(0,.78,0,.52,.09,.06,[.33,.23,.16]);b.box(0,-.3,1,.8,.42,1.7,[.86,.88,.92])}};
const FR=['cruce','placa','mozaic','lemn'];
export function cimitire(W,scene,opt,B){const C=W.col,L={},COL={},R=rng(913),mat=lambert({snow:.5}),lay=(k,x,z,ry,s,t)=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,W.h(x,z),z),new THREE.Quaternion().setFromEuler(new THREE.Euler((R()-.5)*.05+(FR.includes(k)?-Math.atan(Math.max(-.55,Math.min(.55,(W.h(x+Math.sin(ry)*2,z+Math.cos(ry)*2)-W.h(x,z))/2))):0),ry+(R()-.5)*.09,(R()-.5)*.08,'YXZ')),new THREE.Vector3(s,s*(.9+R()*.22),s));(L[k]??=[]).push(m);(COL[k]??=[]).push(new THREE.Color(t,t*(.97+R()*.04),t*(.93+R()*.07)));C.addPost(x,z,.3);return m};
  const near=(x,z,g)=>{const e=W.near(x,z,()=>true);return!!e&&e.d<e.e.w/2+g+(e.e.drive&&e.e.walk?1.7:0)};
  /* along Aleea Tușnad: u runs from the mortuary towards the town, v uphill from the middle of the road */
  const O=[15,815],D=[-.59,-.8074],N=[-.8074,.59],at=(u,v)=>[O[0]+D[0]*u+N[0]*v,O[1]+D[1]*u+N[1]*v],PV=14.5,U0=2,U1=112,V1=52,rd=Math.atan2(-N[0],-N[1]);
  const jew=(x,z,g=0)=>{const a=x-O[0],c=z-O[1],u=a*D[0]+c*D[1],v=a*N[0]+c*N[1];return u>U0-14-g&&u<U1+g&&v>0&&v<V1+g};
  for(let v=5.6;v<V1-2;v+=2.7)for(let u=U0+3;u<U1-2;u+=1.45){const up=v>PV,X=u+(R()-.5)*.35,V=v+(R()-.5)*.3;if(Math.abs(V-PV)<1.5)continue;const thick=up?Math.max(0,1-(V-PV)/42)*(u<62?.82:.34)*(.55+.45*hash(Math.floor(u/7),Math.floor(v/6))):.72*(.6+.4*hash(Math.floor(u/5),3));if(R()>thick)continue;const[x,z]=at(X,V);if(C.inside(x,z)||C.resolve(x,z,.55)[4]||near(x,z,1.2)||Math.abs(X-90)<3.6&&V>PV+1.3&&V<PV+7.4)continue;
    const r=R(),k=up?r<.42?'obelisc':r<.72?'veche':r<.88?'trepte':'rotund':r<.34?'pupitru':r<.66?'rotund':r<.9?'trepte':'veche';lay(k,x,z,rd,.88+R()*.26,.82+R()*.2)}
  const b=new GB(),ST=col('#c9c0ab'),CP=col('#b3ab9a'),PT=col('#8f8775');
  /* the wall along the road, stepping down with it; an opening by the mortuary */
  for(let u=U0;u<U1;u+=2.75){const[x0,z0]=at(u,4),[x1,z1]=at(u+2.75,4),mx=(x0+x1)/2,mz=(z0+z1)/2;if(C.inside(mx,mz)||near(mx,mz,.35))continue;const y=(W.h(x0,z0)+W.h(x1,z1))/2;b.at(mx,y,mz,Math.atan2(D[0],D[1]));b.box(0,-.7,0,.36,2.25+.03*(hash(u,1)-.5),2.76,ST);b.box(0,1.55,0,.5,.1,2.76,CP);b.pop();C.addSeg(x0,z0,x1,z1,.2,1)}
  /* the path, a hand's breadth above the snow, with its stone edge */
  for(let u=U0-8;u<U1;u+=1.5){const e=[];for(const[a,c]of[[u,PV-.62],[u+1.5,PV-.62],[u+1.5,PV+.62],[u,PV+.62]]){const[x,z]=at(a,c);e.push([x,W.h(x,z)+.045,z])}const[mx,mz]=at(u+.75,PV);if(C.inside(mx,mz))continue;b.poly(e,PT);b.poly(e.slice().reverse(),PT);const[x,z]=at(u+.75,PV+.7);b.at(x,W.h(x,z),z,Math.atan2(D[0],D[1]));b.box(0,-.2,0,.1,.3,1.44,CP);b.pop()}
  /* the memorial: three upright tablets, the middle one taller, behind a kerbed plot */
  {const[x,z]=at(90,PV+6),y=W.h(x,z);b.at(x,y,z,rd);b.box(0,-1.6,0,3.0,1.85,.6,LT);for(const[u,w,h]of[[-1,.92,1.7],[0,1.0,1.95],[1,.92,1.7]]){b.box(u*.98,.25,0,w,h,.24,PALE);b.box(u*.98,.25+h,0,w+.06,.07,.3,LT)}for(const s of[-1,1])b.box(s*1.5,-2,1.9,.22,2.06,3.4,LT);b.box(0,-2,3.55,3.2,2.06,.22,LT);b.box(0,-2,1.9,2.8,1.98,3.2,GR);b.pop();for(const u of[-1,0,1])C.addPost(x+Math.cos(rd)*u,z-Math.sin(rd)*u,.5)}
  /* a cross on the roof of the chapel beside the mortuary */
  {const o=B.find(q=>q.r&&H(q.x-1,q.z-841.6)<4);if(o){const q=obb(o.r),y=o.top+Math.max(0,...(o.rv||[]).map(v=>v[2]));b.at(q.x,y-.15,q.z,q.ry+PI/2);b.box(0,0,0,.09,1.35,.09,DK);b.box(0,.8,0,.62,.09,.09,DK);b.pop()}}
  {const m=b.mesh(lambert({snow:.25}));m.geometry.computeBoundingSphere();m.boundingSphere=m.geometry.boundingSphere;scene.add(m);W.thin.push({m,d:420})}
  const CD=W.candele=[],CM=[];
  /* the other cemeteries: rows along the longest side, with aisles, thinner towards the far end */
  for(const a of W.areas){if(a.k!=='cemetery')continue;const r=a.r[0];let bl=0,an=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=H(q[0]-p[0],q[1]-p[1]);if(l>bl){bl=l;an=Math.atan2(q[0]-p[0],q[1]-p[1])}x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});
    const s=Math.sin(an),c=Math.cos(an),cx=(x0+x1)/2,cz=(z0+z1)/2,Q=H(x1-x0,z1-z0)/2,far=z1>1200;for(let v=-Q,j=0;v<Q;v+=3.15,j++)for(let u=-Q,i=0;u<Q;u+=1.75,i++){if(i%14===13||j%11===10)continue;const x=cx+s*u+c*v,z=cz+c*u-s*v;if(!inR(r,x,z)||jew(x,z,3)||H(x-19,z-843)<14)continue;const g=hash(Math.floor(x/19)+3,Math.floor(z/19)),den=(far?.42:.72)*(g<.16?.15:.6+.5*g)*(opt.low?.45:1);if(R()>den)continue;const X=x+(R()-.5)*.3,Z=z+(R()-.5)*.25;if(C.inside(X,Z)||near(X,Z,1.5)||C.resolve(X,Z,.6)[4])continue;/* the foot of the grave as well */const fx=X+Math.sin(an+PI/2)*2.1,fz=Z+Math.cos(an+PI/2)*2.1;if(C.inside(fx,fz)||near(fx,fz,.9)||C.resolve(fx,fz,.6)[4])continue;
      const k=R();const kd=k<.34?'cruce':k<.58?'mozaic':k<.82?'placa':k<.92?'veche':'lemn';if(kd!=='veche'&&kd!=='lemn'&&hash(X,Z)<.09)CD.push([X,Z,an+PI/2]);const m=lay(kd,X,Z,an+PI/2,.9+R()*.18,.8+R()*.24);if(CD.at(-1)?.[0]===X)CM.push(m)}}
  /* red glass lights on some of the graves; they burn day and night */
  if(CD.length){const g=new GB();g.lathe([[.045,0],[.055,.05],[.05,.13],[.03,.15]],8,[.85,.09,.05],false);g.lathe([[.03,.15],[.001,.16]],8,[1,.62,.2]);const list=CM.map((m,i)=>{const p=new THREE.Vector3(.16+.12*hash(i,3),.148,.42).applyMatrix4(m);return new THREE.Matrix4().makeTranslation(p.x,p.y,p.z)});
    for(const m of scatter(scene,g.geo(),new THREE.MeshBasicMaterial({vertexColors:true}),list,false,null,100)){m.receiveShadow=false;W.thin.push({m,d:130})}}
  let n=0;for(const k in L){const g=new GB();KIND[k](g);n+=L[k].length;for(const m of scatter(scene,g.geo(),mat,L[k],true,COL[k],100)){W.thin.push({m,d:opt.low?95:150})}}W.morminte=n}

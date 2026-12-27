import * as THREE from 'three';
import {GB,clamp,lerp,sstep,hash,angDiff,col} from './util.js';
import {U,lambert,patch} from './shade.js';
import {scatter} from './props.js';
/* The railway: the mapped tracks laid on a bed of ballast at an even gradient, platforms, the overhead line, two level
   crossings, and a two-car railcar that calls at the station. Distances s run along the main track from west to east. */
const ST=4;
function resample(r){const S=[0];for(let i=1;i<r.length;i++)S.push(S[i-1]+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));const L=S[S.length-1],n=Math.max(1,Math.round(L/ST)),X=[],Z=[];let k=1;for(let i=0;i<=n;i++){const s=L*i/n;while(k<S.length-1&&S[k]<s)k++;const t=(s-S[k-1])/((S[k]-S[k-1])||1);X.push(lerp(r[k-1][0],r[k][0],t));Z.push(lerp(r[k-1][1],r[k][1],t))}
  // round off the corners of the mapped line, ends kept
  for(let q=0;q<14;q++)for(const A of[X,Z]){let p=A[0];for(let i=1;i<n;i++){const v=A[i];A[i]=(p+2*v+A[i+1])/4;p=v}}return{X,Z,n,st:L/n,L}}
const smooth=(Y,w)=>{let A=Float64Array.from(Y);for(let q=0;q<3;q++){const n=A.length,P=new Float64Array(n+1);for(let i=0;i<n;i++)P[i+1]=P[i]+A[i];const B=new Float64Array(n);for(let i=0;i<n;i++){const k=Math.min(w,i,n-1-i);B[i]=(P[i+k+1]-P[i-k])/(2*k+1)}A=B}return A};
/* called before the ground is built: works out the gradient and beds the ground under it */
export function layRails(W){const D=W.D,T=W.T,R=D.rail.map(r=>r.map(p=>[p[0],p[1]]));let main=null,ext=null;for(const r of R){if(Math.abs(r[0][0]-3000)<2&&r[r.length-1][0]<-2000)main=r;if(r[0][0]<-2800&&r[0][1]>2300)ext=r}
  if(main[0][0]>main[main.length-1][0])main=[...main].reverse();const pre=ext.filter(p=>p[0]<main[0][0]-90).sort((a,b)=>a[0]-b[0]);const M=resample([...pre,...main]);
  const hh=(x,z)=>x>W.x0&&x<W.x0+W.w&&z>W.z0&&z<W.z0+W.d?W.h(x,z):W.outH(x,z);M.Y=smooth(M.X.map((x,i)=>hh(x,M.Z[i])),24);
  M.near=(x,z)=>{let b=0,bd=1e9;for(let i=0;i<=M.n;i+=3){const d=(M.X[i]-x)**2+(M.Z[i]-z)**2;if(d<bd){bd=d;b=i}}for(let i=Math.max(0,b-3);i<=Math.min(M.n,b+3);i++){const d=(M.X[i]-x)**2+(M.Z[i]-z)**2;if(d<bd){bd=d;b=i}}return[b,Math.sqrt(bd)]};
  M.at=s=>{const u=clamp(s/M.st,0,M.n-1e-6),i=u|0,f=u-i,a=Math.max(0,i-1),b=Math.min(M.n,i+2),dx=lerp(M.X[i+1]-M.X[i],M.X[b]-M.X[a],.5),dz=lerp(M.Z[i+1]-M.Z[i],M.Z[b]-M.Z[a],.5),l=Math.hypot(dx,dz);return{x:lerp(M.X[i],M.X[i+1],f),y:lerp(M.Y[i],M.Y[i+1],f),z:lerp(M.Z[i],M.Z[i+1],f),tx:dx/l,tz:dz/l}};
  const all=[M];for(const r of R){const q=r===main||(main[0][0]===r[r.length-1][0]&&main[0][1]===r[r.length-1][1])?null:resample(r);if(!q)continue;q.Y=q.X.map((x,i)=>{const[k,d]=M.near(x,q.Z[i]);return d<75?M.Y[k]:null});if(q.Y.some(v=>v===null))q.Y=smooth(q.X.map((x,i)=>hh(x,q.Z[i])),16);all.push(q)}
  // where a street crosses on the level the ground comes up to the rails
  const X=[];for(const e of W.edges){if(!e.drive)continue;for(let k=0;k<e.p.length-1;k++){const a=e.p[k],b=e.p[k+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,[i,d]=M.near(mx,mz);if(d>40)continue;for(let j=Math.max(0,i-12);j<Math.min(M.n,i+12);j++){const rx=b[0]-a[0],rz=b[1]-a[1],sx=M.X[j+1]-M.X[j],sz=M.Z[j+1]-M.Z[j],q=rx*sz-rz*sx;if(Math.abs(q)<1e-6)continue;const t=((M.X[j]-a[0])*sz-(M.Z[j]-a[1])*sx)/q,u=((M.X[j]-a[0])*rz-(M.Z[j]-a[1])*rx)/q;if(t<0||t>1||u<0||u>1)continue;const x=a[0]+rx*t,z=a[1]+rz*t;if(W.deck(x,z)!==null||X.some(c=>Math.hypot(c.x-x,c.z-z)<14))continue;const l=Math.hypot(rx,rz);X.push({x,z,dx:rx/l,dz:rz/l,w:e.w,e,s:(j+u)*M.st,main:e.c==='secondary'||e.c==='primary',shut:0,a:0})}}}
  const H0=Float32Array.from(W.H);const near=new Map(),NW=W.nx+1;for(const q of all)for(let i=0;i<=q.n;i++){const x=q.X[i],z=q.Z[i],y=q.Y[i],I=Math.round((x-W.x0)/W.c),J=Math.round((z-W.z0)/W.c);for(let a=I-3;a<=I+3;a++)for(let b=J-3;b<=J+3;b++){if(a<0||b<0||a>W.nx||b>W.nz)continue;const d=Math.hypot(W.x0+a*W.c-x,W.z0+b*W.c-z),k=b*NW+a,o=near.get(k);if(!o||d<o[0])near.set(k,[d,y,x,z])}}
  for(const[k,[d,y,x,z]]of near){let up=-.07;for(const c of X)up=Math.max(up,lerp(.17,-.07,sstep(7,15,Math.hypot(c.x-x,c.z-z))));W.H[k]=lerp(W.H[k],y+up,1-sstep(8.5,21,d))}
  // the wide country beyond the town, on its coarser grid
  for(let i=0;i<=M.n;i+=4){const x=M.X[i],z=M.Z[i];if(x>W.x0+40&&x<W.x0+W.w-40&&z>W.z0+40&&z<W.z0+W.d-40)continue;const I=Math.floor((x-T.ox)/T.oc),J=Math.floor((z-T.oz)/T.oc);for(let a=I;a<=I+1;a++)for(let b=J;b<=J+1;b++)T.oh[b*T.onx+a]=Math.round((M.Y[i]-.4)*10)}
  // two-metre squares that must stay clear of trees and parked things
  const on=new Set(),kc=(x,z)=>(Math.floor(x/2)+4e3)*8192+Math.floor(z/2)+4e3;for(const q of all)for(let i=0;i<=q.n;i++)for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2)if(a*a+b*b<18)on.add(kc(q.X[i]+a,q.Z[i]+b));W.onRail=(x,z)=>on.has(kc(x,z));
  W.rail={M,all,X,H0};return W.rail}

/* buildings beside the line move up or down with the ground they stand on */
export function settle(W,B){const R=W.rail,n=W.H,o=R.H0;for(const b of B){let near=false;for(const p of b.r){const I=clamp((p[0]-W.x0)/W.c,0,W.nx-1)|0,J=clamp((p[1]-W.z0)/W.c,0,W.nz-1)|0,k=J*(W.nx+1)+I;if(Math.abs(n[k]-o[k])>.05||Math.abs(n[k+1]-o[k+1])>.05||Math.abs(n[k+W.nx+1]-o[k+W.nx+1])>.05){near=true;break}}if(!near)continue;const a=b.r.map(p=>W.h(p[0],p[1]));b.y=Math.min(...a);b.y2=Math.max(...a);b.b=Math.max((b.y+b.y2)/2,b.y2-(b.s===9||b.s===6?99:b.s===5?.9:1.1));b.top=b.b+b.h}delete R.H0}
const bedMat=()=>lambert({rail:3,snow:0,vDecl:'attribute vec3 aK;varying vec3 vK;',vMain:'vK=aK;',fDecl:'varying vec3 vK;',
  fColor:`float fd=0.;if(vK.z<.5){vec2 q=vec2(vK.x,vK.y);float w=max(fwidth(q.y),fwidth(q.x));fd=clamp(1.-w*2.2,0.,1.);
   float a=vn(q*19.),b=vn(q*41.+7.),c=vn(q*7.);vec3 st=mix(vec3(.15,.13,.115),vec3(.30,.275,.255),a*.6+b*.4)*(.55+.75*smoothstep(.25,.6,a+b*.5));st=mix(vec3(.20,.18,.165),st,fd);st*=1.-.25*smoothstep(.55,.0,abs(abs(q.x)-.72));
   float k=fract(q.y/.6),sl=smoothstep(.0,.03,k-.02)*smoothstep(.0,.03,.45-k)*step(abs(q.x),1.28);vec3 sc=vec3(.50,.485,.46)*(.8+.35*vn(q*5.))*(1.-.35*smoothstep(.22,.05,abs(abs(q.x)-.72)));diffuseColor.rgb=mix(mix(st,sc,.38*step(abs(q.x),1.28)),mix(st,sc,sl),fd);
   float sn=smoothstep(.42,.72,vn(vW.xz*.8)*.5+vn(vW.xz*4.3)*.28+.30*smoothstep(1.2,2.3,abs(q.x))+.10*(1.-smoothstep(.2,.6,abs(q.x)))-.16*sl-.04);gSnow=sn*.9*uSnowAmt;}
   else{float h=vK.x;diffuseColor.rgb=h>.5?vec3(.50,.52,.55):vec3(.075,.052,.042)*(.7+.6*vn(vW.xz*9.));}`,
  fNormal:'float sv=gSnow;',fOut:''});
/* ballast and rails for every track, cut into pieces that can be left out when far away */
function tracks(W,scene){const{M,all,X}=W.rail,mat=bedMat(),out=[],PR=[[-2.75,-.42],[-1.8,.02],[1.8,.02],[2.75,-.42]];all.forEach((q,qi)=>{const NC=Math.round(420/q.st);for(let c0=0;c0<q.n;c0+=NC){const c1=Math.min(q.n,c0+NC),p=[],n=[],cc=[],k=[],ix=[];const F=i=>{const a=Math.max(0,i-1),b=Math.min(q.n,i+1),dx=q.X[b]-q.X[a],dz=q.Z[b]-q.Z[a],l=Math.hypot(dx,dz)||1;return[q.X[i],q.Y[i],q.Z[i],dx/l,dz/l]};
        const put=(prof,kind,nr)=>{let pr=-1;for(let i=c0;i<=c1;i++){const[x,y,z,tx,tz]=F(i);let cross=0;if(kind<.5)for(const c of X)cross=Math.max(cross,1-sstep(4.5,6.5,Math.hypot(c.x-x,c.z-z)));const o=p.length/3;prof.forEach(([u,h],j)=>{p.push(x-tz*u,y+h+qi*.003-cross*.5,z+tx*u);const[a,b]=nr[j];n.push(-tz*a,b,tx*a);cc.push(1,1,1);k.push(kind<.5?u:(kind>1.5?1:0),i*q.st,kind<.5?0:1)});if(pr>=0)for(let j=0;j<prof.length-1;j++)ix.push(pr+j,pr+j+1,o+j+1,pr+j,o+j+1,o+j);pr=o}};
        put(PR,0,[[-.4,.92],[-.12,.99],[.12,.99],[.4,.92]]);for(const s of[-.7525,.7525]){const e=.036;put([[s-e,.21],[s+e,.21]],2,[[0,1],[0,1]]);put([[s-e*1.9,.03],[s-e,.21]],1,[[-1,.2],[-1,.2]]);put([[s+e,.21],[s+e*1.9,.03]],1,[[1,.2],[1,.2]])}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.boundingSphere=g.boundingSphere;m.receiveShadow=true;scene.add(m);W.thin.push({m,d:750})}})}
/* a small painted board */
function board(scene,text,x,y,z,ry,w,h,bg='#1d4e86',fg='#ffffff'){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(9,9,c.width-18,c.height-18);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=c.height*.62;do{g.font=`700 ${f}px "Alegreya Sans",Arial,sans-serif`;f-=3}while(g.measureText(text).width>c.width-50);g.fillText(text,c.width/2,c.height*.53);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),patch(new THREE.MeshLambertMaterial({map:t}),{board:1,fOut:'outgoingLight+=diffuseColor.rgb*uNight*.6;'}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);W0.thin.push({m:{boundingSphere:new THREE.Sphere(m.position.clone(),1),set visible(v){m.visible=v}},d:220});return m}
let W0;
export function buildRailway(W,scene){W0=W;const{M,X,all}=W.rail;tracks(W,scene);const mat=lambert({railp:1,snow:.85}),CO=col('#8d8a84'),PV=col('#74716c'),DK=col('#3b4147'),YE=col('#c9a227');
  const[si]=M.near(-91,448),s0=W.rail.s0=si*M.st;const p0=M.at(s0);W.rail.stop={x:p0.x,z:p0.z};
  // which side is south of the main track
  const side=1;const plat=[];/* offset range measured to the south (+) of the main track */
  const slab=(u0,u1,a,b)=>{const g=new GB(),H=.55,n=Math.round((b-a)/6);const at=(s,u)=>{const q=M.at(s);return[q.x-q.tz*u,q.y,q.z+q.tx*u]};for(let i=0;i<n;i++){const A=lerp(a,b,i/n),B=lerp(a,b,(i+1)/n),P=(s,u,h)=>{const q=at(s,u);return[q[0],q[1]+h,q[2]]};const strip=(v0,v1,h,c)=>g.poly([P(A,v1,h),P(B,v1,h),P(B,v0,h),P(A,v0,h)],c);strip(u0,u0+.32,H,CO);strip(u0+.32,u0+.62,H,PV);strip(u0+.62,u0+.74,H,YE);strip(u0+.74,u1-.74,H,PV);strip(u1-.74,u1-.62,H,YE);strip(u1-.62,u1-.32,H,PV);strip(u1-.32,u1,H,CO);g.poly([P(B,u0,-.3),P(A,u0,-.3),P(A,u0,H),P(B,u0,H)],CO);g.poly([P(A,u1,-.3),P(B,u1,-.3),P(B,u1,H),P(A,u1,H)],CO)}
    for(const[s,f]of[[a,1],[b,-1]]){const P=(u,h)=>{const q=at(s,u);return[q[0],q[1]+h,q[2]]};const v=[P(u0,-.3),P(u1,-.3),P(u1,H),P(u0,H)];g.poly(f>0?v.reverse():v,CO)}
    const mid=(u0+u1)/2,pts=[];for(let s=a;s<=b;s+=8){const q=at(s,mid);pts.push([q[0],q[2],q[1]+H])}const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]);W.decks.push({c:'peron',w:u1-u0,p:pts,n:'',bb:[Math.min(...xs)-8,Math.max(...xs)+8,Math.min(...zs)-8,Math.max(...zs)+8]});
    // lamps and the name of the station
    const M4=(s,u)=>{const q=M.at(s);return[q.x-q.tz*u,q.y+H,q.z+q.tx*u,Math.atan2(q.tx,q.tz)]};const c=(a+b)/2;/* the roof on blue posts and the seats are in repere.js */for(const o of[-24,0,24]){const[x,,z]=M4(c+o,mid);W.addGlow(x,z,13,1)}
    for(const o of[-64,-46,46,64]){const[x,y,z,r]=M4(c+o,mid);g.at(x,y,z,r);g.tube([0,0,0],[0,5.6,0],.07,.05,8,DK);g.box(0,5.55,0,1.7,.09,.22,DK);g.pop();W.addGlow(x,z,13,1);W.col.addPost(x,z,.1)}
    for(const o of[-28,28]){const[x,y,z,r]=M4(c+o,mid);g.at(x,y,z,r);for(const e of[-1.1,1.1])g.box(0,0,e,.08,2.6,.08,DK);g.pop();for(const k of[1,-1]){const d=r+k*Math.PI/2;board(scene,'Mediaș',x+Math.sin(d)*.05,y+2.3,z+Math.cos(d)*.05,d,2.5,.62)}}
    const m=g.mesh(mat);scene.add(m)};
  W.addGlow??=()=>{};slab(1.95,9.6,s0-78,s0+78);W.rail.plat=[1.95,9.6,s0-78,s0+78];
  /* masts and wires; none where a road bridge passes over */
  const g=new GB();g.box(0,-.4,0,.24,8.0,.24,col('#7d8387'));g.box(0,-.5,0,.6,.62,.6,CO);g.tube([0,6.9,0],[3.6,6.55,0],.035,.035,6,DK);g.tube([0,5.6,0],[2.9,6.5,0],.03,.03,6,DK);g.tube([.12,6.85,0],[.5,6.86,0],.07,.07,7,col('#6b3a2a'));g.tube([.12,5.65,0],[.5,5.78,0],.07,.07,7,col('#6b3a2a'));g.tube([2.9,6.5,0],[3.3,5.42,0],.02,.02,5,DK);
  const LM=[],wires=[new GB(),new GB()],WI=col('#2c2f33'),clear=(x,z,r)=>{for(const d of W.decks)if(d.c!=='peron'&&d.c!=='footway'&&x>d.bb[0]-r&&x<d.bb[1]+r&&z>d.bb[2]-r&&z<d.bb[3]+r)return false;return true};
  const tr2=all.find(q=>q!==M&&q.L>3500),o=new THREE.Object3D();const T2=s=>{const q=M.at(s);let b=null,bd=9;for(let i=0;i<=tr2.n;i++){const d=Math.hypot(tr2.X[i]-q.x,tr2.Z[i]-q.z);if(d<bd){bd=d;b=i}}return b===null?null:[tr2.X[b],tr2.Y[b],tr2.Z[b]]};
  for(const[k,GBw]of wires.entries()){let prev=null,cn=0;for(let s=30;s<M.L-30;s+=52){const q=M.at(s);let P=k?T2(s):[q.x,q.y,q.z];const f=k?-1:1,inP=!k&&s>s0-82&&s<s0+82,off=inP?3.85:3.3;if(!P||!clear(P[0],P[2],14)){prev=null;continue}const x=P[0]-q.tz*off*f,z=P[2]+q.tx*off*f;if(W.near(x,z,e=>e.drive)?.d<4||W.col.inside(x,z)){prev=null;continue}
      o.position.set(x,P[1]+(inP?.4:0),z);o.rotation.set(0,Math.atan2(q.tx,q.tz)+(f>0?0:Math.PI),0);o.updateMatrix();/* the arm points to the track */LM.push(o.matrix.clone());W.col.addPost(x,z,.17);if(inP)(W.masts??=[]).push([x,z]);
      const c=[P[0],P[1]+5.42,P[2]],w=[P[0],P[1]+6.55,P[2]];if(prev&&s-prev.s<53){const n=6;GBw.tube(prev.c,c,.013,.013,3,WI);let l=prev.w;for(let i=1;i<=n;i++){const t=i/n,v=[lerp(prev.w[0],w[0],t),lerp(prev.w[1],w[1],t)-2.6*t*(1-t),lerp(prev.w[2],w[2],t)];GBw.tube(l,v,.013,.013,3,WI);if(i<n)GBw.tube(v,[v[0],lerp(prev.c[1],c[1],t),v[2]],.008,.008,3,WI);l=v}}prev={s,c,w}
      if(++cn%7===0||s+52>=M.L-30){flush(k)}}flush(k)}
  function flush(k){const b=wires[k];if(!b.p.length)return;const m=b.mesh(mat,false);m.geometry.computeBoundingSphere();m.boundingSphere=m.geometry.boundingSphere;scene.add(m);W.thin.push({m,d:170});b.p=[];b.n=[];b.c=[];b.i=[];b.x=[]}
  for(const m of scatter(scene,g.geo(),mat,LM,true,null,256))W.thin.push({m,d:520});
  /* barriers, lights and St Andrew's crosses */
  const lamp=new THREE.MeshBasicMaterial({color:'#200'}),lampB=new THREE.MeshBasicMaterial({color:'#200'});W.rail.lamps=[lamp,lampB];
  for(const c of X){const q=M.at(c.s),nx=c.dx,nz=c.dz,y=q.y+.15;c.y=y;c.arms=[];if(!c.main){const b=new GB();for(const f of[1,-1]){const x=c.x-nx*f*7+nz*(c.w/2+.7)*f,z=c.z-nz*f*7-nx*(c.w/2+.7)*f;b.at(x,W.h(x,z),z,Math.atan2(-nx*f,-nz*f));b.tube([0,0,0],[0,2.6,0],.04,.04,6,DK);for(const r of[.6,-.6]){b.at(0,2.4,.05,0,0,r);b.box(-.55,-.06,0,1.1,.13,.02,col('#e9e6de'));b.pop()}b.pop()}scene.add(b.mesh(mat));continue}
    const b=new GB(),L=c.w/2+.5;for(const f of[1,-1]){/* f=1: for traffic running along (nx,nz) */const x=c.x-nx*f*9.5+(-nz)*f*L,z=c.z-nz*f*9.5+nx*f*L,yy=W.h(x,z),ry=Math.atan2(-nx*f,-nz*f);b.at(x,yy,z,ry);b.box(0,-.1,0,.42,1.15,.36,col('#c9c5bb'));b.tube([.55,0,0],[.55,3.1,0],.05,.05,7,DK);for(const r of[.6,-.6]){b.at(.55,2.95,.06,0,0,r);b.box(0,-.07,0,1.2,.14,.02,col('#e9e6de'));b.pop()}b.box(.55,2.05,.04,.75,.34,.06,DK);b.pop();
      for(const e of[-.2,.2]){const m=new THREE.Mesh(new THREE.CircleGeometry(.11,14),e<0?lamp:lampB);const cr=Math.cos(ry),sr=Math.sin(ry);m.position.set(x+(.55+e)*cr+.09*sr,yy+2.22,z-(.55+e)*sr+.09*cr);m.rotation.y=ry;scene.add(m)}
      const a=new GB(),ln=c.w+.3,sg=1;for(let i=0;i<8;i++)a.box(-(ln*(i+.5)/8+.2),-.05,0,ln/8,.1,.05,i%2?col('#e9e6de'):col('#b3261e'));a.box(.45,-.14,0,.7,.28,.12,DK);const A=a.mesh(mat);const pv=new THREE.Group();pv.position.set(x,yy+1.0,z);pv.rotation.y=ry;pv.add(A);scene.add(pv);c.arms.push(A);W.col.addPost(x,z,.3)}scene.add(b.mesh(mat))}
  W.crossings=X.filter(c=>c.main)}

/* ---- the railcar ---- */
const WIN=[[-9.7,-8.1],[-7.85,-6.25],[-6,-4.4],[-3.6,-2.3],[-1.7,-.15],[.1,1.65],[1.9,3.45],[4,5.3],[5.7,7.3]],Z0=-10.15,Z1=8.3;
const PRO=[[1.32,.55],[1.40,.95],[1.415,2.0],[1.345,2.92],[1.23,3.35],[.98,3.65],[.55,3.85],[0,3.92]];
function carGeo(){const b=new GB(),G=new GB(),W1=[1,1,1];const zf=y=>y<2?10.35-.05*y:y<3.3?lerp(10.25,9.35,(y-2)/1.3):lerp(9.35,8.55,clamp((y-3.3)/.62,0,1));
  const wall=(o,sl,c,in_)=>{b.slot=sl;for(const s of[1,-1])for(let k=0;k<PRO.length-1;k++){const[x0,y0]=PRO[k],[x1,y1]=PRO[k+1];if(in_&&(y1<1.1||y0>3))continue;const quad=(za,zb)=>{const X0=(x0-o)*s,X1=(x1-o)*s,v=[[X0,y0,za],[X1,y1,za],[X1,y1,zb],[X0,y0,zb]];const f=(s>0)!==in_;b.poly(f?v:v.reverse(),c)};if(k===2){let z=Z0;for(const[a,d]of WIN){quad(z,a);z=d}quad(z,Z1)}else quad(Z0,Z1)}};
  wall(0,0,W1,false);wall(.07,2,col('#c9ccca'),true);
  // reveals of the windows
  b.slot=1;const BK=col('#15181c');for(const s of[1,-1])for(const[a,d]of WIN){const[x0,y0]=PRO[2],[x1,y1]=PRO[3];for(const z of[a,d]){const v=[[x0*s,y0,z],[x1*s,y1,z],[(x1-.07)*s,y1,z],[(x0-.07)*s,y0,z]];b.poly(v,BK);b.poly([...v].reverse(),BK)}b.poly([[x0*s,y0,a],[x0*s,y0,d],[(x0-.07)*s,y0,d],[(x0-.07)*s,y0,a]][s>0?'slice':'reverse'](),BK);const v=[[(x0-.02)*s,y0,a],[(x1-.02)*s,y1,a],[(x1-.02)*s,y1,d],[(x0-.02)*s,y0,d]];G.poly(s>0?v:v.reverse(),W1)}
  // the nose
  b.slot=0;b.surf((u,v)=>{const a=u*Math.PI,t=clamp(v,0,1)*(PRO.length-1),i=Math.min(PRO.length-2,t|0),f=t-i,x=lerp(PRO[i][0],PRO[i+1][0],f),y=lerp(PRO[i][1],PRO[i+1][1],f),e=.52,c=Math.cos(a),s=Math.sin(a);return[Math.max(x,.001)*Math.sign(c)*Math.pow(Math.abs(c),e),y,Z1+(zf(y)-Z1)*Math.pow(Math.max(s,0),e)]},32,28,W1,false);
  b.slot=1;b.box(0,.62,10.25,1.5,.3,.35,DKc);b.box(0,.36,9.6,2.2,.35,.9,DKc);b.box(0,.55,-.9,2.5,.45,18.4,DKc);b.poly([[-1.3,.55,Z0],[1.3,.55,Z0],[1.3,.55,Z1],[-1.3,.55,Z1]],DKc);
  // concertina between the two cars
  for(let k=0;k<5;k++)b.box(0,.95,Z0-.03-k*.045,2.3-(k%2)*.12,2.6-(k%2)*.12,.03,BK);
  // things on the roof
  const RG=col('#8e9498');for(const[z,l]of[[-7.6,3],[-2.8,3.4],[2.4,3.6],[6.2,1.6]]){b.box(0,3.84,z,1.7,.30,l,RG);for(let k=0;k<4;k++)b.box(0,4.14,z-l/2+.3+k*(l-.6)/3,1.3,.02,.24,DKc)}
  // bogies
  for(const z of[-8.7,7.0]){b.box(-1.02,.42,z,.16,.26,3.0,DKc);b.box(1.02,.42,z,.16,.26,3.0,DKc);b.box(0,.45,z,2.0,.2,.5,DKc);for(const w of[-.95,.95])for(const s of[1,-1]){b.push(new THREE.Matrix4().makeTranslation(s*.7,.425,z+w).multiply(new THREE.Matrix4().makeRotationZ(-s*Math.PI/2)));b.lathe([[.425,0],[.425,.12],[.36,.12],[.3,.07],[.12,.07],[.1,.14],[.001,.14]],22,col('#5b5450'));b.pop();b.tube([s*.9,.5,z+w-.25],[s*.9,.95,z+w-.25],.09,.09,8,DKc)}}
  // inside: floor, ceiling, light strips, seats two and two, poles by the doors
  b.slot=2;b.poly([[-1.34,1.02,Z1],[1.34,1.02,Z1],[1.34,1.02,Z0],[-1.34,1.02,Z0]],col('#4a4d52'));b.poly([[-1.26,3.28,Z0],[1.26,3.28,Z0],[1.26,3.28,Z1],[-1.26,3.28,Z1]],col('#d5d6d2'));b.poly([[-1.34,1.02,Z1],[-1.34,3.3,Z1],[1.34,3.3,Z1],[1.34,1.02,Z1]],col('#b9bdbb'));b.slot=6;for(const x of[-.55,.55])b.box(x,3.25,-1,.16,.02,17.5,W1);
  b.slot=3;const SB=col('#24457d'),SG=col('#a8772f');for(const x of[-1.02,-.55,.55,1.02])for(const z of[-9.0,-8.1,-7.2,-6.3,-5.4,-4.5,-1.2,-.3,.6,1.5,2.4,3.3,6.3,7.2]){b.box(x,1.36,z,.43,.12,.44,SB);b.at(x,1.44,z-.22,0,-.14);b.box(0,0,0,.43,.66,.09,SB);b.box(0,.62,.01,.36,.16,.09,SG);b.pop();b.slot=1;b.box(x,1.02,z,.08,.34,.3,DKc);b.slot=3}
  b.slot=2;for(const z of[-3.8,-2.1,3.8,5.5])for(const x of[-.8,.8])b.tube([x,1.02,z],[x,3.28,z],.02,.02,8,SG);
  const L=new GB(),R=new GB();for(const s of[1,-1]){L.ball(s*.92,1.45,10.05,.15,.12,.12,W1,10,8);R.ball(s*1.12,1.45,9.86,.09,.11,.10,W1,10,8)}L.ball(0,3.42,9.27,.12,.08,.08,W1,8,6);return{body:b.geo('aS'),glass:G.geo(),lw:L.geo(),lr:R.geo()}}
const DKc=col('#24282c');
const trainMat=()=>patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.08}),{train:1,vDecl:'attribute float aS;varying float vS;varying vec3 vB;',vMain:'vS=aS;vB=position;',fDecl:'varying float vS;varying vec3 vB;float gR;vec3 gN;',
  fColor:`gR=0.;{float S=floor(vS+.5);vec3 p=vB;if(S<.5){float y=p.y,w=fwidth(y)+.002;vec3 c=vec3(.72,.74,.75);vec3 bl=vec3(.010,.045,.17);c=mix(c,bl,smoothstep(1.90+w,1.90-w,y)*smoothstep(.98-w,.98+w,y));c=mix(c,vec3(.10,.11,.12),smoothstep(.98+w,.98-w,y));c=mix(c,vec3(.74,.60,.05),smoothstep(.022+w,.022,abs(y-1.92)));
    c=mix(c,vec3(.035,.045,.065),smoothstep(1.965-w,1.965+w,y)*smoothstep(2.97+w,2.97-w,y)*step(p.z,8.3));
    for(int i=0;i<2;i++){float z=i==0?-2.95:4.65,d=abs(p.z-z),f=fwidth(p.z)+.002;if(d<.80&&y>.7&&y<3.1){c=mix(c,vec3(.50,.37,.045),step(d,.76)*step(y,1.965));c*=1.-.8*smoothstep(.012+f,.012,min(abs(d-.76),d));}}
    // windscreen and lamp surrounds
    float ws=smoothstep(8.55,8.62,p.z)*smoothstep(2.0-w,2.0+w,y)*smoothstep(3.18+w,3.18-w,y);c=mix(c,vec3(.02,.025,.03),ws);if(p.z>9.5){float lb=max(abs(abs(p.x)-.98)-.27,abs(y-1.45)-.17);c=mix(c,vec3(.03),smoothstep(.01,-.01,lb));}
    float di=vn(vec2(p.z*1.7,y*3.))*.5+vn(vec2(p.z*7.,y*9.))*.5;c*=1.-.30*di*smoothstep(1.7,.6,y);c=mix(c,vec3(.32,.29,.26),.25*di*smoothstep(1.2,.5,y));gR=.8+ws*1.6;diffuseColor.rgb=c;}
    else if(S>5.5){gGlow+=vec3(1.,.95,.84)*(.25+uNight*1.5);}else if(S>1.5){gGlow+=diffuseColor.rgb*vec3(1.,.94,.82)*(.10+uNight*.42);if(S>2.5)diffuseColor.rgb*=.8+.4*vn(p.xy*60.+p.z*40.);}}`,
  fNormal:'gN=wN;gSnow=vS<.5||vB.y>3.9?smoothstep(.80,.97,wN.y+.10*(vn(vW.xz*3.)-.5))*.85*uSnowAmt*step(3.4,vB.y):0.;',fOut:'if(gR>0.){vec3 I=normalize(vW-cameraPosition);float F=.04+.96*pow(1.-abs(dot(I,gN)),5.);outgoingLight+=mirror(reflect(I,gN))*F*gR*(1.-gSnow);}'});
export class Train{
  constructor(W,scene,snd){Object.assign(this,{W,snd,M:W.rail.M});const g=carGeo(),m=trainMat(),gl=patch(new THREE.MeshStandardMaterial({color:'#1b2226',transparent:true,opacity:.42,depthWrite:false,roughness:.1,side:THREE.DoubleSide}),{trainglass:1,fDecl:'vec3 gN;',fNormal:'gN=wN;gSnow=0.;',fOut:'{vec3 I=normalize(vW-cameraPosition);float F=.05+.95*pow(1.-abs(dot(I,gN)),5.);outgoingLight+=mirror(reflect(I,gN))*F*.9;diffuseColor.a=clamp(.34+F*.6,0.,1.);}'});
    this.cars=[1,-1].map(f=>{const G=new THREE.Group(),b=new THREE.Mesh(g.body,m),w=new THREE.Mesh(g.glass,gl),a=new THREE.Mesh(g.lw,new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.8,2.3)})),r=new THREE.Mesh(g.lr,new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,.08,.05)}));b.castShadow=b.receiveShadow=true;w.renderOrder=4;G.rotation.order='YXZ';G.add(b,w,a,r);scene.add(G);return{f,G,a,r,body:b}});
    const R=W.rail;this.s=R.s0;this.v=0;this.dir=1;this.wait=30;this.auto=true;this.rider=false;const M=this.M;let a=0,b=M.n;while(M.X[a]<W.x0+75)a++;while(M.X[b]>W.x0+W.w-75)b--;this.in=[a*M.st,b*M.st];this.out=[Math.max(60,this.in[0]-650),Math.min(M.L-60,this.in[1]+650)];this.pose()}
  pose(){for(const c of this.cars){const f=c.f,a=this.M.at(this.s+f*(10.4+7)),b=this.M.at(this.s+f*(10.4-8.7)),dx=a.x-b.x,dz=a.z-b.z,dy=a.y-b.y,l=Math.hypot(dx,dz),k=8.7/15.7;c.G.position.set(lerp(b.x,a.x,k),lerp(b.y,a.y,k)+.21,lerp(b.z,a.z,k));c.G.rotation.set(-Math.atan2(dy,l),Math.atan2(dx,dz),0);c.a.visible=f===this.dir;c.r.visible=f!==this.dir}const p=this.M.at(this.s);this.x=p.x;this.y=p.y;this.z=p.z;this.tx=p.tx;this.tz=p.tz}
  /* where a point is, measured along and across the train; null when it is nowhere near */
  rel(x,z){const dx=x-this.x,dz=z-this.z;if(dx*dx+dz*dz>900)return null;const r=[dx*this.tx+dz*this.tz],q=this.M.at(this.s+r[0]);r[1]=-(x-q.x)*q.tz+(z-q.z)*q.tx;r[2]=q;return r}
  /* keep a circle outside the body; returns the shift, or null */
  push(x,z,r){const q=this.rel(x,z);if(!q||Math.abs(q[0])>20.9+r||Math.abs(q[1])>1.45+r)return null;const e=20.9+r-Math.abs(q[0]),o=1.45+r-Math.abs(q[1]);if(e<o&&e<1.2){const s=Math.sign(q[0]);return[q[2].tx*s*e,q[2].tz*s*e]}const s=q[1]>=0?1:-1;return[-q[2].tz*s*o,q[2].tx*s*o]}
  step(dt,p,ctl){const W=this.W,R=W.rail,D=Math.hypot(p.x-this.x,p.z-this.z);
    const lim=this.rider?this.in:this.out;let want=0;
    if(this.rider&&ctl&&(ctl.y||!this.auto)){if(this.auto){this.auto=false}const y=ctl.y;if(y*this.dir<0&&Math.abs(this.v)<.05&&!ctl.held){this.dir=-this.dir}
      let a=0;const vd=this.v*this.dir;/* forward is always where the front looks */if(y>0)a=.95*Math.max(0,1-vd/33);else if(y<0)a=vd>0?-1.35:0;else a=-.03;const room=(this.dir>0?lim[1]-this.s:this.s-lim[0]);if(vd*vd/2/1.1>room-3)a=Math.min(a,-1.25);let n=Math.max(0,vd+a*dt);if(room<1)n=0;this.v=n*this.dir;if(room<1&&!this.told){this.told=true;this.end=true}if(room>40)this.told=false}
    else{// the timetable: the station, then the end of the line, and back
      if(this.wait>0){this.wait-=dt;this.v=0;if(this.wait<=0&&D<400)this.snd.train(clamp(1-D/400,0,1))}
      else{const goals=[lim[this.dir>0?1:0]];if((R.s0-this.s)*this.dir>1e-6)goals.push(R.s0);let g=1e9,go=0;for(const q of goals){const d=(q-this.s)*this.dir;if(d<g){g=d;go=q}}
        const vd=Math.abs(this.v),vm=Math.min(23,Math.sqrt(Math.max(0,2*.75*(g-.15))));let n=vd+clamp(vm-vd,-1.2*dt,.7*dt);if(g<.4){n=0;if(g>-.5)this.s=go;if(go===R.s0)this.wait=34;else{this.dir=-this.dir;this.wait=12}}this.v=n*this.dir}}
    this.s+=this.v*dt;
    // somebody waiting on the platform should not have to wait long
    if(!this.rider&&this.auto){const q=Math.hypot(p.x-R.stop.x,p.z-R.stop.z);if(q<95&&D>900&&!(p.air>25)){const f=(this.s>R.s0?1:-1);this.s=R.s0+f*560;this.dir=-f;this.v=this.dir*20;this.wait=0}}
    else if(!this.rider&&!this.auto){this.idle=(this.idle||0)+dt;this.v*=Math.exp(-dt);if(this.idle>40&&D>60){this.auto=true;this.idle=0;this.wait=1}}
    this.pose();const near=D<900;for(const c of this.cars){c.G.visible=near||p.air>40;c.body.castShadow=D<130}
    for(const c of R.X){if(!c.main)continue;const d=(c.s-this.s)*Math.sign(this.v||this.dir),on=Math.abs(c.s-this.s)<24||(Math.abs(this.v)>.5&&d>0&&d<330);c.shut=on?1:0;c.a=clamp(c.a+(on?.35:-.35)*dt,0,1);const a=(1-c.a*c.a*(3-2*c.a))*-1.38;for(const m of c.arms)m.rotation.z=a}
    const bl=R.X.some(c=>c.shut&&c.main)?Math.floor(performance.now()/500)%2:-1;R.lamps[0].color.setRGB(bl===0?3:.1,.01,.01);R.lamps[1].color.setRGB(bl===1?3:.1,.01,.01);this.D=D}
}

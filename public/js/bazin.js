import * as THREE from 'three';
import {GB,col,lerp,clamp} from './util.js';
import {patch} from './shade.js';
import {Room} from './rooms.js';
import {tex,quads} from './church.js';
/* The swimming pool of the Vitrometan quarter on Strada Blajului, opened in December 2023. It is not on the map data yet. The look follows one press
   photograph (Monitorul de Mediaș, December 2023, looked at only): a wide vaulted hall whose grey metal roof comes down to the ground, a dark rim with a pale
   timber arch inside it, a glass front with dark bars, clouds painted on the lower panes, a dark pillar with the name over the door, yellow benches.
   The pool measures 25 x 12.5 m (press). The place in the school yard, the size of the hall and most of the inside are estimates. */
const PI=Math.PI,FX=-1310,FZ=1586,RY=Math.atan2(-.718,-.696),AX=13.2,AY=9.4,DP=37,DX=2.6;
const at=(x,z)=>[FX+x*Math.cos(RY)+z*Math.sin(RY),FZ-x*Math.sin(RY)+z*Math.cos(RY)];
export const BAZIN_SIGNS=[['BAZIN ÎNOT','#23262a','#e9ebee',7]];
/* called before the walls are built: the hall joins the list of buildings, so that trees, people and cars keep out of it */
export function settleBazin(B){const r=[at(-AX,0),at(AX,0),at(AX,DP),at(-AX,DP)],b=304.3;
  B.push({id:B.length,s:9,rf:0,cv:0,h:AY,y:302.6,y2:304.6,b,top:b+AY,k:'bazin',n:'Bazinul de înot Vitrometan',rings:[r],r,rv:[],rt:[],gb:[],x:(r[0][0]+r[2][0])/2,z:(r[0][1]+r[2][1])/2})}
const el=(a,h,t)=>[-a*Math.cos(t),h*Math.sin(t)];
export function bazin({b,S,C,B,W,sign}){const o=B.find(o=>o.k==='bazin');if(!o)return;o.b=304.3;o.top=o.b+AY;
  const RF=col('#7d8287'),DK=col('#2a2d31'),TIM=col('#d8c39c'),GL=C.glass,SKY=col('#8fb8d6'),CL=col('#dfe6ea'),YEL=col('#d9a92e');
  b.at(FX,o.b,FZ,RY+PI);
  const N=30,z1=-DP;S(7);b.box(0,-3,-DP/2,AX*2+.3,3.05,DP+.3,C.plinth);
  for(let i=0;i<N;i++){const t=PI*i/N,u=PI*(i+1)/N,p=el(AX,AY,t),q=el(AX,AY,u),up=Math.sin((t+u)/2);S(up>.72?3:9);const V=(e,w,z)=>b.v(e[0],e[1],z,-Math.cos(w)/AX,Math.sin(w)/AY,0,RF),k=[V(p,t,z1-.3),V(p,t,.55),V(q,u,.55),V(q,u,z1-.3)];b.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
  /* standing seams, thin on the sides where the snow does not hold */
  S(9);for(let z=-1.2;z>z1;z-=2.4)for(let i=0;i<N;i++){const p=el(AX+.03,AY+.03,PI*i/N),q=el(AX+.03,AY+.03,PI*(i+1)/N);b.tube([p[0],p[1],z],[q[0],q[1],z],.035,.035,4,RF)}
  const band=(a0,h0,a1,h1,z,c)=>{for(let i=0;i<N;i++){const t=PI*i/N,u=PI*(i+1)/N,p=el(a0,h0,t),q=el(a1,h1,t),r=el(a1,h1,u),s=el(a0,h0,u);b.poly([[s[0],s[1],z],[r[0],r[1],z],[q[0],q[1],z],[p[0],p[1],z]],c)}},
    under=(a,h,za,zb,c)=>{for(let i=0;i<N;i++){const p=el(a,h,PI*i/N),q=el(a,h,PI*(i+1)/N);b.poly([[p[0],p[1],zb],[p[0],p[1],za],[q[0],q[1],za],[q[0],q[1],zb]],c)}},
    fill=(a,h,z,y0,y1,c,back)=>{const n=26;for(let i=0;i<n;i++){const x0=-a+2*a*i/n,x1=-a+2*a*(i+1)/n,f=x=>Math.min(y1,h*Math.sqrt(Math.max(0,1-(x/a)**2))),g0=f(x0),g1=f(x1);if(Math.max(g0,g1)<=y0+.01)continue;const P=[[x0,y0,z],[x1,y0,z],[x1,Math.max(y0,g1),z],[x0,Math.max(y0,g0),z]];b.poly(back?P.reverse():P,c)}};
  S(9);band(AX-.75,AY-.7,AX+.02,AY+.02,.55,DK);under(AX-.75,AY-.7,-.1,.55,DK);S(4);band(AX-1.45,AY-1.35,AX-.1,AY-.1,.12,TIM);under(AX-1.45,AY-1.35,-.35,.12,TIM);
  /* the glass front: dark bars in a grid, painted panes below */
  const ga=AX-1.4,gh=AY-1.3;S(2.3);fill(ga,gh,-.3,2.4,99,GL);
  S(9);fill(ga,gh,-.26,0,2.4,SKY);for(let i=0;i<34;i++){const f=Math.sin(i*91.7)*4375.5,r=f-Math.floor(f),g=Math.sin(i*17.3+2)*1371.3,s=g-Math.floor(g),x=(i+.5)/34*2*(ga-1)-ga+1;if(Math.abs(x+DX)<1.2)continue;{const w=.45+s*.55,h=.14+s*.14;for(const[u,v,k]of[[0,0,1],[-w*.5,h*.35,.62],[w*.42,h*.5,.7]])b.poly(Array.from({length:16},(_,j)=>[x+u+Math.cos(j*PI/8)*w*k,.5+r*1.4+v+Math.sin(j*PI/8)*h*k*1.2,-.253+k*.002+i*.0002]),CL)}}
  S(5);const hh=x=>gh*Math.sqrt(Math.max(0,1-(x/ga)**2));for(let i=-6;i<=6;i++){const x=i*1.86;if(hh(x)>.3)b.box(x,0,-.22,.13,hh(x),.16,DK)}for(const y of[0,2.4,3.9,5.4,6.9]){const w=ga*Math.sqrt(1-(y/gh)**2);b.box(0,y,-.22,w*2,.13,.16,DK)}
  /* the pillar, the porch and the door */
  S(9);b.box(-DX+1.75,0,.25,.9,gh-.2,.75,DK);b.box(-DX,2.75,.75,3.6,.22,2.2,DK);b.box(-DX,2.97,1.8,3.7,.95,.22,DK);sign('BAZIN ÎNOT',-DX,3.44,1.96,.78);
  S(2.3);b.box(-DX,.05,-.14,2.0,2.55,.1,GL);S(5);for(const x of[-1.02,0,1.02])b.box(-DX+x,.05,-.06,.1,2.6,.12,DK);b.box(-DX,2.55,-.06,2.14,.1,.12,DK);S(5);for(const s of[-.12,.12])b.box(-DX+s,.95,.02,.04,.6,.05,C.steel||DK);
  /* paving, benches */
  S(7);b.box(0,-2.2,4.1,AX*2,2.2,8.2,C.stone);
  for(let i=0;i<5;i++){const x=[-10.6,-7.4,1.6,5.2,8.8][i],z=4.4;S(4);for(let k=0;k<3;k++)b.box(x,.42,z-.18+k*.18,1.7,.05,.15,YEL);for(let k=0;k<2;k++)b.box(x,.62+k*.2,z-.34,1.7,.15,.05,YEL);S(5);for(const e of[-.7,.7]){b.box(x+e,0,z,.06,.42,.44,DK);b.box(x+e,.42,z-.36,.06,.5,.05,DK)}const p=new THREE.Vector3(x,0,z).applyMatrix4(b.M);for(const e of[-.6,0,.6]){const q=new THREE.Vector3(x+e,0,z).applyMatrix4(b.M);W.col.addPost(q.x,q.z,.3)}}
  /* the end wall */
  b.at(0,0,z1,PI);S(.2);fill(AX-.1,AY-.1,0,0,99,col('#c9cccc'));S(9);band(AX-.6,AY-.55,AX+.02,AY+.02,.32,DK);S(5);b.box(-3,.05,.03,1.2,2.2,.08,DK);for(const x of[-7,0,7]){S(9);b.box(x,4.2,.02,2.2,1.1,.08,DK);S(5);b.box(x,4.28,.05,2.0,.94,.08,GL)}b.pop();b.pop();
  {const q=at(-DX+1.75,-.3);W.col.addPost(q[0],q[1],.55)}}
/* ---- the inside. Local frame: z 0 is the glass front, z inward; the pool is 12.5 m wide, from z 6 to z 31 ---- */
const C={deck:col('#b9b5a8'),tile:col('#5aa7c4'),line:col('#1d3f63'),wall:col('#cfd2ce'),tim:col('#c08f56'),tim2:col('#a97843'),red:col('#b3261e'),white:col('#d9dcdc'),steel:col('#b4b9be'),dark:col('#24272b'),blue:col('#2a6a9c'),yel:col('#d9a92e'),sky:col('#86b4d4'),lamp:col('#fff2dc'),glass:col('#9fb6bd')};
const PX=6.25,Z0=6,Z1=31,WY=-.13,BY=-1.55;
export function bazinRoom(rooms,B){const o=B.find(q=>q.k==='bazin');if(!o)return;const A=AX-.55,H=AY-.5,D=DP-.7,api=rooms.api,f0=at(DX,.35);
  const R=new Room({id:'bazin',door:0,n:'Bazinul de înot Vitrometan',tip:'Intră în apă și înoată. E lângă antrenor pornește proba de 50 de metri.',tipT:'Intră în apă și înoată. Butonul de acțiune lângă antrenor pornește proba de 50 de metri.',ox:at(0,.35)[0],oz:at(0,.35)[1],oy:o.b+.06,ry:RY,w:A*2-1.2,d:D,h:H,dx:DX,amb:[.30,.33,.35],fall:[5,.42],cam:3.6,pad:.8});
  R.dw=R.Wd(DX,-1.5);rooms.list.push(R);const vy=x=>H*Math.sqrt(Math.max(0,1-(x/A)**2));
  R.lights=[[-6,4.6,1.2,[.84,.93,1],1,20],[6,4.6,1.2,[.84,.93,1],1,20],[0,7.6,4,[.95,.97,1],0,9],[-5,6.8,12,[.95,.97,1],0,11],[5,6.8,16,[.95,.97,1],0,11],[-5,6.8,22,[.95,.97,1],0,11],[5,6.8,27,[.95,.97,1],0,11],[0,7,33.5,[.95,.97,1],0,9]];
  const L0=R.light;R.light=function(d){L0.call(this,d);const u=rooms.uRB();u.z=this.oy-1.95;};
  /* the vault is low at the sides: neither the head nor the camera goes through it */
  R.solid.push([-A,0,-A+1.9,D,1],[A-1.9,0,A,D,1]);for(const s of[-1,1])for(const z of[9,15.5,22])R.solid.push(s<0?[-A+1.9,z,-A+2.6,z+3.2,.5]:[A-2.6,z,A-1.9,z+3.2,.5]);
  for(let i=0;i<5;i++)R.solid.push([-5-.28+i*2.5,Z0-.75,-5+.28+i*2.5,Z0-.2,.7]);R.posts.push([PX+1.3,18.5,.5],[-PX-1.2,5,.28]);
  const clip=R.clip;R.clip=function(x,y,z,dx,dy,dz,L){const[a,c]=this.L(x,z),X=dx*this.c-dz*this.s,Y=y-this.oy;let t=clip.call(this,x,Math.max(y,this.oy+.3),z,dx,dy,dz,L);for(let k=0;k<14&&t>.2;k++){if(Y+dy*t<vy(a+X*t)-.35)break;t*=.86}return t};
  const T=()=>new THREE.PlaneGeometry(PX*2,Z1-Z0,1,1).rotateX(-PI/2);
  R.build=()=>{const b=new GB(),S=s=>{b.slot=s;return b},n=30;
    const barrel=(q,r,z0,z1,c,inn=1)=>{for(let i=0;i<n;i++){const f=t=>[-q*Math.cos(t),r*Math.sin(t),Math.cos(t)/q,-Math.sin(t)/r],p=f(PI*i/n),k=f(PI*(i+1)/n),v=[b.v(p[0],p[1],z0,p[2],p[3],0,c),b.v(p[0],p[1],z1,p[2],p[3],0,c),b.v(k[0],k[1],z1,k[2],k[3],0,c),b.v(k[0],k[1],z0,k[2],k[3],0,c)];b.i.push(v[0],v[2],v[1],v[0],v[3],v[2])}};
    const ring=(q,r,Q,Y,z,dir,c)=>{for(let i=0;i<n;i++){const t=PI*i/n,u=PI*(i+1)/n,p=(q,r,t)=>[-q*Math.cos(t),r*Math.sin(t),z],P=[p(q,r,t),p(Q,Y,t),p(Q,Y,u),p(q,r,u)];b.poly(dir>0?P:P.reverse(),c)}};
    const wall=(z,dir,y0,y1,c)=>{const m=30;for(let i=0;i<m;i++){const x0=-A+2*A*i/m,x1=-A+2*A*(i+1)/m,f=x=>clamp(vy(x),y0,y1);if(Math.max(f(x0),f(x1))<=y0)continue;const P=[[x0,y0,z],[x1,y0,z],[x1,f(x1),z],[x0,f(x0),z]];b.poly(dir>0?P:P.reverse(),c)}};
    /* vault: pale boards between arches of glued timber */
    S(14);barrel(A,H,0,D,col('#c9bfa9'));const AR=[.35,6,11,16,21,26,31,D-.35];for(const z of AR){S(1);barrel(A-.75,H-.75,z-.2,z+.2,C.tim);ring(A-.75,H-.75,A,H,z-.2,-1,C.tim2);ring(A-.75,H-.75,A,H,z+.2,1,C.tim2)}
    S(1);for(const t of[.28,.42,.58,.72])b.box(-A*Math.cos(PI*t)*.965,H*Math.sin(PI*t)*.965-.1,D/2,.14,.2,D,C.tim2);
    /* deck round the water, the basin with its lane lines */
    S(18);const fl=(x0,z0,x1,z1,y,c)=>b.poly([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],c);fl(-A,0,A,Z0,0,C.deck);fl(-A,Z1,A,D,0,C.deck);fl(-A,Z0,-PX,Z1,0,C.deck);fl(PX,Z0,A,Z1,0,C.deck);
    fl(-PX,Z0,PX,Z1,BY,C.tile);b.poly([[-PX,BY,Z0],[PX,BY,Z0],[PX,0,Z0],[-PX,0,Z0]],C.tile);b.poly([[PX,BY,Z1],[-PX,BY,Z1],[-PX,0,Z1],[PX,0,Z1]],C.tile);b.poly([[-PX,BY,Z1],[-PX,BY,Z0],[-PX,0,Z0],[-PX,0,Z1]],C.tile);b.poly([[PX,BY,Z0],[PX,BY,Z1],[PX,0,Z1],[PX,0,Z0]],C.tile);
    for(let i=0;i<5;i++){const x=-5+i*2.5;fl(x-.12,Z0+2,x+.12,Z1-2,BY+.012,C.line);for(const z of[Z0+2,Z1-2])fl(x-.5,z-.12,x+.5,z+.12,BY+.014,C.line);for(const[z,s]of[[Z0+.012,1],[Z1-.012,-1]]){const P=[[x-.12,BY,z],[x+.12,BY,z],[x+.12,-.35,z],[x-.12,-.35,z]];b.poly(s>0?P:P.reverse(),C.line)}}
    S(6);for(const[x,z,w,d]of[[0,Z0-.14,PX*2+.56,.28],[0,Z1+.14,PX*2+.56,.28],[-PX-.14,(Z0+Z1)/2,.28,Z1-Z0],[PX+.14,(Z0+Z1)/2,.28,Z1-Z0]])b.box(x,.0,z,w,.03,d,C.white);
    /* ropes with floats: red near the ends */
    for(let i=0;i<4;i++){const x=-3.75+i*2.5;S(6);for(let z=Z0+.3,k=0;z<Z1-.2;z+=.32,k++){const e=Math.min(z-Z0,Z1-z)<5;b.ball(x,WY+.01,z,.055,.055,.13,e?C.red:k%4<2?C.blue:C.white,6,4)}}
    /* starting blocks, numbered below, ladders, the flags for backstroke */
    for(let i=0;i<5;i++){const x=-5+i*2.5;S(6);b.box(x,0,Z0-.5,.16,.5,.3,C.steel);b.at(x,.5,Z0-.48,0,.14);b.box(0,0,0,.5,.07,.56,C.blue);b.pop()}
    S(4);for(const s of[-1,1])for(const z of[Z0+1.2,Z1-1.2]){for(const e of[-.25,.25]){b.tube([s*(PX+.45),0,z+e],[s*(PX+.42),.8,z+e],.022,.022,6,C.steel);b.tube([s*(PX+.42),.8,z+e],[s*(PX-.08),.8,z+e],.022,.022,6,C.steel);b.tube([s*(PX-.08),.8,z+e],[s*(PX-.08),-1.1,z+e],.022,.022,6,C.steel)}for(let k=0;k<4;k++)b.box(s*(PX-.08),-.3-k*.26,z,.06,.03,.5,C.steel)}
    for(const z of[Z0+5,Z1-5]){S(4);for(const s of[-1,1])b.tube([s*(PX+.6),0,z],[s*(PX+.6),1.95,z],.025,.02,6,C.steel);S(6);for(let i=0;i<26;i++){const x=-PX-.4+i*.532,y=1.93-.10*Math.sin(PI*i/26);const c=[C.red,C.yel,C.blue,C.white][i%4],P=[[x-.11,y,z],[x+.11,y,z],[x,y-.26,z]];b.poly(P.slice().reverse(),c);b.poly(P,c)}}
    /* the front: panes, bars, painted clouds seen from inside; the end wall with a blue band */
    S(17);wall(.02,1,2.4,99,C.glass);S(6);wall(.02,1,0,2.4,C.sky);S(5);S(6);for(let i=-6;i<=6;i++)if(vy(i*1.86)>.3)b.box(i*1.86,0,.08,.13,vy(i*1.86),.14,C.dark);for(const y of[2.4,3.9,5.4,6.9])b.box(0,y,.08,2*A*Math.sqrt(1-(y/H)**2),.12,.14,C.dark);b.box(DX,0,.1,2.2,2.6,.1,C.dark);S(17);for(const s of[-.52,.52])b.box(DX+s,.12,.16,.92,2.3,.02,C.glass);
    S(14);wall(D-.02,-1,0,99,C.wall);S(6);b.box(0,2.5,D-.05,2*A*.94,.5,.04,C.blue);b.box(0,2.2,D-.05,2*A*.95,.12,.04,C.yel);
    /* doors to the changing rooms, yellow benches, the lifeguard's chair, a rack with boards */
    for(const x of[-6.4,6.4]){S(6);b.box(x,0,D-.08,1.1,2.1,.08,C.white);S(4);b.box(x-.38,1,D-.15,.05,.14,.05,C.steel)}
    for(const s of[-1,1])for(const z of[9,15.5,22]){const x=s*(A-2.25);S(6);for(let k=0;k<3;k++)b.box(x-.22+k*.22,.42,z+1.6,.18,.05,3.1,C.yel);S(4);for(const e of[.3,2.9])b.box(x,0,z+e,.5,.42,.05,C.steel)}
    {const x=PX+1.3,z=18.5;S(4);for(const e of[-.4,.4])for(const g of[-.35,.35])b.tube([x+e*1.2,0,z+g*1.2],[x+e*.8,1.7,z+g*.8],.03,.03,6,C.steel);for(let k=0;k<4;k++)b.box(x-.42+k*.02,.35+k*.35,z,.04,.05,.66,C.steel);S(6);b.box(x,1.7,z,.66,.06,.6,C.yel);b.box(x+.32,1.76,z,.05,.65,.6,C.yel);b.ball(x+.1,1.35,z+.42,.3,.3,.06,C.red,14,8)}
    S(6);for(let i=0;i<7;i++){b.at(-A+3.1,.02+i*.055,3.1+.02*(i%3),.1*(i%2));b.box(0,0,0,.45,.05,.8,[C.blue,C.red,C.yel][i%3]);b.pop()}
    S(7);for(const s of[-1,1])for(const z of[8.5,13.5,18.5,23.5,28.5])b.box(s*4.6,vy(4.6)-1.05,z,.35,.07,1.6,C.lamp);S(4);for(const s of[-1,1])for(const z of[8.5,13.5,18.5,23.5,28.5])b.box(s*4.6,vy(4.6)-.98,z,.42,.08,1.7,C.steel);
    R.g.add(new THREE.Mesh(b.geo('aS'),rooms.mat));
    /* the board with the times, and the rules */
    const bd=R.bd=document.createElement('canvas');bd.width=1024;bd.height=300;R.bt=new THREE.CanvasTexture(bd);R.bt.colorSpace=THREE.SRGBColorSpace;R.board();R.g.add(quads([{x:0,y:4.7,z:D-.06,ry:PI,w:6.2,h:1.8}],R.bt,{dim:1.5}));
    R.g.add(quads([{x:-3.4,y:1.55,z:D-.05,ry:PI,w:1.5,h:1.1}],tex(512,376,(x,w,h)=>{x.fillStyle='#e8ecec';x.fillRect(0,0,w,h);x.fillStyle='#1d3f63';x.fillRect(0,0,w,70);x.fillStyle='#fff';x.font='700 38px sans-serif';x.textAlign='center';x.fillText('Regulament',w/2,48);x.fillStyle='#22262a';x.textAlign='left';x.font='30px sans-serif';['Casca este obligatorie.','Duș înainte de apă.','Nu alerga pe margine.','Fără sărituri cu bomba.','Ascultă de salvamar.'].forEach((t,i)=>x.fillText((i+1)+'. '+t,36,122+i*50))}),{dim:1}));
    /* the water: clear blue, moving, with the light of the front lying on it */
    const wm=patch(new THREE.MeshLambertMaterial({color:'#2387a8',transparent:true,depthWrite:false}),{pane:1,fColor:`{vec3 q=roomL(vW);vec3 V=normalize(vW-cameraPosition);vec2 g=vec2(0.);for(int k=0;k<3;k++){float s=1.3+float(k)*1.9,a=uTime*(.35+.22*float(k));vec2 u=q.xz*s+vec2(a,-a*.7);g+=vec2(vn(u+vec2(.12,0.))-vn(u-vec2(.12,0.)),vn(u+vec2(0.,.12))-vn(u-vec2(0.,.12)))*(.9/(1.+float(k)));}vec3 N=normalize(vec3(g.x*.8,1.,g.y*.8));float F=.06+.94*pow(1.-clamp(abs(dot(V,N)),0.,1.),3.2);vec3 R=reflect(V,N);vec3 rl=vec3(R.x*uRA.z-R.z*uRA.w,R.y,R.x*uRA.w+R.z*uRA.z);float w=smoothstep(.2,-.9,rl.z)*smoothstep(.9,.1,rl.y);vec2 hit=q.xz+rl.xz/max(rl.y,.06)*7.;float ar=smoothstep(.62,.46,abs(mod(hit.y-1.+2.5,5.)-2.5)),lp=smoothstep(.55,.25,abs(abs(hit.x)-4.6))*smoothstep(1.1,.7,abs(mod(hit.y-3.5+2.5,5.)-2.5))*step(hit.y,31.);vec3 e=(uZen*.5+uHor*.8)*w*.95+mix(vec3(.62,.60,.54),vec3(.62,.38,.17),ar)*(uRM*1.6+.12)*(1.-w)+vec3(1.,.95,.85)*lp*4.;float sp=smoothstep(.62,.95,length(g)*2.2);float al=clamp(.42+F*.55,0.,.95);gGlow+=(e*F*1.1+vec3(.45,.75,.85)*(uRM+.05)*sp*.45)/al;diffuseColor.a=al;diffuseColor.rgb*=(1.-F)*(.85+.5*g.x);}`});
    const w=new THREE.Mesh(T(),wm);w.position.set(0,WY,(Z0+Z1)/2);w.renderOrder=4;R.g.add(w)};
  const two=t=>t.toFixed(1).replace('.',',')+' s';
  R.board=()=>{if(!R.bd)return;const x=R.bd.getContext('2d'),w=1024,h=300;x.fillStyle='#0c1116';x.fillRect(0,0,w,h);x.strokeStyle='#39424a';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);x.fillStyle='#ffb63d';x.font='700 62px monospace';x.textBaseline='middle';x.textAlign='left';x.fillText('50 M LIBER',40,64);const r=api.store.get('inot',0);[['CULOARUL 3',R.t>0?two(R.t):R.last?two(R.last):'--,-'],['RECORDUL TĂU',r?two(r):'--,-']].forEach((l,i)=>{x.textAlign='left';x.fillText(l[0],40,154+i*84);x.textAlign='right';x.fillText(l[1],w-40,154+i*84)});R.bt.needsUpdate=true};
  R.folk=[{n:'Antrenorul',x:-PX-1.2,z:5.0,ry:1.9,pose:0,seed:.44,u:.5,look:['#1f4a7a','#1c2430','#c23a2e',[0,0,0,0]]},
    {n:'Un înotător',x:3.75+1.25,z:13,up:-1.4,ry:-1.2,pose:0,seed:.21,u:.3,look:['#c9a07c','#1c2430','#2a6a9c',[.25,1,0,0]],say:['Apa are douăzeci și opt de grade. Afară ninge, aici e vară!','Bazinul are douăzeci și cinci de metri. Dus și întors, cincizeci.']},
    {n:'O înotătoare',x:-5,z:23,up:-1.4,ry:1.1,pose:0,seed:.66,u:.6,look:['#c9a07c','#7a2f4e','#d9a92e',[.25,1,1,0]],say:['Mă pregătesc pentru concursul școlilor.','Dacă dai din brațe în ritm, mergi mai repede.']},
    {n:'O mămică',x:A-2.25,z:17,up:0,ry:-PI/2,pose:2,seed:.83,u:.4,look:['#6b3d6e','#2b2622','#e9e2d2',[0,0,1,0]],say:['Copiii din cartier vin aici de când s-a deschis, în 2023.','Stau pe bancă și păzesc prosoapele.']}];
  const inW=(x,z,m=0)=>Math.abs(x)<PX-m&&z>Z0+m&&z<Z1-m;
  R.target=P=>{const[x,z]=R.L(P.x,P.z);let q=null,bd=9;const t=(a,c,r,o)=>{const d=Math.hypot(x-a,z-c);if(d<r&&d<bd){bd=d;q=o}};t(DX,.4,1.6,{out:1,n:'Ieși din bazin'});for(const f of R.folk)t(f.x,f.z,2.0,f.say?{who:f,n:'Vorbește: '+f.n}:{race:1,n:R.st?'Renunță la probă':'Începe proba de 50 de metri'});return q};
  R.use=(t,P)=>{if(t.who){const q=t.who;q.i=((q.i??-1)+1)%q.say.length;q.talk=5;api.say(q.n,q.say[q.i])}else if(t.race){R.folk[0].talk=5;if(R.st){R.st=0;R.t=0;R.board();api.say('Antrenorul','Lasă, data viitoare.')}else{R.st=1;R.t=0;api.say('Antrenorul',(api.touch?'Intră în apă de la capătul cu blocstarturi. Apasă butonul de săritură ritmic, cam o dată la jumătate de secundă!':'Intră în apă de la capătul cu blocstarturi. Apasă Spațiu ritmic, cam o dată la jumătate de secundă!'));api.toast('Proba de 50 de metri','Atinge peretele din capăt și întoarce-te.',5)}}};
  R.enter=()=>{R.st=0;R.t=0;R.gy=0;R.board();R.sf=0;R.bo=0;R.swim=false;rooms.ppl.look(0,'#17202a','#17202a','#c23a2e',[.25,1,0,0]);api.toast('Vestiar','Ai primit un costum de neopren și o cască.',3)};
  R.exit=()=>{rooms.ppl.tilt=0;R.swim=false;api.wear()};
  R.step=(dt,P)=>{const[x,z]=R.L(P.x,P.z),was=R.swim,s=R.swim=inW(x,z),K=api.keys;if(s!==was){if(s){rooms.snd.burst(500,.5,.35,.5);rooms.snd.burst(1800,.7,.16,.6)}else rooms.snd.burst(900,.7,.12,.4)}
    const sp=K.has(' ');if(s&&sp&&!R.k0){const g=R.sk||9;if(g>.32&&g<.85)R.bo=Math.min(1,R.bo+.24);else R.bo*=.55;R.sk=0;rooms.snd.burst(760,.7,.13,.28)}R.k0=sp;R.sk=(R.sk||0)+dt;R.bo=Math.max(0,R.bo-dt*.22);
    /* lie flat while moving and while there is room for the arms ahead */
    const fx=Math.sin(P.ry-R.ry),fz=Math.cos(P.ry-R.ry);let ah=9;if(fx>.01)ah=Math.min(ah,(PX-x)/fx);if(fx<-.01)ah=Math.min(ah,(-PX-x)/fx);if(fz>.01)ah=Math.min(ah,(Z1-z)/fz);if(fz<-.01)ah=Math.min(ah,(Z0-z)/fz);
    const f=s?clamp(P.amp*3,0,1)*clamp((ah-.3)/1.5,0,1):0;R.sf=lerp(R.sf,f,Math.min(1,dt*(s?5:20)));rooms.ppl.tilt=1.42*R.sf;R.gy=lerp(R.gy||0,s?lerp(-1.4,-.36,R.sf):0,Math.min(1,dt*9));R.sp=s?1.35+.95*R.bo:2.1;
    if(R.st===1&&s&&z<Z0+3){R.st=2;R.t=0;rooms.snd.chime();api.toast('Start!','Până la capăt și înapoi.',2)}if(R.st>1){R.t+=dt;if((R.tb=(R.tb||0)+dt)>.1){R.tb=0;R.board()}if(R.st===2&&z>Z1-.75){R.st=3;rooms.snd.burst(300,.8,.3,.12,'lowpass');api.toast('Întoarcere','Încă 25 de metri.',2)}else if(R.st===3&&z<Z0+.75){R.st=0;R.last=R.t;const r=api.store.get('inot',0),rec=!r||R.t<r;if(rec)api.store.set('inot',+R.t.toFixed(2));const win=R.t<25?120:R.t<30?70:R.t<38?35:10;R.folk[0].talk=5;api.earn(win);api.toast('50 de metri în '+two(R.t),(rec?'Record nou! ':'')+'Ai câștigat '+win+' lei.',5);R.t=0;R.board()}else if(!s&&z>Z0+1&&z<Z1-1){R.st=0;R.t=0;R.board();api.toast('Probă oprită','Ai ieșit din apă.',3)}}}}

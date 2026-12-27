import * as THREE from 'three';
import {GB,clamp,lerp,sstep,angDiff,rng} from './util.js';
import {patch} from './shade.js';
/* Street dogs and dogs on a lead. One body drawn many times; a middling mongrel, 52 cm at the shoulder, nose along +z.
   Parts: 0 trunk and neck, 1-4 legs (front left, front right, back left, back right), 5 head, 6 pricked ears, 7 hanging ears, 8 tail, 9 collar */
const ga=(x,s)=>Math.exp(-x*x/(s*s));
function geo(q){const b=new GB();b.q=q;const C=[0,1,0],D=[.7,1,0],part=(i,f)=>{b.slot=i;f()};
  // a tube through rings laid along the body: [z, y, half width, half height]
  const along=(R,nu,nv,c,sq=2.2)=>{const S=new THREE.CatmullRomCurve3(R.map(r=>new THREE.Vector3(0,r[1],r[0]))),m=R.length-1,at=(k,t)=>{const x=Math.min(t*m,m-1e-6),i=x|0,f=x-i,g=j=>R[clamp(j,0,m)][k],a=g(i-1),p=g(i),d=g(i+1),e=g(i+2);return p+.5*f*(d-a+f*(2*a-5*p+4*d-e+f*(3*(p-d)+e-a)))};
    b.surf((u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),k=Math.cos(a),l=Math.pow(Math.pow(Math.abs(s),sq)+Math.pow(Math.abs(k),sq),-1/sq);return[s*l*Math.max(at(2,v),0),at(1,v)+k*l*Math.max(at(3,v),0),at(0,v)]},nu,nv,c)};
  part(0,()=>{along([[-.345,.475,.004,.004],[-.33,.47,.055,.07],[-.27,.462,.088,.108],[-.16,.45,.088,.108],[-.03,.435,.094,.122],[.10,.425,.102,.142],[.20,.432,.098,.142],[.27,.462,.072,.115],[.31,.50,.04,.07],[.325,.51,.003,.003]],22,30,C);
    along([[.06,.435,.07,.10],[.14,.455,.090,.122],[.22,.505,.080,.106],[.30,.575,.058,.074],[.36,.625,.050,.060],[.385,.645,.03,.035]],16,12,C)});
  const leg=(x,z,i,back)=>part(i,()=>{const R=back?[[.50,.030,.055,x*.80,z+.02],[.43,.045,.085,x*.95,z+.025],[.35,.037,.065,x,z+.045],[.27,.024,.040,x,z+.015],[.19,.017,.024,x,z-.035],[.10,.015,.018,x,z-.030],[.04,.017,.020,x,z-.022],[.03,.018,.021,x,z-.020]]:[[.47,.026,.05,x*.82,z+.01],[.40,.034,.058,x*.96,z],[.32,.027,.042,x,z-.008],[.25,.020,.027,x,z-.004],[.14,.016,.019,x,z],[.05,.016,.019,x,z+.004],[.03,.018,.021,x,z+.006]];b.limb(R,10,16,C);
    b.surf((u,v)=>{const a=u*Math.PI*2,e=Math.pow(Math.sin(Math.PI*clamp(v,0,1)),.5);return[x+Math.sin(a)*.026*e,.021+Math.cos(a)*.021*e,z+(back?-.052:-.022)+.085*v]},10,8,C)});
  leg(.075,.20,1);leg(-.075,.20,2);leg(.070,-.24,3,1);leg(-.070,-.24,4,1);
  part(5,()=>{along([[.305,.665,.004,.004],[.32,.668,.045,.05],[.365,.672,.064,.066],[.41,.673,.060,.059],[.44,.664,.049,.050],[.468,.650,.036,.038],[.51,.641,.030,.033],[.56,.640,.023,.027],[.583,.640,.014,.018],[.588,.640,.003,.004]],20,30,C,2.3);
    b.ball(0,.653,.583,.0125,.0105,.011,[.3,.03,0],10,8);along([[.44,.622,.006,.004],[.47,.617,.022,.010],[.53,.614,.018,.008],[.565,.615,.011,.006],[.572,.616,.002,.002]],10,10,D);for(const s of[-1,1])b.ball(s*.0405,.686,.449,.0105,.0105,.0095,[.5,.04,0],10,8)});
  part(6,()=>{for(const s of[-1,1])b.surf((u,v)=>{const a=u*Math.PI*2,w=.031*Math.pow(1-v,.75)*(1+.35*v);return[s*(.040+.020*v)+Math.sin(a)*w,.712+.082*v,.355+Math.cos(a)*.010*(1-v)-.012*v]},10,8,D)});
  part(7,()=>{for(const s of[-1,1])b.surf((u,v)=>{const a=u*Math.PI*2,w=.030*Math.pow(Math.sin(Math.PI*clamp(.18+v*.8,0,1)),.7),k=Math.sin(v*2.2);return[s*(.045+.030*k+.008*v)+s*Math.cos(a)*.005,.722-.085*v*v-.004,.362+Math.sin(a)*w+.010*v]},10,9,D)});
  part(8,()=>{const S=new THREE.CatmullRomCurve3([[0,.505,-.315],[0,.52,-.38],[0,.50,-.45],[0,.45,-.51],[0,.41,-.55]].map(p=>new THREE.Vector3(...p)));b.surf((u,v)=>{const p=S.getPoint(v),a=u*Math.PI*2,r=(.017+.022*Math.sin(Math.PI*Math.min(1,v*.9+.1)))*Math.sqrt(Math.max(0,1-v*v*v))+.001;return[p.x+Math.sin(a)*r*.85,p.y+Math.cos(a)*r,p.z]},10,14,C)});
  part(9,()=>b.surf((u,v)=>{const a=u*Math.PI*2,m=v*Math.PI*2,r=.0085;return[Math.sin(a)*(.067+r*Math.cos(m)),.560+Math.cos(a)*(.082+r*Math.cos(m))*.86-r*Math.sin(m)*.8,.283+Math.cos(a)*-.045+r*Math.sin(m)]},18,7,[.4,.05,0]));
  return b.geo('aP')}
/* iA: phase, gait, seed, wag; iB: sit, lie, look (turn of the head), nose down; iC: coat, second coat, hanging ears + 2*collar, shape */
const V=`attribute float aP;attribute vec4 iA,iB,iC;
vec2 r2(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
void rt(inout vec3 p,inout vec3 n,float y,float z,float a){p.y-=y;p.z-=z;p.zy=r2(p.zy,a);p.y+=y;p.z+=z;n.zy=r2(n.zy,a);}
void dog(inout vec3 p,inout vec3 n){float P=floor(aP+.5),w=iA.x,A=iA.y,sit=iB.x,lie=min(iB.y,1.),curl=max(0.,iB.y-1.),ear=mod(iC.z,2.),k=1.-max(sit,lie);
 if((P==6.&&ear>.5)||(P==7.&&ear<.5)||(P==9.&&iC.z<1.5)){p=vec3(0.,.4,0.);return;}
 float run=smoothstep(1.2,2.2,A),g=min(A,1.);
 if(P>=1.&&P<=4.){float back=step(2.5,P),side=mod(P,2.),ph=w+(side+back==1.?0.:3.14159)*(1.-run)+run*(back*2.6+side*.5);float s=sin(ph),l=max(0.,cos(ph));float zz=back>.5?-.24:.20;
  float up=(back>.5?.40:.38);float th=s*(.42+.28*run)*g*k,kn=l*(.75+.5*run)*g*k;
  if(back>.5){kn=-kn*.9;th+=sit*1.15+lie*1.25;kn-=sit*1.95+lie*2.45;float hk=l*.55*g*k+sit*1.9+lie*2.6;rt(p,n,.17,zz-.035,hk*(1.-smoothstep(.14,.20,p.y)));rt(p,n,.31,zz+.03,kn*(1.-smoothstep(.26,.35,p.y)));rt(p,n,up+.03,zz,th*(1.-smoothstep(.38,.50,p.y)));}
  else{kn=-kn;float lf=lie*1.45;rt(p,n,.07,zz,(l*.5*g*k)*(1.-smoothstep(.04,.09,p.y))*-1.);rt(p,n,.24,zz,(kn-lf*0.+lie*1.5)*(1.-smoothstep(.20,.28,p.y)));rt(p,n,up,zz,(th-sit*.08-lie*.10)*(1.-smoothstep(.36,.47,p.y)));}}
 if(P>=5.&&P<=7.){float a=iB.z;vec2 q=vec2(p.x,p.z-.33);q=r2(q,-a);p.x=q.x;p.z=q.y+.33;n.xz=r2(n.xz,-a);rt(p,n,.64,.33,iC.w*.0-.10+.06*sin(w*2.)*g*k);}
 if(P==8.){float t=smoothstep(-.31,-.55,p.z);p.x+=t*(.10+.05*A)*sin(iA.w*1.)*step(.001,iA.w);rt(p,n,.505,-.315,-(.55+.5*fract(iA.z*5.3)-sit*.9-lie*1.)*(1.-.0*t));if(fract(iA.z*7.7)>.6&&k>.5){p.z+=t*t*.13;p.y+=t*.03;}}
 // head and neck reach down to sniff, or up to look
 {float t=P==0.?smoothstep(.17,.33,p.z)*smoothstep(.44,.52,p.y):(P>=5.&&P<=7.||P==9.)?1.:0.;rt(p,n,.47,.20,-(iB.w*1.05)*t+t*sit*-.30+t*.05*sin(w*2.)*g*k);}
 {float sh=(P==0.||P==8.?1.:P>=1.&&P<=4.?smoothstep(.25,.42,p.y)*.8:P==5.?smoothstep(.45,.38,p.z)*.7:0.)*(.35+.9*fract(iA.z*11.3));vec3 q=floor(position*vec3(46.,46.,30.));float hh=fract(sin(dot(q,vec3(12.99,78.23,37.72)))*43758.5);p+=n*(hh-.2)*.0055*sh;p.y-=hh*.005*sh*step(n.y,.2);}
 // stockier or slimmer
 float f=iC.w;p.x*=mix(.88,1.22,f);if(P==0.){float bl=smoothstep(.45,.30,p.y);p.y-=bl*.03*(f-.4);}
 // asleep: the whole dog bends round into a ring, tail to nose
 if(curl>0.){float r=.33,a=clamp(p.z,-.62,.60)/r*.92*curl,s=sin(a),c=cos(a),q=r/(.92*curl);p=vec3(q*(1.-c)+p.x*c,p.y,q*s-p.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);}
 // sitting tips the trunk up on the haunches
 float body=(P>=1.&&P<=2.)?0.:1.;if(sit>0.){float tip=.62*sit;if(P>=3.&&P<=4.){p.y-=.222*sit;p.z+=.05*sit;}else if(P!=1.&&P!=2.){rt(p,n,.42,.18,tip*.0+.70*sit*1.);}else p.y+=0.;}
 p.y-=lie*(P>=3.&&P<=4.?.318:P>=1.&&P<=2.?.215:.285);p.y+=(.018*abs(sin(w))*g+.05*run*max(0.,sin(w)))*k;}
`;
const F=`{float P=floor(vP+.5),sd=vD.x,a=vD.y,b=vD.z;vec3 p=vB;float D=length(vW-cameraPosition);
 vec3 T[6];T[0]=vec3(.33,.20,.09);T[1]=vec3(.022,.020,.020);T[2]=vec3(.13,.070,.034);T[3]=vec3(.62,.58,.50);T[4]=vec3(.20,.185,.165);T[5]=vec3(.42,.29,.15);
 vec3 m=T[int(a+.5)],w=T[int(b+.5)];float n=vn(p.zy*vec2(7.,9.)+sd*37.+p.x*3.),pat=0.,ty=fract(sd*3.17);
 if(ty<.34)pat=smoothstep(.40,.30,p.y+.05*n)*.8+(P==5.?smoothstep(.45,.52,p.z)*.8:0.);           // pale belly, legs and muzzle
 else if(ty<.62)pat=smoothstep(.56,.66,n);                                                   // patches
 else if(ty<.82)pat=smoothstep(.44,.52,p.y+.06*(n-.5))*(P<.5||P>7.5?.85:.35);                       // dark saddle
 vec3 c=mix(m,w,clamp(pat,0.,1.));if(color_.x>.6&&color_.x<.8)c*=.72;
 float fur=1.-smoothstep(4.,11.,D);float ya=P>=1.&&P<=4.?1.:0.;vec2 q=mix(vec2(p.z*150.+p.y*70.,atan(p.x,p.y-.45)*46.),vec2(p.y*150.,atan(p.x-sign(p.x)*.075,p.z)*30.),ya);float h=vn(q*vec2(.45,1.6)+2.*vn(p.zy*30.))*.5+vn(q*vec2(1.1,3.6))*.5;c*=mix(1.,.80+.40*h,fur);c*=.86+.28*vn(p.zy*22.+sd*9.);gH=h*.0045*fur;c*=mix(.55,1.,smoothstep(.0,.35,p.y));
 if(color_.x>.2&&color_.x<.55){if(P>8.5)c=fract(sd*9.)<.5?vec3(.5,.04,.03):vec3(.05,.12,.32);else c=color_.x>.45?vec3(.018,.010,.006):vec3(.015);}
 if(P==5.&&color_.x<.1){float mo=smoothstep(.0035,.001,abs(p.y-.627+.25*(p.z-.52)*0.))*step(.475,p.z)*step(p.z,.572);c*=1.-.75*mo;c*=1.-.6*smoothstep(.022,.010,length(vec3(abs(p.x)-.0405,p.y-.686,p.z-.449)));}
 diffuseColor.rgb=c;if(color_.x>.45&&color_.x<.55){vec3 I=normalize(vW-cameraPosition);gGlow+=vec3(.25)*pow(max(0.,1.-length(vec3(abs(p.x)-.044,p.y-.690,p.z-.456))/.0075),2.);}}`;
export class Dogs{
  constructor(scene,max){this.max=max;const mat=patch(new THREE.MeshLambertMaterial({vertexColors:false}),{dog:1,vDecl:V+'attribute vec3 color;varying vec3 vB,vD,color_;varying float vP;',vNormal:'vec3 pp=position;dog(pp,objectNormal);',vMain:'transformed=pp;vB=position;vP=aP;vD=vec3(iA.z,iC.xy);color_=color;',fDecl:'varying vec3 vB,vD,color_;varying float vP;float gH=0.;vec3 hbd(vec3 n,float h){vec3 sx=dFdx(vW),sy=dFdy(vW);vec3 a=cross(sy,n),b=cross(n,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}',fColor:F,fNormal:'if(gH>0.){wN=hbd(wN,gH);normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}gSnow=smoothstep(.80,.99,wN.y)*.16*uSnowAmt;'});
    const dm=new THREE.MeshDepthMaterial();dm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+V).replace('#include <begin_vertex>','vec3 transformed=position;vec3 nn=vec3(0.,1.,0.);dog(transformed,nn);')};dm.customProgramCacheKey=()=>'dogdepth';
    const mk=(q,n)=>{const g=geo(q),at={};for(const k of['iA','iB','iC']){at[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);at[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,at[k])}const m=new THREE.InstancedMesh(g,mat,n);m.customDepthMaterial=dm;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return{m,at,n}};
    this.hi=mk(1,8);this.lo=mk(.45,max);this.o=new THREE.Object3D();this.o.rotation.order='YXZ';
    // leads: one thin ribbon each, hanging in a slack curve
    const N=10;this.N=N;this.lmax=24;const lg=new THREE.BufferGeometry(),ix=[];for(let k=0;k<this.lmax;k++)for(let i=0;i<N;i++){const a=(k*(N+1)+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.lmax*(N+1)*6),3).setUsage(THREE.DynamicDrawUsage));lg.setIndex(ix);this.leads=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:'#2a1512',side:THREE.DoubleSide}));this.leads.frustumCulled=false;scene.add(this.leads)}
  draw(list,W,cam,reach){let a=0,b=0,l=0;const o=this.o,L=this.leads.geometry.attributes.position.array;for(const d of list){const D=Math.hypot(d.x-cam.x,d.z-cam.z);if(D>reach)continue;const near=D<13&&a<this.hi.n,M=near?this.hi:this.lo;if(!near&&b>=M.n)continue;const k=near?a++:b++,s=Math.sin(d.ry),c=Math.cos(d.ry),e=.22*d.s,yf=W.ground(d.x+s*e,d.z+c*e,d.y+.6),yb=W.ground(d.x-s*e,d.z-c*e,d.y+.6);d.gy=(yf+yb)/2;o.position.set(d.x,d.gy,d.z);o.rotation.set(-Math.atan2(yf-yb,2*e)*.8,d.ry,0);o.scale.setScalar(d.s);o.updateMatrix();o.matrix.toArray(M.m.instanceMatrix.array,k*16);M.at.iA.setXYZW(k,d.ph,d.amp,d.seed,d.wag?d.wt:0);M.at.iB.setXYZW(k,d.sit,d.lie,d.hd,d.nose);M.at.iC.setXYZW(k,d.c1,d.c2,d.ears+(d.owner?2:0),d.fat);
      if(d.owner&&D<60&&l<this.lmax){const w=d.owner,S=Math.sin(w.ry),C=Math.cos(w.ry),hx=w.x+(-C*.24+S*.12)*w.s,hz=w.z+(S*.24+C*.12)*w.s,hy=w.y+.86*w.s,nx=d.x+s*.27*d.s,nz=d.z+c*.27*d.s,ny=d.gy+.60*d.s,G=Math.hypot(nx-hx,nz-hz,ny-hy),sl=Math.max(0,1.9-G)*.32;const X=cam.x-hx,Z=cam.z-hz,q=Math.hypot(X,Z)||1,t=Math.max(.006,D*.0009);for(let i=0;i<=this.N;i++){const f=i/this.N,x=lerp(hx,nx,f),z=lerp(hz,nz,f),y=Math.max(lerp(hy,ny,f)-Math.sin(f*Math.PI)*sl,W.ground(x,z,d.y+.6)+.02),j=(l*(this.N+1)+i)*6;L[j]=x;L[j+1]=y+t;L[j+2]=z;L[j+3]=x-Z/q*t*.6;L[j+4]=y-t;L[j+5]=z+X/q*t*.6}l++}}
    this.hi.m.count=a;this.lo.m.count=b;for(const M of[this.hi,this.lo]){M.m.instanceMatrix.needsUpdate=true;for(const k in M.at)M.at[k].needsUpdate=true}this.leads.geometry.setDrawRange(0,l*this.N*6);this.leads.geometry.attributes.position.needsUpdate=true}
}
/* What the dogs do. A few strays, mostly alone: they sleep curled up against a wall out of the wind, sniff about, trot along the kerb,
   look before they cross, keep clear of cars, and one of them begs at the market. Dogs on a lead keep to their person. */
const hyp=(a,b)=>Math.sqrt(a*a+b*b);
export class Kennel{
  constructor(W,crowd,scene,n,parked){this.W=W;this.crowd=crowd;this.parked=parked;this.R=rng(909);const R=this.R;this.all=[];const mk=o=>{const small=R()<.2,big=R()<.25;Object.assign(o,{x:1e6,y:0,z:1e6,ry:R()*6.28,v:0,ph:R()*9,amp:0,seed:R(),s:small?.60+R()*.14:big?1.10+R()*.14:.84+R()*.22,c1:[0,0,1,2,2,4,5,5,3][R()*9|0],c2:[3,3,1,5,4][R()*5|0],ears:R()<.55?1:0,fat:R()*.75,sit:0,lie:0,hd:0,nose:0,wt:0,wag:0,st:'sta',t:R()*4,bark:6+R()*20,cl:R()<.5?1:-1,th:R()*.3,follow:0});if(o.c1===o.c2)o.c2=o.c1===3?5:3;if(o.c1===3&&o.c2===1)o.fat=.3;this.all.push(o);return o};
    // dogs with a home are better fed
    this.owned=[];for(const w of crowd.pool)if(this.owned.length<n.owned){const d=mk({owner:w,side:R()<.5?1:-1,lead:.9+R()*.7});d.fat=.3+R()*.6;w.dog=d;w.sp=Math.min(w.sp,1.25);this.owned.push(d)}
    this.stray=[];while(this.stray.length<n.stray){const u=R(),m=u<.08?3:u<.30?2:1,pack={x:1e6,z:1e6,n:m};for(let j=0;j<m&&this.stray.length<n.stray;j++)this.stray.push(mk({pack}))}this.vis=new Dogs(scene,n.owned+n.stray);this.first=true}
  /* fewer in the old centre than at the edge of town */
  cap(){const a=this.crowd.at;return!a?0:Math.min(this.stray.length,a.sq<330?3:a.old||a.gara<250?4:6)}
  /* a sheltered place: the foot of a wall beside a pavement */
  nook(px,pz,lo,hi){const R=this.R,W=this.W,C=this.crowd,N=C.nb||[];for(let t=0;t<14&&N.length;t++){const e=N[R()*N.length|0],sd=R()<.5?1:-1,q=C.prof(e,sd);if(!q.ok)continue;const s=lerp(q.a,q.b,R()),[x,z,dx,dz]=C.pt(e,sd,q.f,q.n,s),d=hyp(x-px,z-pz);if(d<lo||d>hi)continue;const nx=-dz*sd,nz=dx*sd;let k=0,hit=0;for(;k<6;k+=.3){const r=W.col.resolve(x+nx*k,z+nz*k,.42,false);if(r[4]){hit=1;break}}const a=x+nx*(hit?k-.1:.4),b=z+nz*(hit?k-.1:.4);if(W.col.inside(a,b)||C.river(a,b)||W.onRail(a,b)||this.parked.around(a,b).some(p=>hyp(p.x-a,p.z-b)<2.6))continue;return{x:a,z:b,ry:Math.atan2(dx,dz)+(R()<.5?Math.PI:0),wall:hit}}return null}
  settle(p,px,pz){const q=this.nook(px,pz,this.first?9:55,this.first?140:165);if(!q)return false;p.x=q.x;p.z=q.z;p.ry=q.ry;let j=0;for(const d of this.stray)if(d.pack===p){const a=d.seed*6.28;for(const r of j?[1.1,.8]:[0]){d.x=q.x+Math.sin(a)*r;d.z=q.z+Math.cos(a)*r;if(!this.W.col.inside(d.x,d.z)&&!this.W.col.resolve(d.x,d.z,.25)[4])break}if(this.W.col.inside(d.x,d.z)){d.x=q.x;d.z=q.z}d.ry=q.ry;d.hx=d.x;d.hz=d.z;d.y=1e4;d.st=q.wall&&this.R()<.6?'doarme':'sade';d.t=8+this.R()*30;d.sit=d.st==='sade'?1:0;d.lie=d.st==='doarme'?2:0;d.v=0;d.path=null;j++}return true}
  near(x,z,r){let b=null,bd=r;for(const d of this.all){const q=hyp(d.x-x,d.z-z);if(q<bd){bd=q;b=d}}return b}
  /* what next, for a stray left to itself */
  next(d,p){const R=this.R,C=this.crowd,W=this.W,h=C.hour,cold=h<8||h>19,u=R();d.path=null;
    if(C.at?.sq<120&&h>10&&h<22&&d===this.stray[0]&&R()<.6){const g=C.npc.filter(o=>o.k==='guest'&&!o.shut);const o=g[R()*g.length|0];if(o){const a=o.ry+.5+R()*.8;d.st='drum';d.path=[[o.x+Math.sin(a)*1.35,o.z+Math.cos(a)*1.35]];d.then='cere';d.who=o;d.sp=1.5;d.t=26;return}}
    if(u<(cold?.42:.24)&&hyp(d.x-d.hx,d.z-d.hz)<3){d.st='doarme';d.t=40+R()*80;if(d.v<.2)d.ry=d.pack.ry;return}
    if(u<.62){// along the kerb, sometimes over the road, and home again
      const n=W.near(d.x,d.z,e=>e.walk&&e.L>12);if(n&&n.d<n.e.w/2+7){const sd=((d.x-n.x)*-n.dz+(d.z-n.z)*n.dx)>=0?1:-1,q=C.prof(n.e,sd);if(q.ok){const back=hyp(d.x-d.hx,d.z-d.hz)>16,s1=back?n.s+Math.sign((d.hx-d.x)*n.dx+(d.hz-d.z)*n.dz||1)*30:n.s+(R()<.5?1:-1)*(12+R()*26),s2=clamp(s1,q.a,q.b),k=Math.max(1,Math.ceil(Math.abs(s2-n.s)/5));d.path=[];for(let i=1;i<=k;i++){const s=lerp(n.s,s2,i/k),v=C.pt(n.e,sd,q.f,q.n,s),off=n.e.drive?-.5:0;const X=v[0]-v[3]*off*sd,Z=v[1]+v[2]*off*sd;d.path.push(W.col.resolve(X,Z,.24)[4]?[v[0],v[1]]:[X,Z])}
        const o=C.prof(n.e,-sd);if(o.ok&&R()<.22){const v=C.pt(n.e,-sd,o.f,o.n,s2);d.path.push([v[0],v[1],1])}d.st='drum';d.sp=1.5+R()*1;d.t=50;d.then=R()<.5?'adulmeca':'sta';return}}}
    if(u<.8){d.st='adulmeca';d.t=3+R()*5}else if(u<.92){d.st='sade';d.t=6+R()*14}else{d.st='sta';d.t=2+R()*4}}
  update(dt,p,cam,reach,snd){const W=this.W,R=this.R,C=this.crowd;const go=(d,tx,tz,sp,stop)=>{const ex=tx-d.x,ez=tz-d.z,l=hyp(ex,ez);if(l<stop){d.v=lerp(d.v,0,Math.min(1,dt*6));return true}d.v=lerp(d.v,Math.min(sp,.4+l*2.2),Math.min(1,dt*4));const a=Math.atan2(ex,ez),k=angDiff(d.ry,a);d.ry+=clamp(k*Math.min(1,dt*(3+d.v)),-5*dt,5*dt);const m=d.v*dt*Math.max(.1,Math.cos(k)),x0=d.x,z0=d.z;let nx=d.x+Math.sin(d.ry)*m,nz=d.z+Math.cos(d.ry)*m;
      for(const q of d.pk||[]){const s=Math.sin(q.ry),c=Math.cos(q.ry),x=nx-q.x,z=nz-q.z,u=x*s+z*c,v=x*c-z*s;if(Math.abs(u)<2.4&&Math.abs(v)<1.12){const e=1.12-Math.abs(v),g=2.4-Math.abs(u),t=Math.min(2*dt,e,g);if(e<g){nx+=c*Math.sign(v)*t;nz-=s*Math.sign(v)*t}else{nx+=s*Math.sign(u)*t;nz+=c*Math.sign(u)*t}}}
      const r=W.col.resolve(nx,nz,.22);if(W.col.inside(r[0],r[1])&&!W.col.inside(x0,z0)){d.v=0;return false}d.x=r[0];d.z=r[1];d.mv=hyp(d.x-x0,d.z-z0)/dt;if(d.mv<.15*d.v)d.jam=(d.jam||0)+dt;else d.jam=0;return false};
    const cap=this.cap();this.stray.forEach((d,i)=>{const on=i<cap;if(!on&&d.x<1e5&&(this.first||hyp(d.x-p.x,d.z-p.z)>60)){d.x=d.z=1e6;d.pack.x=1e6}d.off=!on&&d.x>1e5});
    if(!(this.st>0)){this.st=.6;for(const k of new Set(this.stray.filter(d=>!d.off).map(d=>d.pack))){const D=hyp(k.x-p.x,k.z-p.z);if(D>200||this.stray.every(d=>d.pack!==k||hyp(d.x-p.x,d.z-p.z)>200))if(this.settle(k,p.x,p.z)&&!this.first)break}if(C.nb)this.first=false}this.st-=dt;
    const cars=C.traffic?.cars||[];
    for(const d of this.all){d.mv=0;if(d.off)continue;const D=hyp(d.x-p.x,d.z-p.z);let sit=0,lie=0,nose=0,hd=0,wag=0;
      if(d.owner){const w=d.owner;if(!w.on||w.x>1e5){d.x=d.z=1e6;continue}const s=Math.sin(w.ry),c=Math.cos(w.ry),still=w.v<.12;if(hyp(d.x-w.x,d.z-w.z)>6){d.x=w.x-c*.6;d.z=w.z+s*.6;d.ry=w.ry;d.y=1e4}
        d.t-=dt;if(d.t<0){d.sn=!d.sn;d.t=d.sn?1.5+R()*2:5+R()*9}const ah=d.sn&&!still?-.9:d.lead,tx=w.x+s*ah-c*.55,tz=w.z+c*ah+s*.55;if(still&&hyp(d.x-w.x,d.z-w.z)<1.9){d.v*=Math.exp(-6*dt);d.idle=(d.idle||0)+dt;sit=d.idle>1.6?1:0;if(D<4){hd=clamp(angDiff(d.ry,Math.atan2(p.x-d.x,p.z-d.z)),-1,1);wag=1}}else{d.idle=0;if(!(d.sn&&hyp(tx-d.x,tz-d.z)<.5))go(d,tx,tz,2.9,.12);nose=d.sn?.85:0}
        const g=hyp(d.x-w.x,d.z-w.z);if(g>1.95){d.x=w.x+(d.x-w.x)/g*1.95;d.z=w.z+(d.z-w.z)/g*1.95}if(W.col.inside(d.x,d.z)){d.x=w.x-s*.45;d.z=w.z-c*.45}}
      else{if(!(D<220))continue;d.t-=dt;d.bark-=dt;const K=d.pack;
        if((d.th-=dt)<0){d.th=.25+R()*.1;const n=W.near(d.x,d.z,e=>e.drive&&e.c!=='service');d.road=n&&n.d<n.e.w/2-.1?1:0;d.pk=this.parked.around(d.x,d.z).filter(q=>Math.abs(q.x-d.x)<4&&Math.abs(q.z-d.z)<4);
          for(const c of cars){const x=d.x-c.x,z=d.z-c.z;if(Math.abs(x)>14||Math.abs(z)>14||c.v<1.5)continue;const s=Math.sin(c.ry),k=Math.cos(c.ry),u=x*s+z*k,l=x*k-z*s;if(u>-2&&u<c.v*1.3+3&&Math.abs(l)<1.7){d.st='fuge';d.t=.7;d.fa=Math.atan2(k*Math.sign(l||1),-s*Math.sign(l||1))}}}
        if(p.fast>3.5&&D<9+Math.min(8,p.fast*.5)&&d.st!=='fuge'){d.st='fuge';d.t=1.2+R();d.follow=0;d.fa=Math.atan2(d.x-p.x,d.z-p.z)+(d.seed-.5)*1.2}
        if(d.st==='fuge'){go(d,d.x+Math.sin(d.fa)*8,d.z+Math.cos(d.fa)*8,6,.1);if(d.t<0){d.st='sta';d.t=1+R()*2}}
        else if(d.follow>0){d.follow-=dt;wag=1;if(D>2.1)go(d,p.x+Math.sin(d.seed*20)*1.4,p.z+Math.cos(d.seed*20)*1.4,clamp(D*1.1,1.4,5.6),.4);else{d.v*=Math.exp(-6*dt);sit=1;hd=clamp(angDiff(d.ry,Math.atan2(p.x-d.x,p.z-d.z)),-1,1)}if(d.follow<=0){d.hx=d.x;d.hz=d.z;d.st='sta';d.t=3}}
        else{const calm=d.st==='sta'||d.st==='sade'||d.st==='adulmeca';if(D<2.8&&!p.car&&!(p.air>4)&&calm){hd=clamp(angDiff(d.ry,Math.atan2(p.x-d.x,p.z-d.z)),-1.1,1.1);wag=1}
          if(d.st==='drum'&&d.path?.length){const q=d.path[0];let hold=false;if(q[2]&&!d.road&&!d.ok){d.ry+=clamp(angDiff(d.ry,Math.atan2(q[0]-d.x,q[1]-d.z)),-2*dt,2*dt);d.lk=(d.lk||0)+dt;hd=Math.sin(d.lk*2.4);if(d.lk>1.4&&C.clear(d,p))d.ok=1;else{hold=true;if(d.lk>16){d.path=null;d.lk=0}}}
            if(hold)d.v*=Math.exp(-6*dt);else if(go(d,q[0],q[1],q[2]?2.7:d.sp,d.path.length>1?.8:.3)||d.jam>1.5){d.jam=0;d.path.shift();d.ok=d.lk=0}nose=!q[2]&&(d.t+d.seed*9)%6<1.3?.6:0;if(d.t<0)d.path=null}
          else if(d.st==='drum'){d.st=d.then||'sta';d.t=d.st==='cere'?22+R()*25:3+R()*5}
          else{d.v*=Math.exp(-6*dt);if(d.t<0)this.next(d,p)}
          if(d.st==='sade')sit=1;else if(d.st==='doarme'){const up=D<2.6&&!p.car;lie=up?1.35:2;hd=up?-.5:.25;nose=up?-.1:.55}else if(d.st==='adulmeca'){nose=1;if(R()<dt)d.sr=(R()-.5)*1.6;d.ry+=(d.sr||0)*dt*.6}
          else if(d.st==='cere'){const w=d.who;if(!w||w.shut||hyp(w.x-d.x,w.z-d.z)>3)d.t=-1;else{const a=Math.atan2(w.x-d.x,w.z-d.z);d.ry+=clamp(angDiff(d.ry,a),-2*dt,2*dt);sit=1;wag=d.t%5<3?1:0;nose=-.22}}
          if(d.bark<0){d.bark=22+R()*50;if(D<45&&d.seed<.6&&!p.quiet&&d.st!=='doarme'&&d.st!=='cere')snd?.bark?.(d.s,clamp(1-D/50,0,1)),d.bk=.5}}
        // no two dogs in one place
        for(const e of this.stray)if(e!==d&&Math.abs(e.x-d.x)<.8&&Math.abs(e.z-d.z)<.8){const q=hyp(e.x-d.x,e.z-d.z);if(q<.72){const f=Math.min(.4*dt,.72-q)/(q||1),nx=d.x+((d.x-e.x)||.01)*f,nz=d.z+(d.z-e.z)*f;if(!W.col.inside(nx,nz)){d.x=nx;d.z=nz}}}}
      d.bk=Math.max(0,(d.bk||0)-dt);d.wag=wag||d.bk>0;d.wt+=dt*(wag?17:9);const k=Math.min(1,dt*3.2);d.sit=lerp(d.sit,sit,k);d.lie=lerp(d.lie,lie,k);d.nose=lerp(d.nose,nose-(d.bk>0?.35*Math.abs(Math.sin(d.bk*13)):0),Math.min(1,dt*5));d.hd=lerp(d.hd,hd,Math.min(1,dt*4));if(d.mv>.1){d.sit*=Math.exp(-8*dt);d.lie*=Math.exp(-8*dt)}
      // steps as long as the legs swing
      const mv=Math.min(d.mv,7);d.amp=lerp(d.amp,mv>.06?clamp(mv/1.5,.35,2.6):0,Math.min(1,dt*7));const run=sstep(1.2,2.2,d.amp),th=(.42+.28*run)*Math.min(1,Math.max(d.amp,.3));d.ph+=mv>.06?dt*6.2832*mv/(1.62*Math.sin(th)*d.s)/(1+.9*run):0;d.y=W.ground(d.x,d.z,(d.y||1e4)+.8)}
    this.vis.draw(this.all,W,cam,reach)}
}

import * as THREE from 'three';
import {GB,clamp,lerp,sstep,angDiff} from './util.js';
import {patch} from './shade.js';
/* A light rescue-type helicopter. Metres; the nose points along +z, the skids stand on y = 0.
   Slots: 0 paint, 1 glass, 2 metal, 3 dark, 4 seat cloth, 5 red lamp, 6 green lamp, 7 white lamp, 8 blade */
export const HR=5.1,HUB=[0,3.02,-.15],TAIL=[.30,2.02,-5.55];
const PA=[.80,.80,.78],ME=[.42,.43,.45],DK=[.045,.047,.05],SE=[.10,.11,.13];
/* half width, bottom and top of the cabin along its length */
const body=t=>{const z=lerp(-1.75,2.35,t);const n=sstep(.52,1,t),b=sstep(.32,0,t);return{z,w:lerp(.80,.02,Math.pow(n,2.1))*lerp(1,.34,b*b),lo:lerp(.62,1.02,Math.pow(n,1.8))+.62*b*b,hi:lerp(2.42,1.14,Math.pow(sstep(.45,1.04,t),1.15))-.12*b}};
function hull(b,o,nu,nv,c){b.surf((u,v)=>{const k=body(clamp(v,0,1)),a=u*Math.PI*2,s=Math.sin(a),q=-Math.cos(a),e=2.7,l=Math.pow(Math.pow(Math.abs(s),e)+Math.pow(Math.abs(q),e),-1/e),m=(k.lo+k.hi)/2,h=(k.hi-k.lo)/2;const up=q>0?1-.16*q*q:1;return[s*l*(k.w+o)*up,m+q*l*(h+o),k.z]},nu,nv,c)}
function build(){const b=new GB(),P=(s,f)=>{b.slot=s;f()};
  P(0,()=>{hull(b,0,56,60,PA);
    // engine housing, exhausts and tail boom
    b.surf((u,v)=>{const a=u*Math.PI*2,e=2.5,s=Math.sin(a),q=Math.cos(a),l=Math.pow(Math.pow(Math.abs(s),e)+Math.pow(Math.abs(q),e),-1/e),z=lerp(.85,-2.15,v),h=Math.pow(Math.sin(Math.PI*clamp(.06+v*.9,0,1)),.55);return[s*l*.52*h,2.30+q*l*.36*h-.12*v,z]},36,24,PA);
    b.surf((u,v)=>{const a=u*Math.PI*2,z=lerp(-1.25,-5.85,v),r=lerp(.40,.135,Math.pow(v,.62));return[Math.sin(a)*r*.86,1.72+.27*v+Math.cos(a)*r,z]},26,26,PA);
    const fin=(z0,z1,y0,y1,sw,x,t)=>b.surf((u,v)=>{const a=u*Math.PI*2,c=lerp(z0-z1,(z0-z1)*.62,v)/2;return[x+Math.sin(a)*t*(1-.5*v),lerp(y0,y1,v),(z0+z1)/2-sw*v+Math.cos(a)*c]},22,6,PA);
    fin(-5.1,-6.0,1.9,3.25,.55,0,.055);fin(-5.63,-6.23,1.35,1.95,-.28,0,.05);
    b.surf((u,v)=>{const a=u*Math.PI*2;return[lerp(-1.02,1.02,v),1.90+Math.sin(a)*.03,-4.75+Math.cos(a)*.24]},18,4,PA);
    for(const s of[-1,1])b.surf((u,v)=>{const a=u*Math.PI*2;return[s*1.03+Math.sin(a)*.025,lerp(1.72,2.16,v),-4.80+Math.cos(a)*.25-.1*v]},16,4,PA);
    b.tube([0,2.35,-.15],[0,2.72,-.15],.17,.12,14,PA)});
  P(2,()=>{for(const s of[-1,1]){const S=new THREE.CatmullRomCurve3([[s*1.02,.055,-1.75],[s*1.02,.04,-1],[s*1.02,.04,1.35],[s*1.02,.10,1.85],[s*1.02,.30,2.12]].map(p=>new THREE.Vector3(...p)));b.surf((u,v)=>{const p=S.getPoint(v),a=u*Math.PI*2;return[p.x+Math.sin(a)*.042,p.y+Math.cos(a)*.042,p.z]},10,24,ME);
      for(const z of[-.95,1.0]){const Q=new THREE.CatmullRomCurve3([[s*1.02,.05,z],[s*.93,.33,z],[s*.62,.60,z],[0,.68,z]].map(p=>new THREE.Vector3(...p)));b.surf((u,v)=>{const p=Q.getPoint(v),a=u*Math.PI*2;return[p.x+Math.sin(a)*.034,p.y+Math.sin(a)*.02,p.z+Math.cos(a)*.042]},10,14,ME)}
      b.box(s*.93,.36,.75,.16,.025,.34,DK);b.tube([s*.34,2.40,-1.75],[s*.42,2.50,-2.42],.115,.13,14,DK)}
    b.tube([0,2.70,-.15],[0,3.05,-.15],.05,.05,12,ME);b.tube([0,2.02,-5.55],[.33,2.02,-5.55],.05,.04,10,ME);b.tube([0,.60,1.75],[0,.42,1.75],.09,.10,14,DK)});
  P(3,()=>{ // cabin: floor, dash, sticks, back wall
    b.box(0,.86,.15,1.16,.05,2.1,DK);b.box(0,.92,1.40,.70,.36,.26,DK);b.box(0,1.24,1.34,1.16,.15,.28,DK);b.box(0,1.388,1.37,1.10,.022,.32,[.03,.031,.033]);b.box(0,.9,-.98,1.12,1.22,.05,[.16,.165,.17]);b.box(0,.9,.95,.24,.32,.9,DK);
    for(const x of[-.36,.36]){b.tube([x,.9,1.12],[x,1.28,.98],.016,.014,8,DK);b.ball(x,1.30,.975,.03,.05,.03,DK,8,6)}});
  P(4,()=>{for(const[x,z]of[[-.36,.52],[.36,.52],[-.42,-.72],[0,-.72],[.42,-.72]]){b.surf((u,v)=>{const a=u*Math.PI*2,e=.55,s=Math.sin(a),q=Math.cos(a);return[x+Math.sign(s)*Math.pow(Math.abs(s),e)*.215*Math.min(1,Math.sin(Math.PI*clamp(v,.02,.98))*3),1.02+v*.13,z+Math.sign(q)*Math.pow(Math.abs(q),e)*.235*Math.min(1,Math.sin(Math.PI*clamp(v,.02,.98))*3)]},16,8,SE);
      b.surf((u,v)=>{const a=u*Math.PI*2,e=.55,s=Math.sin(a),q=Math.cos(a),k=Math.min(1,Math.sin(Math.PI*clamp(v,.01,.99))*4)*(v>.78?.62:1);return[x+Math.sign(s)*Math.pow(Math.abs(s),e)*.21*k,1.12+v*.80,z-.24-v*.13+Math.sign(q)*Math.pow(Math.abs(q),e)*.055*k]},16,14,SE)}});
  P(5,()=>{b.ball(-1.04,1.92,-4.62,.035,.035,.05,[1,.06,.04],10,8);b.ball(0,.585,-.3,.07,.05,.07,[1,.08,.05],12,8)});P(6,()=>b.ball(1.04,1.92,-4.62,.035,.035,.05,[.05,1,.25],10,8));P(7,()=>{b.ball(0,3.28,-6.1,.035,.035,.04,[1,1,1],10,8);b.ball(0,.43,1.75,.085,.05,.085,[1,.97,.9],12,8)});
  return b.geo('aS')}
function blades(n,R,c,tail){const b=new GB();b.slot=8;for(let i=0;i<n;i++){const A=i/n*Math.PI*2,ca=Math.cos(A),sa=Math.sin(A);b.surf((u,v)=>{const a=u*Math.PI*2,r=lerp(R*.09,R,v),w=c*sstep(0,.12,v)*(v>.97?.75:1)+.03,x=Math.cos(a)*w/2-w*.12,y=Math.sin(a)*c*.055-(tail?0:.02)+ (tail?0:.10*v*v-.03)+x*.10;return tail?[y,sa*r+ca*x,ca*r-sa*x]:[sa*r+ca*x,y,ca*r-sa*x]},12,14,p=>tail&&Math.hypot(p[1],p[2])>R*.86?[.75,.10,.07]:!tail&&Math.hypot(p[0],p[2])>R*.955?[.82,.70,.12]:[.055,.057,.06])}
  if(!tail){b.slot=2;b.lathe([[.0,-.05],[.13,-.04],[.15,.04],[.09,.10],[0,.12]],14,ME);for(let i=0;i<n;i++){const A=i/n*Math.PI*2;b.tube([0,.02,0],[Math.sin(A)*.5,.03,Math.cos(A)*.5],.05,.04,8,ME)}}return b.geo('aS')}
const FC=`float S=floor(vS+.5);vec3 p=vB;float ax=abs(p.x);gGl=0.;gPt=0.;float blink=step(.86,fract(uTime*1.05));
 if(S<.5){vec3 c=vec3(.80,.80,.78);float y=p.y;float cab=step(-1.35,p.z)*step(y,2.6);
  // colours: white over red, with a red sweep up the tail, as on Romanian rescue machines
  float sw=1.30+.16*sin(p.z*.9)+.42*smoothstep(-.6,-2.6,p.z);float f=fwidth(y)+.002;c=mix(c,vec3(.56,.035,.03),smoothstep(sw+f,sw-f,y));c=mix(c,vec3(.80,.62,.06),smoothstep(f+.012,.012,abs(y-sw)));if(p.z<-5.)c=mix(c,vec3(.56,.035,.03),step(2.15,y));
  // windows
  float top=2.30,wl=1.46-.40*smoothstep(1.25,2.25,p.z);float w=0.;vec2 q=vec2(p.z,y);float d=1e3;
  if(p.z>-1.35&&y<2.45){float sd=max(wl+.02-y,y-2.13);d=max(sd,max(-1.02-p.z,p.z-1.12));d=max(d,-(abs(p.z-.10)-.055));d=max(d,-(abs(p.z+.98)-.0));
   float fr=max(max(wl-.30*smoothstep(.0,.5,ax)*0.-y,1.17-p.z),y-2.34);fr=max(fr,-(ax-.035));fr=max(fr,.0);float fr2=max(max(wl-y,1.17-p.z),-(ax-.03));d=min(d,fr2);
   float chin=max(max(abs(y-1.0)-.10,1.35-p.z),max(p.z-1.95,.10-ax));d=min(d,chin);}
  float e=fwidth(d)+.0015;w=smoothstep(e,-e,d);float rim=smoothstep(.028+e,.028-e,abs(d))*(1.-w);c=mix(c,vec3(.03),rim*step(-1.35,p.z)*step(y,2.45));
  // door seams, handles, rivet lines
  float ln=0.;if(p.z>-1.2&&p.z<1.25&&y<2.2&&y>.78){ln=max(ln,smoothstep(.009,.004,abs(p.z-.10)));ln=max(ln,smoothstep(.009,.004,abs(p.z-1.13)));ln=max(ln,smoothstep(.009,.004,abs(p.z+1.04)));ln=max(ln,smoothstep(.009,.004,abs(y-.80)));}
  c*=1.-.7*ln;float hd=max(abs(y-1.36)-.018,abs(abs(p.z-.10)-.14)-.06);if(ax>.5)c=mix(c,vec3(.12),smoothstep(.003,-.003,hd));
  if(p.z<-1.5&&p.z>-5.)c*=1.-.25*smoothstep(.008,.003,abs(fract(p.z*1.1)-.5)/1.1);
  // air intakes
  float gr=max(abs(y-2.33)-.10,abs(p.z-.10)-.30);if(ax>.3&&y>2.15)c=mix(c,vec3(.02)+.05*step(.5,fract(y*42.)),smoothstep(.004,-.004,gr));
  // red cross
  vec2 k=vec2(p.z+1.42,y-1.86);float cr=min(max(abs(k.x)-.05,abs(k.y)-.16),max(abs(k.x)-.16,abs(k.y)-.05));if(ax>.25)c=mix(c,vec3(.6,.03,.03),smoothstep(.004,-.004,cr));
  gGl=w;gPt=1.-w;diffuseColor.rgb=mix(c,vec3(.02,.025,.03),w);if(w>.5)gCut=1.;}
 else if(S>2.5&&S<3.5&&p.z<1.21&&p.z>1.18&&p.y>1.24&&p.y<1.40){float cx=floor(p.x*6.9+.5);vec2 q=vec2(p.x*6.9-cx,(p.y-1.312)*6.9);float r=length(q)+step(3.5,abs(cx))*9.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35),smoothstep(.45,.42,r)*smoothstep(.36,.40,r));float a=atan(q.y,q.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),step(r,.33)*(smoothstep(.05,.02,abs(q.x*sin(cx*2.+.6)-q.y*cos(cx*2.+.6)))+step(.26,r)*step(.8,fract(a*2.55))));gGlow+=diffuseColor.rgb*uNight*.35*step(r,.4);}
 else if(S>4.5&&S<5.5){gGlow+=vec3(5.,.25,.15)*(p.y<1.?blink*2.2:.6);}else if(S>5.5&&S<6.5)gGlow+=vec3(.2,3.,.7)*.6;else if(S>6.5&&S<7.5)gGlow+=vec3(3.)*(p.y>1.?step(.93,fract(uTime*.9+.4))*2.:.25+uNight*1.6);
 if(!gl_FrontFacing&&S<.5){float li=vn(p.zy*90.)*.5+vn(p.xy*70.)*.5,sm=smoothstep(.010,.004,abs(fract(p.z*2.1)-.5)/2.1);diffuseColor.rgb=vec3(.115,.12,.128)*(.8+.4*li)*(1.-.5*sm)*mix(1.,.6,smoothstep(1.5,1.1,p.y));gPt=0.;gGl=0.;gGlow+=vec3(.010,.013,.012)*uNight;}`;
const FO=`{vec3 I=normalize(vW-cameraPosition);vec3 nn=gN;float c=clamp(abs(dot(I,nn)),0.,1.),F=.04+.96*pow(1.-c,5.);vec3 m=mirror(reflect(I,nn));if(gl_FrontFacing)outgoingLight+=m*(gPt*F*.9+gGl*(F*1.2+.05));}`;
/* one material for the solid shell (its windows cut out) and one for the glass laid over the holes */
const mk=glass=>patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.05,side:glass?THREE.FrontSide:THREE.DoubleSide,transparent:glass,depthWrite:!glass}),{heli:glass?2:1,vDecl:'attribute float aS;varying float vS;varying vec3 vB;',vMain:'vS=aS;vB=position;',fDecl:'varying float vS;varying vec3 vB;float gGl,gPt,gCut;vec3 gN;',
  fColor:`gCut=0.;{${FC}}`+(glass?'if(gGl<.5)discard;':'if(vS<.5&&gCut>.5)discard;{vec3 q=vB;}'),fNormal:'gN=wN;gSnow=0.;',fOut:FO+(glass?'diffuseColor.a=.34;':'')});
/* the flying one and its flight */
export class Heli{
  constructor(W,scene,col,B){Object.assign(this,{W,col,B,scene});const g=this.g=new THREE.Group(),geo=build(),solid=mk(false);
    // windows are drawn by the shader, so the see-through shell needs its inner side too
    this.shell=new THREE.Mesh(geo,solid);this.glass=new THREE.Mesh(geo,mk(true));this.glass.renderOrder=4;this.rot=new THREE.Mesh(blades(4,HR,.30),solid);this.rot.position.set(...HUB);this.tail=new THREE.Mesh(blades(4,.93,.17,true),solid);this.tail.position.set(...TAIL);
    const disc=(r,axis)=>{const G=new THREE.CircleGeometry(r,48);if(axis==='y')G.rotateX(-Math.PI/2);else G.rotateY(Math.PI/2);return new THREE.Mesh(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{a:{value:0},t:{value:0},R:{value:r},k:{value:new THREE.Color()}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float a,t,R;uniform vec3 k;varying vec3 p;void main(){vec2 q=${axis==='y'?'p.xz':'p.yz'};float r=length(q)/R,A=atan(q.y,q.x);float s=.5+.5*sin(A*4.+t);float b=(.10+.17*pow(s,3.))*smoothstep(.05,.12,r)*smoothstep(1.,.985,r);b+=.16*smoothstep(.955,.965,r)*smoothstep(1.,.99,r);gl_FragColor=vec4(k,a*b);
      #include <colorspace_fragment>
      }`}))};
    this.disc=disc(HR,'y');this.disc.position.set(HUB[0],HUB[1]+.05,HUB[2]);this.disc.renderOrder=5;this.tdisc=disc(.93,'x');this.tdisc.position.set(...TAIL);this.tdisc.renderOrder=5;
    for(const m of[this.shell,this.rot,this.tail]){m.castShadow=m.receiveShadow=true}g.add(this.shell,this.glass,this.rot,this.tail,this.disc,this.tdisc);g.rotation.order='YXZ';scene.add(g);
    Object.assign(this,{x:0,y:0,z:0,ry:0,vx:0,vy:0,vz:0,rpm:0,pitch:0,roll:0,yr:0,on:false,land:true,ang:0,cr:0})}
  /* the highest solid thing under the machine: ground, water or a roof */
  floor(x,z,r=1.1){let y=-1e9;for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){let h=this.W.ground(x+a,z+b);h=Math.max(h,this.roofAt(x+a,z+b));if(h>y)y=h}return y}
  /* height of the roof itself over a point; hand-made landmarks and towers have theirs in a one-metre grid */
  top(id,x,z){const o=this.B[id];let y=o.top;for(const f of o.rt)for(let i=1;i<f.length-1;i++){const a=o.rv[f[0]],b=o.rv[f[i]],c=o.rv[f[i+1]],d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-6)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/d;if(u>-.01&&v>-.01&&u+v<1.01)y=Math.max(y,o.top+u*a[2]+v*b[2]+(1-u-v)*c[2])}return y+.15}
  roofAt(x,z){const o=this.col.inside(x,z),t=this.tall?.get(Math.floor(x)*8192+Math.floor(z))??-1e9;return o?Math.max(this.top(o.id,x,z),t):t}
  /* how tall the landmarks are, metre by metre */
  measure(mesh){const p=mesh.geometry.attributes.position.array,ix=mesh.geometry.index.array,M=this.tall=new Map();for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,b=ix[k+1]*3,c=ix[k+2]*3,n=Math.max(1,Math.ceil(Math.max(Math.hypot(p[b]-p[a],p[b+2]-p[a+2]),Math.hypot(p[c]-p[a],p[c+2]-p[a+2]),Math.hypot(p[c]-p[b],p[c+2]-p[b+2]))/.7));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,x=p[a]*w+p[b]*u+p[c]*v,y=p[a+1]*w+p[b+1]*u+p[c+1]*v,z=p[a+2]*w+p[b+2]*u+p[c+2]*v,q=Math.floor(x)*8192+Math.floor(z),t=M.get(q);if(t===undefined||y>t)M.set(q,y)}}}
  set(x,z,ry,y){this.x=x;this.z=z;this.ry=ry;this.vx=this.vy=this.vz=this.pitch=this.roll=this.yr=0;this.y=y??this.floor(x,z);this.land=y===undefined;this.pose(0)}
  pose(dt){const g=this.g;this.ang+=this.rpm*44*dt;const bob=this.land?0:Math.sin(this.ang*.03)*.03;g.position.set(this.x,this.y+bob,this.z);let tp=this.pitch,tr=this.roll;if(this.land){const W=this.W,s=Math.sin(this.ry),c=Math.cos(this.ry),h=(u,v)=>W.ground(this.x+s*u+c*v,this.z+c*u-s*v);if(this.roofAt(this.x,this.z)<-1e8){tp=Math.atan2(h(-1.3,0)-h(1.3,0),2.6);tr=Math.atan2(h(0,1)-h(0,-1),2)}else tp=tr=0;const k=dt?Math.min(1,dt*6):1;this.pitch=lerp(this.pitch,tp,k);this.roll=lerp(this.roll,tr,k)}
    g.rotation.set(this.pitch,this.ry,this.roll);const f=this.rpm;this.rot.rotation.y=this.ang;this.tail.rotation.x=this.ang*1.9;const a=sstep(.35,.8,f);this.rot.visible=f<.72;this.tail.visible=f<.72;this.disc.visible=this.tdisc.visible=a>0;const d=this.disc.material.uniforms,e=this.tdisc.material.uniforms;d.a.value=e.a.value=a;d.t.value=this.ang*.13;e.t.value=this.ang*.2;d.k.value.copy(this.scene.fog.color).multiplyScalar(.16);e.k.value.copy(d.k.value)}
  /* i: {f forward, t turn, u up} each -1..1; returns the strength of a bump */
  step(dt,i,ok){this.rpm=lerp(this.rpm,this.on?1:0,Math.min(1,dt*(this.on?.9:.45)));if(!this.on&&this.rpm<.004)this.rpm=0;if(!this.on||this.rpm<.8){if(this.land)this.vx=this.vz=this.vy=0;this.pose(dt);return 0}
    const s=Math.sin(this.ry),c=Math.cos(this.ry);let hit=0;const fl=this.floor(this.x,this.z),alt=this.y-fl;
    if(this.land&&i.u>.1)this.land=false;
    if(!this.land){let vf=this.vx*s+this.vz*c,vl=this.vx*c-this.vz*s;const top=52*(.35+.65*sstep(2,30,alt));const want=i.f>0?i.f*top:i.f*16;vf+=clamp(want-vf,-11*dt,(i.f?9.5:7)*dt*(want<vf?1:1));vl*=Math.exp(-1.5*dt);this.yr=lerp(this.yr,-i.t*(1.15-.55*Math.min(1,Math.abs(vf)/45)),Math.min(1,dt*3.2));this.ry+=this.yr*dt;
      const S=Math.sin(this.ry),C=Math.cos(this.ry);this.vx=S*vf+C*vl;this.vz=C*vf-S*vl;this.vf=vf;this.cr+=dt;
      const vy=i.u>0?i.u*13:i.u*Math.min(11,2.0+Math.max(0,alt)*.55);this.vy=lerp(this.vy,vy,Math.min(1,dt*2.1));
      this.pitch=lerp(this.pitch,clamp((want-vf)*.012+vf*.0032,-.30,.33),Math.min(1,dt*2.6));this.roll=lerp(this.roll,clamp(this.yr*(.05+Math.abs(vf)*.011),-.55,.55)*-1,Math.min(1,dt*2.8));
      let nx=this.x+this.vx*dt,nz=this.z+this.vz*dt;if(!ok(nx,nz)){nx=this.x;nz=this.z;this.vx*=.2;this.vz*=.2;this.pitch*=Math.exp(-6*dt);hit=-1}
      // walls: tested at the nose, the tail and both sides
      for(const[u,v]of[[2.2,0],[0,0],[-5.2,0],[0,1.2],[0,-1.2]]){const px=nx+S*u+C*v,pz=nz+C*u-S*v,t=this.roofAt(px,pz);if(t>this.y+.6){const sp=Math.hypot(this.vx,this.vz);hit=Math.max(hit,sp,.1);nx=this.x-this.vx*dt*1.5;nz=this.z-this.vz*dt*1.5;this.vx*=-.35;this.vz*=-.35;if(this.roofAt(nx,nz)>this.y+.6)this.y=t+.2;break}}
      /* close to the ground it slides off fences and posts instead of coming down on them */if(this.y-this.W.ground(nx,nz)<2.5&&this.roofAt(nx,nz)<this.W.ground(nx,nz)+.5){const q=this.col.resolve(nx,nz,1.5);if(q[4]){const k=Math.min(1,dt*4);nx+=(q[0]-nx)*k;nz+=(q[1]-nz)*k}}this.x=nx;this.z=nz;this.y+=this.vy*dt;const f2=this.floor(this.x,this.z);if(this.y>f2+620){this.y=f2+620;this.vy=Math.min(0,this.vy)}
      if(this.y<=f2){const v=-this.vy;this.y=f2;this.vy=0;const sp=Math.hypot(this.vx,this.vz);if(sp<2.6&&i.u<=0){this.land=true;this.vx=this.vz=this.vf=0;hit=Math.max(hit,v>3?v:.01)}else{this.vx*=1-2.5*dt;this.vz*=1-2.5*dt;if(v>3)hit=Math.max(hit,v)}}}
    else this.vf=0;
    this.pose(dt);return hit}
  get alt(){return this.y-this.floor(this.x,this.z)}
}

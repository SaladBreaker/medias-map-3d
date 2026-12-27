import * as THREE from 'three';
import {U} from './shade.js';
import {GB,col} from './util.js';
import {PLACES} from './places.js';
import {CTX} from './people.js';
/* Fireworks: a show above the church castle every midnight, and boxes the player can set off.
   Every spark is written once, with its time of birth; the card works out where it is, so a burst costs nothing per frame.
   A is the activity keeper (activitati.js). */
const H=Math.hypot,PI=Math.PI,N=18000,TAIL=6,R=Math.random,PRICE=40;
const C1=new THREE.Color();
const HUE=['#ff3b2f','#ffb02e','#4fd35a','#4aa3ff','#c85bff','#ff6fae','#ffe9b8'].map(c=>new THREE.Color(c));
export class Artificii{
  constructor(A,px){this.A=A;this.g=A.g;this.t=0;this.end=0;this.i=0;this.ev=[];this.show=0;this.box=null;this.h=null;
    const g=new THREE.BufferGeometry(),a=(n,k)=>{const b=new THREE.BufferAttribute(new Float32Array(N*k),k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b};
    this.at=[a('position',3),a('vel',3),a('inf',4),a('hue',3)];this.at[2].array.fill(-1e6);
    /* inf: birth, life, drag, size (below zero: it crackles) */
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},n:U.uNight,px},
      vertexShader:'attribute vec3 vel,hue;attribute vec4 inf;uniform float t,px,n;varying vec3 c;void main(){float a=t-inf.x,u=a/inf.y;if(a<0.||u<0.||u>=1.||inf.y<=0.){gl_Position=vec4(0.,0.,-3.,1.);gl_PointSize=0.;c=vec3(0.);return;}float k=inf.z,e=(1.-exp(-k*a))/k;vec3 p=position+vel*e;p.y-=9.8/k*(a-e)*.55;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.5),z=px*abs(inf.w)/d;gl_PointSize=clamp(z,2.2,170.);float f=1.-u*u;if(inf.w<0.)f*=step(.55,fract(sin(floor(t*26.)*3.7+inf.x*91.+vel.x*7.)*437.5))*2.2;c=mix(vec3(1.,.95,.85),hue*1.25,smoothstep(.0,.1,u))*f*(.35+1.5*n)*clamp(z/2.2,.3,1.)*exp(-d*.00025);}',
      fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.2);gl_FragColor=vec4(c*(a*1.5+smoothstep(.5,.1,r)*2.),1.);}'});
    this.m=new THREE.Points(g,m);this.m.frustumCulled=false;this.m.renderOrder=9;this.m.visible=false;this.g.scene.add(this.m);
    const q=PLACES.find(p=>p.id==='margareta');this.sq=[q.x,q.z]}
  put(x,y,z,vx,vy,vz,b,l,k,s,c){const i=this.i,[P,V,I,C]=this.at;P.setXYZ(i,x,y,z);V.setXYZ(i,vx,vy,vz);I.setXYZW(i,b,l,k,s);C.setXYZ(i,c.r,c.g,c.b);this.i=(i+1)%N;this.end=Math.max(this.end,b+l)}
  /* a star with its tail: the same path a little later, smaller and dimmer */
  star(x,y,z,vx,vy,vz,b,l,k,s,c){for(let j=0;j<TAIL;j++){const f=1-j/TAIL;C1.copy(c).multiplyScalar(f*(.4+.6*f));this.put(x,y,z,vx,vy,vz,b+j*.034,l*(1-j*.03),k,s*(.5+.5*f),C1)}}
  /* one rocket from the ground at x,y,z: up in T seconds to height h, then the burst; q is its scale */
  rocket(x,y,z,h,q,wait=0){const t0=this.t+wait,T=.75+h/95,dx=(R()-.5)*h*.24,dz=(R()-.5)*h*.24,first=this.i;const c=HUE[R()*HUE.length|0],c2=HUE[R()*HUE.length|0],gold=HUE[1];
    const n0=Math.round(26*Math.min(1,.5+q*.5));for(let i=0;i<n0;i++){const u=i/n0,e=1-(1-u)*(1-u);this.put(x+dx*u,y+1+h*e,z+dz*u,(R()-.5)*1.4,(R()-.5)*1.4,(R()-.5)*1.4,t0+u*T,.32+R()*.3,1.6,.3*(.6+q*.6),gold)}
    const X=x+dx,Y=y+h,Z=z+dz,kind=R(),B=t0+T,v=(46+R()*18)*q,n=Math.round((kind>.85?60:105)*(.45+.55*q));const tx=R()*PI,tz=(R()-.5)*1.4;
    for(let i=0;i<n;i++){let a=R()*PI*2,s=R()*2-1,w=Math.sqrt(1-s*s),X1=Math.cos(a)*w,Y1=s,Z1=Math.sin(a)*w;
      if(kind>.85){const r=i/n*PI*2,p=Math.cos(r),o=Math.sin(r);X1=p*Math.cos(tx)-o*Math.sin(tz)*Math.sin(tx);Y1=o*Math.cos(tz);Z1=p*Math.sin(tx)+o*Math.sin(tz)*Math.cos(tx)}
      if(kind<.25)/* a willow: gold, slow, falls far */this.star(X,Y,Z,X1*v*.8,Y1*v*.8+4,Z1*v*.8,B,2.6+R()*1.1,.95,.62*q,gold);
      else if(kind<.45&&i%3===0)this.put(X,Y,Z,X1*v*.9,Y1*v*.9,Z1*v*.9,B+.25,1.6+R()*.9,1.5,-.8*q,HUE[6]);
      else{const r=.86+R()*.2,in_=kind>.6&&kind<=.85&&i%3===0;this.star(X,Y,Z,X1*v*(in_?.5:1)*r,Y1*v*(in_?.5:1)*r,Z1*v*(in_?.5:1)*r,B,1.35+R()*.75,1.45,.7*q,in_?c2:c)}}
    this.put(X,Y,Z,0,.1,0,B,.3,1,13*q,c);
    for(const b of this.at){const s=b.itemSize;b.needsUpdate=true;if(this.i>first)b.addUpdateRange(first*s,(this.i-first)*s);else{b.addUpdateRange(first*s,(N-first)*s);b.addUpdateRange(0,this.i*s)}}
    this.ev.push({t:B,x:X,y:Y,z:Z,q,c:kind<.25?gold:c,k:kind<.45});if(q<.8)this.ev.push({t:t0,x,y,z,q,up:1})}
  /* ---- the box ---- */
  can(){const P=this.g.P,s=Math.sin(P.ry),c=Math.cos(P.ry),x=P.x+s*1.3,z=P.z+c*1.3,{W,col:C}=this.g;if(P.car||P.heli||P.train||P.sled||P.room||P.game||this.A.L.down||this.A.L.para)return'Coboară sau ieși întâi afară.';if(this.box?.n>0)return'Lasă întâi bateria aprinsă să se termine.';if(C.inside(x,z)||C.resolve(x,z,.4)[4]||W.deck(x,z)!==null||this.g.inRiver(x,z)||Math.abs(W.ground(x,z)-P.y)>.6)return'Caută un loc liber și drept în fața ta.';return[x,z]}
  light(){const p=this.can(),g=this.g;this.A.L.phone(false);if(typeof p==='string'){g.toast('Nu aici',p,3);return false}if(!this.A.L.pay(PRICE))return false;this.clear();const[x,z]=p,y=g.W.ground(x,z),b=new GB();b.at(x,y,z,g.P.ry);b.box(0,0,0,.36,.24,.36,col('#a5271f'));b.box(0,.06,0,.365,.1,.365,col('#e0b030'));for(let i=0;i<16;i++)b.box((i%4-1.5)*.08,.24,((i>>2)-1.5)*.08,.05,.012,.05,col('#1c1c1e'));b.pop();
    const m=this.A.add3(b);this.box={m,x,y:y+.2,z,t:3,n:16,k:0};g.toast('Baterie de artificii','Fitilul arde. Fă câțiva pași în spate!',3);this.A.add('art');return true}
  clear(){const b=this.box;if(b){this.g.scene.remove(b.m);b.m.geometry.dispose();this.box=null}}
  start(n=64){this.show=n;this.sw=0;this.big=0}
  page(){const A=this.A,L=A.L;L.list('Artificii',[['Aprinde o baterie',PRICE+' lei, 16 focuri. Cel mai frumos noaptea',()=>this.light()],['Focul de la miezul nopții','În fiecare noapte la 00:00, deasupra cetății',()=>{L.phone(false);A.end(true);L.goto(-9,52,'Piața, de unde se vede cel mai bine')}]])}
  step(dt){const h=this.A.x.hour(),{P,W,snd}=this.g;this.t+=dt;
    if(this.h!==null&&this.h>12&&h<.5&&h<this.h){this.start();if(!P.room&&H(P.x-this.sq[0],P.z-this.sq[1])<2500)this.g.toast('Miezul nopții','Artificii deasupra cetății!',4)}this.h=h;
    if(this.show>0){this.show-=dt;if((this.sw-=dt)<0){const end=this.show<9,k=end?3:R()<.3?2:1,y=W.h(...this.sq);for(let i=0;i<k;i++)this.rocket(this.sq[0]+(R()-.5)*46,y,this.sq[1]-16+(R()-.5)*22,82+R()*48,1+R()*.45,i*(.1+R()*.25));this.sw=end?.55:.55+R()*1.1}}
    const b=this.box;if(b){b.t-=dt;if(b.n>0){if(b.k-dt<0&&b.t>0){b.k=.07;for(let i=0;i<4;i++)this.put(b.x,b.y+.08,b.z,(R()-.5)*2.4,1+R()*2,(R()-.5)*2.4,this.t,.25+R()*.2,2,.035,HUE[1]);this.all()}b.k-=dt;if(b.t<0){b.n--;b.t=b.n<4?.35:1.05+R()*.6;this.rocket(b.x,b.y,b.z,34+R()*16,.42+R()*.18)}}else if(b.t<-60||H(b.x-P.x,b.z-P.z)>80&&b.t<-6)this.clear()}
    /* the bang comes after the light, as far as it has to travel */
    let F=U.uFl.value,w=F.w*Math.exp(-dt*3.2);for(let i=this.ev.length;i--;){const e=this.ev[i],D=H(e.x-P.x,e.y-P.y,e.z-P.z);if(!e.lit&&this.t>=e.t){e.lit=1;if(!e.up){F.set(e.x,e.y,e.z,1);this.wow?.(e.x,e.z,e.q<.8);U.uFlC.value.copy(e.c).lerp(HUE[6],.3).multiplyScalar(e.q*e.q);w=1}}
      if(this.t>=e.t+D/343){this.ev.splice(i,1);if(P.room||D>2600)continue;const v=Math.min(.6,(e.up?14:62)*e.q/Math.max(D,30));if(v>.012){if(e.up)snd.burst(620,.8,v,.16);else{snd.burst(95+R()*50,.6,v,.9,'lowpass');snd.burst(700,.6,v*.3,.35);if(e.k&&D<700)for(let j=0;j<5;j++)setTimeout(()=>snd.burst(3000+R()*2500,2,v*.18,.05),260+j*90+R()*60)}}}}
    F.w=w<.01?0:w;const on=this.t<this.end;this.m.visible=on;CTX.art=on&&(this.show>0||!!b);if(on)this.m.material.uniforms.t.value=this.t;}
  all(){for(const b of this.at){b.needsUpdate=true;const s=b.itemSize,f=(this.i-4+N)%N;if(f+4<=N)b.addUpdateRange(f*s,4*s);else b.clearUpdateRanges()}}
}

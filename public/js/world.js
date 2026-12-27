import {PIATA} from './cladiri.js';
import * as THREE from 'three';
import {Lakes} from './lakes.js';
import {U,patch,lambert,standard} from './shade.js';
import {canopy,drawWoods} from './land.js';
import {layRails,buildRailway} from './rail.js';
import {RAMPE} from './rampe.js';
import {GB,clamp,lerp,rng,hash,sstep,col} from './util.js';
const ROADS=new Set(['primary','secondary','tertiary','residential','unclassified','living_street','service','unknown']);
const WALKED=new Set(['primary','secondary','tertiary','residential','unclassified','living_street']);
export const TILE=128;
/* is a point on this deck, a little inside its edge? */
function inDeck(d,x,z){for(let k=0;k<d.p.length-1;k++){const a=d.p[k],b=d.p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<d.w/2-.25)return true}return false}
/* a line run parallel to a path */
function off(g,p,k,w,c){g.beginPath();p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=q[0]-(b[1]-a[1])/l*k,z=q[1]+(b[0]-a[0])/l*k;i?g.lineTo(x,z):g.moveTo(x,z)});g.lineWidth=w;g.strokeStyle=c;g.stroke()}
/* open snow is never one white sheet: old grass and stubble show through in patches, and the light cover varies. The same rule colours near and far ground, so the two meet without a seam */
const LAND=`vec3 land(vec3 c,vec2 P,float m){float a=vn(P*.021),b=vn(P*.083+7.),d=vn(P*.55+3.),e=vn(P*2.6);vec4 L=texture2D(uLand,(P+9000.)/18000.);
  float gr=smoothstep(.60,.90,a*.55+b*.30+d*.26)*.30,crop=smoothstep(.55,.62,L.b)*(1.-smoothstep(.8,.9,L.b)),wood=smoothstep(.10,.24,L.g);
  /* where the satellite saw earth between the snow: furrows on ploughed land, dead grass elsewhere, fallen leaves under trees */
  float fu=sin(dot(P,vec2(.42,.91))*7.4+(b-.5)*5.),fd=1.-smoothstep(.12,.5,fwidth(P.x)+fwidth(P.y));
  float n=(b-.5)*.30+(d-.5)*.42+(e-.5)*.30*fd+crop*fu*.13*fd,ba=smoothstep(-.20,.20,(1.-L.r)-.48+n);float aw=wood*smoothstep(120.,520.,distance(P,cameraPosition.xz));ba=mix(ba,mix(smoothstep(.02,.34,.16+n)*.80,.93,aw),wood);
  vec3 so=mix(vec3(.30,.27,.195),vec3(.135,.10,.072),crop);so=mix(so,vec3(.19,.145,.105),wood)*(.72+.35*d+.22*e);so=mix(so,vec3(.115,.10,.093)*(.75+.5*b),aw);
  c*=.955+.07*b;return mix(c,so,max(ba,gr*(1.-wood))*m);}`;
/* ground close to the player: real surfaces laid by the material map, with snow settling between them.
   On paving the map's blue says how much snow lies there; on open ground it says how trodden the snow is (1 untouched).
   `reach`: how far (m) the finely mapped tiles are sure to lie round the player */
function groundMat(mask,far,farS,reach){const at=new THREE.Vector2(),o={near:1,
  fDecl:`uniform sampler2D uMask,uFar;uniform float uFarS;uniform vec2 uAt;vec2 gN;float gR,gK,gW;vec3 gNw;${LAND}
  vec4 ta(sampler2DArray t,vec2 p,float l,float s,vec2 dx,vec2 dy){return textureGrad(t,vec3(p*s,l),dx*s,dy*s);}`,
  fColor:`{vec2 P=vW.xz,dx=dFdx(P),dy=dFdy(P);float dist=length(vViewPosition),hd=distance(P,cameraPosition.xz);
  float big=vn(P*.13),mid=vn(P*.9),fin=vn(P*4.1),low=vn(P*.37+11.);
  vec2 jit=vec2(fin-.5,.5-vn(P*2.3+40.))*.13;vec3 m=texture2D(uMask,(P+jit-uAt)/128.).rgb;
  float ty=m.g*4.,l=ty<1.5?0.:ty<2.5?7.:ty<3.5?3.:0.,sc=l<.5?.3333:l>5.?.5:.41667;vec3 hc=ta(uTC,P,l,sc,dx,dy).rgb;vec3 hn=ta(uTN,P,l,sc,dx,dy).rgb;float asf=l<.5?1.:0.,dirt=ty>3.5?1.:0.;
  if(l<.5){vec3 h2=ta(uTC,P.yx+7.7,l,.171,dx.yx,dy.yx).rgb;hc=mix(hc,h2,.42);}
  hc*=(.80+.34*big)*(.88+.24*low);hc=mix(hc,hc*vec3(1.09,1.,.88),(low-.4)*.6*(1.-asf));
  float hgt=dot(hc,vec3(.33));
  if(dirt>.5)hc=hc*vec3(1.5,1.18,.88);else{float ck=abs(vn(P*.62+3.)+.30*fin+.12*mid-.72);hc*=1.-.62*asf*(1.-smoothstep(.006,.02,ck))*smoothstep(.45,.6,big)*exp(-dist*.035);}
  float pw=(1.-smoothstep(.35,.6,ty))*smoothstep(.34,.62,mid*.45+fin*.6);hc=mix(hc,vec3(.50,.50,.48),pw*.8);
  vec3 sc1=ta(uTC,P,4.,.25,dx,dy).rgb,sn1=ta(uTN,P,4.,.25,dx,dy).rgb;vec3 sn2=ta(uTN,P.yx+3.3,4.,.071,dx.yx,dy.yx).rgb;
  /* how deep the snow lies: thin, it keeps to the joints; then it closes over */
  float sb=m.b*uSnowAmt,f=sb+(big-.5)*.24+(mid-.5)*.34+(fin-.5)*.17-(hgt-.10)*(asf>.5?.9:1.5);float s=smoothstep(.42,.60,f);s=mix(max(s,smoothstep(.42,.60,sb+(mid-.5)*.25+(fin-.5)*.15)),s,m.r);
  float hard=m.r*(1.-s),slu=hard*smoothstep(.25,.46,f)*(.45+.55*fin);
  /* trodden or driven clean, it is wet; where nobody passes, the salt has dried to a pale bloom */
  float damp=smoothstep(.36,.62,low*.55+big*.35+(.30-m.b)*.7+slu*.25);float wet=hard*max(damp*.9,smoothstep(.16,.36,f));
  float pud=hard*(1.-dirt*.8)*smoothstep(.655,.685,low*.70+mid*.20+fin*.03+big*.16-hgt*(asf>.5?.9:.9)-(l>6.5?.05:0.))*smoothstep(.0,.05,.45-abs(sb-.28));
  float salt=hard*(1.-wet)*(1.-dirt)*smoothstep(.25,.7,mid*.5+fin*.25+big*.3);
  vec3 soil=vec3(.15,.12,.08)*(.7+.6*fin);vec3 base=mix(soil,hc,m.r);
  base=mix(base,vec3(.30,.305,.31),salt*.30);base*=1.-.50*wet;base=mix(base,vec3(.20,.195,.19)*(.7+.5*mid),slu*.62);base=mix(base,base*.32+vec3(.008,.0085,.009),pud);
  base*=1.-.35*smoothstep(0.,.35,s)*(1.-s);
  /* the snow itself */
  float tr=(1.-m.r)*(1.-smoothstep(.74,.96,m.b)),dirty=m.r*(1.-smoothstep(.52,.98,f));
  vec3 sw=land(sc1,P,(1.-m.r)*uSnowAmt)*mix(vec3(1.),vec3(.47,.455,.44),dirty*.9);sw*=mix(vec3(1.),vec3(.80,.80,.81),tr*(.45+.55*mid));
  vec2 sN=(sn1.xy*2.-1.)*(.55+.5*tr)+(sn2.yx*2.-1.)*1.05;sN+=(vec2(fin,mid)-.5)*tr*.16*exp(-dist*.05);
  if(dist<42.&&s>.5){float pr=max(tr*.8,max((1.-smoothstep(.02,.045,abs(vn(P*.043+5.)-.5)))*.95,smoothstep(.62,.78,vn(P*.07+20.))*.5))*(1.-m.r);if(pr>.08){vec2 c=P*1.55,i=floor(c);float r1=h21(i),r2=h21(i+17.);if(r1<pr*.85){float an=h21(floor(P*.09)+3.)*6.283+(r2-.5)*.9+(r1<pr*.42?0.:3.14);vec2 q=(fract(c)-.5-vec2(r2-.5,fract(r1*57.)-.5)*.42)/1.55,cs=vec2(cos(an),sin(an));vec2 e=vec2(dot(q,cs),dot(q,vec2(-cs.y,cs.x)))/vec2(.155,.056);e.y*=1.+.22*sin(e.x*3.);float d=length(e),fd=1.-smoothstep(26.,42.,dist);
    float k=(1.-smoothstep(.70,1.,d))*fd;vec2 g=normalize(vec2(e.x*.4,e.y)+1e-4);sN-=(cs*g.x+vec2(-cs.y,cs.x)*g.y)*smoothstep(.45,.85,d)*(1.-smoothstep(.95,1.25,d))*.75*fd;sw*=mix(vec3(1.),vec3(.80,.835,.885),k);}}}
  float lit=smoothstep(-.12,.12,dot(sN,uSunD.xz));sw*=mix(vec3(.968,.99,1.016),vec3(1.012,1.,.985),lit)*(1.+clamp(dot(sN,vec2(.62,-.38)),-.5,.5)*.55);
  diffuseColor.rgb=mix(base,sw,s);gN=mix((hn.xy*2.-1.)*(1.-.5*wet)*(1.-pud*.97)*(asf>.5?1.05:1.25),sN,s*.94);
  gR=mix(mix(mix(hn.z,.34+.34*dirt,wet*.85),.07,pud),.80,s);gK=s*(1.-dirty);gW=max(pud,wet*.42)*(1.-s)*(1.-.7*dirt);
  float kf=smoothstep(${(reach*.62).toFixed(1)},${reach.toFixed(1)},hd);vec3 fc=texture2D(uFar,(P-uWorld.xy)/uWorld.zw).rgb;fc=land(fc,P,smoothstep(.5,.72,fc.g)*uSnowAmt);diffuseColor.rgb=mix(diffuseColor.rgb,fc,kf);gN=mix(gN,(sn2.yx*2.-1.)*.8*(1.-.92*smoothstep(130.,480.,dist)),kf);gR=mix(gR,.86,kf);gW*=1.-kf;}`,
  fNormal:`gNw=normalize(vec3(wN.x+gN.x,wN.y,wN.z+gN.y));normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);roughnessFactor=gR;{float dist=length(vViewPosition);float sp=h21(floor(vW.xz*46.));gGlow+=(vec3(.75,.85,1.)*(uSunC*.6+.25))*step(.9982,sp)*(.5+.5*sin(uTime*2.+sp*9000.+dot(cameraPosition.xz,vec2(9.))))*gK*exp(-dist*.12)*.4;}`,
  /* wet paving mirrors the sky at a low angle, and at night the lamps that hang over the street */
  fOut:`if(gW>.02){vec3 V=normalize(vW-cameraPosition),n=normalize(mix(vec3(0.,1.,0.),gNw,.22));vec3 R=reflect(V,n);float ry=max(R.y,.012),fr=.02+.98*pow(1.-clamp(dot(-V,n),0.,1.),5.);
    vec3 sk=mix(uHor*.22,mix(uHor,uZen,pow(ry,.55)),smoothstep(.06,.34,ry+(lt.b-.80)*.35+(vn(vec2(atan(R.z,R.x)*11.,3.))-.5)*.14));outgoingLight=mix(outgoingLight,sk,fr*gW*.72);
    if(uNight>.02){vec2 o=R.xz/ry*6.2;float g=textureLod(uLamp,(vW.xz+o-uWorld.xy)/uWorld.zw,0.).r;outgoingLight+=uLampCol*pow(min(g,1.4),4.)*(fr*2.+.02)*gW*uNight*(1.-smoothstep(40.,75.,length(o)));}}`};
  /* kept out of the key by which programs are shared: otherwise every tile would compile a shader of its own (and write its maps out as text) */
  Object.defineProperty(o,'uniforms',{value:{uMask:{value:mask},uFar:{value:far},uFarS:{value:farS},uAt:{value:at}},enumerable:false});
  const m=patch(new THREE.MeshStandardMaterial({roughness:.9,metalness:0}),o);
  m.mask=mask;m.at=at;return m}
/* soft round blot for the forest floor, in several strengths */
function blot(c,a){const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d'),r=g.createRadialGradient(16,16,2,16,16,16);r.addColorStop(0,`rgba(${c},${a})`);r.addColorStop(.55,`rgba(${c},${a*.8})`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,32,32);return k}
export class World{
  constructor(T,D,collide,opt){Object.assign(this,{T,D,col:collide,opt});this.x0=T.x0;this.z0=T.z0;this.nx=T.nx;this.nz=T.nz;this.c=T.c;this.w=T.nx*T.c;this.d=T.nz*T.c;this.H=Float32Array.from(T.h,v=>v/10);
    U.uWorld.value.set(this.x0,this.z0,this.w,this.d);this.jobs=[];this.group=new THREE.Group();this.thin=[];this.lakes=new Lakes(this);this.prepEdges();this.strips=RAMPE.map(r=>{const p=[];for(let i=0;i<r[4].length;i+=2)p.push([r[4][i],r[4][i+1]]);const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return{p,x0:Math.min(...X)-6,x1:Math.max(...X)+6,z0:Math.min(...Z)-6,z1:Math.max(...Z)+6}});this.prepDecks();layRails(this)}
  h(x,z){const u=clamp((x-this.x0)/this.c,0,this.nx-1e-4),v=clamp((z-this.z0)/this.c,0,this.nz-1e-4),i=u|0,j=v|0,f=u-i,g=v-j,W=this.nx+1,H=this.H,a=H[j*W+i],b=H[j*W+i+1],c=H[(j+1)*W+i],d=H[(j+1)*W+i+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
  /* ground height, taking a bridge deck when y (feet) is at or near its level */
  ground(x,z,y=1e9){let t=this.h(x,z)+(this.st?this.st.lift(x,z):0);{const l=this.lakes.at(x,z);if(l&&l.y>t)t=l.y}if(this.pads)for(const q of this.pads){const a=x-q.x,b=z-q.z;if(a>q.r||a<-q.r||b>q.r||b<-q.r)continue;const u=q.f(x,z);if(u!==null&&u>t&&y>u-1.3)t=u}const dk=this.deck(x,z);return dk!==null&&dk>t-.6&&y>dk-1.6?Math.max(dk,t):t}
  prepEdges(){const D=this.D;this.edges=D.edges.map((e,i)=>{const p=[];for(let k=0;k<e[6].length;k+=2)p.push([e[6][k],e[6][k+1]]);const s=[0];for(let k=1;k<p.length;k++)s.push(s[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));return{i,c:e[0],w:e[1],n:e[2]<0?'':D.names[e[2]],one:e[3],sf:e[7]||0,ln:e[8]||1,a:e[4],b:e[5],p,s,L:s[s.length-1],drive:ROADS.has(e[0]),walk:WALKED.has(e[0])}}).filter(e=>e.L>.5);
    this.eg=new Map();for(const e of this.edges){const seen=new Set();for(let k=0;k<e.p.length-1;k++){const[a,b]=[e.p[k],e.p[k+1]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/16)||1;for(let q=0;q<=n;q++){const I=Math.floor((a[0]+(b[0]-a[0])*q/n)/32),J=Math.floor((a[1]+(b[1]-a[1])*q/n)/32);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const key=(I+u)*10007+(J+v);if(!seen.has(key)){seen.add(key);const m=this.eg.get(key);m?m.push(e):this.eg.set(key,[e])}}}}}
    const o=D.old;this.old=[];for(let i=0;i<o.length;i+=2)this.old.push([o[i],o[i+1]])}
  inOld(x,z){let c=false;const r=this.old;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c}
  at(e,s){const S=e.s;let k=1;while(k<S.length-1&&S[k]<s)k++;const a=e.p[k-1],b=e.p[k],l=S[k]-S[k-1]||1,t=(s-S[k-1])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+dx*t*l,a[1]+dz*t*l,dx,dz]}
  /* distance to the middle of the nearest cleared lane that leads over a ramp */
  strip(x,z){let b=99;for(const s of this.strips)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)for(let i=0;i+1<s.p.length;i++){const a=s.p[i],q=s.p[i+1],dx=q[0]-a[0],dz=q[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);b=Math.min(b,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return b}
  strips_(x0,z0,size){return this.strips.filter(s=>s.x1>x0&&s.x0<x0+size&&s.z1>z0&&s.z0<z0+size)}
  /* the lines on the carriageway, as {o: from the middle, k: 'd' broken | 's' solid, p}. They stop short of a junction with another bigger
     street, and between lanes of one direction they turn solid before it. ln = lanes per direction, from the OpenStreetMap count */
  /* where the wheels run */
  tracks(e){const w=e.w,n=e.one?e.ln:e.ln*2;if(e.ln<2)return w>5&&!e.one?[-w*.36,-w*.17,w*.17,w*.36]:[-.75,.75];const o=[];for(let i=0;i<n;i++){const m=((i+.5)/n-.5)*w;o.push(m-.76,m+.76)}return o}
  marks(e){if(e.mk)return e.mk;const o=[],w=e.w,big=q=>q.c==='primary'||q.c==='secondary'||q.c==='tertiary';if(!big(e)||e.one&&e.ln<2||!e.one&&w<=6)return e.mk=o;
    if(!this.nd){this.nd=new Map();for(const q of this.edges)if(q.drive)for(const k of[q.a,q.b]){const m=this.nd.get(k);m?m.push(q):this.nd.set(k,[q])}}
    const cut=(k,s)=>{let r=0;const u=this.at(e,s);for(const q of this.nd.get(k)||[])if(q!==e&&big(q)){const v=this.at(q,q.a===k?0:q.L),x=Math.abs(u[2]*v[3]-u[3]*v[2]);if(x>.5)r=Math.max(r,q.w/2+1.6)}return r};
    const a=cut(e.a,0),b=e.L-cut(e.b,e.L),off=(k,s0,s1)=>{const p=[];if(s1-s0<1)return null;const n=Math.max(1,Math.ceil((s1-s0)/3));for(let i=0;i<=n;i++){const[x,z,dx,dz]=this.at(e,lerp(s0,s1,i/n));p.push([x-dz*k,z+dx*k])}return p},add=(k,t,s0,s1,g=.15)=>{const p=off(k,s0,s1);if(p)o.push({k:t,p,g})};
    const lanes=(k,d)=>{const j=d>0?b:a,far=d>0?b<e.L-.1:a>.1,m=far?Math.min(24,(b-a)*.4):0;if(d>0){add(k,'d',a,b-m);if(m)add(k,'s',b-m,b)}else{add(k,'d',a+m,b);if(m)add(k,'s',a,a+m)}};
    if(e.one)lanes(0,1);else if(e.ln>1){add(-.16,'s',a,b);add(.16,'s',a,b);lanes(w/4,1);lanes(-w/4,-1)}else add(0,'d',a,b);return e.mk=o}
  /* the nearest edge within 32 m: {e,d,s,x,z,dx,dz} */
  near(x,z,f){const L=this.eg.get(Math.floor(x/32)*10007+Math.floor(z/32));if(!L)return null;let best=null,bd=1e9;for(const e of L){if(f&&!f(e))continue;for(let k=0;k<e.p.length-1;k++){const a=e.p[k],b=e.p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;if(!l)continue;const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;const r=Math.sqrt(l);best={e,d,s:e.s[k]+t*r,x:px,z:pz,dx:dx/r,dz:dz/r}}}}return best}
  prepDecks(){this.decks=this.D.bridges.map(b=>{const p=[];for(let i=0;i<b[2].length;i+=3)p.push([b[2][i],b[2][i+1],b[2][i+2]]);
    /* the white footbridge by the station: its south end is carried on until it meets the hill */
    if(b[0]==='footway'&&p.some(q=>Math.hypot(q[0]+327.8,q[1]-507.7)<3)){const e=p[p.length-1],f=p[p.length-3],l=Math.hypot(e[0]-f[0],e[1]-f[1]),ux=(e[0]-f[0])/l,uz=(e[1]-f[1])/l,y=e[2];[0,0,.02,.1,.3].forEach((d,i)=>p.push([e[0]+ux*(i+1),e[1]+uz*(i+1),y+d]))}
    const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return{c:b[0],w:b[1],p,n:b[3],bb:[Math.min(...xs)-6,Math.max(...xs)+6,Math.min(...zs)-6,Math.max(...zs)+6]}})}
  deckY(d,x,z){for(let k=0;k<d.p.length-1;k++){const a=d.p[k],b=d.p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;if(!l)continue;const t=((x-a[0])*dx+(z-a[1])*dz)/l;if(t<-1e-3||t>1.001||Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)>d.w/2)continue;return a[2]+(b[2]-a[2])*t+.015}return null}
  deck(x,z){let best=null;for(const d of this.decks){if(x<d.bb[0]||x>d.bb[1]||z<d.bb[2]||z>d.bb[3])continue;for(let k=0;k<d.p.length-1;k++){const a=d.p[k],b=d.p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[1])*dz)/l;const m=.6/Math.sqrt(l);if(t<-m||t>1+m)continue;t=clamp(t,0,1);const e=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(e<d.w/2+.15){const y=a[2]+(b[2]-a[2])*t;if(best===null||y>best)best=y}}}return best}

  /* ---------- lamps and the shared lamp-light texture ---------- */
  buildLamps(){const L=[],R=rng(5),cell=new Map(),far=(x,z,r)=>{const I=Math.floor(x/14),J=Math.floor(z/14);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){for(const q of cell.get((I+a)*9973+J+b)||[])if(Math.hypot(q[0]-x,q[1]-z)<r)return false}return true};
    const add=(x,z,dx,dz,t)=>{if(this.onRail(x,z)||this.strip(x,z)<4.6)return;/* none where the timber gallery hangs on the town wall */for(const[a,c]of[[[310,175],[352,149]],[[352,149],[374,128.4]]]){const u=c[0]-a[0],v=c[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));if(Math.hypot(x-a[0]-u*q,z-a[1]-v*q)<2.9)return}const k=Math.floor(x/14)*9973+Math.floor(z/14);const o=[x,z,dx,dz,t];L.push(o);const c=cell.get(k);c?c.push(o):cell.set(k,[o]);this.col.addPost(x,z,.12)};
    for(const e of this.edges){if(!(e.walk||e.c==='pedestrian')||e.L<9)continue;const step=e.c==='primary'||e.c==='secondary'?30:33;let side=e.i%2?1:-1;for(let s=Math.min(6,e.L/2);s<e.L;s+=step){const[x,z,dx,dz]=this.at(e,s);let ok=false;for(const sd of[side,-side]){const o=e.w/2+.7,px=x-dz*o*sd,pz=z+dx*o*sd;if(this.col.inside(px,pz)||!far(px,pz,13))continue;const nr=this.near(px,pz,q=>q!==e&&q.drive);if(nr&&nr.d<nr.e.w/2+.3)continue;if(this.deck(px,pz)!==null)continue;add(px,pz,dz*sd,-dx*sd,this.inOld(px,pz)?0:1);ok=true;break}side=-side}}
    // lanterns round the paths of the squares and parks
    for(const e of this.edges)if(e.c==='footway'&&e.L>12&&Math.hypot(e.p[0][0]-10,e.p[0][1])<330)for(let s=8;s<e.L;s+=19){const[x,z,dx,dz]=this.at(e,s),px=x-dz*1.5,pz=z+dx*1.5;if(!this.col.inside(px,pz)&&far(px,pz,14)){const nr=this.near(px,pz,q=>q.drive);if(!nr||nr.d>nr.e.w/2+.5)add(px,pz,dz,-dx,0)}}
    this.lamps=L;
    const S=2,W=this.w/S,Hh=this.d/S,g=this.lampA=new Float32Array(W*Hh);this.lampW=W;
    for(const l of L){const o=l[4]?1.6:0;this.addGlow(l[0]+l[2]*o,l[1]+l[3]*o,l[4]?17:14,l[4]?.95:1.05)}
    return L}
  addGlow(x,z,r,a){const S=2,W=this.lampW,g=this.lampA,H=this.d/S,cx=(x-this.x0)/S-.5,cz=(z-this.z0)/S-.5,R=r/S;for(let j=Math.max(0,Math.ceil(cz-R));j<=Math.min(H-1,cz+R);j++)for(let i=Math.max(0,Math.ceil(cx-R));i<=Math.min(W-1,cx+R);i++){const d=Math.hypot(i-cx,j-cz)/R;if(d<1){const q=1-d*d;g[j*W+i]+=a*q*q/(1+4*d*d)}}}
  /* lamp light, ground height, and how much sky a spot sees between the houses (wide, and close to walls) */
  finishLamps(){const W=this.lampW,H=this.d/2,a=new Uint16Array(W*H*4),f=THREE.DataUtils.toHalfFloat;
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,W,H);
    for(const o of this.blds){const v=Math.min(255,Math.round(o.h*8));g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();o.r.forEach((p,i)=>{const x=(p[0]-this.x0)/2,y=(p[1]-this.z0)/2;i?g.lineTo(x,y):g.moveTo(x,y)});g.fill()}
    const px=g.getImageData(0,0,W,H).data,B=new Float32Array(W*H);for(let i=0;i<W*H;i++)B[i]=px[i*4]/8;
    const blur=(s,r)=>{let A=s;for(let q=0;q<2;q++){const h=new Float32Array(W*H),v=new Float32Array(W*H),n=2*r+1;for(let j=0;j<H;j++){let t=0;for(let i=-r;i<=r;i++)t+=A[j*W+clamp(i,0,W-1)];for(let i=0;i<W;i++){h[j*W+i]=t/n;t+=A[j*W+Math.min(W-1,i+r+1)]-A[j*W+Math.max(0,i-r)]}}
      for(let i=0;i<W;i++){let t=0;for(let j=-r;j<=r;j++)t+=h[clamp(j,0,H-1)*W+i];for(let j=0;j<H;j++){v[j*W+i]=t/n;t+=h[Math.min(H-1,j+r+1)*W+i]-h[Math.max(0,j-r)*W+i]}}A=v}return A};
    const w1=blur(B,3),w2=blur(B,1);
    for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){a[k*4]=this.lampA[k]>0?f(Math.min(this.lampA[k],2.2)):0;a[k*4+1]=f(this.h(this.x0+i*2+1,this.z0+j*2+1));a[k*4+2]=f(clamp(1-w1[k]*.085,.34,1));a[k*4+3]=f(clamp(1-w2[k]*.06,.55,1))}
    const t=new THREE.DataTexture(a,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.uLamp.value=t}

  /* ---------- painted ground ---------- */
  prepPaint(){const mk=(n,fn)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);const R=rng(n);for(let i=0;i<n*n;i++){const v=fn(i%n,i/n|0,R);d.data[i*4]=v[0];d.data[i*4+1]=v[1];d.data[i*4+2]=v[2];d.data[i*4+3]=v[3]}x.putImageData(d,0,0);return c};
    // wrap-around value noise
    const nz=(n,per,seed)=>{const g=[];const R=rng(seed);for(let i=0;i<per*per;i++)g.push(R());return(x,y)=>{const u=x/n*per,v=y/n*per,i=u|0,j=v|0,f=u-i,h=v-j,s=t=>t*t*(3-2*t),G=(a,b)=>g[(b%per)*per+a%per];return lerp(lerp(G(i,j),G(i+1,j),s(f)),lerp(G(i,j+1),G(i+1,j+1),s(f)),s(h))}};
    const a=nz(256,8,1),b=nz(256,32,2),c=nz(256,96,3);
    this.pSnow=mk(256,(x,y,R)=>{const v=.5*a(x,y)+.3*b(x,y)+.2*c(x,y);return[120,140,175,clamp((v-.42)*190,0,46)]});
    this.pSlush=mk(256,(x,y,R)=>{const v=.35*a(x,y)+.35*b(x,y)+.3*c(x,y);return v>.52?[236,240,247,clamp((v-.52)*1150,0,225)]:[34,36,42,clamp((.46-v)*420,0,90)]});
    this.pCob=mk(256,(x,y,R)=>{const q=16,r=y/q|0,u=(x+(r%2)*q/2)%q,v=y%q;const e=Math.min(u,q-u,v,q-v);const k=hash(((x+(r%2)*8)%256)/q|0,r);return e<1.6?[235,238,245,150]:[60+k*50,58+k*46,58+k*42,70+k*50]});
    const P=this.paintB=new Map();const push=(k,o)=>{const m=P.get(k);m?m.push(o):P.set(k,[o])};
    const reg=(o,a,b,c,d,m=8)=>{for(let i=Math.floor((a-m-this.x0)/TILE);i<=Math.floor((b+m-this.x0)/TILE);i++)for(let j=Math.floor((c-m-this.z0)/TILE);j<=Math.floor((d+m-this.z0)/TILE);j++)push(i*1000+j,o)};
    const bb=(p)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return[a,b,c,d]};
    const un=f=>{const r=[];for(let i=0;i<f.length;i+=2)r.push([f[i],f[i+1]]);return r};
    this.all=[];const add=(t,o,p)=>{o.t=t;this.all.push(o);reg(o,...bb(p))};
    this.areas=this.D.areas.map(a=>({k:a[0],r:a.slice(1).map(un)}));this.areas.push({k:'plaza',r:[PIATA]});for(const a of this.areas)add('area',a,a.r[0]);
    for(const e of this.edges){e.old=this.inOld(...e.p[0])||this.inOld(...e.p[e.p.length-1]);add('edge',e,e.p)}
    for(const s of this.D.streams){const p=un(s);add('stream',{p},p)}
    for(const r of this.D.rail){const p=r;add('rail',{p},p)}
    for(const b of this.blds||[])add('bld',{r:b.r},b.r);
    for(const p of this.D.points)if(p[0]==='crossing')add('cross',{x:p[1],z:p[2]},[[p[1],p[2]]]);
    for(const r of this.D.riverpoly){const p=un(r);add('river',{p},p)}
  }
  paint(cv,x0,z0,size,list){const n=cv.width,g=cv.getContext('2d'),S=n/size;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const big=S<2;
    g.fillStyle='#e3e6eb';g.fillRect(0,0,n,cv.height);
    // forest floor and shrubs
    const T=this.T;const C=16,W=T.nx/2;const i0=Math.max(0,Math.floor((x0-this.x0)/C)-2),i1=Math.min(W-1,Math.floor((x0+size-this.x0)/C)+2),j0=Math.max(0,Math.floor((z0-this.z0)/C)-2),j1=Math.min(T.nz/2-1,Math.floor((z0+size-this.z0)/C)+2);
    g.setTransform(S,0,0,S,-x0*S,-z0*S);
    
    const by=t=>list.filter(o=>o.t===t);const path=p=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])};const poly=rs=>{g.beginPath();for(const r of rs){g.moveTo(r[0][0],r[0][1]);for(let i=1;i<r.length;i++)g.lineTo(r[i][0],r[i][1]);g.closePath()}};
    g.lineCap='round';g.lineJoin='round';const pat=(p,s)=>{const q=g.createPattern(p,'repeat');q.setTransform(new DOMMatrix().scale(s));return q};
    /* at a metre to the pixel the fine patterns would beat into a lattice, so the far picture uses coarse, turned ones */
    const tp=(p,s,a)=>{const q=g.createPattern(p,'repeat');q.setTransform(new DOMMatrix().rotate(a).scale(s));return q};
    const snow=big?tp(this.pSnow,1.7,23):pat(this.pSnow,.25),slush=big?tp(this.pSlush,1.05,37):pat(this.pSlush,.11),slushB=big?tp(this.pSlush,1.37,-19):pat(this.pSlush,.31),cob=big?'rgba(70,68,66,.35)':pat(this.pCob,.05);
    const AC={plaza:'#7d7b79',parking:'#85878b',platform:'#908f8f',pitch:'#dfe2e7',playground:'#d3d4d6',park:'#e3e6eb',cemetery:'#d9dbdd',vine:'#cbc8c2',bed:'#c4c1bb',track:'#b5a69f',pool:'#a3b0ba'};
    for(const e of list)if(e.t==='edge'&&e.drive&&e.old&&Math.hypot(e.p[0][0],e.p[0][1])<115){path(e.p);g.lineWidth=e.w+19;g.strokeStyle='#858381';g.stroke();g.strokeStyle=cob;g.globalAlpha=.4;g.stroke();g.strokeStyle=slushB;g.globalAlpha=.85;g.stroke();g.globalAlpha=1}
    const areas=by('area').sort((a,b)=>(a.k==='park'?0:1)-(b.k==='park'?0:1));
    for(const a of areas){poly(a.r);g.fillStyle=AC[a.k]||'#e3e6eb';g.fill('evenodd');if(a.k==='plaza'){g.fillStyle=cob;g.fill('evenodd');g.fillStyle=slushB;g.globalAlpha=.6;g.fill('evenodd');g.globalAlpha=1}if(a.k==='parking'||a.k==='platform'){g.fillStyle=slushB;g.fill('evenodd')}if(a.k==='pool'){g.strokeStyle='#8d8a88';g.lineWidth=.5;g.stroke()}}
    for(const s of by('stream')){path(s.p);g.strokeStyle='rgba(128,122,110,.5)';g.lineWidth=7;g.stroke();g.strokeStyle='#50565a';g.lineWidth=3.2;g.stroke()}
    for(const r of by('river')){poly([r.p]);g.fillStyle='#4b5054';g.fill();g.strokeStyle='#a9a7a4';g.lineWidth=6;g.stroke()}
    // contact shade and trodden strip round buildings
    {g.strokeStyle='rgba(112,108,104,.13)';for(const w of big?[9,5,2.4]:[3.2,1.8,.9]){g.lineWidth=w;for(const b of by('bld')){poly([b.r]);g.stroke()}}}
    for(const b of by('bld')){poly([b.r]);g.fillStyle='#8a8d95';g.fill()}
    const E=by('edge'),FO=E.filter(e=>!e.drive),DR=E.filter(e=>e.drive).sort((a,b)=>a.w-b.w);
    // pavements
    const PV=DR.filter(e=>e.walk);
    g.strokeStyle='#a5a5a7';for(const e of PV){path(e.p);g.lineWidth=e.w+(e.old?5:3.6);g.stroke()}
    g.save();g.beginPath();g.strokeStyle=cob;g.globalAlpha=.3;for(const e of PV)if(e.old){path(e.p);g.lineWidth=e.w+5;g.stroke()}g.restore();
    g.globalAlpha=big?.5:.75;g.strokeStyle=slushB;for(const e of PV){path(e.p);g.lineWidth=e.w+(e.old?5:3.6);g.stroke()}g.globalAlpha=1;
    const FC={footway:'#a9a8a8',path:'#bcb8b2',steps:'#999692',pedestrian:'#7d7a77',track:'#a8a097',cycleway:'#97989b'};
    for(const e of FO){path(e.p);g.lineWidth=e.w;g.strokeStyle=FC[e.c]||'#a9a8a8';g.stroke();if(e.c==='pedestrian'){g.strokeStyle=cob;g.stroke()}g.strokeStyle=e.c==='track'?slush:slushB;g.globalAlpha=.55;g.stroke();g.globalAlpha=1}
    for(const r of by('rail')){path(r.p);g.lineCap='butt';g.strokeStyle='#9a9796';g.lineWidth=4.6;g.stroke();g.strokeStyle=slush;g.stroke();if(!big){g.strokeStyle='#4d4642';g.lineWidth=2.5;g.setLineDash([.26,.4]);g.stroke();g.setLineDash([])}g.lineCap='round'}
    // ploughed snow at the kerb, then the carriageway
    g.strokeStyle='#d3d5d8';for(const e of DR){path(e.p);g.lineWidth=e.w+(e.walk?1.1:.5);g.stroke()}
    const main=e=>e.c==='primary'||e.c==='secondary'||e.c==='tertiary';
    for(const e of DR){path(e.p);g.lineWidth=e.w;g.strokeStyle=main(e)?'#505156':e.c==='service'||e.c==='unknown'?'#a5a6a8':'#77787c';g.stroke()}
    for(const e of DR){path(e.p);g.lineWidth=e.w;g.strokeStyle=slush;g.globalAlpha=big?(main(e)?.14:.34):main(e)?.5:.95;g.stroke()}g.globalAlpha=1;
    if(!big)for(const e of DR){ // wheel tracks
      const o=this.tracks(e);g.strokeStyle=main(e)?'rgba(38,40,46,.42)':'rgba(62,64,72,.36)';g.lineWidth=.55;for(const k of o){g.beginPath();e.p.forEach((q,i)=>{const a=e.p[Math.max(0,i-1)],b=e.p[Math.min(e.p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=q[0]-(b[1]-a[1])/l*k,z=q[1]+(b[0]-a[0])/l*k;i?g.lineTo(x,z):g.moveTo(x,z)});g.stroke()}
    }
    for(const r of this.strips_(x0,z0,size)){path(r.p);g.lineWidth=6;g.strokeStyle='#5c5d62';g.stroke();g.strokeStyle=slush;g.globalAlpha=.4;g.stroke();g.globalAlpha=1}
    if(!big){g.lineCap='butt';g.strokeStyle='rgba(235,237,240,.62)';for(const e of DR)for(const m of this.marks(e)){path(m.p);g.setLineDash(m.k==='d'?[3,4.5]:[]);g.lineWidth=m.g;g.stroke()}g.setLineDash([]);g.lineCap='round'}
    if(!big)for(const c of by('cross')){const n=this.near(c.x,c.z,e=>e.drive);if(!n||n.d>5)continue;g.save();g.translate(n.x,n.z);g.rotate(Math.atan2(n.dz,n.dx));g.fillStyle='rgba(238,240,243,.8)';const w=n.e.w;for(let v=-w/2+.4;v<w/2-.3;v+=1)g.fillRect(-1.5,v,3,.5);g.restore()}
    for(const l of this.lakes.L){poly([l.p]);g.fillStyle='#b9c4cb';g.fill()}
    g.fillStyle=snow;g.fillRect(x0,z0,size,size*cv.height/n)}

  /* the near ground is painted as a material map: red = hard surface, green = which one, blue = how much snow lies on it */
  mask(cv,x0,z0,size,list,pav,kerb=[]){const n=cv.width,g=cv.getContext('2d'),S=n/size;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const K=(k,s)=>`rgb(255,${[0,64,128,191,255][k]},${Math.round(s*255)})`,PAINT=0,ASF=1,PAV=2,SET=3,DIRT=4;
    g.fillStyle='rgb(0,255,255)';g.fillRect(0,0,n,n);const T=this.T,C=16,W=T.nx/2,i0=Math.max(0,Math.floor((x0-this.x0)/C)-2),i1=Math.min(W-1,Math.floor((x0+size-this.x0)/C)+2),j0=Math.max(0,Math.floor((z0-this.z0)/C)-2),j1=Math.min(T.nz/2-1,Math.floor((z0+size-this.z0)/C)+2);
    g.setTransform(S,0,0,S,-x0*S,-z0*S);
    const by=t=>list.filter(o=>o.t===t),path=p=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])},poly=rs=>{g.beginPath();for(const r of rs){g.moveTo(r[0][0],r[0][1]);for(let i=1;i<r.length;i++)g.lineTo(r[i][0],r[i][1]);g.closePath()}};
    const st=(p,w,c)=>{path(p);g.lineWidth=w;g.strokeStyle=c;g.stroke()};g.lineCap='round';g.lineJoin='round';
    for(const e of list)if(e.t==='edge'&&e.drive&&e.old&&Math.hypot(e.p[0][0],e.p[0][1])<115)st(e.p,e.w+19,K(SET,.34));
    const AC={plaza:K(SET,.3),parking:K(ASF,.5),platform:K(PAV,.45),track:K(DIRT,.72),bed:'rgb(0,255,205)',vine:'rgb(0,255,200)'};
    for(const a of by('area').sort((a,b)=>(a.k==='park'?0:1)-(b.k==='park'?0:1))){poly(a.r);g.fillStyle=AC[a.k]||'rgb(0,255,255)';g.fill('evenodd')}
    for(const s of by('stream')){st(s.p,6,'rgb(0,255,190)');st(s.p,3,K(DIRT,.3))}
    for(const r of by('river')){poly([r.p]);g.fillStyle=K(DIRT,.2);g.fill();g.strokeStyle=K(DIRT,.6);g.lineWidth=4;g.stroke()}
    g.lineJoin='bevel';poly(by('bld').map(b=>b.r));g.strokeStyle='rgb(0,255,208)';g.lineWidth=2.6;g.stroke();
    const E=by('edge'),FO=E.filter(e=>!e.drive),DR=E.filter(e=>e.drive).sort((a,b)=>a.w-b.w),main=e=>e.c==='primary'||e.c==='secondary'||e.c==='tertiary';
    const FC={footway:K(PAV,.5),path:K(DIRT,.62),steps:K(PAV,.42),pedestrian:K(SET,.36),track:K(DIRT,.66),cycleway:K(ASF,.45)},FK={path:DIRT,track:DIRT,pedestrian:SET,cycleway:ASF};
    this.curti?.mask(g,x0,z0);
    // the snow beside a path is trodden, and thins out over its edge
    for(const e of FO)st(e.p,e.w+3.4,'rgb(0,255,226)');for(const e of FO)st(e.p,e.w+.7,K(FK[e.c]??PAV,.80));for(const e of FO)st(e.p,Math.max(.6,e.w-.35),FC[e.c]||K(PAV,.5));
    {const P=new Path2D();for(const q of pav)for(const r of q){P.moveTo(r[0][0],r[0][1]);for(let i=1;i<r.length;i++)P.lineTo(r[i][0],r[i][1]);P.closePath()}g.fillStyle=K(PAV,.44);for(const q of pav){poly(q);g.fill('evenodd')}g.lineWidth=.8;g.strokeStyle=K(PAV,.76);g.stroke(P);g.lineJoin='round'}
    // what the plough left on the kerb side of the pavement
    g.lineCap='butt';g.beginPath();for(const k of kerb){g.moveTo(k[0],k[1]);g.lineTo(k[2],k[3])}g.lineWidth=1.5;g.strokeStyle=K(PAV,.6);g.stroke();g.lineCap='round';
    for(const r of by('rail')){g.lineCap='butt';st(r.p,4.6,K(DIRT,.5));g.lineCap='round'}
    const snowOn=e=>main(e)?.16:e.c==='service'||e.c==='unknown'?.66:.47,kind=e=>e.sf===1?SET:e.sf===2?DIRT:e.old&&!main(e)?SET:ASF;
    for(const e of DR)if(!e.walk)st(e.p,e.w+.7,'rgb(0,255,255)');for(const e of DR)st(e.p,e.w,K(kind(e),snowOn(e)));
    for(const e of DR){const w=e.w,m=main(e);for(const s of[-1,1])off(g,e.p,s*(w/2-.3),.6,K(kind(e),m?.44:.66));
      const o=this.tracks(e);for(const k of o){off(g,e.p,k,.75,K(kind(e),m?.08:.36));off(g,e.p,k,.38,K(kind(e),m?.0:.2))}
    }
    for(const r of this.strips_(x0,z0,size)){st(r.p,6.6,K(ASF,.6));st(r.p,5.6,K(ASF,.16));for(const k of[-1.6,-.8,.8,1.6])off(g,r.p,k,.7,K(ASF,.04))}
    g.lineCap='butt';for(const e of DR)for(const m of this.marks(e)){g.setLineDash(m.k==='d'?[3,4.5]:[]);st(m.p,.2,K(PAINT,.1))}g.setLineDash([]);g.lineCap='round';
    // nothing is paved under a bridge: bare bank and old snow
    g.lineCap='butt';for(const d of this.decks)for(let k=0;k<d.p.length-1;k++){const a=d.p[k],b=d.p[k+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(mx<x0-9||mx>x0+size+9||mz<z0-9||mz>z0+size+9||(a[2]+b[2])/2-this.h(mx,mz)<1)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=.3/l;st([[a[0]-(b[0]-a[0])*u,a[1]-(b[1]-a[1])*u],[b[0]+(b[0]-a[0])*u,b[1]+(b[1]-a[1])*u]],d.w+6,'rgb(0,255,150)')}g.lineCap='round';
    for(const c of by('cross')){const n=this.near(c.x,c.z,e=>e.drive);if(!n||n.d>5)continue;g.save();g.translate(n.x,n.z);g.rotate(Math.atan2(n.dz,n.dx));g.fillStyle=K(PAINT,.14);const w=n.e.w;for(let v=-w/2+.4;v<w/2-.3;v+=1)g.fillRect(-1.5,v,3,.5);g.restore()}}

  buildTerrain(){this.prepPaint();const an=this.opt.aniso;
    const gc=document.createElement('canvas');gc.width=this.opt.far;gc.height=Math.round(this.opt.far*this.d/this.w);
    // the far texture covers a square of the larger side
    this.farSize=Math.max(this.w,this.d);this.paint(gc,this.x0,this.z0,this.w,this.all);{const k=this.farCanvas=document.createElement('canvas'),N=this.opt.low?2048:3072,q=N/this.farSize;k.width=k.height=N;const g=k.getContext('2d');g.drawImage(gc,0,0,this.w*q,this.d*q);drawWoods(g,this.x0,this.z0,q,N,'#6d665c')}
    const ft=new THREE.CanvasTexture(gc);ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=an;ft.flipY=false;
    const mk=map=>patch(new THREE.MeshStandardMaterial({map,roughness:.9,metalness:0}),{ground:1,fDecl:LAND+'vec2 gN;',fColor:`{vec2 P=vW.xz;vec3 c=texture2D(map,(P-uWorld.xy)/uWorld.zw).rgb;float sn=smoothstep(.5,.72,c.g);gN=(texture(uTN,vec3((P.yx+3.3)*.071,4.)).yx*2.-1.)*.8;c*=mix(.86+.28*vn(P*.31),1.,sn);diffuseColor.rgb=land(c,P,sn*uSnowAmt);}`,
      fNormal:`gN*=1.-.92*smoothstep(130.,480.,length(vViewPosition));normal=normalize((viewMatrix*vec4(normalize(wN+vec3(gN.x,0.,gN.y)),0.)).xyz);roughnessFactor=.86;`});
    this.mkMat=tx=>groundMat(tx,ft,this.farSize,(this.opt.tileR-.5)*TILE);const fm=this.farMat=mk(ft);
    const g=this.group,N=TILE/this.c,W=this.nx+1,H=this.H;this.tiles=[];
    const nrm=(i,j)=>{const a=H[j*W+Math.max(0,i-1)],b=H[j*W+Math.min(this.nx,i+1)],c=H[Math.max(0,j-1)*W+i],d=H[Math.min(this.nz,j+1)*W+i];const x=(a-b)/(2*this.c),z=(c-d)/(2*this.c),l=Math.hypot(x,1,z);return[x/l,1/l,z/l]};
    /* far off, the ground is drawn in blocks of 4 x 4 tiles; a tile near the player steps out of its block and gets a mesh of its own */
    this.patchGeo=(i0,j0,n,order)=>{const p=[],q=[],uv=[],ix=[];for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const i=i0+a,j=j0+b,x=this.x0+i*this.c,z=this.z0+j*this.c;p.push(x,H[j*W+i],z);q.push(...nrm(i,j));uv.push((x-this.x0)/this.w,(z-this.z0)/this.d)}
      for(let v=0;v<n/order;v++)for(let u=0;u<n/order;u++)for(let b=0;b<order;b++)for(let a=0;a<order;a++){const k=(v*order+b)*(n+1)+u*order+a;ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);return geo};
    const BK=4;for(let bj=0;bj<this.nz/N;bj+=BK)for(let bi=0;bi<this.nx/N;bi+=BK){const w=Math.min(BK,this.nx/N-bi,this.nz/N-bj);if(w<BK){for(let tj=bj;tj<Math.min(bj+BK,this.nz/N);tj++)for(let ti=bi;ti<Math.min(bi+BK,this.nx/N);ti++)mkTile(this,ti,tj,null,0);continue}
      const geo=this.patchGeo(bi*N,bj*N,BK*N,N),m=new THREE.Mesh(geo,fm);m.receiveShadow=true;g.add(m);const full=geo.index.array.slice();for(let v=0;v<BK;v++)for(let u=0;u<BK;u++)mkTile(this,bi+u,bj+v,{geo,full},(v*BK+u)*N*N*6)}
    function mkTile(w,ti,tj,blk,at){const t={i:ti,j:tj,x:w.x0+(ti+.5)*TILE,z:w.z0+(tj+.5)*TILE,mat:null,blk,at,m:null};if(!blk){t.m=new THREE.Mesh(w.patchGeo(ti*N,tj*N,N,N),fm);t.m.receiveShadow=true;g.add(t.m)}w.tiles.push(t)}
    this.tileOut=(t,mat)=>{if(t.m){t.m.material=mat;return}t.m=new THREE.Mesh(this.patchGeo(t.i*N,t.j*N,N,N),mat);t.m.receiveShadow=true;g.add(t.m);t.blk.geo.index.array.fill(0,t.at,t.at+N*N*6);t.blk.geo.index.needsUpdate=true};
    this.tileIn=t=>{if(!t.blk){t.m.material=fm;return}g.remove(t.m);t.m.geometry.dispose();t.m=null;t.blk.geo.index.array.set(t.blk.full.subarray(t.at,t.at+N*N*6),t.at);t.blk.geo.index.needsUpdate=true};
    this.pool=[];this.buildOuter();return g}
  /* paint the tiles nearest the player at high resolution, one per call */
  stream(x,z,ms=1e9){if(this.jobs.length){const t0=performance.now();while(this.jobs.length){const j=this.jobs[0];if(j.dead||j.it.next().done)this.jobs.shift();if(performance.now()-t0>ms)break}return true}
    const R=this.opt.tileR*TILE,T=this.tiles;let best=null,bd=1e9;for(const t of T){const d=Math.max(Math.abs(t.x-x),Math.abs(t.z-z));if(t.mat){if(d>R+TILE*.9){this.tileIn(t);this.st.drop(t.x3);t.x3=null;this.pool.push(t.mat);t.mat=null}}else if(d<R&&d<bd){bd=d;best=t}}
    if(!best)return this.det?this.det.update(x,z,this.opt.detR||100)||this.curti.update(x,z,this.opt.detR||100):false;let mt=this.pool.pop();if(!mt){const c=document.createElement('canvas');c.width=c.height=this.opt.tile;const tx=new THREE.CanvasTexture(c);tx.flipY=false;tx.anisotropy=this.opt.aniso;mt=this.mkMat(tx)}
    const x0=this.x0+best.i*TILE,z0=this.z0+best.j*TILE;this.mask(mt.mask.image,x0,z0,TILE,this.paintB.get(best.i*1000+best.j)||[],this.st.tile(best.i,best.j),this.st.kerbs(best.i,best.j));mt.mask.needsUpdate=true;mt.at.set(x0,z0);best.mat=mt;this.tileOut(best,mt);best.x3=this.st.build(best.i,best.j,mt,this.group);return true}

  /* hills all round, out to about 8 km */
  buildOuter(){this.ring=this.opt.ring;const T=this.T,p=[],n=[],c=[],W=T.onx,H=T.oh;const C=T.oc;const HV=(i,j)=>H[clamp(j,0,T.onz-1)*W+clamp(i,0,W-1)]/10;
    const inn=(i,j)=>{const x=T.ox+i*C,z=T.oz+j*C;return x>=this.x0&&x<this.x0+this.w&&z>=this.z0&&z<this.z0+this.d};
    /* past the last single trees the woods are a raised, rough skin on the hills */
    for(let j=0;j<T.onz;j++)for(let i=0;i<W;i++){const x=T.ox+i*C,z=T.oz+j*C,e=Math.max(this.x0-x,x-this.x0-this.w,this.z0-z,z-this.z0-this.d);let y=HV(i,j);if(e<=0)y=this.h(x,z);const k=sstep(this.ring*.8,this.ring+150,e),H=canopy(x,z);p.push(x,y+k*H*.8,z);const a=(HV(i-1,j)-HV(i+1,j))/(2*C),b=(HV(i,j-1)-HV(i,j+1))/(2*C),l=Math.hypot(a,1,b);n.push(a/l,1/l,b/l);c.push(k)}
    const P=new THREE.Float32BufferAttribute(p,3),Nn=new THREE.Float32BufferAttribute(n,3),K=new THREE.Float32BufferAttribute(c,1),q=T.onx-1>>2,m=patch(new THREE.MeshLambertMaterial(),{outer:2,vDecl:'attribute float aK;varying float vK;',vMain:'vK=aK;',fDecl:LAND+'varying float vK;',
      fColor:`{vec2 P=vW.xz;vec4 L=texture2D(uLand,(P+9000.)/18000.);vec3 sn=vec3(.77,.79,.83);diffuseColor.rgb=land(sn,P,uSnowAmt);
        float cr=vn(P*.075)*.55+vn(P*.19)*.45,w=smoothstep(.14,.36,L.g)*vK;vec3 wd=mix(vec3(.105,.095,.09),vec3(.25,.24,.235),cr*cr);wd=mix(wd,vec3(.05,.065,.045),smoothstep(.36,.42,L.b)*(1.-smoothstep(.46,.52,L.b))*.8);diffuseColor.rgb=mix(diffuseColor.rgb,wd,w);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.55,.60)*(.85+.3*vn(P*.05)),smoothstep(.86,.94,L.b));}`});
    for(let cj=0;cj<4;cj++)for(let ci=0;ci<4;ci++){const ix=[];let lo=1e9,hi=-1e9;for(let j=cj*q;j<(cj>2?T.onz-1:cj*q+q);j++)for(let i=ci*q;i<(ci>2?W-1:ci*q+q);i++){if(inn(i,j))continue;const k=j*W+i;lo=Math.min(lo,p[k*3+1]);hi=Math.max(hi,p[k*3+1]);ix.push(k,k+W,k+1,k+1,k+W,k+W+1)}if(!ix.length)continue;
      const g=new THREE.BufferGeometry();g.setAttribute('position',P);g.setAttribute('normal',Nn);g.setAttribute('aK',K);g.setIndex(ix);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(T.ox+(ci+.5)*q*C,(lo+hi)/2,T.oz+(cj+.5)*q*C),q*C*.75+(hi-lo));this.group.add(new THREE.Mesh(g,m))}}
  /* ground height outside the walkable square */
  outH(x,z){const T=this.T,C=T.oc,u=clamp((x-T.ox)/C,0,T.onx-1.01),v=clamp((z-T.oz)/C,0,T.onz-1.01),i=u|0,j=v|0,f=u-i,g=v-j,W=T.onx,H=T.oh,a=H[j*W+i],b=H[j*W+i+1],c=H[(j+1)*W+i],d=H[(j+1)*W+i+1];return(f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g))/10}

  buildRiver(){const r=this.D.river,g=new THREE.BufferGeometry(),p=[],ix=[];for(let i=0;i<r.length;i+=9){const y=[r[i+2],r[i+5],r[i+8]];const b=p.length/3;p.push(r[i],y[0],r[i+1],r[i+3],y[1],r[i+4],r[i+6],y[2],r[i+7]);const cr=(r[i+3]-r[i])*(r[i+7]-r[i+1])-(r[i+6]-r[i])*(r[i+4]-r[i+1]);cr<0?ix.push(b,b+1,b+2):ix.push(b,b+2,b+1)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    /* how near the bank a spot of water is (1 at the edge, 0 at 9 m), for the ice that grows out from it */
    const n=1024,nh=Math.round(n*this.d/this.w),cv=document.createElement('canvas');cv.width=n;cv.height=nh;const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,n,nh);x.setTransform(n/this.w,0,0,nh/this.d,-this.x0*n/this.w,-this.z0*nh/this.d);x.lineJoin='round';
    const pth=()=>{x.beginPath();for(const f of this.D.riverpoly){x.moveTo(f[0],f[1]);for(let i=2;i<f.length;i+=2)x.lineTo(f[i],f[i+1]);x.closePath()}};pth();x.fillStyle='#000';x.fill();for(let k=1;k<=12;k++){const v=Math.round(k/12*255);x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=2*9*(1-(k-.5)/12);pth();x.stroke()}
    const px=x.getImageData(0,0,n,nh).data,R8=new Uint8Array(n*nh);for(let i=0;i<n*nh;i++)R8[i]=px[i*4];const tx=new THREE.DataTexture(R8,n,nh,THREE.RedFormat);tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;
    const o={river:1,fDecl:'uniform sampler2D uBank;vec3 gNw;float gIce;',
      fColor:`{vec2 q=vW.xz;float d=(1.-texture2D(uBank,(q-uWorld.xy)/uWorld.zw).r)*9.;float a=vn(q*.09)*7.+vn(q*.43+3.)*2.6+vn(q*1.7)*.7;float e=d+a-6.9;gIce=1.-smoothstep(-.10,.10,e);float sn=smoothstep(.1,1.3,-e+vn(q*.8)*.8-.2),rim=smoothstep(-.55,-.05,e)*gIce;
        vec3 ice=mix(vec3(.20,.26,.29)*(.8+.5*vn(q*3.1)),vec3(.76,.80,.85)*(.93+.1*vn(q*.6)),sn);ice=mix(ice,vec3(.30,.37,.40),rim*.7);diffuseColor.rgb=mix(vec3(.013,.019,.018),ice,gIce);}`,
      fNormal:`{float dist=length(vViewPosition),t=uTime*.45,k=.23/(1.+dist*.006);vec2 q=vW.xz;vec2 u=q*.55+vec2(t*.6,t*.35),v=q*1.9-vec2(t*.7,t*.2);float a=vn(u)+.45*vn(v),b=vn(u+vec2(.12,0.))+.45*vn(v+vec2(.41,0.)),c=vn(u+vec2(0.,.12))+.45*vn(v+vec2(0.,.41));
        k*=.55+.9*vn(q*.05+t*.05);vec3 w=normalize(vec3((a-b)*k*2.2,1.,(a-c)*k*2.2));gNw=normalize(mix(w,vec3((vn(q*2.)-.5)*.1,1.,(vn(q*2.+9.)-.5)*.1),gIce));normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);roughnessFactor=mix(.10,.62,gIce);}`,
      fOut:`{vec3 V=normalize(vW-cameraPosition),R=reflect(V,gNw);float ry=abs(R.y),fr=.02+.98*pow(1.-clamp(dot(-V,gNw),0.,1.),5.),az=atan(R.z,R.x)*14.;float ho=.05+.10*vn(vec2(az,1.))+.05*vn(vec2(az*4.,5.));
        vec3 sk=mix(mix(uHor*.20,vec3(.05,.045,.04)*uHor,.4),mix(uHor,uZen,pow(ry,.5)),smoothstep(ho-.05,ho+.07,ry));outgoingLight=mix(outgoingLight,sk,fr*(1.-gIce*.93)*.9);
        if(uNight>.02&&gIce<.5){vec2 o=R.xz/max(ry,.02)*6.;float g=textureLod(uLamp,(vW.xz+o-uWorld.xy)/uWorld.zw,0.).r;outgoingLight+=uLampCol*pow(min(g,1.4),4.)*fr*2.4*uNight*(1.-smoothstep(50.,90.,length(o)));}}`};
    Object.defineProperty(o,'uniforms',{value:{uBank:{value:tx}},enumerable:false});
    const m=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({color:'#fff',roughness:.13,metalness:0}),o));m.receiveShadow=true;this.group.add(m);return m}

  buildDecks(){const mb=new GB(),MC=col('#c9cccf'),b=new GB(),hb=new GB(),CO=col('#8f8c88'),AS=col('#7b7e86'),RA=col('#4d5a60');for(const d of this.decks){const w=d.w/2,P=d.p,/* the white footbridge over the tracks, after "Mediaș, 2021 (05)": bowed uprights, thin bars, lamps */white=d.c==='footway'&&P.some(p=>Math.hypot(p[0]+327.8,p[1]-507.7)<3),WT=col('#e6e8e8'),SB=col('#8b98a3');let lamp=9;for(let k=0;k<P.length-1;k++){const a=P[k],c=P[k+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;const pr=k?P[k-1]:a,nx2=P[Math.min(P.length-1,k+2)];const nn=(u,v)=>{const L=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/L,(v[0]-u[0])/L]};const n0=nn(pr,c),n1=nn(a,nx2);
        const A=(p,n,s,dy)=>[p[0]+n[0]*w*s,p[2]+dy,p[1]+n[1]*w*s];
        b.poly([A(a,n0,1,0),A(c,n1,1,0),A(c,n1,-1,0),A(a,n0,-1,0)],AS);
        const other=(s,t)=>{const x=lerp(a[0]+n0[0]*w*s,c[0]+n1[0]*w*s,t),z=lerp(a[1]+n0[1]*w*s,c[1]+n1[1]*w*s,t);return this.decks.some(o=>o!==d&&inDeck(o,x,z))};
        for(const s of[1,-1]){if([.05,.35,.65,.95].some(t=>other(s,t)))continue;const q=[A(a,n0,s,-.7),A(c,n1,s,-.7),A(c,n1,s,.12),A(a,n0,s,.12)];b.poly(s>0?q:[q[1],q[0],q[3],q[2]],white?SB:CO);
          if(white){const g=(t,o,h)=>[lerp(a[0]+n0[0]*(w*s+o*s),c[0]+n1[0]*(w*s+o*s),t),lerp(a[2],c[2],t)+h,lerp(a[1]+n0[1]*(w*s+o*s),c[1]+n1[1]*(w*s+o*s),t)],bow=[[.02,0],[.17,.32],[.21,.62],[.14,.93],[-.04,1.16]],n=Math.max(1,Math.round(l/1.35));
            for(let i=0;i<n;i++)for(let j=0;j<4;j++)b.tube(g(i/n,...bow[j]),g(i/n,...bow[j+1]),.034,.034,4,WT);for(const[o,h]of[[.12,.2],[.18,.4],[.21,.6],[.18,.8]])b.tube(g(0,o,h),g(1,o,h),.012,.012,3,WT);b.tube(g(0,-.04,1.16),g(1,-.04,1.16),.04,.04,6,WT);
            if(s>0&&(lamp+=l)>14){lamp=0;const p=g(0,.1,-.3),t=p[1];b.tube(p,[p[0],t+4.2,p[2]],.055,.045,7,WT);hb.at(p[0],t+4.2,p[2]);hb.lathe([[.06,0],[.13,.05],[.13,.5]],10,WT);hb.pop();b.at(p[0],t+4.2,p[2]);b.lathe([[.13,.5],[.17,.52],[.15,.58],[.001,.6]],10,WT);b.pop();this.addGlow(p[0],p[2],10,.7)}
            this.col.addSeg(a[0]+n0[0]*w*s,a[1]+n0[1]*w*s,c[0]+n1[0]*w*s,c[1]+n1[1]*w*s,.05,1);continue}
          const y=1.05;b.tube([a[0]+n0[0]*w*s,a[2]+y,a[1]+n0[1]*w*s],[c[0]+n1[0]*w*s,c[2]+y,c[1]+n1[1]*w*s],.045,.045,5,RA);b.tube([a[0]+n0[0]*w*s,a[2]+.55,a[1]+n0[1]*w*s],[c[0]+n1[0]*w*s,c[2]+.55,c[1]+n1[1]*w*s],.03,.03,4,RA);b.box(a[0]+n0[0]*w*s,a[2],a[1]+n0[1]*w*s,.08,1.05,.08,RA);
          this.col.addSeg(a[0]+n0[0]*w*s,a[1]+n0[1]*w*s,c[0]+n1[0]*w*s,c[1]+n1[1]*w*s,.05,1)}
        b.poly([A(a,n0,-1,-.7),A(c,n1,-1,-.7),A(c,n1,1,-.7),A(a,n0,1,-.7)],CO)}
      // the lines of the street that runs over it
      if(d.c==='primary'||d.c==='secondary'||d.c==='tertiary'){const m=P[P.length>>1],q=this.near(m[0],m[1],e=>e.drive&&e.c===d.c);if(q&&q.d<4)for(const l of this.marks(q.e)){let run=0;for(let i=0;i+1<l.p.length;i++){const u=l.p[i],v=l.p[i+1],L=Math.hypot(v[0]-u[0],v[1]-u[1]);if(L<.05)continue;const nx=-(v[1]-u[1])/L*.075,nz=(v[0]-u[0])/L*.075;
        for(let t=0;t<L;){const c=l.k==='d'?(run+t)%7.5:0,e=l.k==='d'?(c<3?Math.min(L,t+3-c):Math.min(L,t+7.5-c)):L;if(c<3){const g=t=>[lerp(u[0],v[0],t/L),lerp(u[1],v[1],t/L)],A=g(t),B=g(e);const ya=this.deckY(d,A[0],A[1]),yb=this.deckY(d,B[0],B[1]);if(ya!==null&&yb!==null)mb.poly([[A[0]+nx,ya,A[1]+nz],[B[0]+nx,yb,B[1]+nz],[B[0]-nx,yb,B[1]-nz],[A[0]-nx,ya,A[1]-nz]],MC)}t=e+1e-4}run+=L}}}
      // piers
      let s=0;for(let k=1;k<P.length-1;k++){s+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);if(s>17){s=0;const t=this.h(P[k][0],P[k][1]);if(P[k][2]-t>2)b.box(P[k][0],t-1,P[k][1],1,P[k][2]-t+.4,1,CO)}}}
    this.group.add(hb.mesh(lambert({lamph:1,fOut:'outgoingLight+=vec3(1.,.8,.52)*uNight*uLit*3.2;'}),false));
    if(mb.p.length){const k=lambert({});k.polygonOffset=true;k.polygonOffsetFactor=-2;k.polygonOffsetUnits=-4;this.group.add(mb.mesh(k,false))}
    const m=b.mesh(lambert({deck:2,fColor:'diffuseColor.rgb*=texture(uTC,vec3(vW.xz*.3+vW.y*.3,6.)).rgb*1.6;',fNormal:'if(wN.y>.9){vec3 as=texture(uTC,vec3(vW.xz*.3333,0.)).rgb,an=texture(uTN,vec3(vW.xz*.3333,0.)).rgb;float f=vn(vW.xz*.45)*.5+vn(vW.xz*1.9)*.32+vn(vW.xz*7.)*.18;diffuseColor.rgb=as*(.95+.4*vn(vW.xz*.7));gSnow=smoothstep(.46,.72,f)*.8*uSnowAmt;normal=normalize((viewMatrix*vec4(normalize(wN+vec3(an.x*2.-1.,0.,an.y*2.-1.)*(1.-gSnow)),0.)).xyz);}'}));this.group.add(m)}

  buildRails(){buildRailway(this,this.group)}

  /* the medieval town walls, on their mapped lines, left open where a street passes */
  buildWalls(){const b=new GB(),ST=col('#9a8b7a'),BR=col('#a0604a'),CA=col('#8a4a38'),HG=col('#5c6b58'),WD=col('#6b5646');for(const w of this.D.walls){if(w[0]==='hedge')continue;const p=[];for(let i=0;i<w[1].length;i+=2)p.push([w[1][i],w[1][i+1]]);/* the wall begins at the corner of the Forkesch tower */if(p.length&&Math.hypot(p[0][0]-310,p[0][1]-175)<2){p[0]=[310.4,175.6];p.unshift([307.6,181.6])}else if(p.length&&Math.hypot(p.at(-1)[0]-310,p.at(-1)[1]-175)<2){p[p.length-1]=[310.4,175.6];p.push([307.6,181.6])}const city=w[0]==='city_wall',ht=city?5.2:w[0]==='wall'?2.2:w[0]==='hedge'?1.3:1.5,t=city?.55:.16;
      for(let k=0;k<p.length-1;k++){const a=p[k],c=p[k+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.3)continue;const n=Math.ceil(L/2.5),ux=(c[0]-a[0])/L,uz=(c[1]-a[1])/L;const road=q=>{const t=(q+.5)/n,mx=lerp(a[0],c[0],t),mz=lerp(a[1],c[1],t),e=this.near(mx,mz,e=>e.c!=='path');return e&&e.d<e.e.w/2+.9&&!(city&&e.d>e.e.w/2&&Math.abs(e.dx*ux+e.dz*uz)>.95)},DIR=[ux,uz,0];for(let q=0;q<n;q++){if(road(q))continue;const x0=lerp(a[0],c[0],q/n),z0=lerp(a[1],c[1],q/n),x1=lerp(a[0],c[0],(q+1)/n),z1=lerp(a[1],c[1],(q+1)/n),mx=(x0+x1)/2,mz=(z0+z1)/2;
        const y0=this.h(x0,z0),y1=this.h(x1,z1),HA=ht+(city?Math.sin(x0*.06)*.5:0),HB=ht+(city?Math.sin(x1*.06)*.5:0);const N=[-uz*t,ux*t],C=city?(vv=>[lerp(ST[0],BR[0],vv),lerp(ST[1],BR[1],vv),lerp(ST[2],BR[2],vv)])(sstep(.35,.7,hash(Math.floor(mx/9),Math.floor(mz/9)))):w[0]==='hedge'?HG:w[0]==='wall'?ST:WD;
        const P=(x,y,z,s,h)=>[x+N[0]*s,y+h,z+N[1]*s];b.poly([P(x0,y0,z0,1,-.6),P(x1,y1,z1,1,-.6),P(x1,y1,z1,1,HB),P(x0,y0,z0,1,HA)],DIR);b.poly([P(x1,y1,z1,-1,-.6),P(x0,y0,z0,-1,-.6),P(x0,y0,z0,-1,HA),P(x1,y1,z1,-1,HB)],DIR);
        /* ends only where the wall ends: between two pieces they showed as pale lines */
        if(!q||road(q-1))b.poly([P(x0,y0,z0,-1,-.6),P(x0,y0,z0,1,-.6),P(x0,y0,z0,1,HA),P(x0,y0,z0,-1,HA)],[-uz,ux,0]);if(q===n-1||road(q+1))b.poly([P(x1,y1,z1,1,-.6),P(x1,y1,z1,-1,-.6),P(x1,y1,z1,-1,HB),P(x1,y1,z1,1,HB)],[-uz,ux,0]);
        if(city){const o=1.45,r=.75;b.poly([P(x0,y0,z0,o,HA-.12),P(x1,y1,z1,o,HB-.12),P(x1,y1,z1,0,HB+r),P(x0,y0,z0,0,HA+r)],CA);b.poly([P(x1,y1,z1,-o,HB-.12),P(x0,y0,z0,-o,HA-.12),P(x0,y0,z0,0,HA+r),P(x1,y1,z1,0,HB+r)],CA)}else b.poly([P(x0,y0,z0,1,HA),P(x1,y1,z1,1,HB),P(x1,y1,z1,-1,HB),P(x0,y0,z0,-1,HA)],C);
        this.col.addSeg(x0,z0,x1,z1,t,ht<2?1:0)}}}
    /* on upright faces the vertex colour holds the direction of the wall, so that the pattern is steady (a normal from dFdx trembles far from the origin) */
    const m=b.mesh(lambert({wall:1,snow:.9,fColor:`{vec3 wn=normalize(cross(dFdx(vW),dFdy(vW)));float up=step(.55,abs(wn.y)),uw=dot(vW.xz,diffuseColor.rg),red=smoothstep(.50,.66,vn(vW.xz*.055+3.)*.62+vn(vec2(uw*.45,vW.y*.6))*.38);red=smoothstep(.42,.58,red);
        /* mostly rubble: fist- to head-sized stones in thick mortar, no two alike; where the wall was mended, bricks of 25 by 7 cm */
        vec2 sq=vec2(uw,vW.y)*vec2(3.1,4.4);sq+=(vec2(vn(sq*1.1),vn(sq*1.1+9.))-.5)*.9;vec2 ic=floor(sq);float d1=9.,d2=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=ic+vec2(float(i),float(j)),p=g+.5+(vec2(h21(g),h21(g+7.))-.5)*.8-sq;float d=dot(p,p);if(d<d1){d2=d1;d1=d;id=h21(g+3.);}else if(d<d2)d2=d;}
        float fs=clamp(1.-fwidth(sq.y)*.6,0.,1.),ed=smoothstep(.04,.20,sqrt(d2)-sqrt(d1));vec3 st=mix(vec3(.30,.275,.235),mix(vec3(.15,.135,.115),vec3(.37,.30,.21),id)*(.75+.5*vn(sq*6.)),ed);st=mix(vec3(.26,.235,.20),st,fs);
        vec2 bq=vec2(uw/.26,vW.y/.082);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=fract(bq);float fb=clamp(1.-fwidth(bq.y)*1.4,0.,1.),mo=step(.05,bf.x)*step(.14,bf.y);vec3 br=mix(vec3(.31,.28,.24),vec3(.235,.125,.088)*(.7+.6*h21(floor(bq))),mix(.82,mo,fb));
        vec3 wl=mix(st,br,red);wl*=.78+.4*vn(vec2(uw*.7,vW.y*.45));diffuseColor.rgb=up>.5?diffuseColor.rgb*(.8+.4*vn(vW.xz*9.)):wl;}`}));this.group.add(m)}
}

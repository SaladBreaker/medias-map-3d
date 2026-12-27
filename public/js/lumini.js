import * as THREE from 'three';
import {GB,col,clamp,hash} from './util.js';
import {U} from './shade.js';
import {CTX} from './people.js';
/* The festive lights. Real: the streets and the squares with fir trees that the town hall lit in the winter of 2026 (turnulsfatului.ro and
   sibiunews.net, 10 November 2026). Invented: the shape of the figures, where each stands, the burnt fuses and the electrician.
   Six circuits; each is dark until its cabinet is mended, then the light runs down the street from there and stays on. A is the activity keeper. */
const $=i=>document.getElementById(i),H=Math.hypot,PI=Math.PI,SPEED=48;
export const CIRC=[
 {id:'gara',n:'Unirii și gara',st:['Strada Unirii','Strada Pompierilor','Strada Stephan Ludwig Roth'],p:[-52.7,318],s:3},
 {id:'coposu',n:'Piața Corneliu Coposu',st:['Strada Mihai Eminescu','Strada Constantin Brâncoveanu','Strada Carpați'],p:[-200,113.7],f:[-273,163],s:3},
 {id:'zid',n:'După Zid',st:['Strada Cloșca','Strada Horea'],p:[319.6,-67.9],f:[201,-448],s:4},
 {id:'gc',n:'Gura Câmpului și Baznei',st:['Strada Academician Ioan Morar','Strada Baznei'],p:[-254.8,-701.4],f:[-900,-505],s:4},
 {id:'vlaicu',n:'Aurel Vlaicu',st:['Strada Aurel Vlaicu','Strada Brateiului'],p:[761.8,-181.3],s:4},
 {id:'vitro',n:'Vitrometan și Șoseaua Sibiului',st:['Șoseaua Sibiului'],p:[-2057.4,1961.5],f:[-1413.4,1653.3],s:5}];
const WW=[1,.80,.52],CW=[.75,.88,1],RD=[1,.14,.10],GD=[1,.62,.18],GR=[.2,1,.42],BL=[.25,.5,1];
/* figures for the lamp posts, as strokes in metres round the middle: [colour, points...] */
const ring=(r,n,c,x=0,y=0)=>{const p=[];for(let i=0;i<=n;i++)p.push(x+Math.sin(i/n*2*PI)*r,y+Math.cos(i/n*2*PI)*r);return[c,...p]};
const FIG=[
 (()=>{const s=[];for(let i=0;i<6;i++){const a=i*PI/3,x=Math.sin(a),y=Math.cos(a);s.push([CW,0,0,x*.72,y*.72]);for(const e of[-1,1]){const b=a+e*.75;s.push([CW,x*.42,y*.42,x*.42+Math.sin(b)*.24,y*.42+Math.cos(b)*.24])}}return s})(),
 (()=>{const p=[];for(let i=0;i<=10;i++){const a=i*PI/5,r=i%2?.28:.68;p.push(Math.sin(a)*r,Math.cos(a)*r)}const t=[];for(const k of[-.18,0,.18])t.push([WW,.1+k*.3,-.42,.55+k,-1.05]);return[[GD,...p],...t]})(),
 [[GR,-.55,-.6,0,.0,.55,-.6,-.55,-.6],[GR,-.42,-.18,0,.36,.42,-.18],[GR,-.3,.18,0,.68,.3,.18],[RD,-.09,-.62,-.09,-.8,.09,-.8,.09,-.62],[GD,0,.7,0,.86]],
 [[GD,-.5,-.42,-.36,-.26,-.32,.12,-.16,.4,.16,.4,.32,.12,.36,-.26,.5,-.42,-.5,-.42],[RD,-.3,.52,0,.42,.3,.52,.26,.72,0,.42,-.26,.72,-.3,.52],ring(.09,7,WW,0,-.53)],
 [[RD,-.17,-.62,-.17,.18,.17,.18,.17,-.62,-.17,-.62],[GD,0,.24,-.13,.44,0,.78,.13,.44,0,.24],[GR,-.5,-.62,.5,-.62]]];

export class Lumini{
  constructor(A){this.A=A;this.g=A.g;this.L=A.L;this.st=this.g.store.get('lumini',[]);this.time=CIRC.map(c=>this.st.includes(c.id)?1e4:0);this.film=null;this.build();this.dom();CTX.lu=this.st}
  get n(){return this.st.length}
  build(){const{W,scene,col:C}=this.g,P=[],K=[],Q=[],fr=[];const near=new Map();CIRC.forEach((c,i)=>{for(const s of c.st)near.set(s,i)});
    const bulb=(i,x,y,z,k,s,t)=>{P.push(x,y,z);K.push(...k);Q.push(i,t,s,hash(P.length,3)*100)};const T=(i,x,z)=>H(x-CIRC[i].p[0],z-CIRC[i].p[1])/SPEED;
    /* a figure on every second tall lamp */
    const used=this.at=[[],[],[],[],[],[]];let k=0;for(const l of W.lamps){if(!l[4])continue;const n=W.near(l[0],l[1],e=>e.drive);if(!n||n.d>14)continue;const i=near.get(n.e.n);if(i===undefined||used[i].some(q=>H(q[0]-l[0],q[1]-l[1])<44))continue;used[i].push(l);const F=FIG[(k++*2+i)%5],y=W.h(l[0],l[1])+4.75,t=T(i,l[0],l[1]),o=.95,cx=l[0]+l[2]*o,cz=l[1]+l[3]*o;
      for(const[c,...p]of F)for(let j=0;j<p.length-2;j+=2){const ax=p[j],ay=p[j+1],bx=p[j+2],by=p[j+3],L=H(bx-ax,by-ay),m=Math.max(1,Math.round(L/.105));fr.push(cx+l[2]*ax,y+ay,cz+l[3]*ax,cx+l[2]*bx,y+by,cz+l[3]*bx);for(let q=0;q<m;q++){const u=(q+.5)/m;bulb(i,cx+l[2]*(ax+(bx-ax)*u),y+ay+(by-ay)*u,cz+l[3]*(ax+(bx-ax)*u),c,.78,t)}}
      bulb(i,cx,y,cz,F[0][0].map(v=>v*.12),9,t);
      for(const v of[.45,-.5])fr.push(l[0],y+v,l[1],cx-l[2]*.3,y+v,cz-l[3]*.3)}
    this.figs=k;
    /* curtains of light over the street, between lamp posts or the houses on both sides */
    let ns=0;for(const e of W.edges){const i=near.get(e.n);if(i===undefined||!e.drive||e.L<34)continue;for(let s=17;s<e.L-12;s+=78){const[x,z,dx,dz]=W.at(e,s);if(W.deck(x,z)!==null)continue;const w=e.w/2+1.7,E=[-1,1].map(q=>{const f=C.ray(x,z,x-dz*q*(w+4),z+dx*q*(w+4));if(f<1)return[(w+4)*f,0];return[w,1]});if(E.some(q=>q[0]<e.w/2+.3))continue;const y=W.h(x,z)+6.5,t=T(i,x,z),at=u=>[x-dz*u,z+dx*u],a=-E[0][0],b=E[1][0];
        let bad=false;for(const[d,p]of[[a,E[0][1]],[b,E[1][1]]])if(p){const q=at(d);if(C.inside(...q)||C.resolve(q[0],q[1],.3)[4]||W.strip(q[0],q[1])<4||W.near(q[0],q[1],o=>o.drive&&o!==e)?.d<4.5)bad=true}if(bad)continue;ns++;(this.arc??=CIRC.map(()=>[]))[i].push([x,z]);
        for(const[d,p]of[[a,E[0][1]],[b,E[1][1]]])if(p){const q=at(d);this.poles??=[];this.poles.push(q);C.addPost(q[0],q[1],.09)}
        const n=Math.round((b-a)/.34);let pv=null;for(let j=0;j<=n;j++){const u=j/n,q=at(a+(b-a)*u),Y=y-.55*4*u*(1-u)*(b-a)/14;bulb(i,q[0],Y,q[1],WW,.75,t);if(j%8===4)bulb(i,q[0],Y-.4,q[1],[.10,.075,.045],9,t);const r=[q[0],Y,q[1]];if(pv&&(j%4===0||j===n)){fr.push(...pv,...r);pv=r}else pv??=r;const L=[2,4,1,5,3,2,4][j%7];if(j&&j<n)for(let v=1;v<=L;v++)bulb(i,q[0],Y-v*.2,q[1],j%6===3?CW:WW,.68,t+v*.03)}}}
    this.cross=ns;
    /* the fir trees of the districts (props.js plants them) */
    CIRC.forEach((c,i)=>{if(!c.f)return;const[x,z]=c.f,y0=W.h(x,z),h=9,t=T(i,x,z);for(let j=0;j<230;j++){const u=(j+.5)/230,y=.95+7.9*(1-Math.sqrt(1-u*.985)),r=(2.8*Math.pow(1-y/9,.92)*.97+.08)*(.98+.12*hash(j,2)),a=j*2.39996+hash(j,9)*.4;bulb(i,x+Math.cos(a)*r,y0+y,z+Math.sin(a)*r,[WW,WW,RD,WW,GD,WW,BL][j%7],1.25,t+u*2)}bulb(i,x,y0+9.25,z,GD,4.5,t+2.2)});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G.setAttribute('q',new THREE.Float32BufferAttribute(Q,4));this.count=Q.length/4;
    this.u={n:U.uNight,uTime:U.uTime,px:this.A.x.px,on:{value:this.time}};
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:this.u,vertexShader:'attribute vec3 color;attribute vec4 q;uniform float px,uTime,n,on[6];varying vec3 c;varying float d,o;void main(){o=step(q.z,8.);float t=on[int(q.x+.5)]-q.y;if(t<=0.){gl_Position=vec4(0.,0.,-3.,1.);gl_PointSize=0.;c=vec3(0.);d=0.;return;}vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;d=-m.z;float tw=.84+.16*sin(uTime*1.9+q.w*6.);tw*=mix(step(.5,fract(sin(floor(t*18.)+q.w)*43.)),1.,smoothstep(.0,.7,t))+1.6*exp(-t*2.2);float z=px*.2*q.z/max(d,.4);gl_PointSize=clamp(z,1.5,80.);c=color*tw*(.16+.84*n)*min(1.,z/1.5);}',
      fragmentShader:'varying vec3 c;varying float d,o;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.);float k=smoothstep(.34,.12,r);gl_FragColor=vec4(c*(a*.8+k*1.9*o)*smoothstep(1500.,120.,d),1.);}'});
    this.pts=new THREE.Points(G,m);this.pts.frustumCulled=false;this.pts.renderOrder=6;scene.add(this.pts);
    const F=new THREE.BufferGeometry();F.setAttribute('position',new THREE.Float32BufferAttribute(fr,3));const lm=new THREE.LineSegments(F,new THREE.LineBasicMaterial({color:'#3c4248'}));lm.frustumCulled=false;scene.add(lm);
    /* poles and cabinets */
    const b=new GB(),IR=col('#4a5157');for(const[x,z]of this.poles||[]){const y=W.h(x,z);b.tube([x,y-.2,z],[x,y+6.6,z],.065,.045,7,IR)}
    this.box=CIRC.map((c,i)=>{const[x,z]=c.p,y=W.ground(x,z),n=W.near(x,z,e=>e.drive),ry=n?Math.atan2(n.x-x,n.z-z):0,gx=x-Math.sin(ry)*.75,gz=z-Math.cos(ry)*.75;b.at(gx,y-.05,gz,ry);b.box(0,0,0,.95,.22,.45,col('#8d8f8c'));b.box(0,.22,0,.86,1.2,.36,col('#7f8a86'));b.box(0,1.42,0,.94,.06,.44,[.9,.93,.97]);for(const s of[-1,1])b.box(s*.21,.3,.185,.39,1.04,.012,col('#8b9692'));b.box(.02,.82,.2,.03,.12,.03,col('#23272b'));b.box(-.21,.98,.195,.16,.14,.006,col('#d8b21e'));b.pop();C.addPost(gx,gz,.48);
      const l=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#fff'}));l.position.set(gx,y+1.52,gz);scene.add(l);return{l,x,z,ry}});this.A.add3(b)}

  /* ---- mending: turn the pieces of wire until the current reaches every lamp ---- */
  dom(){const d=document.createElement('div');d.id='tablou';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','tbt');d.innerHTML='<div id="tbi"><h2 id="tbt"></h2><p id="tbm"></p><div id="tbg"></div><div id="tbf"><span id="tbr" role="status"></span><button id="tbc" type="button">Lasă pe mai târziu</button></div></div>';document.body.append(d);$('tbc').onclick=()=>this.close();
    addEventListener('keydown',e=>{if(d.hidden)return;e.stopImmediatePropagation();const k=e.key.length===1?e.key.toLowerCase():e.key,B=[...$('tbg').children],i=B.indexOf(document.activeElement),n=this.z?.n;if(k==='Escape'){e.preventDefault();if(!e.repeat)this.close();return}const m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n,a:-1,d:1,w:-n,s:n}[k];if(m){e.preventDefault();const j=i<0?0:i+m;if(j>=0&&j<B.length&&(Math.abs(m)>1||Math.floor(j/n)===Math.floor(i/n)||i<0))B[j].focus()}else if(k==='Tab'){e.preventDefault();const A=[...B,$('tbc')],c=A.indexOf(document.activeElement);A[(c+(e.shiftKey?-1:1)+A.length)%A.length].focus()}else if(k==='e'&&i>=0&&!e.repeat){e.preventDefault();this.turn(i)}},true)}
  /* a random tree over the grid gives a net that can always be joined; then every piece is turned */
  open(i){const c=CIRC[i],n=c.s,N=n*n,M=new Array(N).fill(0),seen=new Set(),src=Math.floor(n/2)*n,S=[src];seen.add(src);const D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];while(S.length){const k=S[Math.random()<.7?S.length-1:Math.random()*S.length|0],x=k%n,y=k/n|0,o=D.filter(([a,b])=>x+a>=0&&x+a<n&&y+b>=0&&y+b<n&&!seen.has(k+a+b*n));if(!o.length){S.splice(S.indexOf(k),1);continue}const[a,b,p,q]=o[Math.random()*o.length|0],t=k+a+b*n;M[k]|=p;M[t]|=q;seen.add(t);S.push(t)}
    const rot=(m,r)=>{for(;r-->0;)m=(m<<1|m>>3)&15;return m};this.z={i,n,M:M.map(m=>rot(m,1+Math.random()*3|0)),a:new Array(N).fill(0),src,over:false,rot};if(this.lit().size===N)this.z.M[0]=rot(this.z.M[0],1);
    $('tbt').textContent=c.n;$('tbm').textContent='Rotește firele până când curentul ajunge la toate becurile.';const G=$('tbg');G.textContent='';G.style.setProperty('--n',n);this.z.M.forEach((m,k)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><g></g></svg>';let p='';for(const[f,t]of[[1,'M30 30V0'],[2,'M30 30H60'],[4,'M30 30V60'],[8,'M30 30H0']])if(m&f)p+=t;const leaf=[1,2,4,8].includes(m);b.querySelector('g').innerHTML='<path d="'+p+'"/>'+(k===src?'<rect x="17" y="17" width="26" height="26" rx="4"/><path class="z" d="M32 20l-7 11h5l-2 9 7-12h-5z"/>':leaf?'<circle cx="30" cy="30" r="12"/>':'<circle class="n" cx="30" cy="30" r="4"/>');b.onclick=()=>this.turn(k);G.append(b)});
    document.exitPointerLock?.();this.g.keys.clear();if(!$('phone').hidden)this.L.phone(false);this.g.freeze(true);$('tablou').hidden=false;document.body.classList.add('tablou');this.draw();G.firstChild.focus({preventScroll:true})}
  lit(){const{n,M,src}=this.z,on=new Set([src]),q=[src];while(q.length){const k=q.pop(),x=k%n,y=k/n|0;for(const[a,b,p,r]of[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]]){const X=x+a,Y=y+b,t=k+a+b*n;if(!(M[k]&p)||X<0||Y<0||X>=n||Y>=n||on.has(t)||!(M[t]&r))continue;on.add(t);q.push(t)}}return on}
  draw(){const z=this.z,on=this.lit(),B=$('tbg').children;for(let k=0;k<B.length;k++){B[k].className=on.has(k)?'on':'';B[k].firstChild.firstChild.style.transform='rotate('+z.a[k]*90+'deg)';B[k].setAttribute('aria-label','Rândul '+((k/z.n|0)+1)+', coloana '+(k%z.n+1)+(on.has(k)?', cu curent':', fără curent'))}$('tbr').textContent=on.size===B.length?'Toate au curent':'Cu curent: '+on.size+' din '+B.length;return on.size===B.length}
  turn(k){const z=this.z;if(!z||z.over)return;z.a[k]++;z.M[k]=z.rot(z.M[k],1);this.g.snd.clink();if(this.draw()){z.over=true;this.g.snd.hit();setTimeout(()=>{z.end=true;this.close();this.mend(z.i)},700)}}
  close(){if($('tablou').hidden||this.z?.over&&!this.z.end)return;$('tablou').hidden=true;document.body.classList.remove('tablou');this.z=null;document.activeElement?.blur?.();this.g.freeze(false)}
  mend(i){const c=CIRC[i],A=this.A,g=this.g;if(this.st.includes(c.id))return;this.st.push(c.id);g.store.set('lumini',this.st);g.snd.chime();const h=A.x.hour();if(h>7.4&&h<16.8)A.x.setHour(17.4);
    const way=this.path(i),q=way[Math.min(4,way.length-1)];this.film={i,t:0,e:8.5,way};/* the light reaches the start of the drive just after the camera */this.time[i]=Math.max(.001,H(q[0]-c.p[0],q[1]-c.p[1])/SPEED-1.2);document.body.classList.add('film');A.pv.sub('');this.L.earn(150,'',0);A.pr.note('lumini',{gara:'la gară',coposu:'în Piața Coposu',zid:'la După Zid',gc:'în Gura Câmpului',vlaicu:'pe Aurel Vlaicu',vitro:'în Vitrometan'}[c.id]);if(this.n===CIRC.length)this.L.earn(600,'',0)}
  /* a drive along the street that lights up */
  view(cam){const f=this.film;if(!f)return false;const c=CIRC[f.i],W=this.g.W;const p=f.way,u=clamp(f.t/f.e,0,1),k=(u+u*u)/2*(p.length-1.001),j=Math.floor(k),t=k-j,x=p[j][0]+(p[j+1][0]-p[j][0])*t,z=p[j][1]+(p[j+1][1]-p[j][1])*t,q=p[Math.min(p.length-1,j+4)];const a=Math.atan2(q[0]-x,q[1]-z);f.a??=a;let d=(a-f.a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;f.a+=d*Math.min(1,(f.t-(f.lt||0))*2.2);f.lt=f.t;const y=W.ground(x,z)+3.9;f.y=f.y===undefined?y:f.y+(y-f.y)*.08;cam.position.set(x,Math.max(f.y,W.ground(x,z)+3.2),z);cam.lookAt(x+Math.sin(f.a)*40,f.y+2.2,z+Math.cos(f.a)*40);return true}
  path(i){const c=CIRC[i],W=this.g.W;let far=null,fd=0;for(const e of W.edges)if(c.st.includes(e.n))for(const p of[e.p[0],e.p[e.p.length-1]]){const d=H(p[0]-c.p[0],p[1]-c.p[1]);if(d<800&&d>fd){fd=d;far=p}}const r=far&&this.L.route(c.p[0],c.p[1],far[0],far[1]);while(r&&r.length>3&&!c.st.includes(W.near((r[0][0]+r[1][0])/2,(r[0][1]+r[1][1])/2,e=>e.drive)?.e.n))r.shift();if(!r||r.length<2)return[[c.p[0],c.p[1]],[c.p[0]+1,c.p[1]+40]];/* even steps */const o=[r[0]];let a=0;for(let k=1;k<r.length;k++){const L=H(r[k][0]-r[k-1][0],r[k][1]-r[k-1][1]);let s=12-a;for(;s<=L;s+=12)o.push([r[k-1][0]+(r[k][0]-r[k-1][0])*s/L,r[k-1][1]+(r[k][1]-r[k-1][1])*s/L]);a=(a+L)%12}o.push(r[r.length-1]);/* begin where there is something to see */const S=[...this.at[i],...this.arc[i]];const w=o.map(a=>S.filter(q=>H(q[0]-a[0],q[1]-a[1])<9).length);let bi=0,bs=-1;for(let k=0;k<Math.max(1,o.length-20);k++){let v=-k*.03;for(let j=k+3;j<k+26&&j<w.length;j++)v+=w[j];if(v>bs){bs=v;bi=k}}return o.slice(bi,bi+22)}
  /* where the detail of the ground has to be: by the camera while it is away */
  eye(P){return this.film?this.g.cam.position:P}
  end(){const f=this.film;if(!f)return;this.film=null;document.body.classList.remove('film');this.g.first();const c=CIRC[f.i],n=this.n,A=this.A;if(n===CIRC.length){this.g.snd.fanfare();A.medals();this.g.toast('Tot orașul e luminat','600 de lei în plus pentru toate cele șase tablouri. Fă o tură seara, merită.',7)}else this.g.toast('S-au aprins luminile: '+c.n,'Ai primit 150 de lei. '+(CIRC.length-n===1?'Mai este un tablou de reparat.':'Mai sunt '+(CIRC.length-n)+' tablouri de reparat.'),6)}

  /* ---- each frame ---- */
  target(){const{P}=this.g;if(this.A.cur&&!this.A.cur.err)return null;for(let i=0;i<CIRC.length;i++){const c=CIRC[i];if(this.st.includes(c.id))continue;if(H(c.p[0]-P.x,c.p[1]-P.z)<1.9)return{n:'Repară tabloul: '+c.n,b:'Repară',go:()=>this.open(i)}}return null}
  pins(){return CIRC.filter(c=>!this.st.includes(c.id)).map(c=>({n:'Tablou electric: '+c.n,x:c.p[0],z:c.p[1]}))}
  step(dt,t){for(let i=0;i<6;i++)if(this.time[i]>0&&this.time[i]<1e4)this.time[i]+=dt;const P=this.g.P;this.box.forEach((b,i)=>{const on=this.st.includes(CIRC[i].id);b.l.visible=H(b.x-P.x,b.z-P.z)<220;b.l.material.color.set(on?'#37d060':(t*1.4+i*.3)%1<.5?'#ff3020':'#3a0a08')});if(this.film){this.film.t+=dt;P.v=0;P.amp=0;if(this.film.t>this.film.e)this.end();return}
    if((this.sl=(this.sl||0)-dt)<0){this.sl=.5;if(!this.told&&this.inTown()&&!this.A.cur)for(let i=0;i<6;i++){const c=CIRC[i];if(!this.st.includes(c.id)&&H(c.p[0]-P.x,c.p[1]-P.z)<26){this.told=1;this.g.toast('Un tablou electric stins','Luminile de sărbătoare de pe '+c.st[0].replace('Strada ','strada ').replace('Șoseaua','șoseaua')+' nu merg. Poate îl repari tu.',5);break}}}}
  inTown(){const P=this.g.P;return!P.car&&!P.heli&&!P.train&&!P.sled&&!P.room&&!P.game}
}

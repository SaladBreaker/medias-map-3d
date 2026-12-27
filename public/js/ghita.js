import * as THREE from 'three';
import {GB,clamp,lerp,col} from './util.js';
import {standard} from './shade.js';
/* "Spală-l pe Ghiță": the chimney sweep of the square sits on a plank over a tub of warm water. A mark runs along a bar;
   Space throws a snowball, and if the mark is on the green part the ball hits the target and the plank lets go. */
const TAUNT=['Hai, că nici nu m-ai atins!','Ochelari ai? Că țintă e destulă!','Așa arunca și bunica!','Curat nu sunt, dar uscat sunt!','Mai încet, că răcește ținta!','Aproape! Adică deloc!'],
  WET=['Aaaa! Măcar e caldă!','Brrr! Mi-a intrat apa în cizme!','Gata, gata, m-am spălat!','Săpun nu aveți?','Uite că se duce funinginea!','Spune-i mamei că am făcut baie!'],
  START='Bună ziua! Sunt Ghiță, hornarul. De o lună nu m-a văzut apa. Îndrăznește!';
const N=10,SOOT={c:col('#141314'),p:col('#111112'),h:col('#0e0e0f')},CLEAN={c:col('#b8452f'),p:col('#2f4a78'),h:col('#e9dcc0')};
export class Ghita{
  constructor(W,scene,ppl,slot,snd,ui){Object.assign(this,{W,ppl,slot,snd,ui});const G=this.G=W.tub;this.on=false;this.y=G.y;this.level=.96;this.wash=0;this.t=0;this.wave=0;this.best=ui.store.get('ghita',0);this.dirt();
    const WD=col('#7a6249'),IR=col('#2a2e33'),mat=standard({ghita:1,fNormal:'gSnow=0.;'},{roughness:.7}),mk=b=>{const m=b.mesh(mat);scene.add(m);return m};
    let b=new GB();for(const u of[-.42,-.21,0,.21,.42])b.box(u,-.06,.86,.20,.06,1.86,WD);b.box(0,-.10,.3,1.04,.04,.08,IR);b.box(0,-.10,1.6,1.04,.04,.08,IR);this.plank=mk(b);this.plank.position.set(G.x,G.y+G.seat,G.z-1.5);
    b=new GB();b.tube([0,0,0],[0,0,.72],.025,.025,8,IR);const RG=['#c9302a','#f3ead6','#c9302a','#f3ead6','#c9302a'].map(col);b.push(new THREE.Matrix4().makeRotationX(Math.PI/2));b.lathe([[.31,.70],[.31,.74]],28,IR);for(let k=0;k<5;k++)b.lathe([[.31-k*.062,.742+k*.001],[k<4?.31-(k+1)*.062:.001,.742+k*.001]],28,RG[k]);b.lathe([[.001,.70],[.31,.70]],28,IR);b.pop();this.arm=mk(b);this.arm.position.set(G.x+1.95,G.y+1.98,G.z-.6);
    /* the water: rings of points moved as waves */
    const nr=12,na=40,p=[],ix=[];p.push(0,0,0);for(let i=1;i<=nr;i++)for(let j=0;j<na;j++){const a=j/na*6.2832,q=i/nr*(G.R-.036);p.push(Math.sin(a)*q,0,Math.cos(a)*q)}for(let j=0;j<na;j++)ix.push(0,1+j,1+(j+1)%na);for(let i=0;i<nr-1;i++)for(let j=0;j<na;j++){const A=1+i*na+j,B=1+i*na+(j+1)%na;ix.push(A,A+na,B+na,A,B+na,B)}
    const g=this.wg=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));g.setAttribute('color',new THREE.Float32BufferAttribute(p.map(()=>1),3));g.setIndex(ix);
    this.water=new THREE.Mesh(g,standard({ghwater:1,fNormal:'gSnow=0.;'},{color:'#3f6f78',roughness:.12,transparent:true,opacity:.86}));this.water.position.set(G.x,G.y+this.level,G.z);this.water.receiveShadow=true;scene.add(this.water);
    /* drops, foam and steam */
    this.dn=150;this.dr=Array.from({length:this.dn},()=>({t:0}));this.dm=new THREE.InstancedMesh(new THREE.SphereGeometry(.021,6,5),new THREE.MeshLambertMaterial({color:'#cfe4ec',transparent:true,opacity:.8}),this.dn);this.dm.frustumCulled=false;this.dm.visible=false;scene.add(this.dm);this.di=0;this.O=new THREE.Object3D();
    this.ball=new THREE.Mesh(new THREE.SphereGeometry(.07,12,9),new THREE.MeshLambertMaterial({color:'#f4f7ff'}));this.ball.visible=false;this.ball.castShadow=true;scene.add(this.ball);this.st='sit';this.sw=0;this.drop=0;this.hy=0;this.pose=2;this.reset()}
  dirt(){const k=this.wash**2.2,m=(a,b)=>new THREE.Color(...a).lerp(new THREE.Color(...b),k);this.ppl.look(this.slot,m(SOOT.c,CLEAN.c),m(SOOT.p,CLEAN.p),m(SOOT.h,CLEAN.h),[0,1,0,0],.35)}
  reset(){this.n=N;this.hits=0;this.row=0;this.m=0;this.dir=1;this.gt=Math.random()*6;this.w=.2;this.done=false;this.wait=.5;this.ui.show(this)}
  start(){this.on=true;this.wash=0;this.dirt();this.reset();this.ui.say('Ghiță, hornarul',START)}
  stop(){this.on=false;this.ui.hide()}
  get c(){const r=.5-this.w/2-.02;return .5+r*Math.sin(this.gt)}
  splash(n,v){const G=this.G;for(let i=0;i<n;i++){const q=this.dr[this.di++%this.dn],a=Math.random()*6.283,o=.15+Math.random()*.4,s=v*(.25+Math.random()*.75);Object.assign(q,{t:1.4,x:G.x+Math.sin(a)*o,y:G.y+this.level+.03,z:G.z+.1+Math.cos(a)*o,a:Math.sin(a)*s*.42,b:s,c:Math.cos(a)*s*.42,s:.5+Math.random()*1.1})}}
  press(from){if(!this.on)return;if(this.done){this.start();return}if(this.st!=='sit'||this.fly||this.wait>0)return;this.n--;const d=Math.abs(this.m-this.c),hit=d<=this.w/2;const A=this.arm.position,miss=hit?0:(this.m>this.c?1:-1);
    this.fly={t:0,hit,x0:from[0],y0:from[1],z0:from[2],x:A.x+miss*(.55+Math.random()*.5),y:A.y+(hit?0:.25+Math.random()*.5),z:hit?A.z+.76:A.z-3.4,T:hit?.42:.6};this.ball.visible=true;this.snd.puff();this.ui.mark(hit)}
  end(){this.done=true;if(this.hits>this.best){this.best=this.hits;this.ui.store.set('ghita',this.best);this.rec=true}else this.rec=false;this.ui.show(this)}
  step(dt,near){const G=this.G,S=this.snd;this.t+=dt;if(this.wait>0)this.wait-=dt;
    if(this.on&&!this.done&&this.st==='sit'&&!this.fly){const k=1+this.hits*.13;this.gt+=dt*(.55+this.hits*.12);this.m+=this.dir*dt*.62*k;if(this.m>1){this.m=2-this.m;this.dir=-1}if(this.m<0){this.m=-this.m;this.dir=1}}
    const f=this.fly;if(f){f.t+=dt/f.T;const k=Math.min(1,f.t);this.ball.position.set(lerp(f.x0,f.x,k),lerp(f.y0,f.y,k)+k*(1-k)*2.2,lerp(f.z0,f.z,k));if(f.t>=1){this.fly=null;this.ball.visible=false;if(f.hit){this.hits++;this.row++;this.w=Math.max(.075,this.w*.9);this.st='fall';this.drop=0;this.hy=G.seat-.47;this.sv=.0;this.ft=0;S.hit?.()}else{this.row=0;this.wait=.35;this.ui.say('Ghiță',TAUNT[Math.random()*TAUNT.length|0]);if(this.n<=0)this.end()}this.ui.show(this)}}
    // the plank lets go and later swings back; the arm is knocked over and springs up again
    const fall=this.st==='fall'||this.st==='wet';this.sv=(this.sv||0)+((fall?1.45:0)-this.sw)*(fall?95:26)*dt;this.sv*=Math.exp(-dt*(fall?9:7));this.sw=clamp(this.sw+this.sv*dt,-.05,1.6);
    let y=G.seat-.47,z=.02,pose=2,amp=0,g=[0,0,0,0],s=1;
    if(this.st==='sit'){const l=Math.sin(this.t*.9);g=[l*.5,this.ui.talking()?.8:0,0,.04*Math.sin(this.t*2.1)]}
    else if(this.st==='fall'){this.ft+=dt;this.drop+=10.5*dt;this.hy-=this.drop*dt;y=this.hy;z=.12+this.ft*.2;pose=this.ft<.12?2:0;amp=1.1;g=[0,1,0,-.4];if(y<.12-.0){this.st='wet';this.ft=0;this.hy=.1;this.drop=-this.drop*.12;this.wave=1;this.splash(120,6.4);S.splash?.();this.wash=Math.min(1,this.wash+.15);this.dirt();this.ui.say('Ghiță',WET[(this.hits-1)%WET.length]);this.ui.show(this)}}
    else if(this.st==='wet'){this.ft+=dt;const k=Math.exp(-this.ft*1.6);y=.16-.42*k*Math.abs(Math.cos(this.ft*4.2))*(this.ft<.4?1:.35);z=.2;pose=0;amp=.55*k+.08;g=[Math.sin(this.ft*9)*.5*k,.9,0,-.1+.05*Math.sin(this.ft*26)];if(this.ft>2.3){this.st='up';this.ft=0;if(this.n<=0)this.end()}}
    else if(this.st==='up'){this.ft+=dt/.95;const k=clamp(this.ft,0,1),e=k*k*(3-2*k);y=lerp(.16,G.seat-.47,e)+Math.sin(k*Math.PI)*.42;z=lerp(.2,.02,e);pose=k>.72?2:0;amp=1-k;if(Math.random()<dt*50)this.splash(1,.8);if(k>=1){this.st='sit';this.wait=.25;this.snd.puff()}}
    this.water.visible=this.plank.visible=this.arm.visible=near<220;
    this.ppl.set(this.slot,G.x,near<90?G.y+y:-99,G.z+z,0,this.t*(amp>.6?15:2.2),amp,pose,1,.37,g);if(near>90)return;
    this.plank.rotation.x=this.sw;this.arm.rotation.x=-clamp(this.sw*.9,0,1.1);this.wave*=Math.exp(-dt*1.1);const q=this.wg.attributes.position,a=q.array,w=this.wave,n=this.wg.attributes.normal;
    if(near<30){for(let i=0;i<q.count;i++){const X=a[i*3],Z=a[i*3+2],r=Math.hypot(X,Z);const A=.006+.075*w,ph=r*13-this.t*11;a[i*3+1]=A*Math.sin(ph)*(1-.3*r)+.004*Math.sin(X*9+this.t*2.2)+.003*Math.sin(Z*11-this.t*1.7);const dr=A*13*Math.cos(ph)*(1-.3*r),nx=-(r>.01?X/r*dr:0)-.036*Math.cos(X*9+this.t*2.2),nz=-(r>.01?Z/r*dr:0)-.033*Math.cos(Z*11-this.t*1.7),L=Math.hypot(nx,1,nz);n.array[i*3]=nx/L;n.array[i*3+1]=1/L;n.array[i*3+2]=nz/L}q.needsUpdate=n.needsUpdate=true}
    let any=false;const O=this.O;for(let i=0;i<this.dn;i++){const d=this.dr[i];if(d.t>0){any=true;d.t-=dt;d.b-=9.8*dt;d.x+=d.a*dt;d.y+=d.b*dt;d.z+=d.c*dt;const r=Math.hypot(d.x-G.x,d.z-G.z);if(d.y<G.y+(r<G.R?this.level:.02))d.t=0;O.position.set(d.x,d.y,d.z);O.scale.set(d.s,d.s*(1+Math.abs(d.b)*.05),d.s)}else O.position.set(0,-99,0);O.updateMatrix();this.dm.setMatrixAt(i,O.matrix)}this.dm.visible=any;if(any)this.dm.instanceMatrix.needsUpdate=true}
}

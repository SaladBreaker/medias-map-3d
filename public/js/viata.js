import * as THREE from 'three';
import {GB,col,clamp,lerp,rng} from './util.js';
import {nameOf,carry} from './people.js';
/* What ties people, cars and the player together: things in people's hands (shovel, star, sled, snowballs), buses and trains that take
   people up and set them down, and how people answer to a horn, a crash, a snowball or a helicopter. */
const pick=a=>a[Math.random()*a.length|0];
export class Viata{
  constructor(g){Object.assign(this,g);const{crowd:C,traffic:T,scene,life,parked,train}=g;C.traffic=T;C.parked=parked;C.train=train;T.snd=g.snd;T.crowd=C;T.dogs=g.dogs.stray;T.cam=g.cam;this.cd=6;this.R=rng(77);this.o=new THREE.Object3D();this.v=new THREE.Vector3();
    const mat=new THREE.MeshLambertMaterial({vertexColors:true}),mk=(f,n,m=mat)=>{const b=new GB();f(b);const I=new THREE.InstancedMesh(b.geo(),m,n);I.count=0;I.castShadow=true;I.frustumCulled=false;scene.add(I);return I},WD=col('#8a6038'),MT=col('#3c4a5c'),RD=col('#a32a22');
    // the shovel lies along z from the hands to the blade
    this.shov=mk(b=>{b.tube([0,0,-.25],[0,0,1.0],.016,.016,6,WD);b.box(0,-.012,1.17,.42,.02,.38,MT);b.box(0,0,1.35,.42,.012,.02,col('#c7ccd2'));b.tube([-.07,0,-.25],[.07,0,-.25],.016,.016,6,WD)},4);
    this.sled=mk(b=>{for(const s of[-1,1]){b.tube([s*.19,.02,-.42],[s*.19,.02,.36],.017,.017,6,RD);b.tube([s*.19,.02,.36],[s*.19,.20,.52],.017,.017,6,RD);for(const z of[-.28,.22])b.tube([s*.19,.02,z],[s*.17,.2,z],.013,.013,5,RD)}for(let i=0;i<4;i++)b.box(-.15+i*.1,.20,-.02,.075,.022,.84,WD);b.tube([-.19,.19,.5],[.19,.19,.5],.014,.014,5,RD)},4);
    this.rope=mk(b=>b.tube([0,0,0],[0,0,1],.007,.007,4,col('#c9b48a')),4);
    this.star=mk(b=>{b.tube([0,-.55,0],[0,1.05,0],.017,.017,6,WD);b.at(0,1.32,0);for(let i=0;i<6;i++){const a=i/6*6.2832,q=.29;for(const z of[.035,-.035]){const t=[Math.sin(a)*.44,Math.cos(a)*.44,0],l=[Math.sin(a-.52)*.2,Math.cos(a-.52)*.2,0],r=[Math.sin(a+.52)*.2,Math.cos(a+.52)*.2,0],m=[0,0,z*1.6],c=col(i%2?'#e9b528':'#c92f24');z>0?(b.poly([m,r,t],c),b.poly([m,t,l],c)):(b.poly([m,t,r],c),b.poly([m,l,t],c))}}b.ball(0,0,0,.09,.09,.075,col('#fff0c0'),10,6);for(let i=0;i<6;i++){const a=i/6*6.2832+.52;b.tube([Math.sin(a)*.2,Math.cos(a)*.2,0],[Math.sin(a)*.27,Math.cos(a)*.27,0],.006,.03,5,col('#f4e9d0'))}b.pop()},2,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#6b4a18',emissiveIntensity:.55}));
    // what people bring home from the shops: a bag, a present, a small fir tied up with string
    const bag=c=>b=>{b.box(0,-.42,0,.13,.36,.30,c);for(const s of[-1,1]){b.tube([s*.04,-.06,-.08],[0,.03,0],.007,.007,4,c);b.tube([s*.04,-.06,.08],[0,.03,0],.007,.007,4,c)}};this.bags=[[.72,.70,.64],[.03,.10,.24],[.34,.03,.03]].map(c=>mk(bag(c),6));
    this.fir=mk(b=>{const G=[.02,.065,.035];b.tube([0,0,-.95],[0,0,-.6],.03,.03,6,col('#5b4030'));b.tube([0,0,-.65],[0,0,.1],.17,.13,9,G);b.tube([0,0,.1],[0,0,.95],.13,.015,9,G);for(const z of[-.4,.05,.45])b.tube([0,0,z],[0,0,z+.02],.178-.1*Math.max(0,z),.178-.1*Math.max(0,z),9,[.5,.45,.3])},3);
    this.bm=mk(b=>b.ball(0,0,0,.055,.055,.055,[.93,.95,.98],8,6),10);this.balls=[];
    C.ball=(o,m)=>this.throw(o,m);C.yell=(o,k)=>this.yell(o,k);
    if(life?.crash){const f=life.crash.bind(life);life.crash=(c,h,...r)=>{f(c,h,...r);if(h>5)this.crash(c.x,c.z,h)}}}
  /* only when nobody else is speaking */
  say(o,t,gap=7){if(this.cd>0||document.getElementById('say').classList.contains('on'))return false;this.cd=gap;this.speak(nameOf(o),t);return true}
  speak(n,t){this.sayf(n,t)}
  around(x,z,r){return this.crowd.npc.filter(o=>!o.shut&&o.on!==false&&Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r&&Math.hypot(o.x-x,o.z-z)<r)}
  look(o,x,z,t){o.lx=x;o.lz=z;o.look2=Math.max(o.look2||0,t)}
  yell(o){this.say(o,pick(['Hei! Ai grijă cum conduci!','Mai încet, că-i polei!','Unde te grăbești așa?','Domnule, sunt oameni pe stradă!','Era să mă calci!','Frânează, omule!']),5)}
  /* the player's horn */
  honk(){const{P}=this;const L=this.around(P.x,P.z,24);const s=Math.sin(P.ry),c=Math.cos(P.ry);let n=0;for(const o of L){const u=(o.x-P.x)*s+(o.z-P.z)*c,l=(o.x-P.x)*c-(o.z-P.z)*s;if(u>0&&u<16&&Math.abs(l)<1.9){o.flee=.8;const k=l>=0?1:-1;o.fa=Math.atan2(c*k,-s*k)}else if(o.k!=='carol')this.look(o,P.x,P.z,1.2+Math.random()*1.3);o.talk=0;n++}if(n&&Math.random()<.5)this.say(L[Math.random()*n|0],pick(['Ce claxonezi așa?','Da, da, te-am auzit!','M-ai speriat!','Nu suntem la nuntă!','Răbdare, tinere!']),9)}
  /* a firework: faces turn, the ones beside the box step back, stray dogs bolt */
  wow(x,z,low){const{P}=this,L=this.around(P.x,P.z,60);for(const o of L){if(o.k==='vendor'||o.k==='carol'||o.road||o.cross)continue;if(low&&Math.hypot(o.x-x,o.z-z)<4.5&&o.k!=='sitter'&&o.act!=='banca'){o.flee=.9;o.fa=Math.atan2(o.x-x,o.z-z)}else if(o.look2>0||Math.random()<.5)this.look(o,x,z,2+Math.random()*3)}
    if(low||Math.hypot(P.x-x,P.z-z)<260)for(const d of this.dogs.stray)if(!d.off&&Math.hypot(d.x-x,d.z-z)<(low?90:260)&&d.st!=='fuge'){d.st='fuge';d.t=1.4+Math.random();d.follow=0;d.fa=Math.atan2(d.x-x,d.z-z)+(d.seed-.5)}
    if(L.length&&Math.random()<.22)this.say(pick(L),pick(['Uite artificiile! Ce frumos!','Vai, ce tare a pocnit!','Asta a fost cea mai mare!','Mi-e milă de câini, se sperie rău.','La mulți ani!']),11)}
  /* metal on metal: the near ones run, the others turn and stare */
  crash(x,z,h){for(const o of this.around(x,z,h>9?34:22)){const d=Math.hypot(o.x-x,o.z-z);if(d<12&&o.k!=='vendor'&&o.k!=='sitter'&&o.k!=='carol'&&o.act!=='banca'){o.flee=1+Math.random()*1.3;o.fa=Math.atan2(o.x-x,o.z-z)+(Math.random()-.5)*.6;o.lx=x;o.lz=z;o.look2=5}else this.look(o,x,z,3+Math.random()*3)}
    const L=this.around(x,z,26);if(L.length&&h>6)this.say(pick(L),pick(['Vai de mine, ce bubuitură!','Ești teafăr? Să sun la 112?','Am zis eu că-i polei!','Aoleu, mașina!','Doamne ferește!']),8)}
  throw(o,m){const d=Math.hypot(m.x-o.x,m.z-o.z)||1,v=8,t=d/v,y0=(o.y||0)+1.45*o.s;if(this.balls.length>9)this.balls.shift();const dx=(m.x-o.x)/d+(Math.random()-.5)*.12,dz=(m.z-o.z)/d+(Math.random()-.5)*.12;this.balls.push({x:o.x+dx*.4,y:y0,z:o.z+dz*.4,vx:dx*v,vz:dz*v,vy:((m.y??o.y)+1*(m.s||1)-y0)/t+4.9*t,t:2,m,o})}
  hour(){return this.crowd.hour}
  update(dt,p){const{crowd:C,traffic:T,P,W,R}=this;this.cd-=dt;const o=this.o;
    // things carried
    let a=0,b=0,s=0,r=0,t=0;const g=[0,0,0];const put=(I,k)=>{o.updateMatrix();I.setMatrixAt(k,o.matrix)};
    for(const q of C.pool){if(!q.on||Math.abs(q.x-p.x)>95||Math.abs(q.z-p.z)>95)continue;const S=Math.sin(q.ry),K=Math.cos(q.ry),k=q.s;o.scale.setScalar(1);
      if(q.ps===7&&q.g[2]>.4&&a<4){const u=Math.sin(q.ph),f=.30+.10*u;o.position.set(q.x+S*f+K*.19,q.y+(.93+.10*u)*k,q.z+K*f-S*.19);o.rotation.set(.78-.42*Math.max(0,u),q.ry-.28+.45*Math.max(0,u),0,'YXZ');put(this.shov,a++)}
      /* every fourth grown-up who is just walking carries something in the left hand; a few have a tree on the shoulder */
      const cr=carry(q);if(cr===1){const c=q.seed*2650%3|0,sit=q.act==='banca'&&q.st==='pe'&&q.g[2]>.3;if(g[c]<6){/* swings with the arm; on a bench it stands beside the feet */const A=Math.min(1.25,q.amp||0),w=Math.sin(q.ph-.15)*A;if(sit){o.position.set(q.x+K*.42+S*.25,q.y+.43,q.z-S*.42+K*.25);o.rotation.set(0,q.ry,0)}else{const f=.10+.05*A-.30*w;o.position.set(q.x+(K*.27+S*f)*k,q.y+(.80+.05*Math.abs(w))*k,q.z+(K*f-S*.27)*k);o.rotation.set(w*.15,q.ry,0,'YXZ')}put(this.bags[c],g[c]++)}}
      else if(cr===2&&t<3&&!(q.act==='banca'&&q.st==='pe')){o.position.set(q.x-K*.31*k-S*.12,q.y+1.50*k,q.z+S*.31*k-K*.12);o.rotation.set(-.16,q.ry,0,'YXZ');put(this.fir,t++)}
      if(q.star&&q.role==='colind'&&s<2){o.position.set(q.x+S*.36,q.y+1.0*k,q.z+K*.36);o.rotation.set(.05,q.ry,.04*Math.sin(q.ph),'YXZ');put(this.star,s++)}
      if(q.pull&&b<4){let D=Math.hypot(q.x-(q.sx??1e9),q.z-(q.sz??1e9));if(!(D<4)){q.sx=q.x-S*1.35;q.sz=q.z-K*1.35;D=1.35}if(D>1.35){const e=(D-1.35)/D;q.sx+=(q.x-q.sx)*e;q.sz+=(q.z-q.sz)*e}const ry=Math.atan2(q.x-q.sx,q.z-q.sz),y=W.ground(q.sx,q.sz,q.y+.6),y2=W.ground(q.sx+Math.sin(ry)*.4,q.sz+Math.cos(ry)*.4,q.y+.6);o.position.set(q.sx,y+.02,q.sz);o.rotation.set(-Math.atan2(y2-y,.4),ry,0,'YXZ');put(this.sled,b);
        const hx=q.x+K*.2*k-S*.22*k,hz=q.z-S*.2*k-K*.22*k,hy=q.y+.74*k,x0=q.sx+Math.sin(ry)*.5,z0=q.sz+Math.cos(ry)*.5,y0=y2+.2;o.position.set(x0,y0,z0);this.v.set(hx,hy,hz);o.lookAt(this.v);o.scale.set(1,1,Math.hypot(hx-x0,hy-y0,hz-z0));put(this.rope,b++)}}
    o.scale.setScalar(1);for(let i=this.balls.length-1;i>=0;i--){const q=this.balls[i];q.t-=dt;q.vy-=9.8*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const m=q.m,hit=q.t<1.9&&Math.hypot(m.x-q.x,m.z-q.z)<.4&&q.y<(m.y||0)+1.8;if(hit||q.t<0||q.y<W.ground(q.x,q.z,q.y+.5)){this.balls.splice(i,1);if(Math.hypot(q.x-p.x,q.z-p.z)<50)this.splat?.(q.x,q.y,q.z,7);if(hit&&m===P)this.say(q.o,pick(['Te-am nimerit! Ha!','Una la una!','Acum suntem chit!']),6);else if(hit&&m.g){m.look2=.8;m.lx=q.o.x;m.lz=q.o.z}continue}o.position.set(q.x,q.y,q.z);o.rotation.set(0,0,0);put(this.bm,r++)}
    for(const[I,n]of[[this.shov,a],[this.sled,b],[this.rope,b],[this.star,s],[this.bm,r],[this.fir,t],...this.bags.map((I,i)=>[I,g[i]])]){I.count=n;if(n)I.instanceMatrix.needsUpdate=true}
    if((this.t=(this.t||0)-dt)>0)return;this.t=.25;this.slow(p)}
  slow(p){const{crowd:C,traffic:T,P,W,R,train}=this,h=C.hour;p.dog=this.dogs.stray.some(d=>d.follow>0&&Math.hypot(d.x-P.x,d.z-P.z)<9);p.wreck=!!this.life?.own&&this.life.own.hp<60&&Math.hypot(this.life.own.x-P.x,this.life.own.z-P.z)<25;p.snowy=this.sn>C.time;
    // a snowball that found its mark is answered
    for(const o of C.npc){if(o.hit>0&&o.talk>0&&!P.car&&!(o.rev>C.time)&&Math.hypot(o.x-P.x,o.z-P.z)<22){o.rev=C.time+4;this.sn=C.time+40;if(o.k==='kid'||o.age==='e'||Math.random()<.35)setTimeout(()=>{if(o.on!==false&&!P.car&&!P.room){o.wave=.5;this.throw(o,P)}},900)}}
    // buses at their stops
    for(const c of T.cars){if(c.t!=='bus'||!(c.dw>0)||c.done===c.bs)continue;c.done=c.bs;const S=Math.sin(c.ry),K=Math.cos(c.ry),dr=u=>[c.x+S*u-K*1.75,c.z+K*u+S*1.75];let i=0;for(const o of C.pool)if(o.on&&o.role==='statie'&&o.st==='pe'&&Math.hypot(o.x-c.x,o.z-c.z)<13&&R()<.8){const q=dr([3.1,0][i++%2]);o.st='to';o.gx=q[0];o.gz=q[1];o.nst='gata';o.act='';c.dw=Math.max(c.dw,5)}
      if(h>5&&h<23.5)this.off(1+R()*3|0,k=>dr([0,-3.6,3.1][k%3]),c.ry-Math.PI/2)}
    // the train: those on the platform get in, others get off
    if(train&&train.wait>0&&Math.abs(train.s-W.rail.s0)<2){if(!this.tr){this.tr=1;for(const o of C.pool)if(o.on&&o.role==='gara'&&o.st==='pe'){const q=train.rel(o.x,o.z);if(!q)continue;const u=clamp(Math.round(q[0]/9)*9+3,-15,15),m=W.rail.M.at(train.s+u),l=Math.sign(q[1])*2.25;o.st='to';o.gx=m.x-m.tz*l;o.gz=m.z+m.tx*l;o.nst='gata';o.act=''}
        if(C.at?.gara<230&&h>4.5){const l=C.platform(W.rail.M.at(train.s));this.off(4+R()*4|0,k=>{const m=W.rail.M.at(train.s+[-12,-3,6,15,-14,-5,4,13][k%8]+R()),d=l*(2.6+(k>3?.8:0));return[m.x-m.tz*d,m.z+m.tx*d]},0,o=>{const u=train.rel(o.x,o.z),e=u&&u[0]<0?-1:1,m=W.rail.M.at(train.s+e*(25+R()*4)),d=l*(3+R()*1.6);o.st='to';o.gx=m.x-m.tz*d;o.gz=m.z+m.tx*d;o.nst='iese';o.sp*=1.1;return true})}}}else this.tr=0;
    // a helicopter low overhead
    if(P.heli&&p.air<32){for(const o of this.around(P.x,P.z,48)){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<11&&p.air<9&&o.k!=='vendor'&&o.k!=='sitter'){o.flee=.7;o.fa=Math.atan2(o.x-P.x,o.z-P.z)}else if(o.act!=='banca'&&o.k!=='sitter'){this.look(o,P.x,P.z,1.2);if(p.air>4)o.up2=1.2;if(d<30&&Math.random()<.02)o.wave=2}else o.up2=1.2;o.lx=P.x;o.lz=P.z}if(Math.random()<.05){const L=this.around(P.x,P.z,40);if(L.length)this.say(pick(L),pick(['Uite, elicopterul!','Îmi zboară căciula!','Aterizează chiar aici?','Vine Moșul cu elicopterul!']),14)}}
    if(P.room||P.car||P.heli||P.train||P.sled)return;
    // people one meets on foot
    if(this.cd<0){for(const o of C.npc){if(o.shut||o.on===false)continue;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d>11)continue;if((o.role==='colind'&&o.act==='cant'&&o.st==='pe'||o.k==='carol')&&!(o.sung>C.time)){o.sung=C.time+26;if(this.say(o,pick(['„O, ce veste minunată…”','„Steaua sus răsare, ca o taină mare…”','„Astăzi s-a născut Hristos…”','„Deschide ușa, creștine…”','„Florile dalbe, flori de măr…”']),9))return}
        if(d<2.7&&o.v>.3&&!(o.gr>C.time)&&o.k==='walk'&&P.v<3){const f=(P.x-o.x)*Math.sin(o.ry)+(P.z-o.z)*Math.cos(o.ry);if(f<d*.5)continue;o.gr=C.time+90;if(o.seed*7%1<.38){o.wave=o.seed>.6?1.1:0;this.say(o,h<4||h>=18?'Bună seara!':h<10?'Bună dimineața!':pick(['Bună ziua!','Servus!','Sărbători fericite!']),12);return}}}}}
  /* people step down from a bus or a train and walk off */
  off(n,at,ry,go){const C=this.crowd;for(let k=0;k<n;k++){const o=C.grab();if(!o)return;const q=at(k);if(this.W.col.inside(q[0],q[1]))continue;C.dress(o,{age:this.R()<.2?'b':undefined});Object.assign(o,{on:true,x:q[0],z:q[1],ry,role:'om',st:'go',act:'',v:0,wait:20,mate:null,lat:(this.R()-.5)*.3,y:undefined,k:'walk'});if(!(go?go(o):C.resume(o)&&Math.hypot(o.gx-o.x,o.gz-o.z)<4.5)){C.hide(o);return}}}
}

import * as THREE from 'three';
import {GB,hash,col} from './util.js';
/* Two winter pastimes: building a snowman anywhere there is snow, and fishing through the ice on the pond towards Moșna.
   A is the activity keeper (activitati.js); it calls target, step and pins from here. */
const H=Math.hypot,PI=Math.PI,SIZE=[.52,.38,.26];
const FISH=[['Caras',.15,.7,.42,'#a08a4a'],['Biban',.12,.6,.24,'#6f7f4c'],['Crap',.8,5.2,.17,'#8a6b3a'],['Șalău',.5,2.4,.09,'#7c8272'],['Știucă',.7,4.6,.08,'#5f6f45']];
const kg=v=>v.toFixed(2).replace('.',',')+' kg';
export class Iarna{
  constructor(A){this.A=A;this.g=A.g;this.b=null;this.made=[];const s=A.st;s.om??=[];
    const G=new GB();G.lathe([[.001,-1],[.38,-.924],[.707,-.707],[.924,-.38],[1,0],[.924,.38],[.707,.707],[.38,.924],[.001,1]],20,[.93,.95,.98]);
    this.ball=new THREE.Mesh(G.geo(),A.gm);this.ball.castShadow=this.ball.receiveShadow=true;this.ball.visible=false;this.g.scene.add(this.ball);
    for(const o of s.om)this.stand(o);this.pond()}

  /* ---- the snowman ---- */
  white(x,z){const{W,col:C}=this.g;if(W.lakes.at(x,z)||this.A.ri&&this.A.sd(x,z)<2)return false;if(C.inside(x,z)||W.onRail(x,z)||W.deck(x,z)!==null||this.g.inRiver(x,z))return false;const n=W.near(x,z,e=>e.drive);return!(n&&n.d<n.e.w/2+.7)}
  free(){const P=this.g.P;return!P.car&&!P.heli&&!P.train&&!P.sled&&!P.room&&!P.game&&!this.A.L.down&&!this.A.L.para}
  snowman(){const A=this.A,{P}=this.g;if(!document.getElementById('phone').hidden)A.L.phone(false);if(this.b){A.end();return}if(!this.free()){this.g.toast('Om de zăpadă',this.g.P.room?'Ieși întâi afară, la zăpadă.':'Coboară întâi și mergi pe zăpadă.',3);return}
    if(A.cur){this.g.toast('Ai deja o treabă','Termin-o sau oprește-o, apoi faci omul de zăpadă.',3);return}
    if(!this.white(P.x,P.z)){this.g.toast('Aici nu e zăpadă bună','Caută un loc cu zăpadă, în afara străzii.',3);return}
    const b=this.b={k:0,r:.13,o:null,parts:[]};
    A.begin({id:'om',n:'Om de zăpadă',off:()=>{this.ball.visible=false;for(const m of b.parts)this.g.scene.remove(m);this.b=null},
      status:()=>b.k<3?['Bila de jos','Bila din mijloc','Capul'][b.k]+': '+Math.min(100,Math.round((b.r-.13)/(SIZE[b.k]-.13)*100))+'%':'Gata de împodobit',
      use:()=>{const o=b.o;if(b.k===3)return H(o.x-P.x,o.z-P.z)<2.6?{n:'Pune-i nasul, nasturii și căciula',go:()=>this.finish()}:null;if(b.r<SIZE[b.k])return null;if(!o)return this.white(b.x,b.z)&&this.flat(b.x,b.z)?{n:'Lasă bila aici',go:()=>this.lay()}:null;return H(o.x-P.x,o.z-P.z)<2.4?{n:b.k===1?'Ridică bila pe prima':'Pune-i capul',go:()=>this.lay()}:null},step:dt=>this.roll(dt)});
    this.g.toast('Om de zăpadă','Mergi prin zăpadă și împinge bila până crește. Trebuie trei: jos, mijloc, cap.',5)}
  flat(x,z){const W=this.g.W;return[[1,0],[-1,0],[0,1],[0,-1]].every(([a,c])=>Math.abs(W.ground(x+a*.5,z+c*.5)-W.ground(x,z))<.22)&&!this.g.col.resolve(x,z,.6)[4]&&!this.A.st.om.some(o=>H(o.x-x,o.z-z)<1.6)}
  roll(dt){const b=this.b,{P,W}=this.g,m=this.ball;if(!this.free()){this.A.end();return}if(b.k>2){m.visible=false;if(H(b.o.x-P.x,b.o.z-P.z)>60)this.A.end();return}
    const s=Math.sin(P.ry),c=Math.cos(P.ry),d=.34+b.r,q=this.g.col.resolve(P.x+s*d,P.z+c*d,b.r>=SIZE[b.k]&&!b.o?.62:b.r*.9),x=q[0],z=q[1],mv=b.x===undefined?0:H(x-b.x,z-b.z);b.x=x;b.z=z;
    if(mv>.001&&mv<1){m.rotateOnWorldAxis(new THREE.Vector3(c,0,-s),mv/b.r);if(this.white(x,z)&&b.r<SIZE[b.k]){b.r=Math.min(SIZE[b.k],b.r+mv*(.030-b.k*.003));if(b.r>=SIZE[b.k]){this.g.snd.chime();this.A.L.pop(b.o?'Destul de mare. Du-o la prima bilă':'Destul de mare. Găsește-i un loc drept',1)}}}
    m.visible=true;m.scale.setScalar(b.r);m.position.set(x,W.ground(x,z)+b.r*.93,z);if(b.o)this.A.t=b.r>=SIZE[b.k]&&H(b.o.x-P.x,b.o.z-P.z)>4?{x:b.o.x,z:b.o.z,n:'Omul de zăpadă'}:null}
  lay(){const b=this.b,{P,W,scene}=this.g;if(!b.o)b.o={x:b.x,z:b.z,y:W.ground(b.x,b.z),ry:P.ry+PI};const q=this.ball.clone();q.material=this.ball.material;q.receiveShadow=true;q.scale.setScalar(SIZE[b.k]);q.position.set(b.o.x,b.o.y+[.46,1.14,1.64][b.k],b.o.z);scene.add(q);b.parts.push(q);b.k++;b.r=.13;this.ball.visible=false;this.g.snd.thud(1.2);
    if(b.k===1){/* one step back, out of the snow */const s=Math.sin(P.ry),c=Math.cos(P.ry);P.x-=s*.35;P.z-=c*.35}if(b.k<3)this.A.L.pop(['','Încă două','Încă una'][b.k],1)}
  finish(){const A=this.A,b=this.b,L=A.st.om,o={x:+b.o.x.toFixed(2),z:+b.o.z.toFixed(2),ry:+Math.atan2(this.g.P.x-b.o.x,this.g.P.z-b.o.z).toFixed(2),s:A.st.n.om||0};if(L.length>=12){const f=L.shift();this.g.col.dropPost(f.x,f.z);const m=this.made.shift();if(m){this.g.scene.remove(m);m.geometry.dispose()}}L.push(o);this.stand(o);
    A.done(A.cur,'om',40,'Om de zăpadă','E gata omul de zăpadă!','Rămâne aici și data viitoare.')}
  stand(o){const W=this.g.W,b=new GB(),h=k=>hash(o.s+3,k+o.x|0),SN=[.93,.95,.98],K=[.05,.05,.06],HAT=['#23262b','#8f2a24','#2c4a7a','#2f5a3a'][h(1)*4|0],SC=['#a5271f','#2f6a9a','#c8962c','#3f6b45'][h(2)*4|0];b.at(o.x,W.ground(o.x,o.z),o.z,o.ry);
    const ball=(y,r)=>{const p=[];for(let i=0;i<=10;i++){const a=-PI/2+PI*i/10;p.push([Math.max(.001,Math.cos(a)*r),y+Math.sin(a)*r*.97])}b.lathe(p,20,SN)};ball(.46,.52);ball(1.14,.38);ball(1.64,.26);
    for(const e of[-1,1]){b.box(e*.09,1.68,.235,.045,.045,.04,K);const y=1.28+h(e+5)*.14;b.tube([e*.33,1.18,.02],[e*.78,y,.10],.02,.012,5,col('#4c3a2a'));b.tube([e*.64,1.18+(y-1.18)*.7,.075],[e*.72,y+.13,.15],.011,.006,4,col('#4c3a2a'))}
    b.tube([0,1.62,.23],[0,1.60,.50],.034,.004,7,col('#d8701e'));for(let i=-2;i<=2;i++)b.box(i*.042,1.505+Math.abs(i)*.012,.222,.026,.026,.03,K);for(let i=0;i<3;i++)b.box(0,1.0+i*.14,.345+(i===1?.03:.012),.05,.05,.04,K);
    b.lathe([[.27,1.40],[.285,1.44],[.27,1.49],[.2,1.5]],16,col(SC));b.box(.12,1.08,.33,.1,.36,.045,col(SC));
    if(h(3)<.5){b.lathe([[.001,1.85],[.31,1.85],[.31,1.88],[.2,1.88],[.19,2.16],[.001,2.16]],16,col(HAT));b.lathe([[.203,1.885],[.2,1.94]],16,col(SC))}else{b.lathe([[.262,1.70],[.272,1.80],[.24,1.83],[.2,1.95],[.1,2.03],[.001,2.05]],16,col(HAT));b.lathe([[.001,2.02],[.055,2.05],[.055,2.1],[.001,2.14]],8,SN)}b.pop();
    const m=this.A.add3(b);this.made.push(m);this.g.col.addPost(o.x,o.z,.42)}

  /* ---- fishing through the ice ---- */
  pond(){const{W}=this.g,l=W.lakes.L.find(q=>/hele/i.test(q.n))||null;this.f=null;if(!l)return;let b=null;for(const q of l.p){const n=W.near(q[0],q[1],e=>e.drive||e.walk);if(n&&(!b||n.d<b.d))b={d:n.d,x:q[0],z:q[1]}}if(!b)return;
    /* the nearest place inside the shore that has ten metres of ice all round */
    let p=null;for(let i=0;i<900&&!p;i++){const r=.9*Math.sqrt(i),a=i*2.4,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;let ok=W.lakes.at(x,z)===l;for(let k=0;k<8&&ok;k++)ok=W.lakes.at(x+Math.sin(k*PI/4)*7,z+Math.cos(k*PI/4)*7)===l;if(ok)p=[x,z]}if(!p)return;
    const[x,z]=p,y=l.y,B=new GB(),ICE=[.80,.87,.92],WD=col('#7a5a3c'),MT=col('#4a5056');this.f={x,z,y,holes:[]};
    for(const[u,v]of[[0,0],[3.4,1.6],[-2.8,2.9],[1.2,-3.6]]){B.at(x+u,y,z+v);B.lathe([[.29,.008],[.33,.055],[.42,.07],[.58,.004]],18,ICE);B.pop();this.f.holes.push([x+u,z+v])}
    {const g=new THREE.CircleGeometry(.31,20).rotateX(-PI/2),m=new THREE.MeshBasicMaterial({color:'#0d1b22',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});for(const[a,c]of this.f.holes){const q=new THREE.Mesh(g,m);q.position.set(a,y+.02,c);this.g.scene.add(q)}}
    /* a crate to sit on, a bucket, the hand drill, a flask and a windbreak */
    B.at(x+.75,y,z+1.5);B.box(0,0,0,.42,.36,.34,WD);for(const k of[.08,.2])B.box(0,k,.175,.44,.02,.01,MT);B.pop();B.at(x+3.4,y,z+2.65);B.box(0,0,0,.42,.36,.34,WD);B.pop();
    B.at(x-.75,y,z+1.2);B.lathe([[.13,0],[.17,.3],[.18,.3],[.16,.29],[.13,.05],[.001,.05]],14,col('#c8c23a'));B.pop();B.at(x+4.4,y,z+1.2);B.tube([0,0,0],[.1,1.15,.04],.05,.022,7,MT);B.tube([.1,1.15,.04],[.3,1.2,.04],.016,.016,5,MT);B.tube([.3,1.2,.04],[.3,1.4,.04],.022,.022,5,WD);B.pop();
    B.at(x-1.9,y,z+4.4,.35);for(const u of[-1.5,0,1.5])B.tube([u,0,0],[u,1.7,.1],.02,.02,5,WD);for(const s of[1,-1]){const q=[[-1.5,.1,0],[1.5,.1,0],[1.5,1.62,.1],[-1.5,1.62,.1]];B.poly(s>0?q:q.slice().reverse(),col('#3f6b8a'))}B.pop();this.A.add3(B);
    const F=new GB();F.lathe([[.001,-.05],[.028,-.02],[.03,.01],[.012,.05],[.006,.12],[.001,.12]],8,[[.9,.9,.88],[.9,.9,.88],[.85,.15,.1],[.85,.15,.1],[.85,.15,.1]]);this.bob=this.A.add3(F);this.bob.visible=false;this.bob.scale.setScalar(1.9);
    const R=new GB();R.tube([0,0,0],[0,.32,.92],.013,.005,5,col('#23262b'));R.tube([0,-.03,-.12],[0,0,0],.02,.02,6,WD);this.rod=this.A.add3(R);this.rod.visible=false;
    const S=new GB();S.lathe([[.001,-.28],[.05,-.2],[.085,-.02],[.075,.12],[.035,.24],[.02,.27]],10,[1,1,1]);S.poly([[0,.24,0],[0,.4,.1],[0,.36,0],[0,.4,-.1]],[1,1,1]);S.poly([[0,.4,-.1],[0,.36,0],[0,.4,.1],[0,.24,0]],[1,1,1]);S.poly([[0,-.06,.07],[0,.1,.16],[0,.12,.06]],[1,1,1]);S.poly([[0,.12,.06],[0,.1,.16],[0,-.06,.07]],[1,1,1]);
    this.fish=new THREE.Mesh(S.geo(),this.A.gm.clone());this.fish.scale.x=.6;this.fish.visible=false;this.g.scene.add(this.fish);
    this.gica=this.A.man('pescuit','Nea Gică',x+3.4,z+2.95,['#4a4f3a','#2b2b2e','#5a3b2a',[1,1,0,0],.9],{ry:PI,go:()=>this.talk()})}
  talk(){const A=this.A,m=this.gica;if(A.cur?.id==='pescuit'){this.g.say(m.n,'Ssst! Uită-te la plută, nu la mine.');return}
    A.offerTo(m,'pescuit','Gheața ține, am măsurat-o eu. Stai la copca aia și tragi doar când se scufundă pluta. '+(A.pr.has('pescuit')?'Ai două minute.':'Ai un minut și jumătate.'),'Accept: pescuit la copcă',()=>this.cast())}
  cast(){const A=this.A,f=this.f,{P,W,snd}=this.g;P.x=f.x;P.z=f.z+.95;P.y=W.ground(P.x,P.z);P.ry=PI;P.v=0;P.sx=P.sz=0;/* seen from the side, so that the float is in view */this.g.look(1.15,.36);
    const c=A.begin({id:'pescuit',n:'Pescuit la copcă',t:A.pr.has('pescuit')?120:90,k:0,kg:0,w:3+Math.random()*3,b:0,off:()=>{this.bob.visible=this.rod.visible=false;this.fish.visible=false},
      status:()=>'Pești: '+c.k+' · '+kg(c.kg)+' · '+Math.max(0,Math.ceil(c.t))+' s',use:()=>c.pull>0?null:{n:c.b>0?'Trage acum!':'Trage undița',go:()=>this.pull(c)},
      step:(dt,t)=>{c.t-=dt;if(H(P.x-f.x,P.z-f.z)>3.2){A.end(true);this.g.toast('Ai plecat de la copcă','Vorbește cu Nea Gică pentru o rundă nouă.',3);return}
        const s=Math.sin(P.ry),k=Math.cos(P.ry);this.rod.visible=true;this.rod.position.set(P.x+s*.28-k*.2,P.y+.98,P.z+k*.28+s*.2);this.rod.rotation.set(c.pull>0?-.8*Math.min(1,c.pull):0,P.ry,0,'YXZ');
        if(c.pull>0){c.pull-=dt;this.bob.visible=false;if(this.fish.visible){const u=1-c.pull/1.3;this.fish.position.set(f.x+(P.x-f.x)*u*.45,f.y+.1+Math.sin(Math.min(1,u*1.25)*PI*.62)*1.15,f.z+(P.z-f.z)*u*.45);this.fish.rotation.set(Math.sin(t*26)*.3+PI,t*2,Math.sin(t*21)*.35)}if(c.pull<=0){this.fish.visible=false;c.w=2.2+Math.random()*4.5}}
        else{this.bob.visible=true;let y=f.y+.03+Math.sin(t*2.1)*.006;if(c.b>0){c.b-=dt;y-=.17+Math.sin(t*30)*.02;if(c.b<=0){c.w=2+Math.random()*4;A.L.pop('A scăpat')}}else{c.w-=dt;if(c.w<1.1&&c.w>.2)y+=Math.sin(t*17)*.02;if(c.w<=0){c.b=.85;snd.thud(.7)}}this.bob.position.set(f.x+Math.sin(t*.7)*.03,y,f.z+Math.cos(t*.9)*.03)}
        if(c.t<0&&!(c.pull>0)){const b=A.st.peste||0;A.st.peste=Math.max(b,+c.kg.toFixed(2));A.done(c,'pescuit',c.k?Math.min(120,Math.round(12*c.k+c.kg*9)):0,'Pescuit la copcă',c.kg>b?'Record nou: '+kg(c.kg):'Ai prins '+kg(c.kg),c.k?(c.k===1?'Un pește.':c.k+' pești.'):'Niciun pește.')}}});
    this.g.toast('Pescuit la copcă',(this.g.touch?'Apasă Acțiune':'Apasă E')+' când pluta se scufundă. Dacă tragi prea devreme, îi sperii.',5)}
  pull(c){const A=this.A;if(c.b>0){let u=Math.random(),q=FISH[0];for(const f of FISH){if((u-=f[3])<0){q=f;break}}const w=q[1]+(q[2]-q[1])*Math.pow(Math.random(),1.8);c.k++;c.kg+=w;c.b=0;c.pull=1.3;this.fish.visible=true;this.fish.scale.set(.6,1,1).multiplyScalar(.7+Math.min(1.3,w*.32));this.fish.material.color.set(q[4]);A.add('pesti');this.g.snd.chime();A.L.pop(q[0]+', '+kg(w),1)}
    else{c.pull=.7;this.fish.visible=false;c.w=99;A.L.pop('Prea devreme')}}
  /* the snowmen far away need not be drawn */
  step(){const P=this.g.P;for(const[i,o]of this.A.st.om.entries())if(this.made[i])this.made[i].visible=H(o.x-P.x,o.z-P.z)<180}
  pins(){return this.f?[{n:'Pescuit la copcă',x:this.f.x+3.4,z:this.f.z+2.95}]:[]}
}

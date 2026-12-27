/* The watchman's trumpet at the top of the Trumpeters' Tower: he plays a signal, the player gives it back note by note.
   The watchmen and their trumpet are real; these signals are made up on the notes of a natural trumpet. A is the activity keeper. */
const NOTE=[['Sol',392],['Do',523.25],['Mi',659.25],['Sol sus',784]];
const CALLS=['Strajă liniștită','Negustori la poartă','Târgul se deschide','Oaspeți pe drum','Se închid porțile','Foc în oraș'];
const $=i=>document.getElementById(i);
export class Trambita{
  constructor(A){this.A=A;this.g=A.g;this.on=null;this.R=null;
    const c=document.createElement('div');c.id='tbar';c.className='hud';c.hidden=true;c.innerHTML='<div class="ct"><b id="tbn"></b><span id="tbs" role="status"></span></div><div id="tbk"></div><div class="ct"><p id="tbp"></p><button id="tbx" type="button">Lasă trâmbița</button></div>';document.body.append(c);$('tbx').onclick=()=>{$('tbx').blur();this.A.stop()};
    this.b=NOTE.map(([n],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i></i><span></span><kbd></kbd>';b.children[1].textContent=n;b.children[2].textContent=i+1;b.onpointerdown=e=>{e.preventDefault();this.press(i)};b.onclick=e=>{if(e.detail===0)this.press(i)};$('tbk').append(b);return b});
    addEventListener('keydown',e=>{if(!this.on||e.repeat||e.ctrlKey||e.metaKey||e.altKey||this.g.ui?.()?.open||A.frozen())return;const f=this.b.indexOf(document.activeElement);if(e.key===' '&&f>=0){e.preventDefault();this.press(f);return}const i='1234'.indexOf(e.key);if(e.key.length===1&&i>=0){e.preventDefault();this.press(i)}})}
  /* the tower room hands itself over once it exists */
  room(R){if(!R)return;this.R=R;R.trumpet=this}
  pins(){const R=this.R;if(!R)return[];const p=R.Wd(R.dx,-2.2);return[{n:'Semnalele străjerului',x:p[0],z:p[1]}]}
  play(i,d=.42){const S=this.g.snd,c=S.c;if(c&&S.on){const t=c.currentTime,f=NOTE[i][1];for(const[k,g]of[[1,.075],[2,.05],[3,.034],[4,.018]])S.tone(f*k,t,d*1.5,g,k===1?'sawtooth':'sine')}const b=this.b[i];b.classList.add('on');clearTimeout(b.tm);b.tm=setTimeout(()=>b.classList.remove('on'),d*1000)}
  start(){const A=this.A,{P,touch}=this.g;if(this.on)return;if(A.cur?.err||A.L.race){this.g.say('Străjerul','Ai deja o treabă. Termin-o, apoi vino la trâmbiță.');return}
    this.g.snd.start();P.v=0;P.amp=0;
    const c=A.begin({id:'semnal',n:'Semnalele străjerului',off:()=>this.hush(),status:()=>null,step:dt=>this.step(dt)});
    this.on={c,k:0,q:[],i:0,m:0,ph:'gata',w:1.6,ok:0};$('tbar').hidden=false;document.body.classList.add('game');$('tbp').textContent='Ascultă semnalul, apoi repetă-l '+(touch?'pe butoane.':'cu tastele 1, 2, 3, 4.')+' Ai voie să greșești o singură dată.';this.call();this.g.first?.()}
  /* the forgotten signal: the notes are on the sheet, played in one's own time; a wrong one starts it again */
  forgot(q,done){const A=this.A,{P}=this.g;if(this.on)return;this.g.snd.start();P.v=0;P.amp=0;const c=A.begin({id:'uitat',n:'Semnalul uitat',off:()=>this.hush(),status:()=>null,step:()=>{P.v=0;if(P.room!==this.R)A.end(true)}});this.on={c,q,i:0,fin:done,ph:'tu',w:9,ok:0,k:0};$('tbar').hidden=false;document.body.classList.add('game');$('tbp').textContent='Cântă notele de pe cele șapte file, pe rând'+(this.g.touch?'.':', cu tastele 1, 2, 3, 4.');this.sheet()}
  sheet(t){const o=this.on;$('tbn').textContent=t||'Semnalul uitat';$('tbs').textContent=o.q.map((k,i)=>i<o.i?'✓':NOTE[k][0]).join('  ');$('tbar').classList.add('tu')}
  hush(){if(!this.on)return;this.on=null;$('tbar').hidden=true;document.body.classList.remove('game')}
  /* a new signal, one note longer than the last, without the same note three times in a row */
  call(){const o=this.on,n=3+o.k;o.q=[];while(o.q.length<n){const v=Math.random()*4|0,l=o.q.length;if(l>1&&o.q[l-1]===v&&o.q[l-2]===v)continue;o.q.push(v)}o.i=0;o.ph='gata';o.w=1.3;this.show('Fii atent')}
  show(t){const o=this.on;$('tbn').textContent=CALLS[o.k];$('tbs').textContent=t+' · semnalul '+(o.k+1)+' din '+CALLS.length;$('tbar').classList.toggle('tu',o.ph==='tu')}
  step(dt){const o=this.on,P=this.g.P;if(!o)return;P.v=0;if(!$('phone').hidden)return;if(P.room!==this.R){this.A.end(true);return}
    if(o.ph==='tu'){if((o.w-=dt)<0)this.miss('Prea încet');return}
    if((o.w-=dt)>0)return;
    if(o.ph==='urm'){this.call();return}if(o.ph==='iar'){o.ph='gata';o.i=0;o.w=.5;this.show('Încă o dată');return}
    /* the watchman plays */
    const d=Math.max(.3,.52-o.k*.035);if(o.i<o.q.length){if(o.ph!=='cant'){o.ph='cant';this.show('Ascultă')}this.play(o.q[o.i++],d*.8);o.w=d}else{o.ph='tu';o.i=0;o.w=8;this.show('Rândul tău')}}
  press(i){const o=this.on;if(!o||o.ph!=='tu'||this.A.frozen()||!$('phone').hidden)return;this.play(i,.34);if(o.fin){if(o.q[o.i]!==i){o.i=0;this.g.snd.burst(240,2,.18,.16);this.sheet('De la capăt, fără grabă');return}if(++o.i<o.q.length){this.sheet();return}const f=o.fin;this.A.end(true);f();return}if(o.q[o.i]!==i){this.miss('Notă greșită');return}o.w=8;if(++o.i<o.q.length){this.show('Rândul tău, '+o.i+' din '+o.q.length);return}
    o.ok++;if(o.ok>=CALLS.length){this.over('Toate semnalele, fără să se sperie nimeni.');return}o.ph='urm';o.w=1.5;this.show('Exact așa');o.k++}
  miss(t){const o=this.on;this.g.snd.burst(240,2,.18,.16);if(o.m++){this.over(t+'.');return}o.ph='iar';o.w=1.5;this.show(t+', mai asculți o dată')}
  /* put down halfway: what went well still counts */
  leave(){if(this.on.fin)this.A.end(true);else if(this.on.ok)this.over('Ai lăsat trâmbița.');else this.A.end()}
  over(b){const o=this.on,A=this.A,n=o.ok,full=n>=CALLS.length;A.st.semnal=Math.max(A.st.semnal||0,n);A.add('semn');
    A.done(o.c,'semnal',n?15*n+(full?40:0):0,'Semnalele străjerului',full?'Ești trâmbițașul orașului!':n?'Semnale reușite: '+n+' din '+CALLS.length:'Trâmbița e grea',b)}
}

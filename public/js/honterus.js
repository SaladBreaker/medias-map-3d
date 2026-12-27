import {fronts} from './square.js';
import {DUCA} from './duca.js';import {CASE} from './case21.js';
/* Strada Johannes Honterus (monument SB-II-a-B-12419). The fronts below were drawn after nine photographs on Wikimedia Commons
   (Țetcu Mircea Rareș, 2017, and one from 2023; looked at only). The photographs do not say which outline on the map each house has:
   the looks are real, their order along the street is a guess. x runs from the left end of the front, y up from the threshold. */
const WH='#d9d5c9',even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n);
const low=(q,w,h,o)=>{/* one floor: windows over the longer part, the arched carriage gate at the end */const g=w>9?Math.min(2.8,h-.75):0,W=w-(g?g+1.1:0),n=Math.max(1,Math.floor(W/2.5)),X=even(.35,W-.1,n),y=Math.max(1,h*.27),hh=Math.min(1.75,h-y-(o.panel?1.25:.85));
  if(g)q.gate(w-g/2-.55,g,Math.min(3.1,h-.45),o.gate);return[X,y,hh,W,g]};
export const HON={
  /* yellow, scored like ashlar, white corner stones, a stucco panel over each window, brown shutters */
  galben:{l:1,c:'#dcc98a',g:'#dcc98a',t:WH,w:'#4a2f22',r:'#a5563f',f(q,w,h){q.floor(h-.1,.2);const[X,y,hh,W,g]=low(q,w,h,{gate:'#6d4526',panel:1});q.up(X,y,.95,hh,{plain:1});for(const x of X){q.shut(x,y,.95,hh,'#5d3523');if(h>4)q.panel(x-.6,x+.6,h-1.05,h-.5,9,'#a9a9a6',.05)}q.pil([.3,W+.05,w-.25],0,h-.45,.45,WH)}},
  /* cream, with two small windows and a brown gate */
  crem:{l:1,c:'#d9cdb2',g:'#d9cdb2',t:'#cfc4a6',w:'#3d2b22',r:'#7a5a48',f(q,w,h){const[X,y,hh]=low(q,w,h,{gate:'#7d5228'});q.up(X,y,.9,hh,{plain:1})}},
  /* white, dark green shutters, bottle-green gate */
  alb:{l:1,c:'#d4d3cc',g:'#d4d3cc',t:'#c9c6bc',w:'#2c3a30',r:'#96543e',f(q,w,h){const[X,y,hh]=low(q,w,h,{gate:'#1f5238'});q.up(X,y,.95,hh,{plain:1});for(const x of X)q.shut(x,y,.95,hh,'#24402f');q.foot('#b58a80')}},
  /* dark red with pale sills and cornices */
  rosu:{l:1,c:'#84372f',g:'#84372f',t:'#b9a493',w:'#cfc7b8',r:'#7c5142',f(q,w,h){const[X,y,hh]=low(q,w,h,{gate:'#1f5238'});q.up(X,y,1,hh,{cap:1});q.belt(.9,'#6f2d27');q.foot('#5f5148')}},
  roz:{l:1,c:'#d39a86',g:'#d39a86',t:'#ddc0ae',w:'#5a2c22',r:'#8d5a48',f(q,w,h){const[X,y,hh]=low(q,w,h,{gate:'#c39a3c'});q.up(X,y,1.05,hh,{wideTrim:1});q.foot('#a86f60')}},
  turcoaz:{l:1,c:'#83b9a6',g:'#83b9a6',t:'#d8d9cb',w:'#4b3a2e',r:'#6f5a4c',f(q,w,h){const[X,y,hh]=low(q,w,h,{gate:'#5a3a28'});q.up(X,y,.95,hh,{cap:1});q.foot('#4a6d66')}},
  /* two floors, bright blue, white bands, a row of arches upstairs */
  albastru:{c:'#3f80c4',g:'#3a76b8',t:'#dfe3e4',w:'#4a2f2a',r:'#6e5a4d',f(q,w,h){const f=h*.5,n=Math.max(3,Math.floor(w/2.2)),X=even(.4,w-.4,n);q.belt(f-.25);q.up(X,f+.45,1.05,Math.min(2,h-f-1),{arch:1});for(const x of X)q.balus(x,f+.02,1.3);const g=w>8?2.6:0;if(g)q.gate(g/2+.6,g,Math.min(3,f-.4),'#2c5b96');for(const x of X)if(x>g+1.4)q.win(x,1,1.05,1.6);q.belt(h-.6);q.foot('#355f8c')}},
  /* two floors, grey, a wide arched gate in the middle */
  gri:{c:'#8f8c86',g:'#86837d',t:'#a9a59c',w:'#d0ccc2',r:'#6a4c40',f(q,w,h){const f=h*.5,n=Math.max(3,Math.floor(w/2.4)),X=even(.3,w-.3,n);q.belt(f-.2);q.up(X,f+.5,1,Math.min(1.75,h-f-1.1),{ped:1});q.gate(w/2,2.7,Math.min(3.1,f-.25),'#4d3d33');for(const x of X)if(Math.abs(x-w/2)>2.1)q.win(x,1,1,1.6);q.pil([.35,w/2-1.9,w/2+1.9,w-.35],f,h-.4,.35)}},
  /* two floors, strong yellow, white frames, green shutters downstairs */
  ...DUCA,...CASE,
  verde:{c:'#d6b04e',g:'#d6b04e',t:WH,w:'#33463a',r:'#8d5846',f(q,w,h){const f=h*.5,n=Math.max(2,Math.floor(w/2.4)),X=even(.3,w-.3,n);q.belt(f-.2);q.up(X,f+.5,1,Math.min(1.8,h-f-1),{wideTrim:1});const g=w>8?2.7:0;if(g)q.gate(w-g/2-.6,g,Math.min(3,f-.35),'#5b4030');for(const x of X)if(!g||x<w-g-1.3){q.win(x,1,1,1.6);q.shut(x,1,1,1.6,'#2c4a3a',1)}q.pil([.3,w-.3],0,h-.4,.4,WH)}}
};
const LINE=[[-45,-88],[-36,-145],[-27,-179],[-18,-209],[-46,-340],[-48,-370],[-46,-427],[-59,-502],[-72,-516]];
/* which walls stand on the street, and what they look like */
export function pickHonterus(B){const L=[];for(const o of B){if(o.k||o.s!==0||o.rings.length>1||o.h>11)continue;let best=null;o.r.forEach((p,i)=>{const q=o.r[(i+1)%o.r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<6||l>26)return;const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l;for(let k=0,s=0;k<LINE.length-1;k++){const a=LINE[k],b=LINE[k+1],dx=b[0]-a[0],dz=b[1]-a[1],m=dx*dx+dz*dz,t=((mx-a[0])*dx+(mz-a[1])*dz)/m;if(t>=0&&t<=1){const ex=a[0]+dx*t-mx,ez=a[1]+dz*t-mz,d=Math.hypot(ex,ez);if(d<12.5&&(nx*ex+nz*ez)/d>.9&&(!best||l>best.l))best={i,l,at:s+t*Math.sqrt(m),d}}s+=Math.sqrt(m)}});if(best)L.push([best.at,o,best.i])}
  L.sort((a,b)=>a[0]-b[0]);const one=['galben','crem','alb','rosu','turcoaz','roz'],two=['albastru','gri','verde'];let i=0,j=0;for(const[,o,e]of L){const n=o.h>6.2?two[j++%3]:one[i++%6];o.k='hon_'+n;o.fe=e}return L.length}
export const hon=o=>o.k&&o.k.startsWith('hon_')?HON[o.k.slice(4)]:null;
export function honterus(ctx){const draw=fronts(ctx);for(const o of ctx.B){const H=hon(o);if(o.fr)for(const[e,a,d,t]of o.fr){const R=o.r[e],L=o.r[(e+1)%o.r.length],P=u=>[L[0]+(R[0]-L[0])*u,L[1]+(R[1]-L[1])*u];draw(o,HON[t],P(d),P(a),o.h)}else if(H)draw(o,H,o.r[o.fe],o.r[(o.fe+1)%o.r.length],o.h)}}

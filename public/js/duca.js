/* Strada Ion Gheorghe Duca: seven fronts drawn after four photographs on Wikimedia Commons (user -wuppertaler, 2 August 2017,
   looked at only: "ROM Medias Strada Duca 02" to "05"). The pictures show the order of the houses, the bend of the street, the lane
   beside the corner house and the light; from these they were matched to the outlines on the map. The match is likely, not certain.
   x runs from the left end of the front, y up from the threshold. */
import {CASE_SET} from './case21.js';
const WH='#d3d0c6';
export const DUCA={
  /* pink corner house: white corner stones, blinds let down upstairs, one wide shop window */
  duca_colt:{c:'#c97a78',g:'#c97a78',t:WH,w:'#5d3a22',r:'#6d5247',f(q,w,h){const f=3.75,X=[w*.31,w*.69];q.up(X,f+.65,1.15,1.95,{cap:1,wideTrim:1});for(const x of X){q.panel(x-.57,x+.57,f+.68,f+2.58,9,'#c3c3bf',.13);for(let i=1;i<9;i++)q.panel(x-.57,x+.57,f+.68+i*.21,f+.7+i*.21,9,'#90908c',.135);q.panel(x-.85,x+.85,f+.05,f+.4,9,WH,.05);q.panel(x-.75,x+.75,f+.12,f+.33,9,'#c97a78',.06)}q.belt(f-.35);q.quoin(.32,0,h-.4);q.quoin(w-.32,0,h-.4);q.foot('#8a4446');q.shop(w*.5,w*.56,2.75,'#5d3a22');q.dent(h-.05);q.corn(h)}},
  /* the old orange house beside the turret in Piața Enescu: a low arched gate, small windows, plaster coming off */
  enescu_rosu:{c:'#b5623f',g:'#b5623f',t:'#c9a184',w:'#4a3026',r:'#6d4a3c',f(q,w,h){q.gate(2.2,2.7,3.0,'#6b2620');q.pil([.35,4.1],0,h-.5,.4,'#cfc6b2');q.door(5.4,1.5,2.2,'#4a4440');q.win(7.7,1.5,.75,1.15);q.win(9.4,1.5,.75,1.15);q.belt(h-1.3,'#c9a184');q.corn(h)}},
  /* yellow: one window and one door, the gate under its own piece of roof */
  duca_galben:{l:1,c:'#d2b04a',g:'#d2b04a',t:WH,w:'#5a3626',r:'#a5523a',f(q,w,h){const e=w*.6;q.quoin(.3,0,h-.4);q.quoin(e,0,h-.4);q.win(e*.33,1,1,1.8);q.door(e*.68,1.05,2.5,'#cfcac0');q.gate((e+w)/2,Math.min(2.9,w-e-1.1),h-1,'#6b3d28');q.belt(h-.75,'#c39c38');q.win(e*.42,h+1.1,.75,1.35);q.win(e*.66,h+1.1,.75,1.35);q.corn(h)}},
  /* peach: shop, lamp, arched gate */
  duca_piersica:{l:1,c:'#d1a57c',g:'#d1a57c',t:'#dcc4a2',w:'#5a3a28',r:'#7d5747',f(q,w,h){q.win(1.5,1,1,1.7);q.door(3.5,1.1,2.5,'#5a3a28');q.shop(6,1.8,2.4,'#5a3a28');q.lamp(7.5);q.gate(w-2.4,2.8,h-.75,'#6a4028');q.belt(h-.75);q.foot('#a87e5e');q.corn(h)}},
  duca_alb:{l:1,c:'#cfccc3',g:'#cfccc3',t:'#dad8d0',w:'#5a4436',r:'#7a5546',f(q,w,h){q.gate(2.4,2.8,h-.75,'#6b4a34');q.up([5.4,7.5,9.6],1.1,1,1.75,{cap:1});q.shop(12.3,1.9,2.4,'#4a4a44');q.sign('Magazin',12.3,2.85,.34);q.foot('#8f8a80');q.corn(h)}},
  /* the hall: a row of narrow windows high up, a concrete canopy over the doors */
  duca_sala:{c:'#a9ab78',g:'#a3a573',t:'#c3c596',w:'#4a4a40',r:'#7c5546',f(q,w,h){const n=9;q.panel(1.1,w-1.1,h*.52,h*.86,9,'#b8ba86',.05);for(let i=0;i<n;i++)q.win(1.7+(w-3.4)*i/(n-1),h*.55,.42,h*.27);q.slab(w*.45,3.0,w*.72,1.7,.28,'#c3c596');for(const x of[.22,.42,.62])q.door(w*x,1.5,2.35,'#55564a');q.shop(w*.84,1.6,2.3,'#55564a');q.belt(h*.9);q.corn(h)}},
  /* dark grey and white, with a turreted bay over the gate */
  duca_turn:{c:'#5f6066',g:'#81868e',t:WH,w:'#6b3b2e',r:'#a5563f',f(q,w,h){const f=3.55,X=w*.5;q.floor(f);q.belt(f);for(const y of[.9,1.4,1.9,2.4,2.9])q.panel(.2,w-.2,y,y+.03,9,'#6d727a',.045);
    q.quoin(.32,f+.3,h-.6);q.quoin(w-.32,f+.3,h-.6);q.up([1.9,4.9],f+.75,1.3,2,{wideTrim:1});q.up([X+3.5,X+5.35,X+7.2],f+.75,.95,2,{wideTrim:1});
    q.drape(3.4,f+1.55,.95,1.25);q.drape(X+4.42,f+1.65,.5,1.1);q.drape(X+6.27,f+1.65,.5,1.1);
    for(const[a,b]of[[.8,X-2.2],[X+2.2,w-.8]])for(let i=0,n=Math.round((b-a)/.17);i<n;i++)q.panel(a+(b-a)*i/n,a+(b-a)*i/n+.07,h-.62,h-.3,9,WH,.05);
    q.shop(2.2,3.1,2.55,'#2b3f86');q.door(5.2,1.1,2.5,'#2b3f86');q.awning(3.4,3.1,5.9,'#4c93c4');q.gate2(X,2.9,2.7,'#5e3a26');q.door(X+3.4,1,2.5,'#4a2e24');q.win(X+5.3,.7,1.3,1.9);q.door(X+7.2,1,2.5,'#4a2e24');q.corn(h);q.oriel(X,3.9,f+.35,h+.25,1.15)}},
  /* the green corner shop, with stone steps */
  duca_verde:{l:1,c:'#a9b08a',g:'#a9b08a',t:'#cdc79c',w:'#7a4326',r:'#7a4638',f(q,w,h){const X=[2.2,5.2,8.2];for(const x of X){q.win(x,1.15,.95,1.75);q.panel(x-.5,x+.5,.55,.85,9,'#c3c096',.05)}q.door(11.8,1.1,2.6,'#6a3a26');q.win(15,1.15,1.2,1.75);q.win(18,1.15,.95,1.75);q.sign('Magazin',14.6,3.3,.4);q.belt(h-.7,'#c9bd78');q.foot('#7f8762');q.lamp(w-.5);q.corn(h)}}
};
const SET=[/* a point on the front, height or 0 for the map's, then what stands from share a to share b of it, from the left */
  [168.4,-112.3,7.2,[[0,1,'duca_colt']]],[185.9,-114,4.3,[[0,1,'duca_galben']]],[198.8,-114.6,4.3,[[0,1,'duca_piersica']]],[212.2,-113.5,4.3,[[0,1,'duca_alb']]],
  [-76.4,-115.5,0,[[0,1,'enescu_rosu']]],[286.9,-84.6,0,[[0,.415,'duca_sala'],[.415,1,'duca_turn']]],[309.2,-73,4.4,[[0,1,'duca_verde']]],...CASE_SET];
export function pickDuca(B){for(const[x,z,h,P]of SET)for(const o of B){if(Math.hypot(o.x-x,o.z-z)>60||o.rings.length>1&&!o.r)continue;const e=o.r.findIndex((p,i)=>{const q=o.r[(i+1)%o.r.length];return Math.hypot((p[0]+q[0])/2-x,(p[1]+q[1])/2-z)<.4});if(e<0)continue;
  (o.fr=o.fr||[]).push(...P.map(p=>[e,...p]));o.k=o.k||'hon_'+P[P.length-1][2];if(h){o.h=h;o.top=o.b+h}break}}

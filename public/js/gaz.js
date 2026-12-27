import * as THREE from 'three';
import {col} from './util.js';
/* The national gas school (Colegiul Școala Națională de Gaz) on Strada Metanului, on the measured outline, after one press photograph (Monitorul de Mediaș,
   March 2023, looked at only): a long white front of four rows of windows between thin upright ribs, a wide window and a narrow one in every bay, red-brown rain
   pipes, blank brown ends, a brown roof with boarded gables and small three-cornered dormers, a black board with the name, flags, a railing along the street.
   The wings at the back are estimates. */
const A=[198.7,749.1],Z=[251.6,792.9];
export const GAZ_SIGNS=[['COLEGIUL ȘCOALA NAȚIONALĂ DE GAZ','#15171a','#e8e6df',18]];
export function settleGaz(B){const o=B.find(o=>Math.hypot(o.r[0][0]-257.6,o.r[0][1]-760.4)<1.2);if(!o)return;o.k='gaz';o.n=o.n||'Colegiul Școala Națională de Gaz';o.s=9;o.h=13.4}
export function gaz({b,S,C,B,W,sign}){const o=B.find(o=>o.k==='gaz');if(!o)return;o.b=326;o.top=o.b+o.h;/* level with the street in front */
  const PI=Math.PI,F=3.25,H=13.2,WA=col('#d8d8d4'),RIB=col('#c4c4bf'),FR=col('#e2e2de'),BR=col('#6f4a38'),PIPE=col('#74372a'),RF=col('#8a5040'),BD=col('#5a3a2a'),GL=C.glass,RED=col('#5e2422'),L=Math.hypot(Z[0]-A[0],Z[1]-A[1]),ry=Math.atan2(-(Z[1]-A[1]),Z[0]-A[0]);
  const rnd=(i,s)=>{const h=Math.sin(s*37.7+i*91.7)*4375.5;return h-Math.floor(h)};
  /* a body with a gabled roof: x along its long side, front at +z */
  const body=(x,z,r,len,dep,h,o2)=>{b.at(x,o.b,z,r);const d=dep/2,l=len/2;S(.2);b.box(0,-9,0,len,h+9,dep,WA);S(9);if(o2.ends)for(const s of[-1,1])b.box(s*l,-9,0,.16,h+9,dep+.1,BR);S(7);if(o2.ends)b.box(0,-2.5,d-.4,len-.1,2.9,.96,C.plinth);S(9);b.box(0,h-.1,0,len+.7,.26,dep+1.3,BD);
    const e=d+.75,k=l+.4,t=h+.16,R=o2.rise;S(3);b.poly([[-k,t,e],[k,t,e],[k,t+R,0],[-k,t+R,0]],RF);b.poly([[k,t,-e],[-k,t,-e],[-k,t+R,0],[k,t+R,0]],RF);S(9);b.poly([[k,t,e],[k,t,-e],[k,t+R,0]],BD);b.poly([[-k,t,-e],[-k,t,e],[-k,t+R,0]],BD);
    for(let i=0;i<(o2.dorm||0);i++)for(const s of[-1,1]){const X=(i+.5-o2.dorm/2)*len/o2.dorm,w=1.7,y=t+.05,q=1.75,zb=s*(e-e*q/R);S(9);const p=[[X-w,y,s*(e-.12)],[X+w,y,s*(e-.12)],[X,y+q,s*(e-.12)]];b.poly(s>0?p:[p[1],p[0],p[2]],BD);S(5);const g=[[X-.55,y+.25,s*(e-.08)],[X+.55,y+.25,s*(e-.08)],[X,y+.95,s*(e-.08)]];b.poly(s>0?g:[g[1],g[0],g[2]],GL);S(3);const u=[[X+w+.15,y-.1,s*e],[X,y+q,zb],[X,y+q+.1,s*e]],v=[[X-w-.15,y-.1,s*e],[X,y+q+.1,s*e],[X,y+q,zb]];b.poly(s>0?u:u.slice().reverse(),RF);b.poly(s>0?v:v.slice().reverse(),RF)}};
  /* the ground falls away behind the school: windows go on below, down to one metre over the snow */
  const p3=new THREE.Vector3(),low=(x,y)=>{p3.set(x,y,.5).applyMatrix4(b.M);return p3.y<W.h(p3.x,p3.z)+.9};
  const win=(x,y,z,w,h,i)=>{if(low(x,y))return;S(9);b.box(x,y-.08,z+.02,w+.2,h+.16,.08,FR);const r=rnd(i,3.1);S(r<.28?2.3:5);b.box(x,y,z+.035,w,h,.08,GL);if(r>.62&&r<.8){S(9);b.box(x-w*.3,y+.05,z+.05,w*.32,h-.1,.07,RED);b.box(x+w*.3,y+.05,z+.05,w*.32,h-.1,.07,RED)}S(9);if(w>1.2)for(const u of[-w/6,w/6])b.box(x+u,y,z+.07,.06,h,.06,FR);b.box(x,y+h*.7,z+.07,w,.06,.06,FR);S(5);b.box(x,y-.16,z+.12,w+.2,.05,.24,RIB)};
  /* the long house on the street */
  const cx=(A[0]+Z[0])/2,cz=(A[1]+Z[1])/2,n=[Math.sin(ry),Math.cos(ry)],D=10.05,N=15,B0=L/N;
  body(cx-n[0]*D/2,cz-n[1]*D/2,ry,L,D,H,{ends:1,rise:4.3,dorm:5});
  for(const s of[1,-1]){b.at(0,0,s*D/2,s>0?0:PI);for(let i=0;i<=N;i++){const x=-L/2+i*B0;if(i&&i<N){S(9);b.box(x,.4,.05,.22,H-.5,.24,RIB)}if(i%3===0&&i&&i<N){S(5);b.tube([x+.24,.1,.2],[x+.24,H-.1,.2],.06,.06,6,PIPE)}if(i===N)break;S(9);b.box(x+B0*.68,.4,.04,.16,H-.5,.18,RIB);
      for(let f=s>0?0:-2;f<4;f++){const mid=i===7&&s>0,y=f*F+(f?1.0:1.15);if(mid&&!f)continue;win(x+B0*.36,y,.02,2.15,1.75,i*7+f*31+(s<0?200:0));win(x+B0*.84,y,.02,.8,1.75,i*13+f*17+(s<0?300:0))}}
    if(s>0){const x=-L/2+7.5*B0;S(7);b.box(x,-2,1.1,6,2.1,2.4,C.stone);S(2.3);b.box(x,.12,.08,3.2,2.5,.12,GL);S(5);for(let k=0;k<=4;k++)b.box(x-1.6+k*.8,.12,.15,.08,2.5,.08,FR);b.box(x,2.62,.15,3.3,.1,.1,FR);S(9);b.box(x,2.78,.75,5.2,.16,1.3,BD);S(5);b.box(x,3.0,1.36,10.9,1.12,.14,col('#15171a'));for(const e of[-5.2,-2.6,2.6,5.2])b.box(x+e,3.5,.7,.06,.06,1.3,C.dark);sign('COLEGIUL ȘCOALA NAȚIONALĂ DE GAZ',x,3.56,1.45,.96);
      /* three flags on the wall */
      [['#1c3f94','#e8c21a','#b3261e'],['#1c3f94','#1c3f94','#1c3f94'],['#d8a020','#d8d8d4','#1f5a34']].forEach((c,k)=>{const X=x+6.6+k*1.15;S(5);b.tube([X,3.3,.1],[X,5.2,1.1],.03,.025,6,C.dark);S(9);c.forEach((q,j)=>{const u=.04+j*.27,w=.27,z=t=>1.02+.05*Math.sin(t*9),y=t=>5.12-t*.42,P=[[X+u,y(u)-1.05,z(u)-.05],[X+u+w,y(u+w)-1.05,z(u+w)-.05],[X+u+w,y(u+w),z(u+w)],[X+u,y(u),z(u)]];b.poly(P,col(q));b.poly(P.slice().reverse(),col(q))})})}
    b.pop()}
  b.pop();
  /* the link and the wings behind */
  const quad=(p,q,r,h,rise,m)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=Math.hypot(r[0]-q[0],r[1]-q[1]),a=Math.atan2(-(q[1]-p[1]),q[0]-p[0]);body((p[0]+r[0])/2,(p[1]+r[1])/2,a,l,d,h,{rise});for(const s of[1,-1]){b.at(0,0,s*d/2,s>0?0:PI);const n=Math.round((l-1.5)/3.4);for(let i=0;i<n;i++)for(let f=-2;f<m;f++)win((i+.5-n/2)*(l-1.5)/n,f*F+1.1,.02,1.9,1.7,i*7+f*31+l);b.pop()}b.pop()};
  quad([238,768.6],[249.9,754.3],[257.6,760.4],9.8,2.6,3);quad([247.4,751.1],[254.1,743],[278.7,764.3],9.9,2.7,0);
  {const p=[272,772.4],q=[247.4,751.1],r=[254.1,743];const l=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(-(p[1]-q[1]),p[0]-q[0]),d=Math.hypot(r[0]-q[0],r[1]-q[1]);b.at((p[0]+r[0])/2,o.b,(p[1]+r[1])/2,a);for(const s of[1,-1]){b.at(0,0,s*d/2,s>0?0:PI);for(let i=0;i<8;i++)for(let f=-2;f<3;f++){const x=(i+.5-4)*4;if(s>0&&x<-3.5)continue;if(s<0&&x<-3.5)continue;win(x,f*F+1.1,.02,1.9,1.7,i*11+f*23+s)}b.pop()}b.pop()}
  quad([269.2,755.5],[290.3,729.6],[299.7,737.4],8.6,3.0,2);
  /* the railing on its low wall, with a gate in front of the door */
  {const P=(u,v)=>[cx+Math.cos(ry)*u+n[0]*v,cz-Math.sin(ry)*u+n[1]*v],V=10.6;for(const[u0,u1]of[[-L/2+4,-3],[3,L/2-1]]){const m=Math.round((u1-u0)/2.6);for(let i=0;i<m;i++){const a=u0+(u1-u0)*i/m,c=u0+(u1-u0)*(i+1)/m,p=P((a+c)/2,V);if(W.near(p[0],p[1],e=>1)?.d<2.2)continue;const y=Math.min(W.h(...P(a,V)),W.h(...P(c,V))),w=c-a;b.at(p[0],y,p[1],ry);S(7);b.box(0,-.6,0,w,1.05,.28,C.stone);b.box(-w/2,-.6,0,.3,1.9,.32,C.stone);S(5);for(const h of[.6,1.15])b.box(0,h,0,w,.035,.035,C.dark);for(let k=0;k<9;k++)b.box(-w/2+(k+.5)*w/9,.45,0,.022,.85,.022,C.dark);b.pop();const s=P(a,V),t=P(c,V);W.col.addSeg(s[0],s[1],t[0],t[1],0,1)}}}
}

import * as THREE from 'three';
import {col} from './util.js';
import {aged} from './square.js';
/* The municipal hospital on Strada Cloșca, on the measured outlines, after two aerial photographs in the local press (looked at only: Nova TV Mediaș,
   26 June 2023, and Monitorul de Mediaș, 13 October 2026): the long ward block with its top floor clad in red-brown, the higher stair tower, the block behind it,
   the three-storey pair joined by a corridor, the gate lodge. The sides turned away from the camera repeat the ones that show. */
const near=(B,x,z)=>B.find(o=>Math.hypot(o.r[0][0]-x,o.r[0][1]-z)<1.2);
const LODGE=[417.9,27.3,Math.atan2(2,-13)+Math.PI];
export const SPITAL_SIGNS=[['COPII','','#a8322a',3.4],['APOTECA','','#7c2a24',5],['POLICLINICA','','#2a2622',10.5],['ADULȚI','','#2a2622',4.6]];
export function settleSpital(B){for(const[x,z,k,h]of[[482.1,168.5,'spital_a',18.6],[459.4,105.4,'spital_b',10.4],[422.4,19.4,'spital_p',3.1],[445.3,95.2,'spital_c',3.9]]){const o=near(B,x,z)||(k==='spital_p'?B.find(o=>Math.hypot(o.x-419,o.z-28)<3):null);if(!o)continue;o.k=k;o.s=9;o.h=h;o.top=o.b+h}/* the small outline before the polyclinic is its canopy, drawn with the facade */{const c=B.find(o=>Math.hypot(o.x-419.7,o.z-109.9)<3.5&&o.s!==9);if(c){c.k='pol_cop';c.s=9;c.fx=1;c.r=[[428,100],[429,100],[429,101],[428,101]];c.rings=[c.r];c.rv=[];c.rt=[];c.gb=[]}}
  const e=near(B,1094.9,-525);if(e)e.n='Centrul Multifuncțional Educațional';
  /* the outlines follow the walls as they are drawn */
  const ring=(k,r)=>{const o=B.find(o=>o.k===k);if(o){o.r=r;o.rings=[r];o.rv=[];o.rt=[];o.gb=[]}};
  ring('spital_b',[[421.6,80.7],[434.3,79.8],[436,102.4],[459.3,100.6],[457.4,78.2],[470.3,77.2],[473.4,120.2],[460.6,121.2],[459.9,109.8],[437,111.6],[437.8,124.6],[424.9,125.5]]);
  {const a=LODGE[2],c=Math.cos(a),s=Math.sin(a);ring('spital_p',[[-3.25,-6.45],[3.25,-6.45],[3.25,6.45],[-3.25,6.45]].map(([x,z])=>[LODGE[0]+c*x+s*z,LODGE[1]-s*x+c*z]))}}
export function spital(ctx){
  const{b,S,C,B,W,sign}=ctx,by=k=>B.find(o=>o.k===k),PI=Math.PI,GL=C.glass,WH=col('#d9d8d3'),ROOF=col('#a8604e'),CLAD=col('#7f4a3d'),EAVE=col('#cfc8ba');
  const F=3.1;
  /* a block from its four corners: x along the first side */
  const block=(P,o)=>{const[p,q,r]=P,L=Math.hypot(q[0]-p[0],q[1]-p[1]),D=Math.hypot(r[0]-q[0],r[1]-q[1]);return{x:(p[0]+r[0])/2,z:(p[1]+r[1])/2,ry:Math.atan2(-(q[1]-p[1]),q[0]-p[0]),L,D,...o}};
  const inside=(k,x,z,m)=>{const c=Math.cos(k.ry),s=Math.sin(k.ry),X=x-k.x,Z=z-k.z;return Math.abs(X*c-Z*s)<k.L/2+m&&Math.abs(X*s+Z*c)<k.D/2+m};
  const rnd=(i,s)=>{const h=Math.sin(s*37.7+i*91.7)*4375.5;return h-Math.floor(h)};
  const draw=(k,all,y0)=>{const{L,D,n}=k,H=n*F+.5,low=k.clad?H-F-.1:H,WA=col(k.c);b.at(k.x,y0,k.z,k.ry);
    S(.2);b.box(0,-2,0,L,low+2,D,WA);S(7);b.box(0,-2,0,L+.12,2.45,D+.12,C.plinth);if(k.clad){S(9);b.box(0,low,0,L+.5,H-low,D+.5,CLAD)}
    S(9);b.box(0,H-.12,0,L+.9,.24,D+.9,EAVE);
    /* the hipped roof with small three-cornered dormers */
    const hz=D/2+.55,hx=L/2+.55,rise=k.rise||D*.24;S(3);if(hx>hz)b.taper([[H+.1,hx,hz],[H+.1+rise,Math.max(.1,hx-hz*1.05),.06]],ROOF);else b.taper([[H+.1,hx,hz],[H+.1+rise,.06,Math.max(.1,hz-hx*1.05)]],ROOF);
    if(k.dorm&&hx>hz)for(const s of[-1,1])for(let i=0;i<k.dorm;i++){const x=(i+.5-k.dorm/2)*(L-D)/k.dorm,z=hz*.62*s,y=H+.1+rise*.38,w=1.05,t=1.05,zb=z-s*hz*.36;const a=[x-w,y-.12,z],c=[x+w,y-.12,z],e=[x,y+t,z],f=[x,y+t,zb];S(9);b.poly(s>0?[a,c,e]:[c,a,e],col('#4a3a34'));S(3);const W1=[c,f,e],W2=[a,e,f];const c2=[x+w+.12,y-.2,z+s*.12],a2=[x-w-.12,y-.2,z+s*.12],e2=[x,y+t+.1,z+s*.12];b.poly(s>0?[c2,f,e2]:[c2,e2,f],ROOF);b.poly(s>0?[a2,e2,f]:[a2,f,e2],ROOF)}
    /* the windows, left out where another block stands against the wall */
    for(let sd=0;sd<4;sd++){if(k.no?.includes(sd))continue;const W=sd%2?D:L,dep=(sd%2?L:D)/2,ry=[0,PI/2,PI,-PI/2][sd],cs=Math.cos(k.ry+ry),sn=Math.sin(k.ry+ry),end=sd%2&&k.end,m=end||Math.max(1,Math.round((W-1.6)/k.step));b.at(0,0,0,ry);
      for(let f=0;f<n;f++){const y=f*F+1.45,top=k.clad&&f===n-1,z=dep+(top?.25:0);for(let i=0;i<m;i++){const x=end?(i+.5-m/2)*(m>1?W/m:0):(i+.5-m/2)*(W-1.6)/m,wx=k.x+cs*x+sn*(z+.6),wz=k.z-sn*x+cs*(z+.6);if(!f&&k.dw&&Math.hypot(wx-k.x-Math.cos(k.ry)*k.dw[0]-Math.sin(k.ry)*k.dw[1],wz-k.z+Math.sin(k.ry)*k.dw[0]-Math.cos(k.ry)*k.dw[1])<k.dw[2])continue;if(all.some(o=>o!==k&&y<o.n*F+.4&&inside(o,wx,wz,.3)))continue;
          const w=k.ww||1.7,h=1.5,r=rnd(i+f*61,sd*5.3+L);S(9);b.box(x,y-.1,z+.02,w+.2,h+.2,.08,WH);S(r<.3?2.3:5);b.box(x,y,z+.035,w,h,.09,GL);S(9);for(const u of w>2?[-w/6,w/6]:[0])b.box(x+u,y,z+.06,.07,h,.07,WH);b.box(x,y+h*.68,z+.06,w,.06,.07,WH);S(5);b.box(x,y-.2,z+.12,w+.24,.06,.24,EAVE)}}
      if(k.belt&&sd%2===0){S(9);for(let f=1;f<n;f++)b.box(0,f*F+.72,dep+.03,W,.34,.07,aged(k.belt))}
      b.pop()}
    k.x2?.(H);b.pop()};
  const door=(x,z,ry,w,y=0,bare)=>{b.at(x,y,z,ry);S(7);b.box(0,-1.2,1.1,w+1.6,1.3,2.4,C.stone);S(2.3);b.box(0,.1,.06,w,2.5,.12,GL);S(5);for(let i=0;i<=3;i++)b.box((i/3-.5)*w,.1,.13,.08,2.5,.08,WH);if(!bare)b.box(0,2.95,1.1,w+1.8,.16,2.5,col('#4a4c50'));if(!bare)for(const s of[-1,1]){b.box(s*(w/2+.7),.1,2.1,.1,2.9,.1,C.dark);const p=new THREE.Vector3(s*(w/2+.7),0,2.1).applyMatrix4(b.M);W.col.addPost(p.x,p.z,.12)}b.pop()};
  const A=by('spital_a'),H=by('spital_b'),lodge=by('spital_p'),low=by('spital_c');
  /* the low hall in the court, under a flat felt roof */
  if(low){b.at(449.8,low.b,85.5,Math.atan2(.95,19)*-1+PI/2);S(.2);b.box(0,-1.5,0,18.9,5.3,9.8,col('#c9c2ae'));S(7);b.box(0,-1.5,0,19,1.9,9.9,C.plinth);S(9);b.box(0,3.8,0,19.3,.3,10.2,col('#77756f'));S(3);b.box(0,4.05,0,18.7,.1,9.6,col('#3c3c3e'));for(const s of[-1,1]){b.at(0,0,s*4.9,s>0?0:PI);for(const x of[-7,-3.5,0,3.5,7]){S(9);b.box(x,1.5,.02,1.8,1.2,.08,WH);S(5);b.box(x,1.6,.04,1.6,1,.08,GL)}b.pop()}b.pop()}
  if(A){const c='#d3cfc6',all=[block([[481.4,78.4],[486.8,146.6],[501.8,145.3],[496.2,77.2]],{n:6,c,clad:1,step:2.9,ww:1.8,end:1,dorm:4,dw:[-34.1,2,2.3],x2:()=>door(-34.1,2,-PI/2,2.4)}),
      block([[478.9,132.4],[480.1,143.8],[502.3,142],[501.3,130.6]],{n:7,c,clad:1,step:3.2,ww:1.5,rise:3}),block([[459.1,123.8],[462.9,170.1],[482.1,168.5],[478.1,122.2]],{n:5,c,clad:1,step:3,ww:1.8,dorm:3})];
    for(const k of all)draw(k,all,A.b)}
  /* the polyclinic, the wing along Strada Cloșca (photographs of January 2017 and July 2025): a cream frame filled with ochre panels, a row of upright fins, the canopy on blue posts, the bare south gable with the name */
  const poli=h=>{const OC=aged('#d3a04e'),CR=aged('#e0d3ac'),BL=col('#2f5f9e'),n=20,L=44.6,s=L/n,z=6.46;
    S(9);for(let f=0;f<3;f++){const y=f*F;b.box(0,y+.75,z+.02,L,.85,.1,OC);b.box(0,y+.62,z+.07,L,.16,.16,CR);b.box(0,y+1.55,z+.07,L,.12,.14,CR);b.box(0,y+3.0,z+.07,L,.3,.16,CR)}b.box(0,h-.95,z+.05,L,.85,.16,CR);
    for(let i=0;i<=n;i++)b.box(-L/2+i*s,.6,z+.1,i%4?.1:.3,h-.9,.2,CR);
    for(let i=0;i<n;i++)for(let f=0;f<3;f++){const x=-L/2+(i+.5)*s,y=f*F+1.7,fin=f===1&&i>1&&i<7,dr=!f&&(i===12||i===13);if(dr)continue;if(fin){S(9);for(let q=0;q<5;q++)b.box(x-s/2+(q+.5)*s/5,y-.9,z+.18,.12,2.2,.3,CR);S(5);b.box(x,y,z+.03,s-.2,1.25,.06,GL);continue}
      S(rnd(i+f*31,4.4)<.3?2.3:5);b.box(x,y,z+.03,s-.2,1.25,.06,GL);S(9);b.box(x+(i%2?.18:-.18),y,z+.08,.06,1.25,.06,WH);b.box(x,y+1.18,z+.08,s-.2,.07,.06,WH);if(!f&&i>14&&i<18)b.box(x,y+.05,z+.1,1.3,.7,.04,WH);if(rnd(i*3+f,9.1)<.12)b.box(x+.5,y-.75,z+.32,.8,.55,.35,WH)}
    door(6.7,z,0,3.6,0,1);S(9);b.box(6.7,3.0,z+1.6,8.2,.42,3.0,CR);S(5);for(const x of[2.9,5.4,8,10.5]){b.box(x,-1,z+2.9,.12,4,.12,BL);const p=new THREE.Vector3(x,0,z+2.9).applyMatrix4(b.M);W.col.addPost(p.x,p.z,.12)}sign('ADULȚI',6.7,3.21,z+3.12,.42);
    sign('POLICLINICA',2,h-.52,z+.27,1.15);S(9);b.box(16.7,2.95,z+.22,3.2,.75,.08,WH);sign('APOTECA',16.7,3.32,z+.28,.62);
    b.at(L/2+.2,0,0,PI/2);S(.2);b.box(0,0,.1,12.7,h-.15,.14,col('#c9c7c0'));sign('POLICLINICA',0,h-3.1,.2,1.35);b.pop()};
  if(H){const c='#cdc5ad',all=[block([[457.4,78.2],[460.6,121.2],[473.4,120.2],[470.3,77.2]],{n:3,c,step:2.9,ww:1.8,dorm:4,dw:[-21.55,-2.4,2],x2:()=>{b.at(-21.55,0,0,-PI/2);sign('COPII',.6,4.0,.2,.62);b.pop();door(-21.55,-2.4,-PI/2,1.9)}}),
      block([[421.6,80.7],[424.9,125.5],[437.8,124.6],[434.3,79.8]],{n:3,c,step:3.6,ww:2.7,dorm:4,no:[0,1],up:.85,x2:poli}),
      block([[436.4,102.4],[437.1,111.6],[460,109.8],[459.3,100.6]].map(p=>p),{n:3,c,step:3,ww:2.2,rise:1.8})];
    /* the corridor's first side is its short one */all[2].end=0;for(const k of all)draw(k,all,H.b+(k.up||0));
    /* the lift shaft beside the children's ward */b.at(456.4,H.b,86.5,-Math.atan2(43,3.2));S(9);b.box(0,-1.5,0,2.6,12.6,2.2,col('#bdb8ab'));S(5);b.box(0,11.1,0,2.8,.2,2.4,C.dark);{const q=[[-1.3,-1.1],[1.3,-1.1],[1.3,1.1],[-1.3,1.1]].map(([x,z])=>new THREE.Vector3(x,0,z).applyMatrix4(b.M));q.forEach((p,i)=>W.col.addSeg(p.x,p.z,q[(i+1)%4].x,q[(i+1)%4].z))}b.pop()}
  /* the porch tower of the former aviation school: brown, a white balcony on brackets, three slits under a small slate roof */
  {const o=B.find(o=>/^hon_aviatie/.test(o.k||''));if(o){const L=[1092.1,-458.2],R=[1120.1,-469.6],w=Math.hypot(R[0]-L[0],R[1]-L[1]),h=o.h,BR=col('#75664f'),SL=col('#55534f'),DK=col('#2c2f34');
    /* four hipped roofs of dark tiles that run into each other: one over each wing, one over the long side */
    for(const P of[[[1083.3,-455.6],[1120.1,-469.6],[1115.1,-481.9],[1078.3,-467.9]],[[1057.8,-509.8],[1094.9,-525],[1099.8,-513],[1062.7,-497.8]],[[1070.8,-490.2],[1107,-508],[1114.3,-490.1],[1077.9,-472.6]],[[1083.3,-455.6],[1061,-510.2],[1074,-515.6],[1096.3,-461]]]){const k=block(P),hx=k.L/2+.7,hz=k.D/2+.7;b.at(k.x,o.b,k.z,k.ry);S(9);b.box(0,h-.05,0,hx*2,.3,hz*2,DK);S(3);b.taper([[h+.25,hx,hz],[h+.25+hz*.62,Math.max(.1,hx-hz),.06]],SL);b.pop()}
    b.at(L[0],o.b,L[1],Math.atan2((L[1]-R[1])/w,-(L[0]-R[0])/w));b.at(13.5,0,0);
    S(9);b.box(0,4.2,.45,4.6,h-1.7,.9,BR);b.box(0,h+2.45,.45,5.1,.16,1.5,EAVE);S(3);b.taper([[h+2.6,2.95,1.7],[h+4.1,.1,.06]],SL);
    S(9);b.box(0,4.9,.93,1.95,2.75,.08,WH);for(let i=0;i<5;i++)b.box(-.84+i*.42,7.65,.94,.26,.24,.08,WH);S(5);b.box(0,5.0,.96,1.45,2.4,.08,GL);S(4);for(const x of[-.72,0,.72])b.box(x,5.0,1.0,.07,2.4,.06,DK);b.box(0,6.6,1.0,1.45,.07,.06,DK);
    S(9);b.box(0,8.55,.93,2.3,.1,.14,WH);for(const x of[-.7,0,.7]){S(5);b.box(x,8.7,.91,.34,1.25,.06,DK);b.box(x,8.7,.93,.05,1.25,.06,WH)}
    S(9);b.box(0,3.95,1.35,4.9,.3,1.9,WH);b.box(0,5.05,2.2,5,.14,.24,WH);for(let i=0;i<15;i++)b.box(-2.3+i*4.6/14,4.25,2.2,i%7?.13:.4,.82,.18,WH);for(const s of[-1,1]){b.box(s*2.38,5.05,1.4,.24,.14,1.7,WH);for(let i=0;i<4;i++)b.box(s*2.38,4.25,1.0+i*.36,.18,.82,.13,WH);b.box(s*1.95,3.3,.75,.4,.65,1.3,WH);b.box(s*1.95,2.75,.45,.4,.6,.75,WH)}
    S(9);b.box(0,.2,.1,2.7,3.5,.16,WH);S(2.3);b.box(0,.35,.14,2.2,3.1,.14,GL);S(5);for(const x of[-1.1,-.4,.4,1.1])b.box(x,.35,.24,.09,3.1,.07,DK);for(const y of[.35,2.5,3.4])b.box(0,y,.24,2.2,.09,.07,DK);S(5);b.box(2.0,1.7,.1,.95,.75,.06,C.gold);
    S(7);for(let k=0;k<3;k++)b.box(0,-1.4,1+(2-k)*.2,4.6+(2-k)*.7,1.2+k*.16,2+(2-k)*.4,C.stone);b.pop();b.pop()}}
  /* the gate lodge: cream walls, a broken roof with a boarded gable at each end */
  if(lodge){const TR=col('#7a4a38'),CR=aged('#dccfae'),RF=col('#9c5a48');b.at(LODGE[0],lodge.b,LODGE[1],LODGE[2]);const w=3.2,d=6.4;S(.2);b.box(0,-1.5,0,w*2,4.6,d*2,CR);S(7);b.box(0,-1.5,0,w*2+.12,2,d*2+.12,C.plinth);
    const pr=[[w+.55,2.95],[w*.62,5.1],[0,6.2]];for(const s of[-1,1]){S(3);for(let i=0;i<2;i++){const[a,c]=[pr[i],pr[i+1]],p=[[s*a[0],a[1],d+.5],[s*a[0],a[1],-d-.5],[s*c[0],c[1],-d-.5],[s*c[0],c[1],d+.5]];b.poly(s>0?p:p.slice().reverse(),RF)}
      b.at(0,0,s*d,s>0?0:PI);S(9);b.poly([[-w,3.1,.02],[w,3.1,.02],[w*.62,5.0,.02],[0,6.05,.02],[-w*.62,5.0,.02]],aged('#c9a98c'));S(4);for(const x of[-1.9,0,1.9])b.box(x,3.1,.06,.14,x?1.7:2.7,.1,TR);b.box(0,3.05,.06,w*2,.18,.1,TR);S(9);b.box(0,1,.03,1.5,1.5,.1,TR);S(2.3);b.box(0,1.08,.05,1.34,1.34,.1,GL);b.pop();
      b.at(s*w,0,0,s*PI/2);for(const x of[-4.4,-1.6,1.6,4.4]){S(9);b.box(x,1,.03,1.5,1.5,.1,TR);S(2.3);b.box(x,1.08,.05,1.34,1.34,.1,GL);S(4);b.box(x,1.08,.12,.07,1.34,.06,TR)}b.pop()}b.pop()}
}

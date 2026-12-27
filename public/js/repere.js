import {col} from './util.js';
import {fronts,aged} from './square.js';
/* The Gaz Metan stadium and the house of Hermann Oberth, on their measured outlines, after photographs on Wikimedia Commons (looked at only:
   "Gaz metan stadion", "Stadionul Gaz Metan Medias", "Hermann Oberth Museum Medias"). The rows of the smaller stands are an estimate. */
const near=(B,x,z)=>B.find(o=>Math.hypot(o.r[0][0]-x,o.r[0][1]-z)<1.2);
const ring=(o,r)=>{o.r=r;o.rings=[r];o.rv=[];o.rt=[];o.gb=[]};
export function settleRepere(B){
  const v=near(B,97.3,-1003),e=near(B,189.2,-1029.5),n=near(B,110.4,-1040.2),h=near(B,-345.8,628.1);
  if(v){v.k='trib_v';v.s=9;v.h=6.4;ring(v,[[97.3,-1003],[94.0,-893.8],[76.8,-893.8],[79.1,-1002.9]])}
  if(e){e.k='trib_e';e.s=9;e.h=3.4}if(n){n.k='trib_n';n.s=9;n.h=3}
  if(h){h.k='oberth';h.s=9;h.h=4}
  for(const o of[v,e,n,h])if(o)o.top=o.b+o.h}
const FONT={M:['10001','11011','10101','10101','10001','10001','10001'],E:['11111','10000','10000','11110','10000','10000','11111'],D:['11110','10001','10001','10001','10001','10001','11110'],I:['111','010','010','010','010','010','111'],A:['01110','10001','10001','11111','10001','10001','10001'],S:['01111','10000','10000','01110','00001','00001','11110']};
export function repere(ctx){
  const{b,S,C,B,W,ring:arch,arc}=ctx,by=k=>B.find(o=>o.k===k),GL=C.glass,BL=aged('#2f6fae'),YE=aged('#d9b935'),CO=col('#a9a8a2'),WH=col('#c9c8c2'),PI=Math.PI;
  /* one polygon in metres of the map, turned so that it shows its face towards w */
  const face=(P,w,c)=>{let nx=0,ny=0,nz=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];nx+=(p[1]-q[1])*(p[2]+q[2]);ny+=(p[2]-q[2])*(p[0]+q[0]);nz+=(p[0]-q[0])*(p[1]+q[1])}b.poly(nx*w[0]+ny*w[1]+nz*w[2]<0?P.slice().reverse():P,c)};
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  /* rows of seats between the line at the pitch I and the line at the back O */
  const stand=(I,O,rows,y0,y1,paint,wall=1.1)=>{const n=I.length-1,D=(y1-y0-wall)/rows;for(let i=0;i<n;i++){const L=Math.hypot(I[i+1][0]-I[i][0],I[i+1][1]-I[i][1]),m=mix(I[i],I[i+1],.5),mo=mix(O[i],O[i+1],.5),l=Math.hypot(m[0]-mo[0],m[1]-mo[1]),f=[(m[0]-mo[0])/l,0,(m[1]-mo[1])/l];
      const P=(u,t)=>mix(mix(I[i],I[i+1],u),mix(O[i],O[i+1],u),t);const up=[0,1,0],back=[-f[0],0,-f[2]];
      const v=(u,t,y)=>{const p=P(u,t);return[p[0],y,p[1]]};
      S(9);face([v(0,0,y0-1.5),v(1,0,y0-1.5),v(1,0,y0+wall),v(0,0,y0+wall)],f,paint?BL:CO);face([v(0,1,y0-2.5),v(1,1,y0-2.5),v(1,1,y1+.9),v(0,1,y1+.9)],back,CO);face([v(0,1,y1),v(1,1,y1),v(1,1,y1+.9),v(0,1,y1+.9)].map(p=>[p[0]+f[0]*.15,p[1],p[2]+f[2]*.15]),f,CO);
      for(let r=0;r<rows;r++){const t0=r/rows,t1=(r+1)/rows,y=y0+wall+r*D;S(7);face([v(0,t0,y),v(1,t0,y),v(1,t1,y),v(0,t1,y)],up,CO);
        S(9);if(!paint){face([v(0,t1,y),v(1,t1,y),v(1,t1,y+D),v(0,t1,y+D)],f,CO);continue}
        /* seats: runs of one colour, cell by cell */
        const N=Math.round(L/.6);let a=0,c=paint(0,r,N);for(let k=1;k<=N;k++){const q=k<N?paint(k,r,N):null;if(q!==c){if(c)face([v(a/N,t1-.35/rows,y),v(k/N,t1-.35/rows,y),v(k/N,t1-.22/rows,y+D+.14),v(a/N,t1-.22/rows,y+D+.14)],f,c);S(7);face([v(a/N,t1,y),v(k/N,t1,y),v(k/N,t1,y+D),v(a/N,t1,y+D)],f,c===YE?YE:CO);S(9);a=k;c=q}}}
    }
    for(const[i,s]of[[0,-1],[n,1]]){const p=I[i],q=O[i],d=[(I[n][0]-I[0][0])*s,0,(I[n][1]-I[0][1])*s];S(9);const pts=[[p[0],y0-1.5,p[1]],[q[0],y0-2.5,q[1]],[q[0],y1+.9,q[1]],[p[0],y0+wall,p[1]]];face(pts,d,paint?YE:CO)}};
  /* the main stand, seen from the pitch with north on the right: the name in yellow seats, yellow steps, the covered box in the middle */
  {const o=by('trib_v');if(o){const I=[o.r[1],o.r[0]],O=[o.r[2],o.r[3]],y0=Math.min(W.h(...I[0]),W.h(...I[1]))-.1,rows=14,T='MEDIAS',px=[];{let x=0;for(const c of T){const g=FONT[c];px.push([x,g]);x+=g[0].length+1}px.w=x-1}
    const PIX=2;stand(I,O,rows,y0,y0+6.3,(k,r,N)=>{const m=k-N/2;if(Math.abs(m)<13&&r>5)return null;for(const s of[-.31,-.155,.155,.31])if(Math.abs(m-s*N)<1.1)return YE;const x=Math.floor((m-15)/PIX),y=6-Math.floor(r/2);if(x>=0&&x<px.w)for(const[a,g]of px)if(x>=a&&x<a+g[0].length&&g[y]?.[x-a]==='1')return YE;return BL});
    const m=mix(I[0],I[1],.5),q=mix(O[0],O[1],.5),fx=m[0]-q[0],fz=m[1]-q[1],l=Math.hypot(fx,fz);b.at((m[0]+q[0])/2,y0,(m[1]+q[1])/2,Math.atan2(fx/l,fz/l));
    S(9);b.box(0,3.2,-3.6,15.4,3.6,10,WH);S(2.3);for(const x of[-5.7,5.7])b.box(x,4.0,1.45,3.4,2.0,.08,GL);S(9);b.box(0,3.3,1.5,7.6,2.9,.12,col('#33363a'));for(let i=0;i<4;i++){S(9);for(let j=0;j<11;j++)b.box(-3.4+j*.68,3.25+i*.42,2.4-i*.55,.5,.5,.12,BL)}
    b.poly([[-8.4,7.0,4.6],[8.4,7.0,4.6],[8.4,7.5,4.6],[-8.4,7.5,4.6]],YE);b.box(0,7.0,-2,16.8,.5,13.2,YE);S(5);for(const x of[-8,-3.9,3.9,8])b.box(x,1.6,4.2,.18,5.5,.18,YE);for(let i=0;i<=12;i++)b.box(-7.8+i*1.3,7.5,-7.6,.05,.9,.05,YE);b.box(0,8.35,-7.6,15.8,.06,.06,YE);
    /* the rail behind the last row, the tunnel to the changing rooms */
    for(const s of[-1,1]){b.box(s*31,8.0,-l/2+.3,45,.06,.06,YE);for(let i=0;i<16;i++)b.box(s*(9+i*3),7.0,-l/2+.3,.06,1.05,.06,YE)}S(9);b.box(0,-.4,l/2+.5,4.2,2.6,1.6,YE);S(4);b.box(0,-.4,l/2+1.32,3.2,2.2,.06,C.dark);b.pop()}}
  for(const[k,I,O,h]of[['trib_e',[8,7,6],[2,3,4],3.4],['trib_n',[8,7,6,5,4],[9,0,'a','b',1],3]]){const o=by(k);if(!o)continue;const g=o.r,pt=i=>i==='a'?mix(g[0],g[1],.36):i==='b'?mix(g[0],g[1],.68):g[i],A=I.map(pt),Q=O.map(pt),y0=Math.min(...A.map(p=>W.h(...p)))-.1;stand(A,Q,8,y0,y0+h,null,.7)}

  /* ---- Hermann Oberth's house: the gable to the street, a rocket on blue feet in front of it ---- */
  {const o=by('oberth');if(o){const L=o.r[7],R=o.r[6],w=Math.hypot(R[0]-L[0],R[1]-L[1]);let nx=(L[1]-R[1])/w,nz=-(L[0]-R[0])/w;const cx=(L[0]+R[0])/2,cz=(L[1]+R[1])/2;let l=L,r=R;if((o.x-cx)*nx+(o.z-cz)*nz>0){nx=-nx;nz=-nz;l=R;r=L}
    const D=17,WA=aged('#c4bfb2'),TR=aged('#d8d4c8'),RF=col('#7d4a3a'),FR=col('#4a2f26'),y=o.b;b.at(cx,y,cz,Math.atan2(nx,nz));
    const hw=w/2,pr=[[hw,4],[hw*.8,7.3],[0,10.6]];S(.2);b.poly([[-hw,-2,0],[hw,-2,0],[hw,4,0],[hw*.8,7.3,0],[0,10.6,0],[-hw*.8,7.3,0],[-hw,4,0]],WA);b.poly([[hw,-2,-D],[-hw,-2,-D],[-hw,4,-D],[-hw*.8,7.3,-D],[0,10.6,-D],[hw*.8,7.3,-D],[hw,4,-D]],WA);
    S(.2);b.box(0,-2,-D/2,w-.02,6,D-.04,WA);S(7);b.box(0,-2,-D/2,w+.16,2.5,D+.16,C.plinth);
    S(3);for(const s of[-1,1])for(let i=0;i<2;i++){const[a,c]=[pr[i],pr[i+1]],e=i?0:.35,p=[[s*(a[0]+e),a[1]-e*1.6+.1,.3],[s*(a[0]+e),a[1]-e*1.6+.1,-D-.3],[s*c[0],c[1]+.1,-D-.3],[s*c[0],c[1]+.1,.3]];b.poly(s>0?p:p.slice().reverse(),RF)}
    S(9);for(const s of[-1,1])for(let i=0;i<2;i++){const[a,c]=[pr[i],pr[i+1]],p=[[s*a[0],a[1]-.25,.1],[s*a[0]+s*.12,a[1]+.05,.1],[s*c[0]+s*.12*(1-i),c[1]+.12,.1],[s*c[0],c[1]-.25,.1]];b.poly(s>0?p:p.slice().reverse(),TR)}
    const win=(x,y0,ww,hh,ped)=>{S(9);b.box(x,y0-.12,.03,ww+.34,hh+.26,.1,TR);S(2.2);b.box(x,y0,.05,ww,hh,.1,GL);S(4);for(const u of[-ww/2,0,ww/2])b.box(x+u,y0,.12,.08,hh,.07,FR);for(const v of[0,hh*.66,hh-.07])b.box(x,y0+v,.12,ww+.06,.07,.07,FR);if(ped){S(9);b.poly([[x-ww/2-.25,y0+hh+.2,.12],[x+ww/2+.25,y0+hh+.2,.12],[x,y0+hh+.62,.12]],TR)}};
    win(-hw*.55,1.25,1.25,1.75,1);win(.2,1.25,1.25,1.75,1);win(-hw*.52,5.0,1.0,1.45);win(0,5.0,1.0,1.45);win(hw*.5,5.0,1.0,1.45);S(2.1);b.ball(0,8.6,.02,.2,.3,.05,GL,12,8);S(5);b.box(-hw+.75,1.6,.08,.8,.75,.05,col('#2b4f8c'));
    for(const s of[-1,1])for(let i=0;i<4;i++){b.at(s*hw,0,-2.6-i*4,s*PI/2);win(0,1.25,1.1,1.6);b.pop()}
    /* a low railing on the street, in place of a high wall */
    {const Z=7.2;for(let i=0;i<=5;i++){const x=-hw-1+i*(w+2)/5,g=W.h(cx+Math.cos(Math.atan2(nx,nz))*x+nx*Z,cz-Math.sin(Math.atan2(nx,nz))*x+nz*Z)-y;S(7);b.box(x,g-.4,Z,.26,1.75,.26,WH);if(i<5){const X=x+(w+2)/10;S(7);b.box(X,g-.5,Z,(w+2)/5,.8,.2,CO);S(5);b.box(X,g+1.1,Z,(w+2)/5,.05,.05,C.dark);for(let j=0;j<14;j++)b.box(x+.13+(j+.5)*(w+2)/5/14,g+.3,Z,.03,.95,.03,C.dark)}}}
    /* the rocket: about eleven metres, its nose up to the left */
    const gy=W.h(cx+nx*4.2,cz+nz*4.2)-y,SV=col('#9aa0a6'),BU=aged('#2f6fb4');b.at(1.4,gy,4.2);S(9);b.box(-.9,-.4,0,1.5,2.3,1.1,BU);b.box(2.2,-.4,0,1.5,1.2,1.1,BU);b.at(0,2.05,0,0,0,PI/2-.42);S(5);b.lathe([[.3,-5.2],[.34,-5.0],[.34,-1.2],[.27,-.9],[.27,3.6],[.2,5.0],[.03,6.2]],14,SV);for(let k=0;k<4;k++){b.at(0,0,0,k*PI/2+PI/4);for(const[y0,y1,s]of[[-5,-3.4,1.15],[-.9,.7,.75],[3.2,3.9,.45]]){const q=[[.25,y0,0],[s,y0+.1,0],[s,y0+(y1-y0)*.4,0],[.25,y1,0]];b.poly(q,SV);b.poly(q.slice().reverse(),SV)}b.pop()}b.pop();b.pop();
    {const c=Math.atan2(nx,nz),P=(x,z,r)=>W.col.addPost(cx+Math.cos(c)*x+nx*z,cz-Math.sin(c)*x+nz*z,r);for(const x of[.4,1.8,3.4,4.6,5.8])P(x,4.2,.8);for(let x=-hw-1;x<=hw+1.01;x+=.45)P(x,7.2,.28)}
    b.pop()}}

  /* ---- the fountain in Piața Enescu: a white bowl on a foot in a low basin, dry in winter ---- */
  {const x=-68.5,z=-107.5,g=W.h(x,z);b.at(x,g,z);const F=col('#b9c4c8'),IN=aged('#5fa8c4');S(9);b.lathe([[2.75,-.6],[2.75,.42],[2.45,.42],[2.4,.27],[0,.25]],28,F,false);b.lathe([[.42,.1],[.3,.35],[.24,.95],[1.05,1.25],[1.12,1.36],[1.0,1.33],[.2,1.2],[.16,1.75],[.5,1.9],[.54,1.97],[.05,1.9]],20,IN,false);b.pop();W.col.addPost(x,z,2.75)}

  /* ---- the covered timber gallery on the town side of the wall by the Forkesch Gate ("Ansamblul Fortificatilor SB-II-a-B-12417 (7)") ---- */
  {const P=[[310.8,175.3],[352,149],[374,128.4]],WD=col('#7a5236'),DK=col('#4c3426'),TL=col('#8f4a36');for(let k=0;k<2;k++){const p=P[k],q=P[k+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,nx=uz,nz=-ux,ry=Math.atan2(nx,nz),n=Math.round(L/2.6),d=L/n,sx=Math.cos(ry)*ux-Math.sin(ry)*uz>0?1:-1;
    for(let i=0;i<n;i++){const u=(i+.5)*d,x=p[0]+ux*u,z=p[1]+uz*u;if(W.col.inside(x+nx*2.3,z+nz*2.3))continue;/* the floor and the roof follow the slope from post to post */const ya=W.h(p[0]+ux*i*d,p[1]+uz*i*d),yc=W.h(p[0]+ux*(i+1)*d,p[1]+uz*(i+1)*d);b.at(x,(ya+yc)/2,z,ry,0,sx*Math.atan2(yc-ya,d));S(4);b.box(0,2.85,1.3,d+.02,.12,1.5,WD);b.box(0,2.62,1.95,d+.02,.22,.16,DK);
      for(const e of i?[1]:[-1,1]){const X=e*sx*d/2;b.box(X,2.6,1.2,.16,.24,1.7,DK);b.tube([X,1.5,.55],[X,2.65,1.85],.08,.08,5,DK);b.box(X,2.95,1.96,.15,2.0,.15,DK)}
      b.box(0,4.85,1.96,d+.02,.16,.18,DK);for(let j=0;j<9;j++)b.box(-d/2+(j+.5)*d/9,2.97,2.0,d/9-.03,.95,.05,WD);b.box(0,3.92,2.0,d,.09,.13,DK);for(const e of[-1,1])b.tube([e*d/2,4.35,1.96],[e*(d/2-.5),4.86,1.96],.05,.05,5,DK);
      S(3);b.poly([[-d/2-.03,4.88,2.45],[d/2+.03,4.88,2.45],[d/2+.03,6.05,.2],[-d/2-.03,6.05,.2]],TL);S(4);b.poly([[d/2,4.84,2.45],[-d/2,4.84,2.45],[-d/2,6.0,.2],[d/2,6.0,.2]],WD);b.pop()}}}

  /* ---- the roof over the platform: ribs of steel and milky panes on leaning blue posts, red seats ("Mediaș, 2021 (01)" and "(02)") ---- */
  {const d=W.decks.find(q=>q.c==='peron');if(d){const BU=col('#2d5f94'),ST=col('#6d747b'),PN=col('#c3cbcf'),RD=col('#b3282d'),D=[0];for(let i=1;i<d.p.length;i++)D.push(D[i-1]+Math.hypot(d.p[i][0]-d.p[i-1][0],d.p[i][1]-d.p[i-1][1]));const len=D[D.length-1],at=s=>{let i=0;while(i<D.length-2&&D[i+1]<s)i++;const a=d.p[i],q=d.p[i+1],t=(s-D[i])/(D[i+1]-D[i]),l=D[i+1]-D[i];return[a[0]+(q[0]-a[0])*t,a[2]+(q[2]-a[2])*t,a[1]+(q[1]-a[1])*t,Math.atan2(q[0]-a[0],q[1]-a[1])]};
    const n=16,st=4.6,s0=len*.5-n*st/2,hw=3.1,Y=u=>4.35+.55*u*u;for(let i=0;i<=n;i++){const[x,y,z,r]=at(s0+i*st);b.at(x,y,z,r);
      if(i%2===0){S(5);for(const e of[-1,1]){b.tube([e*.35,0,0],[e*1.55,Y(.5)-.1,0],.14,.12,10,BU);}b.box(0,3.0,0,1.9,.12,.12,BU);W.col.addPost(x,z,.95)}
      S(5);for(let j=0;j<6;j++){const a=-1+j/3,c=-1+(j+1)/3;b.tube([a*hw,Y(a),0],[c*hw,Y(c),0],.07,.07,5,ST)}
      if(i<n){for(let j=0;j<6;j++){const a=-1+j/3,c=-1+(j+1)/3,p=[[a*hw,Y(a)+.17,0],[a*hw,Y(a)+.17,st],[c*hw,Y(c)+.17,st],[c*hw,Y(c)+.17,0]];S(9);b.poly(p,PN);b.poly(p.map(v=>[v[0],v[1]-.03,v[2]]).reverse(),PN)}S(5);for(const e of[-1,-.33,.33,1])b.tube([e*hw,Y(e),0],[e*hw,Y(e),st],.06,.06,5,ST);
        if(i%4===2){b.at(0,0,st/2);for(let k=-2;k<=2;k++){S(5);b.box(0,.42,k*.55,.46,.06,.48,RD);b.box(-.25,.46,k*.55,.05,.5,.48,RD)}b.box(0,.36,0,.1,.06,2.8,ST);for(const e of[-1,1])b.box(0,0,e*1.1,.08,.38,.08,ST);b.pop();const m=at(s0+(i+.5)*st);for(const e of[-1,1])W.col.addPost(m[0]+Math.sin(m[3])*e*.8,m[2]+Math.cos(m[3])*e*.8,.4)}
        if(i%8===4){S(5);b.box(0,3.25,st/2,.16,.62,1.9,col('#1c2430'));S(9);b.box(.09,3.4,st/2,.02,.3,1.4,col('#4f86c9'));b.box(-.09,3.4,st/2,.02,.3,1.4,col('#4f86c9'));S(5);b.box(0,3.85,st/2,.05,.6,.05,ST)}}
      b.pop()}
    /* a steel collar where a mast of the overhead line goes through the panes */
    for(const[mx,mz]of W.masts||[])for(let i=0;i<n;i++){const[x,y,z,r]=at(s0+i*st),dx=mx-x,dz=mz-z,v=dx*Math.sin(r)+dz*Math.cos(r),u=dx*Math.cos(r)-dz*Math.sin(r);if(v<0||v>=st||Math.abs(u)>hw+.3)continue;b.at(mx,y+Y(u/hw),mz,r);S(5);b.box(0,-.12,0,.62,.42,.62,ST);b.pop();break}}}
  /* ---- the stone wall that holds the hill beside the tracks ("Mediaș, 2021 (05)"); its line follows the foot of the slope ---- */
  {const M=W.rail?.M;if(M&&W.rail.s0!==undefined){const[i0]=M.near(-345,528),[i1]=M.near(-215,470),a=Math.min(i0,i1)*M.st,e=Math.max(i0,i1)*M.st,L=[],at=(s,u)=>{const q=M.at(s);return[q.x-q.tz*u,q.z+q.tx*u]},h=(s,u)=>W.h(...at(s,u));
    for(let s=a;s<=e;s+=3){let u=null;for(let v=8;v<46&&u===null;v+=1)if(!W.onRail(...at(s,v))&&!W.onRail(...at(s,v-1.2))&&h(s,v+5)-h(s,v)>1.9)u=v;L.push({s,u})}
    /* gaps of a few metres are bridged, the line is smoothed */
    for(let r=0;r<4;r++)for(let i=1;i<L.length-1;i++){const p=L[i-1].u,q=L[i+1].u;if(p!==null&&q!==null)L[i].u=L[i].u===null?(p+q)/2:(p+2*L[i].u+q)/4}
    const ST=col('#8d857a'),CP=col('#a7a199'),SN=col('#cdd4dc');const c0=b.poly.bind(b),up=(p)=>{const u=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],v=[p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};/* seen from the tracks and from above */let F=[0,0];const PL=(p,c)=>{const n=up(p);c0(n[1]*2+n[0]*F[0]+n[2]*F[1]>0?p:p.slice().reverse(),c)};let run=[];const flush=()=>{if(run.length>4)for(let i=0;i<run.length-1;i++){const p=run[i],q=run[i+1],P=(o,u,y)=>{const[x,z]=at(o.s,o.u+u);return[x,y,z]},tp=o=>{return Math.min(h(o.s,o.u)+4.2,h(o.s,o.u+5)+.25)};{const A=at(p.s,p.u),B=at(p.s,p.u-1);F=[B[0]-A[0],B[1]-A[1]]}
      S(7);const f=[P(p,0,h(p.s,p.u)-.6),P(q,0,h(q.s,q.u)-.6),P(q,.18,tp(q)),P(p,.18,tp(p))];PL(f,ST);PL([P(p,.12,tp(p)),P(q,.12,tp(q)),P(q,.12,tp(q)+.16),P(p,.12,tp(p)+.16)],CP);PL([P(p,.12,tp(p)+.16),P(q,.12,tp(q)+.16),P(q,.62,tp(q)+.16),P(p,.62,tp(p)+.16)],CP);
      PL([P(p,.62,tp(p)+.1),P(q,.62,tp(q)+.1),P(q,5.4,Math.max(tp(q),h(q.s,q.u+5.4)-.02)),P(p,5.4,Math.max(tp(p),h(p.s,p.u+5.4)-.02))],SN);
      }
      /* the wall and the raised strip behind it are closed off all round; left open where the footbridge passes over */
      const open=o=>[0,2.7,5.4].some(k=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].some(([i,j])=>{const[x,z]=at(o.s,o.u+k);return W.deck(x+i,z+j)!==null})),sg=(A,B)=>W.col.addSeg(A[0],A[1],B[0],B[1],.2),fr=o=>at(o.s,o.u+.2),bk=o=>at(o.s,o.u+5.2);
      for(let i=0;i<run.length;i++){const p=run[i],q=run[i+1];if(open(p))continue;if(!i||open(run[i-1]))sg(fr(p),bk(p));if(!q||open(q)){sg(fr(p),bk(p));continue}sg(fr(p),fr(q));sg(bk(p),bk(q))}run=[]};for(const o of L)if(o.u===null)flush();else run.push(o);flush();W.dig=L.filter(o=>o.u!==null).length}}
}

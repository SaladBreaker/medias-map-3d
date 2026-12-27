import {col} from './util.js';
import {fronts,aged} from './square.js';
import {pickDuca} from './duca.js';import {settleSpital,spital,SPITAL_SIGNS} from './spital.js';import {settleRepere} from './repere.js';import {settleBazin,bazin,BAZIN_SIGNS} from './bazin.js';import {settleGaz,gaz,GAZ_SIGNS} from './gaz.js';
import {settleCladiri,cladiri,CLADIRI_SIGNS} from './cladiri.js';
import {hon,honterus,pickHonterus} from './honterus.js';
/* Five buildings that everyone in town knows, modelled by hand on their measured outlines after photographs (looked at only):
   the station, the Stephan Ludwig Roth school, the Franciscan church with the museum, the Greek-Catholic church, the Roth house. */
const LOOK={
  gara:{},
  liceul:{wc:'#c9a266',rc:'#8d5543',blank:[5,6,7,8,9]},
  franciscan:{wc:'#cfc3a0',rc:'#94553f',blank:[7,9,10]},
  grecocatolica:{wc:'#a5a294',rc:'#7b4a3c',blank:[8]},
  roth:{wc:'#cfae5c',rc:'#9a5640',blank:[0,1,2,3]}
};
export const look=o=>{const H=hon(o);return H?{wc:H.c,rc:H.r,blank:o.fr?o.fr.map(f=>f[0]):[o.fe]}:o.k&&LOOK[o.k]||null};
/* before the walls are built: the station is drawn whole, the Roth house has one floor */
export function settleCity(B){
  const g=B.find(o=>o.k==='gara');if(g)g.s=9;
  const r=B.find(o=>/Natal.*Roth/.test(o.n||''));if(r){r.k='roth';r.h=4.5;r.top=r.b+r.h;r.fx=1}
  settleRepere(B);settleSpital(B);settleGaz(B);settleCladiri(B);settleBazin(B);pickDuca(B);pickHonterus(B);
}
export const CITY_SIGNS=[['MEDIAȘ','#e6e3da','#17181a',5.6],['LICEUL TEORETIC','','#5a2c22',9],['STEPHAN LUDWIG ROTH','','#5a2c22',11.5],['MUZEUL MUNICIPAL','#5a2f26','#efe3c4',10],['GARA MEDIAȘ','','#7a2b26',7],...SPITAL_SIGNS,...BAZIN_SIGNS,...GAZ_SIGNS,...CLADIRI_SIGNS];
export function city(ctx){
  const{b,S,C,B,W,arc,ring,sign}=ctx,draw=fronts(ctx),_s=spital(ctx),_z=bazin(ctx),_g=gaz(ctx),_c=cladiri(ctx),PI=Math.PI,_h=honterus(ctx),by=k=>B.find(o=>o.k===k),GL=C.glass;
  /* the frame of a wall: x from its left end as seen from outside, z outwards */
  const at=(o,R,L)=>{const w=Math.hypot(R[0]-L[0],R[1]-L[1]),nx=(L[1]-R[1])/w,nz=-(L[0]-R[0])/w;b.at(L[0],o.b,L[1],Math.atan2(nx,nz));return w};
  const ogive=(w,h,n=7)=>{const r=w/2,k=h-w*.95,R=w*1.15,P=[[r,0]];for(let i=0;i<=n;i++){const y=w*.95*i/n,a=Math.sqrt(Math.max(0,R*R-y*y))-(R-r);P.push([Math.max(0,a),k+y])}for(let i=n-1;i>=0;i--)P.push([-P[i+1][0],P[i+1][1]]);P.push([-r,0]);return P};
  const gothic=(x,y,w,h,ry=0,z=.02,t=.3)=>{b.at(x,y,z,ry);const A=ogive(w,h),O=ogive(w+t*2,h+t);S(9);for(let i=0;i<A.length-1;i++)b.poly([[A[i][0],A[i][1],.13],[O[i][0],O[i][1],.13],[O[i+1][0],O[i+1][1],.13],[A[i+1][0],A[i+1][1],.13]],C.trim);b.box(0,-.22,.12,w+t*2+.2,.22,.34,C.trim);S(2);b.poly(A.map(p=>[p[0],p[1],.04]),GL);S(5);b.box(0,0,.07,.07,h*.93,.05,C.dark);b.box(0,h*.62,.07,w,.07,.05,C.dark);b.pop()};
  const cross=(x,y,z,s=1)=>{S(5);b.box(x,y,z,.09*s,1.7*s,.09*s,C.gold);b.box(x,y+1.0*s,z,.85*s,.09*s,.09*s,C.gold)};
  const steps=(x,w,n,rise=.16)=>{S(7);for(let i=0;i<n;i++)b.box(x,-1,.2+(n-i)*.17,w+(n-i)*.34,1+(i+1)*rise-n*rise*.4,.4+(n-i)*.34,C.stone)};

  /* ---- the station: a glass hall under a concrete roof that swings up at its corners, carried by leaning pillars ---- */
  {const o=by('gara');if(o){const r=o.r,mx=(r[0][0]+r[1][0]+r[2][0]+r[3][0])/4,mz=(r[0][1]+r[1][1]+r[2][1]+r[3][1])/4;let R=r[2],L=r[3];if((R[1]+L[1])/2>mz){R=r[0];L=r[1]}
    const w=Math.hypot(R[0]-L[0],R[1]-L[1]),d=2*Math.hypot((R[0]+L[0])/2-mx,(R[1]+L[1])/2-mz),nx=(L[1]-R[1])/w,nz=-(L[0]-R[0])/w,X=w/2-.4,Z=d/2-1.1,CO=col('#aca99f'),PL=col('#b9b6ab'),RD=col('#5c231f'),WH=col('#c4c1b7'),DK=col('#26282b');
    b.at(mx,o.b+.1,mz,Math.atan2(nx,nz));
    const ox=X+2.2,oz=Z+3.0,yr=(x,z)=>{const u=x/ox,v=z/oz;return 8.3+1.5*u*u+.5*v*v+1.5*u*u*v*v};
    S(7);b.box(0,-2,0,w+1.5,2.12,d+3,C.stone);
    /* the shell of the roof, thin at the rim */
    {const N=18,M=12,g=(i,j)=>[-ox+2*ox*i/N,-oz+2*oz*j/M];S(9);for(let i=0;i<N;i++)for(let j=0;j<M;j++){const[a,c]=g(i,j),[e,f]=g(i+1,j+1),T=(x,z)=>[x,yr(x,z)+.55*(1-Math.pow(Math.max(Math.abs(x/ox),Math.abs(z/oz)),4)*.45),z],U=(x,z)=>[x,yr(x,z)+.0,z];b.poly([T(a,f),T(e,f),T(e,c),T(a,c)],CO);b.poly([U(a,c),U(e,c),U(e,f),U(a,f)],PL)}
      const rim=(P,Q)=>{const t=.31;b.poly([[P[0],yr(...P)-.05,P[1]],[Q[0],yr(...Q)-.05,Q[1]],[Q[0],yr(...Q)+t,Q[1]],[P[0],yr(...P)+t,P[1]]],PL)};for(let i=0;i<N;i++){const a=-ox+2*ox*i/N,e=-ox+2*ox*(i+1)/N;rim([a,oz],[e,oz]);rim([e,-oz],[a,-oz])}for(let j=0;j<M;j++){const a=-oz+2*oz*j/M,e=-oz+2*oz*(j+1)/M;rim([ox,e],[ox,a]);rim([-ox,a],[-ox,e])}}
    /* a glazed wall between x0 and x1 whose head follows the roof; k: how the panes lie */
    const glazed=(len,off,ry,y0,pane,bars,cl,sl)=>{b.at(ry===0||ry===PI?0:off*(ry>0?1:-1),0,ry===0?off:ry===PI?-off:0,ry);const n=Math.round(len/pane),top=x=>{const c=Math.cos(ry),s=Math.sin(ry),lx=ry===0||ry===PI?0:off*(ry>0?1:-1),lz=ry===0?off:ry===PI?-off:0;return yr(lx+c*x,lz-s*x)+.02};for(let i=0;i<n;i++){const a=-len/2+len*i/n,e=a+len/n;S(sl);b.poly([[a,y0,0],[e,y0,0],[e,top(e),0],[a,top(a),0]],GL);S(5);b.box(a,y0,.05,.11,top(a)-y0,.16,cl)}S(5);b.box(len/2,y0,.05,.11,top(len/2)-y0,.16,cl);for(const y of bars)b.box(0,y,.05,len,.1,.14,cl);b.pop()};
    /* street side: dark, set back below; a white slab; the glazed floor above it */
    S(2.3);b.box(0,0,Z-1.6,X*2,4.2,.2,GL);S(5);for(let i=0;i<=14;i++)b.box(-X+i*X/7,0,Z-1.45,.12,4.2,.14,DK);b.box(0,2.6,Z-1.42,X*2,.14,.16,DK);S(4);for(const x of[-13,-8.6,9.4,14])b.box(x,0,Z-1.0,3.2,2.9,1.1,aged(x<0?'#5a3a30':'#3f5160'));S(2.3);for(const x of[-13,-8.6,9.4,14])b.box(x,.9,Z-.43,2.7,1.5,.06,GL);
    S(5);for(const x of[-2.2,2.2]){b.box(x,0,Z-1.3,2.4,2.5,.12,RD);S(2.3);b.box(x,.2,Z-1.22,2.0,2.1,.06,GL);S(5);b.box(x,0,Z-1.16,.08,2.5,.06,RD)}
    S(9);b.box(0,4.2,Z-.1,X*2+1.4,.55,3.6,WH);glazed(X*2,Z-.2,0,4.75,1.52,[6.3],RD,2.3);
    /* the ends: a plain wall with a band of glass above */
    for(const s of[-1,1]){S(9);b.box(s*X,0,0,.35,4.0,Z*2-.6,WH);glazed(Z*2-.6,X,s*PI/2,4.0,2.0,[],DK,2.3)}
    /* track side: glass from the floor to the roof */
    glazed(X*2,Z,PI,0.1,1.9,[2.7,5.4],DK,2.3);S(5);for(const x of[-9,0,9]){b.box(x,2.5,-Z-.7,4.2,.16,1.6,DK);b.box(x,.05,-Z-.12,.1,2.5,.12,DK)}
    /* pillars that lean inwards */
    S(9);for(const s of[-1,1])for(let i=0;i<7;i++){const x=(i-3)*(X*2-1.6)/6,z0=s*(Z+2.7),z1=s*(Z+.75),yt=yr(x,z1)+.05,q=[[-.26,.34],[.26,.34],[.26,-.34],[-.26,-.34]],lo=q.map(p=>[x+p[0],-.3,z0+p[1]*1.25]),hi=q.map(p=>[x+p[0]*.85,yt,z1+p[1]*.7]);for(let k=0;k<4;k++){const m=(k+1)%4;b.poly([lo[k],lo[m],hi[m],hi[k]],PL)}const P=[mx+Math.cos(Math.atan2(nx,nz))*x+nx*z0,mz-Math.sin(Math.atan2(nx,nz))*x+nz*z0];W.col.addPost(P[0],P[1],.38)}
    b.at(0,0,Z+1.75);sign('MEDIAȘ',2.85,5.0,.0,1.15);b.pop();b.at(0,0,-Z-.95,PI);sign('MEDIAȘ',-8.6,6.6,.0,1.2);b.pop();
    /* clipped evergreens in white tubs, the flag */
    for(let i=0;i<8;i++){const x=(i-3.5)*(i<4?4.4:4.4),z=Z+4.0;if(Math.abs(x)<3)continue;S(7);b.box(x,-.2,z,.9,.85,.9,WH);S(4);b.at(x,.6,z);S(9);b.lathe([[.36,0],[.42,.5],[.3,1.3],[.04,2.0]],8,col('#2f4030'),false);b.pop();const a=Math.atan2(nx,nz);W.col.addPost(mx+Math.cos(a)*x+nx*z,mz-Math.sin(a)*x+nz*z,.55)}
    S(5);b.tube([X-3,4.7,Z+1.5],[X-3,7.6,Z+2.4],.03,.025,6,DK);['#26397a','#c2a02e','#9a2320'].forEach((c,i)=>b.box(X-3+.12+i*.24,6.1,Z+2.2,.24,1.35,.03,aged(c)));
    b.pop()}}

  /* ---- the school: the ochre head with its oriel under a high roof, and the gabled wing ---- */
  {const o=by('liceul');if(o){const r=o.r,RD=aged('#6b3b30').map(v=>v*.8),RF=col('#8d5543'),OC=aged('#c9a266'),TR=aged('#dccb9e'),h=11.6;
    const H={c:'#c9a266',g:'#c9a266',t:'#dccb9e',w:'#4a2f26',r:'#8d5543',foot:1};
    const red=(w)=>{S(9);b.box(w/2,-1.6,.06,w+.1,4.0,.16,RD);b.box(w/2,2.38,.1,w+.16,.16,.26,TR)};
    const w=at(o,r[8],r[9]);b.pop();
    draw(o,{...H,f(q){red(w);q.up([1.5,4.1,w-4.1,w-1.5],3.1,1.15,2.5,{cap:1});q.up([1.5,4.1,w-4.1,w-1.5],7.0,1.15,2.3,{arch:1});for(const x of[1.5,2.8,4.1,w-4.1,w-2.8,w-1.5])q.win(x,2.95-2.1,.8,1.0);
      q.belt(6.25);q.dent(10.2);q.belt(10.1);for(const x of[1.5,2.8,4.1,5.4,w/2-.9,w/2+.9,w-5.4,w-4.1,w-2.8,w-1.5])q.win(x,10.6,.55,.62);q.pil([.35,w-.35],2.5,10,.6);
      q.panel(.8,5.2,9.45,10.0,9,'#a9633f',.03);q.panel(w-5.2,w-.8,9.45,10.0,9,'#a9633f',.03);
      sign('LICEUL TEORETIC',3.1,5.85,.16,.5);sign('STEPHAN LUDWIG ROTH',w-3.3,5.85,.16,.46);
      /* the oriel over two floors */
      b.at(w/2,0,0);S(9);b.poly([[-1.9,3.0,1.2],[-1.9,3.0,0],[-1.1,1.9,0],[-1.1,1.9,.1]],TR);b.poly([[1.9,3.0,0],[1.9,3.0,1.2],[1.1,1.9,.1],[1.1,1.9,0]],TR);b.poly([[-1.1,1.9,.1],[1.1,1.9,.1],[1.9,3.0,1.2],[-1.9,3.0,1.2]],TR);S(.2);b.box(0,3,.6,3.8,6.4,1.2,OC);S(9);for(const y of[2.95,6.1,9.3])b.box(0,y,.62,4.05,.2,1.4,TR);for(const x of[-1.75,1.75])b.box(x,3,.62,.4,6.3,1.28,TR);
      for(const y of[3.7,6.85]){for(const x of[-.85,.85]){S(2);b.box(x,y,1.21,1.15,2.0,.06,GL);S(4);b.box(x,y,1.25,.08,2.0,.05,RD);b.box(x,y+1.35,1.25,1.15,.08,.05,RD);S(9);b.box(x,y-.16,1.25,1.4,.14,.2,TR)}for(const s of[-1,1]){S(2);b.box(s*1.91,y,.6,.06,2,.6,GL)}}
      S(3);b.taper([[9.45,2.2,.95],[10.2,1.5,.6],[11.4,.05,.05]],RF);b.pop();q.corn(h)}},r[8],r[9],h);
    draw(o,{...H,f(q){red(9);for(const y of[3.1,7.0])q.up([2.4,5.6],y,1.15,2.3,{cap:1});q.belt(6.25);q.corn(h)}},r[7],r[8],h);
    draw(o,{...H,f(q){red(12);for(const y of[3.1,7.0])q.up([2.3,5.9,9.5],y,1.15,2.3,{cap:1});q.belt(6.25);q.corn(h)}},r[9],r[10],h);
    /* the high roof of the head: cut off at the top, two knobs, three brows */
    at(o,r[8],r[9]);S(.2);for(const z of[-.05,-12])b.box(w/2,11,z-.2,w,1.75,.4,OC);for(const x of[.2,w-.2])b.box(x,11,-6,.4,1.75,12,OC);S(9);b.box(w/2,12.6,-6,w+.9,.2,12.9,TR);b.at(w/2,0,-6);S(3);b.taper([[12.7,w/2+.75,6.75],[13.7,w/2-.35,5.65],[17.6,w/2-2.3,3.6],[21.6,w/2-3.9,1.5]],RF);S(5);b.box(0,21.55,0,w-7.6,.16,3.2,C.dark);for(const s of[-1,1]){b.at(s*(w/2-4.1),21.6,0);b.lathe([[.1,0],[.09,.8],[.3,1.05],[.3,1.3],[.04,1.6],[.03,2.5]],8,C.dark);b.pop()}
      for(const x of[-3.6,0,3.6]){const y=15.1,z=5.0;S(4);b.poly([[x-1,y,z+.25],[x+1,y,z+.25],[x+.6,y+.5,z+.25],[x,y+.68,z+.25],[x-.6,y+.5,z+.25]],C.dark);S(3);const p=[[-1.25,-.05],[-.65,.58],[0,.8],[.65,.58],[1.25,-.05]];for(let i=0;i<4;i++)b.poly([[x+p[i][0],y+p[i][1],z+.42],[x+p[i+1][0],y+p[i+1][1],z+.42],[x+p[i+1][0]*.8,y+p[i+1][1]+.35,z-1.5],[x+p[i][0]*.8,y+p[i][1]+.35,z-1.5]],RF)}b.pop();b.pop();
    /* the wing */
    const v=at(o,r[6],r[7]);b.pop();
    draw(o,{...H,f(q){red(v);const X=[];for(let i=0;i<8;i++){const x=(i+.5)*v/8;X.push(x-.7,x+.7)}q.up(X,3.0,.95,2.4,{plain:1});q.up(X,7.0,.95,2.3,{arch:1});for(let i=0;i<8;i++)q.win((i+.5)*v/8,.8,1.1,1.0);q.belt(6.2);q.pil([.35,v*.375,v*.625,v-.35],2.5,10.4,.5);q.dent(10.6);q.corn(11.0);
      for(const x of[v*.25,v*.75]){q.gable(x,7.4,4.4);S(2);b.poly(arc(.6,1.5,8).map(p=>[x+p[0],11.9+p[1],.17]),GL)}
      for(const x of[v*.42,v*.58]){b.at(x,15.6,-5.6);S(5);b.lathe([[.55,-1.6],[.5,.6],[.72,.75],[.5,1.2],[.08,1.7],[.03,2.3]],8,C.dark,false);b.pop()}
      /* the round porch */
      b.at(v-3.2,0,1.2);S(7);b.lathe([[2.3,-1],[2.3,.35],[0,.36]],14,C.stone,false);S(9);for(let i=0;i<7;i++){const a=-PI/2+i*PI/6,x=Math.sin(a)*1.95,z=Math.cos(a)*1.95;b.at(x,.35,z);b.lathe([[.22,0],[.17,.2],[.16,2.0],[.24,2.2]],8,RD);b.pop()}S(9);b.lathe([[2.2,2.5],[2.25,2.7],[2.2,3.5],[2.4,3.6]],18,RD,false);S(3);b.lathe([[2.6,3.5],[1.4,4.7],[.06,6.6]],18,RF,false);S(5);b.lathe([[.06,6.5],[.16,6.8],[.02,7.4]],6,C.dark);S(4);b.box(0,.35,-1.1,1.5,2.3,.1,C.wood);b.pop()}},r[6],r[7],11.0);
    /* the bust in front of the head */
    at(o,r[8],r[9]);b.at(w/2+4.5,W.h(o.r[8][0]-3,o.r[8][1]+1)-o.b,4.2);S(7);b.box(0,-.3,0,.95,.6,.95,C.stone);b.box(0,.3,0,.6,1.5,.6,C.stone);S(5);b.ball(0,2.35,0,.2,.27,.22,C.dark,10,8);b.ball(0,1.95,0,.36,.24,.24,C.dark,10,8);b.pop();b.pop()}}

  /* ---- the Franciscan church and the old monastery ---- */
  {const o=by('franciscan');if(o){const r=o.r,OC=aged('#d3a34f'),TR=aged('#e2dbc8'),RF=col('#95523d'),CR=aged('#d6caa6'),w=at(o,r[7],r[8]),h=11.2,LN=43;
    const x0=.3,x1=w-.3,cx=w/2;S(.2);b.box(cx,-1.5,-LN/2,w-.6,h+1.5,LN,OC);S(7);b.box(cx,-1.5,-LN/2,w-.2,2.2,LN+.4,C.plinth);S(9);b.box(cx,h-.35,-LN/2,w-.1,.35,LN+.6,TR);b.box(cx,h,-LN/2,w+.3,.16,LN+1,TR);
    S(3);{const e=.55,y0=h+.05,y1=h+8.6,a=x0-e,c=x1+e,zf=e,zb=-LN-e,f=-6.4,k=-LN+6;b.poly([[a,y0,zf],[c,y0,zf],[cx,y1,f]],RF);b.poly([[c,y0,zf],[c,y0,zb],[cx,y1,k],[cx,y1,f]],RF);b.poly([[c,y0,zb],[a,y0,zb],[cx,y1,k]],RF);b.poly([[a,y0,zb],[a,y0,zf],[cx,y1,f],[cx,y1,k]],RF);S(5);b.tube([cx,y1,f],[cx,y1,k],.14,.14,6,RF);b.tube([a,y0-.02,zf],[c,y0-.02,zf],.08,.08,6,C.dark);
      /* the red turret on the ridge */
      b.at(cx,y1-1,f-2.2);S(5);b.box(0,0,0,1.5,3.0,1.5,aged('#74382c'));S(4);for(let i=0;i<4;i++){b.at(0,1.5,0,i*PI/2);b.poly(arc(.7,1.2,6).map(p=>[p[0],p[1],.77]),C.dark);b.pop()}S(5);b.taper([[2.95,1.0,1.0],[3.4,.7,.7],[4.6,.35,.35],[6.6,.04,.04]],aged('#74382c'));cross(0,6.5,0,1);b.pop()}
    for(const x of[3.1,w-3.1])gothic(x,4.6,1.35,5.0);
    /* buttresses on the corners */
    for(const x of[.35,w-.35]){S(.2);b.box(x,-1.2,.5,1.15,7.6,1.3,OC);S(9);b.poly([[x-.62,6.4,1.2],[x+.62,6.4,1.2],[x+.62,8.2,-.1],[x-.62,8.2,-.1]],TR);b.box(x,6.3,.5,1.3,.14,1.45,TR)}
    for(const z of[-4.5,-10,-15.5]){gothic(w-.28,4.4,1.3,4.8,PI/2,z,.24);S(.2);b.box(w,-1.2,z-2.75,1.1,7.6,.95,OC);S(9);b.box(w,6.4,z-2.75,1.2,.16,1.05,TR)}
    /* the porch: pilasters, a gable with rays, a dark arched door */
    b.at(cx,0,0);S(9);b.box(0,-1,.35,4.7,6.4,.9,TR);for(const x of[-2,-1.45,1.45,2])b.box(x,-.4,.85,.36,5.0,.22,TR);b.box(0,4.6,.5,5.2,.5,1.2,TR);b.box(0,5.1,.55,5.6,.16,1.4,TR);b.poly([[-2.8,5.25,1.1],[2.8,5.25,1.1],[0,7.0,1.1]],TR);b.poly([[2.8,5.25,1.1],[2.8,5.25,0],[0,7,0],[0,7,1.1]],TR);b.poly([[-2.8,5.25,0],[-2.8,5.25,1.1],[0,7,1.1],[0,7,0]],TR);S(5);b.ball(0,5.85,1.12,.24,.24,.06,C.gold,10,6);for(let i=0;i<12;i++){b.at(0,5.85,1.14,0,0,i*PI/6);b.box(0,.3,0,.05,.24,.03,C.gold);b.pop()}
      b.at(0,0,.82);S(9);ring(1.9,3.7,.22,.12,C.stone,12);S(4);b.poly(arc(1.9,3.7,12).map(p=>[p[0],p[1],.03]),C.wood);b.box(0,0,.06,.07,3.5,.05,C.dark);for(const s of[-1,1])for(const y of[.3,1.6])b.box(s*.46,y,.06,.66,1.05,.05,C.dark);b.pop();b.at(0,.1,1.0);steps(0,3.4,4);b.pop();cross(0,6.95,.9,.55);b.pop();b.pop();
    const H={c:'#d6caa6',g:'#d6caa6',t:'#e4dec9',w:'#33291f',r:'#94553f'},m=(R,L,door)=>{const w=at(o,R,L);b.pop();draw(o,{...H,f(q){const n=Math.round((w-2)/3.3),X=[];for(let i=0;i<n;i++)X.push(1+(i+.5)*(w-2)/n);q.belt(3.95);q.up(X,4.75,.85,1.45,{plain:1,wideTrim:1});X.forEach((x,i)=>{if(i===door)q.archDoor(x,1.9,3.0,'#e4dec9');else q.win(x,1.3,.85,1.35)});if(door!==undefined){sign('MUZEUL MUNICIPAL',X[door]+0,3.3,.16,.5);q.flags(X[door]+3.3);q.lamp(X[door]-1.8)}q.corn(8)}},R,L,8)};
    m(r[9],r[10],3);m(r[10],r[11])}}

  /* ---- the Greek-Catholic church: one tower in the middle of its front ---- */
  {const o=by('grecocatolica');if(o){const G=aged('#a5a390'),PW=aged('#e0ddd0'),BR=aged('#7b4c3b').map(v=>v*.85),DM=col('#3a3c3d'),w=at(o,o.r[8],o.r[9]),cx=w/2,h=o.h;
    S(9);b.box(cx,-1.5,-.1,w+.1,h+1.6,.5,G);S(7);b.box(cx,-1.5,.12,w+.5,3.0,.7,BR);S(9);b.box(cx,1.5,.14,w+.6,.16,.8,PW);
    for(const x of[.55,3.6,w-3.6,w-.55]){b.box(x,1.66,.2,.7,h-2.5,.3,PW);b.box(x,h-1.0,.22,.9,.3,.42,PW)}b.box(cx,h-.7,.25,w+.5,.4,.8,PW);b.box(cx,h-.3,.35,w+.8,.22,1.1,PW);
    for(const x of[2.1,w-2.1]){b.at(x,3.4,.16);S(9);ring(1.1,3.6,.2,.12,PW,10);S(2);b.poly(arc(1.1,3.6,10).map(p=>[p[0],p[1],.03]),GL);S(5);b.box(0,0,.05,.06,3.5,.04,C.dark);b.pop();S(9);b.box(x,8.1,.18,1.7,.9,.12,PW)}
    /* the attic: two scrolls that fall away from the tower, urns at the ends */
    for(const s of[-1,1]){const n=8,F=u=>3.4*Math.pow(1-u,2.2)+.35;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,a=cx+s*(2.4+u*(cx-2.7)),e=cx+s*(2.4+v*(cx-2.7)),y=h-.1,P=[[a,y,.2],[e,y,.2],[e,y+F(v),.2],[a,y+F(u),.2]],Q=P.map(p=>[p[0],p[1],-.5]),T=[[a,y+F(u),.34],[e,y+F(v),.34],[e,y+F(v),-.6],[a,y+F(u),-.6]];S(9);b.poly(s>0?P:P.slice().reverse(),G);b.poly(s>0?Q.slice().reverse():Q,G);b.poly(s>0?T:T.slice().reverse(),PW);const K=[[a,y+F(u)-.22,.34],[e,y+F(v)-.22,.34],[e,y+F(v),.34],[a,y+F(u),.34]];b.poly(s>0?K:K.slice().reverse(),PW)}
      b.at(cx+s*(cx-.35),h-.1,-.1);b.box(0,0,0,.75,.7,.75,PW);b.lathe([[.16,.7],[.32,1.1],[.36,1.4],[.2,1.65],[.1,1.8],[.16,1.95],[.03,2.2]],10,PW);b.pop()}
    /* the tower */
    b.at(cx,0,-1.9);S(9);b.box(0,-1.5,0,5,19.0,5.2,G);S(7);b.box(0,-1.5,0,5.4,3.05,5.6,BR);S(9);b.box(0,1.55,0,5.55,.16,5.75,PW);for(const x of[-2.25,2.25])for(const z of[-2.35,2.35])b.box(x,1.7,z,.66,15.6,.66,PW);for(const y of[h-.6,h+2.5]){b.box(0,y,0,5.5,.3,5.7,PW);b.box(0,y+.3,0,5.9,.2,6.1,PW)}
      for(let i=0;i<4;i++){b.at(0,0,0,i*PI/2);const z=i%2?2.52:2.62;S(9);b.at(0,h+3.2,z);ring(1.25,2.7,.28,.14,PW,12);S(4);b.poly(arc(1.25,2.7,12).map(p=>[p[0],p[1],.03]),C.dark);for(let k=0;k<7;k++)b.box(0,.15+k*.3,.05,1.1,.07,.1,C.wood);b.pop();
        /* the cornice bends up over the opening */
        S(9);const n=12,c=x=>17.35+.75*Math.max(0,Math.cos(x/1.7*PI/2)*(Math.abs(x)<1.7?1:0));for(let k=0;k<n;k++){const a=-2.85+5.7*k/n,e=-2.85+5.7*(k+1)/n;b.poly([[a,c(a)-.32,z+.32],[e,c(e)-.32,z+.32],[e,c(e),z+.32],[a,c(a),z+.32]],PW);b.poly([[a,c(a),z+.32],[e,c(e),z+.32],[e,c(e),z-.6],[a,c(a),z-.6]],PW);b.poly([[a,17,z+.02],[e,17,z+.02],[e,c(e)-.1,z+.02],[a,c(a)-.1,z+.02]],G);b.poly([[a,c(a)-.32,z],[e,c(e)-.32,z],[e,c(e)-.32,z+.32],[a,c(a)-.32,z+.32]],PW)}b.pop()}
      b.at(0,0,2.6);S(9);b.at(0,h-2.3,.02);S(2);b.ball(0,0,0,.7,.7,.06,GL,18,6);S(9);for(let k=0;k<16;k++){b.at(0,0,.05,0,0,k*PI/8);b.box(0,.78,0,.13,.5+(k%2)*.22,.1,PW);b.pop()}S(5);b.box(0,-.7,.07,.05,1.4,.04,C.dark);b.box(0,-.02,.07,1.4,.05,.04,C.dark);b.pop();
        b.at(0,4.9,.02);S(9);ring(1.3,2.2,.2,.14,PW,10);S(4);b.poly(arc(1.3,2.2,10).map(p=>[p[0],p[1],.03]),col('#39506b'));S(5);b.ball(0,1.55,.06,.2,.24,.04,C.gold,10,6);b.box(0,.2,.05,.6,1.1,.04,col('#7a3a2c'));b.pop();
        S(9);for(const x of[-1.15,1.15])b.box(x,.5,.05,.34,3.7,.24,PW);b.box(0,4.15,.12,3.1,.3,.5,PW);S(4);b.box(0,.5,.02,1.9,3.6,.1,C.wood);for(const x of[-.47,.47])for(const y of[.8,2.3])b.box(x,y,.08,.66,1.2,.05,C.dark);b.at(0,.35,.1);steps(0,3.6,6);b.pop();b.pop();
      S(5);b.lathe([[3.4,17.35],[3.3,17.9],[2.95,19.0],[2.2,20.2],[1.35,21.0],[1.05,21.4]],8,DM,false,PI/8);S(9);b.lathe([[1.0,21.3],[.95,23.0]],8,PW,false,PI/8);S(4);for(let k=0;k<8;k++){b.at(0,21.55,0,k*PI/4);b.box(0,0,.91,.36,1.1,.05,C.dark);b.pop()}S(5);b.lathe([[1.35,22.9],[1.15,23.3],[.6,24.2],[.22,25.2],[.06,27.6]],8,DM,false,PI/8);b.ball(0,27.6,0,.2,.2,.2,C.gold,8,6);cross(0,27.7,0,1.05);b.pop();b.pop()}}

  /* ---- the house where Stephan Ludwig Roth was born ---- */
  {const o=by('roth');if(o){let best=0,bd=1e9;for(let i=0;i<4;i++){const p=o.r[i],q=o.r[(i+1)%4],m=W.near((p[0]+q[0])/2,(p[1]+q[1])/2,e=>e.drive),dd=m?m.d:99;if(dd<bd){bd=dd;best=i}}
    const H={c:'#cfae5c',g:'#cfae5c',t:'#ddd6c2',w:'#4d3a2c',r:'#9a5640'};for(let i=0;i<4;i++){const R=o.r[i],L=o.r[(i+1)%4],w=at(o,R,L);b.pop();draw(o,{...H,f(q){const g=Math.min(2.7,w*.33);if(i===best){for(const u of[.13,.36,.58]){const x=u*(w-g-.3)+.35;q.up([x],1.35,.85,1.45,{crown:'#ddd6c2'});S(5);for(let k=-3;k<=3;k++)b.box(x+k*.12,1.35,.2,.025,1.45,.025,C.dark);for(const y of[1.7,2.4])b.box(x,y,.2,.85,.03,.03,C.dark)}q.gate(w-g/2-.35,g,3.2,'#2f5a3c');S(9);b.box(w-g-.85,1.9,.08,.55,.75,.06,C.stone)}else if(i%2===best%2)q.up([w*.3,w*.7],1.4,.85,1.4,{plain:1});q.corn(4.45)}},R,L,4.5)}}}
}

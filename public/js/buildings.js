import * as THREE from 'three';
import {patch} from './shade.js';
import {hash,col,clamp,lerp} from './util.js';
import {house,aged} from './square.js';
import {look} from './city.js';
import {mark} from './curti.js';
/* Styles: 0 old-town house, 1 suburban house, 2 apartment block, 3 hall or factory, 4 public building, 5 shed or garage, 6 church, 9 modelled by hand */
const PAL={0:['#d3c49c','#cdb88c','#c9a791','#bd9585','#b3b9a1','#a9b5b2','#d8d1c2','#d3cdbf','#bfa980','#b39080','#c6c0b1','#cdb7a0'],1:['#d3c8ae','#c9b48c','#c7c5be','#b7bcab','#c9ab94','#b2bbc1','#dad4c8','#ba9b83','#c5bf9e'],2:['#c2bdb1','#b8b4ab','#ccc6b9','#cdbba1','#bfc4c0','#c9bfa3','#cfc6bb','#c6c6c2','#d2cab4','#b7c1c5'],3:['#9ca0a5','#aba79b','#8b99a1','#a69982'],4:['#c9bd9f','#c8c3b7','#c9b48f','#bebfbb'],5:['#95806c','#a89c8b','#857565','#aca69b'],6:['#dacdac'],9:['#ddd']};
const ROOF={0:['#85655a','#785950','#8d6c60','#6e5550','#80665b'],1:['#916d62','#83635a','#9a7467','#70595a','#77675f','#966b5e'],4:['#86655a','#795b53'],5:['#7b675f','#8a8782','#6d635d'],6:['#7b5c52'],2:['#929292'],3:['#95999c'],9:['#888']};
/* roof covering read from satellite pictures: 1 fresh red tile, 2 old brown tile, 3 bitumen or dark sheet, 4 bright sheet metal */
const COVER={1:['#9c6a5c','#a06f60','#96635a'],2:['#83635a','#785950','#8a675b','#7d5f56'],3:['#77767a','#6f7073','#807d7b'],4:['#a4a8ac','#9a9fa3']};
/* J: outlines, ground levels and roofs (ODbL). H: heights and types (CC BY-NC), kept in a file of their own because the two licences do not mix. Joined by row, only here, in memory. */
export function parse(J,H){return J.b.map((a,id)=>{let k=0;const o={id,s:H.s[id],rf:a[k]&1,cv:a[k++]>>1,h:H.h[id]/10,y:a[k++]/10,y2:a[k++]/10};o.k=J.keys[a[k++]];const ni=a[k++];o.n=ni?J.names[ni-1]:'';const nr=a[k++];o.rings=[];for(let r=0;r<nr;r++){const n=a[k++],R=[];for(let i=0;i<n;i++)R.push([a[k++]/10,a[k++]/10]);o.rings.push(R)}
  let n=a[k++];o.rv=[];for(let i=0;i<n;i++)o.rv.push([a[k++]/10,a[k++]/10,a[k++]/10]);n=a[k++];o.rt=[];for(let i=0;i<n;i++){const m=a[k++],f=[];for(let j=0;j<m;j++)f.push(a[k++]);o.rt.push(f)}n=a[k++];o.gb=[];for(let i=0;i<n;i++)o.gb.push([a[k++],a[k++],a[k++]/10,a[k++]/10,a[k++]/10]);
  o.r=o.rings[0];let x=0,z=0;for(const p of o.r){x+=p[0];z+=p[1]}o.x=x/o.r.length;o.z=z/o.r.length;o.b=Math.max((o.y+o.y2)/2,o.y2-(o.s===9||o.s===6?99:o.s===5?.9:1.1));o.top=o.b+o.h;return o})}
/* the old shopping complex in Gura Câmpului: its ground floor is level with the street in front */
export function complex(B){{const h=B.find(o=>Math.hypot(o.x+301,o.z-202)<5&&o.r.length===4);if(h){h.k='hotel';h.s=4;h.h=19.2;h.top=h.b+h.h;h.rf=0;h.fx=6;h.cv=0}const p=B.find(o=>o.k==='primaria');if(p){p.h=11.6;p.top=p.b+p.h;p.rf=0;p.fx=4}const k=B.find(o=>o.k==='forkesch');if(k){const a=Math.atan2(k.r[1][1]-k.r[0][1],k.r[1][0]-k.r[0][0]),c=Math.cos(a)*4.1,s=Math.sin(a)*4.1;k.r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[k.x+u*c-v*s,k.z+u*s+v*c]);k.rings=[k.r]}}const o=B.find(o=>o.s===4&&Math.hypot(o.r[0][0]+877.3,o.r[0][1]+527.6)<1);if(o){o.k='complex';o.s=2;o.b=296.75;o.top=o.b+o.h}}

const FACADE=`
float gA(vec2 p,vec2 b,vec2 a){vec2 d=(b-abs(p))/a;return clamp(d.x+.5,0.,1.)*clamp(d.y+.5,0.,1.);}
float arch(vec2 p,float w,float h,vec2 a){ // base at y=0, round head
  float r=gA(vec2(p.x,p.y-(h-w)*.5),vec2(w,(h-w)*.5),a);float c=clamp((w-length(p-vec2(0.,h-w)))/max(a.x,a.y)+.5,0.,1.)*step(h-w,p.y);return max(r,c);}
float gothic(vec2 p,float w,float h,vec2 a){float r=gA(vec2(p.x,p.y-(h-w*1.5)*.5),vec2(w,(h-w*1.5)*.5),a);vec2 q=vec2(abs(p.x)+w*.6,p.y-(h-w*1.5));float c=clamp((w*1.6-length(q))/max(a.x,a.y)+.5,0.,1.)*step(0.,q.y);return max(r,c);}
varying vec4 vF;varying vec4 vG;varying vec3 vNw;float gGl;vec2 gWN;vec2 gPT;
`;
const FMAIN=`
{float st=vG.x;int sd=int(vG.y*997.+.5);float seed=float(sd)/997.,H=vF.z,v=vF.y,cw=vF.w,shop=step(.5,vG.w)*step(vG.w,1.5);int zz=int(vG.z+.5),nb=zz/32;float fl=max(float(zz-nb*32),1.);float fh=H/fl;vec3 pc=diffuseColor.rgb,wc=pc;gGl=0.;gWN=vec2(0.);gPT=vec2(0.);
float s=vF.x*cw;vec2 a=vec2(max(fwidth(s),.002),max(fwidth(v),.002));float dfade=clamp(1.-a.y*2.5,0.,1.),nfade=clamp(1.-a.y*18.,0.,1.);
int ci=int(floor(vF.x));int bk=ci-(ci/64)*64;float x=(fract(vF.x)-.5)*cw;float fi=clamp(floor(v/fh),0.,fl-1.),y=v-fi*fh;float hw=ih(ci+sd*4099,int(fi)+17),hc=ih(ci+sd*4099,5);
float blank=step(vF.x,-.5);
vec3 N=normalize(vNw),T=vec3(-N.z,0.,N.x),V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,T),V.y,max(dot(V,N),.16));vec2 par=vt.xy/vt.z; // sideways shift per metre of depth
vec2 sun=vec2(dot(uSunD,T),uSunD.y)/max(dot(uSunD,N),.14);float sunny=smoothstep(.0,.12,dot(uSunD,N))*(1.-uNight); // where the shadow of an edge falls, per metre of depth
vec2 uvw=vec2(s+seed*17.,-v);
vec3 pl0=texture(uTC,vec3(uvw/3.,1.)).rgb,pn=texture(uTN,vec3(uvw/3.,1.)).rgb;
vec3 trim=mix(vec3(.74,.72,.675),wc*1.12,.3);if(vG.w>1.5&&vG.w<9.)trim=vec3(.68,.49,.22);
wc*=pl0*1.62;gWN=vec2(pn.x*2.-1.,1.-pn.y*2.)*1.25;
// weather: broad blotches, and long streaks left by rain. Both are blurred reads of the asphalt photograph, 1 on average
float blot=textureLod(uTC,vec3(uvw/vec2(19.,14.)+seed*5.,0.),max(3.6,log2(a.y*70.))).g/.066,strk=textureLod(uTC,vec3(uvw/vec2(5.3,46.)+seed*3.,0.),max(3.2,log2(a.x*190.))).g/.066;
float gy=vW.y-texture2D(uLamp,(vW.xz-uWorld.xy)/uWorld.zw).g;float age=.3+.7*fract(seed*23.7),run=smoothstep(.95,1.55,strk);
wc*=1.+clamp(blot-1.,-.6,.6)*mix(.10,.24,age);wc=mix(wc,vec3(dot(wc,vec3(.33)))*vec3(1.05,1.,.93),clamp(blot-.95,0.,.5)*.45*age); // patches where the colour has faded
{ // splash stains above the ground, soot and rain runs under the eaves, plaster fallen to the brick on the old houses
  float jag=strk*.55+blot*.45-1.,lo=1.-smoothstep(.1,1.5,gy+.9*jag);wc*=1.-.30*lo*age;wc=mix(wc,wc*vec3(.88,.91,.82),lo*.5);
  float top=smoothstep(3.4,.1,H-v);wc*=1.-age*(.13*smoothstep(1.1,.0,H-v+.5*jag)+run*(.05+.20*top));
  if(st<.5&&blank<.5||blank>.5&&st<1.5){float f=vn(vec2(s*.55+seed*70.,v*.6))*.62+vn(vec2(s*2.3,v*2.1+seed*30.))*.28+vn(vec2(s*7.,v*7.))*.1;float th=mix(1.02,.75,age)-.07*lo;float br=smoothstep(th,th+.012,f);
    float mend=smoothstep(.27,.245,f)*step(.35,age);wc=mix(wc,vec3(dot(pc,vec3(.36)))*vec3(1.06,1.,.92)*pl0*1.55,mend*.42); // mended later with a greyer mortar
    if(br>0.){vec3 bc=texture(uTC,vec3(s*.5,-v*.5,5.)).rgb*.8,bn=texture(uTN,vec3(s*.5,-v*.5,5.)).rgb;wc=mix(wc,mix(vec3(dot(bc,vec3(.33))),bc,.75),br);gWN=mix(gWN,vec2(bn.x*2.-1.,1.-bn.y*2.),br);}wc*=1.-.35*smoothstep(th-.03,th,f)*(1.-br);}}
float gl=0.,wd=0.,li=0.,dep=.16,dz=0.;vec3 wood=mix(vec3(.15,.09,.055),vec3(.215,.145,.095),hc),em=vec3(0.),gc=vec3(.035,.042,.05),fr=trim;vec2 gp=vec2(0.),gs=vec2(1.);float mode=0.,sill=0.,lv=2.;
if(st<.5){ // old-town house
  float gl0=clamp(v-gy,-2.6,-.12); // doors and gateways come down to the pavement, whatever the slope of the street
  float gf=step(fi,.5);
  float gate=gf*step(hc,shop>.5?.24:.2)*step(2.2,cw);float shopw=gf*shop*(1.-gate);
  if(dfade>0.){ // corner blocks on some houses, a channelled ground floor on others
    float k=fract(seed*47.3),bs=(vF.x-float((ci/64)*64))*cw,ed=min(bs,float(nb)*cw-bs),rw=v/.42,g=abs(fract(rw)-.5);
    if(k>.72&&blank<.5){float qw=mod(floor(rw),2.)>.5?.52:.34;float m=step(ed,qw)*step(v,H-.5);wc=mix(wc,trim*pl0*1.45,m*.85);wc*=1.-.4*dfade*m*smoothstep(.45,.485,g);wc*=1.-.3*dfade*smoothstep(.03,.0,abs(ed-qw))*step(v,H-.5);}
    else if(k<.3&&fl>1.5&&blank<.5){float m=gf*step(v,fh-.2);wc*=1.-.30*dfade*m*smoothstep(.44,.48,g);gWN.y+=m*smoothstep(.40,.48,g)*sign(fract(rw)-.5)*.8;}}
  float plh=1.-smoothstep(.55,.55+a.y,v);wc=mix(wc,mix(vec3(dot(wc,vec3(.33))),wc,.45)*.62,plh*.9);
  if(gate>.5){float w=min(1.25,cw*.42);vec2 q0=vec2(x,y-gl0);float o=arch(q0,w+.2,2.85-gl0,a),i=arch(q0,w,2.65-gl0,a);dz=o;wc=mix(wc,trim*pl0*1.45,o);wc*=1.-.22*dfade*(o-i)*step(1.6-gl0,q0.y)*smoothstep(.40,.47,abs(fract(atan(x,q0.y-1.4+gl0)*3.2)-.5));vec2 q=q0-par*.30;float i2=arch(q,w,2.65-gl0,a);wc=mix(wc,trim*.42*(.55+.45*smoothstep(2.9,1.,y)),i);wd=i*i2;float bd=smoothstep(.02,.05,abs(fract(q.x*3.2)-.5)),qy=q.y+gl0;wood*=(.7+.5*vn(vec2(q.x*26.,q.y*1.6)))*mix(.5,1.,bd)*(abs(q.x)<.025?.3:1.)*(abs(abs(qy-1.1)-.75)<.05?.6:1.);
    float sh=1.-arch(q+sun*.30,w,2.65-gl0,a+.05);wood*=1.-.55*sh*sunny-.35*smoothstep(1.4,2.8,y);}
  else if(shopw>.5){float dr=step(.72,hw);gs=dr>.5?vec2(.52,(2.4-gl0)*.5):vec2(min(.95,cw*.36),1.);gp=vec2(x,y-(dr>.5?(2.4+gl0)*.5:1.72));fr=mix(wood*1.5,mix(trim,vec3(.16,.19,.17),step(.6,fract(hc*7.))),step(.4,hc));
    float o=gA(gp,gs+.13,a);dz=o*dr;gl=gA(gp,gs,a);wc=mix(wc,fr,o);
    if(dr<.5){vec2 rp=vec2(x,y-.33);float r=gA(rp,vec2(gs.x+.13,.27),a),r2=gA(rp,vec2(gs.x-.02,.15),a+.01);wc=mix(wc,fr*(.86-.2*(r-r2)*dfade),r*step(.4,hc));}
    if(hc>.4&&fract(hc*7.)>.55){float r=gA(vec2(x,y-3.17),vec2(gs.x+.2,.17),a);wc=mix(wc,mix(vec3(.20,.06,.05),vec3(.07,.12,.10),step(.7,hc)),r);}
    li=.92;dep=.12;mode=1.;}
  else{gs=vec2(min(.5,cw*.27),min(.82,fh*.25));gp=vec2(x,y-fh*.54);float o=gA(gp,gs+vec2(.15,.17),a);gl=gA(gp,gs,a);wc=mix(wc,trim*pl0*1.5,o);if(fract(seed*31.)>.55)fr=wood*1.6;
    float sh=step(.62,fract(seed*13.7))*gA(vec2(abs(gp.x)-gs.x-.27,gp.y),vec2(.24,gs.y+.04),a);wc=mix(wc,mix(vec3(.14,.09,.06),vec3(.085,.125,.10),step(.5,fract(seed*5.3)))*(.75+.4*smoothstep(.1,.5,abs(fract(gp.y*11.)-.5))),sh);li=.42;sill=1.;dep=.2;}
}else if(st<1.5){ // suburban house
  float glc=texture2D(uLamp,(vW.xz-T.xz*x-uWorld.xy)/uWorld.zw).g-vW.y+v,sg=vG.w-10.;float lw=step(8191.5,sg);sg-=lw*8192.;float db=mod(sg+.01,64.)-1.,gb=floor(sg/64.+.001)-1.;bool mk=db<61.5;
  float low=lw*step(blank,.9); // on a slope the lower side has a storey of its own below the floor
  float plh=1.-(low>.5?smoothstep(.42,.42+a.y,gy):smoothstep(.5,.5+a.y,v));wc=mix(wc,vec3(.30,.285,.265)*pl0*1.3,plh*.85);
  if(low>.5&&v<.09){dz=1.;wc=mix(wc,trim*pl0*1.3,step(-.07,v));
    if(blank<.2&&abs(float(bk)-gb)<.5){float ht=min(2.2,-.3-glc);vec2 q=vec2(x,v-glc-ht*.5);wc=mix(wc,trim*pl0*1.3,gA(q,vec2(min(1.4,cw*.45),ht*.5+.14),a));wd=gA(q,vec2(min(1.24,cw*.41),ht*.5),a);wood=mix(vec3(.27,.17,.10),vec3(.40,.41,.41),step(.5,fract(seed*19.3)))*(.7+.3*step(.06,fract((q.y+4.)*(fract(seed*7.7)>.5?2.1:5.))));}
    else if(blank<.2&&glc<-1.35){gs=vec2(min(.46,cw*.2),.32);gp=vec2(x,v+.78);wc=mix(wc,trim*pl0*1.3,gA(gp,gs+.09,a));gl=gA(gp,gs,a);li=.12;fr=vec3(.55,.54,.51);sill=.6;mode=4.;dep=.12;}}
  else if(fi<.5&&(mk?abs(float(bk)-db)<.5:hc<.2)){gp=vec2(x,y-1.3);float i=gA(gp,vec2(.48,1.05),a);wd=gA(gp-par*.12,vec2(.48,1.05),a)*i;float o=gA(gp,vec2(.6,1.16),a);wc=mix(wc,trim,o);wc=mix(wc,trim*.45,i);wood*=(.8+.4*step(.1,abs(fract(gp.y*1.1)-.5)))*(.55+.45*smoothstep(1.05,.75,gp.y));}
  else{gs=vec2(min(.62,cw*.28),.62);gp=vec2(x,y-fh*.52);wc=mix(wc,trim*pl0*1.4,gA(gp,gs+.1,a));gl=gA(gp,gs,a);li=.4;fr=fract(seed*41.)>.45?vec3(.70,.71,.72):wood*1.5;sill=1.;}
}else if(st<2.5){ // apartment block: stair column, loggias, windows of several sizes, panel joints or thermal insulation
  float ins=step(.24,fract(seed*7.13));int lay=sd-(sd/3)*3,P=lay==0?6:lay==1?5:7,per=nb>=5?bk-(bk/P)*P:9;
  float stair=per==(lay==0?3:lay==1?2:4)?1.:0.,bal=(lay==0?(per==1||per==5):lay==1?(per==0||per==4):(per==1||per==2||per==6))?1.:0.;
  float side=0.;if(nb<4){float keep=(bk==nb/2&&ih(ci/64+sd,3)>.3)?1.:0.;if(keep<.5)blank=max(blank,.4);side=1.;}
  float fb=fract(seed*3.7);vec3 acc=fb<.33?vec3(.46,.25,.16):fb<.6?vec3(.24,.32,.38):fb<.8?vec3(.52,.40,.20):vec3(.30,.36,.25);
  float band=(stair>.5||per==P-1||side>.5&&bk==nb/2)?1.:0.;
  float plain=ins;
  if(ins>.5){wc=mix(wc,wc*1.06,.8);wc=mix(wc,acc*pl0*1.6*(.93+.07*blot),band*step(.72,fract(seed*17.))*.8);wc=mix(wc,mix(wc,acc,.6),step(fl-1.,fi)*step(.62,fract(seed*29.)));}
  else{vec3 cn=texture(uTC,vec3(uvw/3.,6.)).rgb;wc=mix(wc,mix(vec3(dot(pc,vec3(.33))),pc,.45)*cn*1.8*(1.+clamp(blot-1.,-.5,.5)*.22)*(1.-run*age*.16),.88)*(.91+.14*ih(ci,int(fi)+3));
    // flats insulated one at a time by their owners: smooth squares of another colour among the bare panels
    float own=blank<.3?step(ih(ci/2+sd*77,int(fi)+41),.13)*step(.5,fi)*(1.-stair):0.;plain=own;float oh=ih(ci/2+sd*77,int(fi)+43);
    wc=mix(wc,(oh<.3?vec3(.62,.55,.40):oh<.55?vec3(.56,.59,.55):oh<.8?vec3(.66,.64,.59):vec3(.60,.46,.36))*pl0*1.5*(1.-run*.12),own);
    float jd=min(abs(y),abs(fh-y)),ex=cw*.5-abs(x);float jn=max(1.-smoothstep(.012,.03+a.y,jd),1.-smoothstep(.012,.03+a.x,ex))*dfade*(1.-own);wc*=1.-.5*jn;
    float tar=max(smoothstep(.14,.05,jd+.06*(strk-1.)),smoothstep(.12,.04,ex+.05*(blot-1.)))*step(.45,age)*(1.-own);wc=mix(wc,vec3(.42,.415,.40)*cn*1.5,tar*.30*(1.-jn)); // joints smeared over with cement
    wc*=1.-.20*(1.-smoothstep(0.,.45,fh-y+.5*(1.-strk)))*dfade*(1.-own);}
  float ground=step(fi,.5);
  wc=mix(wc,mix(vec3(.24,.235,.23)*pl0*1.5,wc*.75,.25)*(.9+.12*blot),1.-smoothstep(.75,.75+a.y,v));
  if(shop>.5&&ground>.5&&nb>=5){gs=vec2(cw*.46,1.12);gp=vec2(x,y-1.42);gl=gA(gp,gs,a);fr=ih(ci/3+sd,9)>.5?vec3(.50,.51,.52):vec3(.15,.16,.17);wc=mix(wc,vec3(.3,.31,.32),gA(gp,gs+.1,a));li=.8;mode=1.;dep=.08;
    if(y>2.12){float sg=ih(ci/3+sd,11);gl=0.;wc=mix(wc,sg<.25?vec3(.33,.07,.06):sg<.5?vec3(.09,.17,.28):sg<.7?vec3(.10,.24,.15):sg<.85?vec3(.55,.54,.51):vec3(.46,.33,.08),gA(vec2(x,y-2.36),vec2(cw*.5,.22),a));}}
  else if(stair>.5){if(ground>.5){gs=vec2(.72,1.08);gp=vec2(x,y-1.1);float o=gA(gp,gs+.12,a);wc=mix(wc,vec3(.32,.31,.3),o);gl=gA(gp,gs,a);fr=hc>.5?vec3(.2,.21,.23):vec3(.24,.15,.10);li=.95;dep=.3;mode=2.;}else{gs=vec2(.62,.46);gp=vec2(x,mod(y+fh*.5,fh)-fh*.5-.1);gl=gA(gp,gs,a)*step(fh*.7,v);li=.3;fr=vec3(.42,.43,.44);sill=.6;mode=4.;}}
  else if(bal>.5&&ground<.5){vec2 rs=vec2(cw*.46,fh*.5-.09);gp=vec2(x,y-fh*.5-.04);float glz=step(.38,hw);gs=vec2(cw*.44,.72);gp=vec2(x,y-1.83);
    if(glz>.5){gl=gA(gp,gs,a);float ft=fract(hw*9.);fr=ft>.75?vec3(.33,.31,.28):ft>.62?vec3(.26,.17,.11):vec3(.68,.69,.70);dep=.03;wc=mix(wc,fr,gA(vec2(x,y-fh*.5),rs,a));mode=3.;}
    else{float o=gA(vec2(x,y-fh*.5),rs,a);float ls=1.-gA(vec2(x,y-fh*.5)+sun*.8,rs,a+.05);wc=mix(wc,wc*(.72-.34*smoothstep(.6,fh,y))*(1.-.45*ls*sunny),o);gp=vec2(x+cw*.12,y-1.35);gs=vec2(cw*.26,1.);gl=gA(gp,gs,a)*o;fr=vec3(.6);dep=.9;}
    float pn2=gA(vec2(x,y-.56),vec2(cw*.48,.54),a);vec3 bc=ins>.5?mix(pc,acc,.55):mix(pc*.8,vec3(.30,.27,.22),step(.6,fract(hw*5.)));wc=mix(wc,bc*pl0*1.5*(1.-run*.3*age)*(.84+.16*smoothstep(.08,.14,abs(fract(x*6.)-.5))),pn2);wc*=1.-.45*gA(vec2(x,y-.05),vec2(cw*.48,.07),a+.03);gl*=1.-pn2;li=.5;}
  else{float wv=ih(ci+sd*4099,7);fr=hw>.3?vec3(.70,.71,.72):hw>.12?vec3(.31,.24,.17):vec3(.50,.48,.44);
    if(wv<.32){gs=vec2(min(1.02,cw*.35),.69);gp=vec2(x,y-1.54);lv=3.;}
    else if(wv<.62){gs=vec2(min(.78,cw*.28),.69);gp=vec2(x,y-1.54);}
    else if(x>cw*.1){gs=vec2(min(.32,cw*.11),.42);gp=vec2(x-cw*.30,y-1.81);lv=1.;hw=fract(hw*3.7+.31);}
    else{gs=vec2(min(.64,cw*.215),.69);gp=vec2(x+cw*.17,y-1.54);}
    if(plain>.5)wc=mix(wc,mix(vec3(.70,.69,.66),wc,.35),gA(gp,gs+.09,a)*step(blank,.2)*.7);else wc*=1.-.22*(gA(gp,gs+.07,a+.02))*step(blank,.2);
    gl=gA(gp,gs,a);li=.5;dep=plain>.5?.24:.14;sill=1.;
    if(blank<.2&&fi>.5&&ih(ci*3+int(fi),sd+9)<.13){float ax=min(cw*.5,min(.78,cw*.29)+.55);vec2 ap=vec2(x-ax+.08,y-1.02);wc*=1.-.35*gA(ap+vec2(.05,.14),vec2(.36,.30),a+.12);wc=mix(wc,vec3(.62,.63,.61),gA(ap,vec2(.36,.27),a));}} // outdoor unit of an air conditioner
}else if(st<3.5){ // hall
  wc*=mix(1.,.80+.3*smoothstep(.15,.4,abs(fract(s*3.4)-.5)),dfade);wc*=1.-run*.22;wc=mix(wc,pc*.55*vec3(1.05,.8,.62),smoothstep(.62,.8,vn(vec2(s*1.9,v*.35))*.7+.4*vn(vec2(s*8.,v*2.)))*age*.7);gp=vec2(x,v-H+1.5);gs=vec2(cw*.44,.55);gl=gA(gp,gs,a);li=.16;fr=vec3(.3);dep=.08;mode=4.;sill=1.;if(hc<.16){float d=gA(vec2(x,v-1.6),vec2(min(1.7,cw*.42),1.6),a);wd=d;wood=vec3(.17,.21,.24)*(.7+.3*step(.12,fract(v*3.)))*(1.-run*.2);gl*=1.-d;}
}else if(st<4.5){ // public building
  if(dfade>0.&&fi<.5&&blank<.5){float g=abs(fract(v/.45)-.5);wc*=1.-.25*dfade*step(v,fh-.2)*smoothstep(.45,.485,g);}
  wc=mix(wc,mix(vec3(dot(wc,vec3(.33))),wc,.5)*.62,1.-smoothstep(.8,.8+a.y,v));gs=vec2(min(.72,cw*.3),fh*.27);gp=vec2(x,y-fh*.52);wc=mix(wc,trim*pl0*1.5,gA(gp,gs+.12,a));gl=gA(gp,gs,a);li=.34;fr=vec3(.66,.66,.64);dep=.24;sill=1.;
}else if(st<5.5){ float mt=step(.5,fract(seed*3.3));wc=mix(pc*(.6+.55*vn(vec2(s*22.,v*1.3)))*(1.-.6*smoothstep(.45,.49,abs(fract(s*5.)-.5))),wc,mt);if(hc<.35){wd=gA(vec2(x,v-1.05),vec2(min(1.1,cw*.38),1.05),a);wood=mix(wood,vec3(.14,.17,.165),step(.2,hc))*(.75+.4*step(.1,abs(fract(x*4.)-.5)))*(1.-run*.25)*(.6+.4*smoothstep(2.1,1.7,v));}
}else{ // church
  float gh=H*.66;float w=min(.72,cw*.2);vec2 q=vec2(x,v-H*.2);float o=gothic(q+vec2(0.,.22),w+.3,gh+.5,a);gl=gothic(q,w,gh,a);wc=mix(wc,vec3(.62,.42,.17)*pl0*1.4,o);gp=q-vec2(0.,gh*.5);gs=vec2(w,gh*.5);li=1.;dep=.4;wc=mix(wc,wc*.7,1.-smoothstep(1.1,1.1+a.y,v));fr=vec3(.3,.25,.2);
}
float open=1.-step(.2,blank);gl*=open;wd*=open;
if(blank>.5)wc=mix(wc,pc*pl0*1.45,.25);
if(sill>.1&&open>.5){float b=-gs.y-.08-gp.y;if(b>0.){ // rain drips off both ends of a sill, soot settles just below it
  float e=abs(abs(gp.x)-gs.x-.03),d=exp(-b*1.7);wc*=1.-sill*(.25+.75*age)*d*(.34*smoothstep(.16,.0,e-.05*strk)+.26*run*step(abs(gp.x),gs.x))-.20*sill*smoothstep(.14,.0,b)*step(abs(gp.x),gs.x+.12);}}
if(gl>.003){float k=mix(0.,dep,dfade);vec2 g1=gp-par*k;float in1=st>5.5?gothic(g1+vec2(0.,gs.y),gs.x,gs.y*2.,a):gA(g1,gs,a);vec3 rv=trim*(g1.y>gs.y?.30:g1.y<-gs.y?.85:.5);if(mode>2.5&&mode<3.5)rv=fr*.6; // the jambs of the opening
 vec2 q=g1/gs;float bw=mode>.5&&mode<1.5?.05:.07;float frame=1.-gA(g1,gs-bw,a);bool shopm=mode>.5&&mode<1.5;
 float leaf=0.,mull; // sashes: where they meet, and which one this pixel is on
 if(st>5.5)mull=max(1.-smoothstep(.03,.05+a.x,abs(g1.x)),1.-smoothstep(.02,.04,abs(fract(g1.y*.8)-.5)));
 else if(mode>2.5){float u=g1.x/gs.x*(mode>3.5?1.:2.)+(mode>3.5?.5:0.);leaf=floor(u);mull=1.-smoothstep(.028,.038+a.x,min(fract(u),1.-fract(u))*gs.x/(mode>3.5?1.:2.));}
 else if(st>1.5&&st<3.5&&!shopm){float mx=lv>2.5?abs(g1.x)-gs.x*.36:lv>1.5?g1.x-gs.x*.12:9.;leaf=lv>2.5?(abs(g1.x)<gs.x*.36?0.:sign(g1.x)):step(0.,mx);mull=1.-smoothstep(.038,.048+a.x,abs(mx));}
 else if(shopm){leaf=step(0.,g1.x);mull=max(1.-smoothstep(.02,.03+a.x,abs(g1.x)),1.-smoothstep(.02,.03+a.y,abs(g1.y-gs.y*.55)));}
 else{leaf=step(0.,g1.x)+2.*step(gs.y*.3,g1.y);mull=max(1.-smoothstep(.034,.044+a.x,abs(g1.x)),1.-smoothstep(.026,.036+a.y,abs(g1.y-gs.y*.3)));}
 float tl=fract(hw*71.3+leaf*.381+.17);gPT=(vec2(tl,fract(tl*17.7))-.5)*vec2(.07,.045)*(1.-clamp(a.y*3.,0.,.8));
 float home=(st<2.5&&mode<.5||mode>2.5&&mode<3.5)?1.:0.;if(home>.5&&mode<.5&&leaf>.5&&fract(hw*61.7)>.94){gPT.x+=.30;mull=max(mull,1.-smoothstep(.0,.03+a.x,gs.x-abs(g1.x)-.10));} // a sash left ajar catches another piece of the sky
 float bars=max(frame,mull*mix(.4,1.,dfade));
 float on=step(ih(ci*7+sd*31+1,int(fi)*13+3),li*uLit*(li>.9?1.6:1.));vec3 warm=mix(vec3(1.,.56,.22),vec3(1.,.78,.50),fract(hw*7.3));if(fract(hw*31.)>.93)warm=vec3(.55,.68,1.);if(st>5.5)warm=vec3(1.,.55,.2);
 // a room behind the glass: curtains just inside, then side walls, ceiling, back wall and dark shapes of furniture
 vec2 q2=(g1-par*.10)/gs;float cl=shopm||mode>1.5&&mode<2.5||mode>3.5?0.:smoothstep(.50,.56,abs(q2.x)+.05*sin(g1.y*3.+hw*30.))*step(.35,fract(hw*17.));float cs=q2.x*gs.x*48.;float fold=mix(.72,.72+.28*sin(cs+1.6*sin(cs*.31+hw*9.)),clamp(1.-a.x*14.,0.,1.));
 float nk=fract(hw*23.),net=home*step(.32,nk)*(1.-cl)*(nk<.5?smoothstep(.12,.04,q2.y):1.);
 float rb=home*step(.86,fract(hw*41.3))*step(1.-(.25+1.6*fract(hw*53.9)),q.y)*(1.-frame);
 float rd=2.6;vec3 rp=vec3(g1,0.),rdir=vec3(-par,1.);vec2 sg=vec2(rdir.x<0.?-1.:1.,rdir.y<0.?-1.:1.);vec2 rm=vec2(1.7,1.35);vec2 tw=(rm*sg-rp.xy)/(rdir.xy+vec2(1e-4)*sg);float tt=min(min(abs(tw.x),abs(tw.y)),rd);vec3 hp=rp+rdir*tt;float shade=tt>=rd-.001?.62+.25*step(.0,sin(hp.x*3.+hw*20.))*step(hp.y,.0+.5*fract(hw*13.)):abs(tw.y)<abs(tw.x)?(rdir.y>0.?.95:.35):.5;shade*=1./(1.+.10*tt*tt);if(shopm)shade*=.6+.9*vn(vec2(hp.x*6.,hp.y*5.)+hw*30.);
 float day=1.-uNight*.92;vec3 cloth=mix(vec3(.30,.295,.28),mix(vec3(.26,.20,.13),vec3(.17,.20,.19),step(.6,fract(hw*19.))),step(.7,fract(hw*11.)));
 vec3 room=warm*on*mix(shade,.95*fold+.05,net*.45);room=mix(room,warm*on*.62*fold,cl);room*=1.-rb*.93;
 em=room*mix(shopm?.34:.20,1.05,uNight)*(1.-bars);
 // shadow of the lintel and of the jamb on the pane, and the darkness that always hangs at the top of a deep opening
 float sh=1.-gA(g1+sun*max(k,.05),gs,a+.03);float occ=mix(1.,.42+.58*smoothstep(-.02,.09+dep*1.1,gs.y-g1.y),step(mode,2.4))*(1.-.5*sh*sunny);
 vec3 gcol=gc*(1.+shade);gcol=mix(gcol,cloth*fold*.62*day,cl*.85);gcol=mix(gcol,vec3(.36,.365,.36)*(.55+.45*fold)*day,net*.55);gcol=mix(gcol,vec3(.52,.51,.47)*(.78+.22*smoothstep(.1,.3,fract(g1.y*18.))*nfade),rb);
 if(shopm&&dfade>0.){vec2 dc=(g1-par*.5)*vec2(6.2,2.3)+vec2(hw*40.,.35),id=floor(dc);float hh=h21(id+hw*9.+.5),h2=fract(hh*7.3);vec3 gd=mix(vec3(.17,.15,.125),hh<.4?vec3(.15,.095,.08):hh<.7?vec3(.21,.195,.165):vec3(.095,.115,.13),.7);vec2 fd=fract(dc);float m=gA(fd-vec2(.5,.10+.18+.17*h2),vec2(.30+.18*h2,.18+.17*h2),a*vec2(6.2,2.3)*1.5+.06)*step(.2,hh);m=max(m,smoothstep(.12,.08,fd.y));m*=step(id.y,.5)*step(-3.,id.y)*dfade;gcol=mix(gcol,gd*(.3+.45*day),m*.7);em*=1.-.5*m;} // goods on display behind the pane
 vec3 fc=fr*.92;gcol=mix(gcol,fc,bars)*occ;
 vec3 inn=mix(rv*mix(1.,occ,.4),gcol,in1);wc=mix(wc,inn,gl);gGl=gl*in1*(1.-bars)*(1.-rb*.7)*mix(1.,occ,.35);gGlow+=em*gl*in1*(1.-bars);gWN*=1.-gl;}
if(v<-.02&&st<5.5&&dz<.5){vec3 bn=texture(uTC,vec3(uvw/3.,6.)).rgb;wc=mix(vec3(.24,.225,.205),pc*.5,.25)*bn*1.6*(.8+.2*blot);gl=0.;wd=0.;gGl=0.;gGlow=vec3(0.);}wc=mix(wc,wood,wd);gWN*=1.-wd;
{float dr=1.-smoothstep(.02,.24,gy+.3*strk-.17);gSnow=max(gSnow,dr*.85);}
gWN*=nfade;
diffuseColor.rgb=max(wc,vec3(.004));}
`;
export const WOUT='if(gGl>.01){vec3 nn=normalize(vNw+vec3(vn(vW.xz*.9+vW.y),0.,vn(vW.xz*1.1-vW.y))*.03-.015+vec3(-vNw.z,0.,vNw.x)*gPT.x+vec3(0.,gPT.y,0.));vec3 I=normalize(vW-cameraPosition),R=reflect(I,nn);float F=.09+.91*pow(1.-clamp(-dot(I,nn),0.,1.),4.);outgoingLight+=mirror(R)*F*gGl*.85;}';
const ROOFM=`
{vec3 q=vW;float fl=vR.y;vec3 rc=diffuseColor.rgb;gWR=vec3(0.);
 vec3 N0=normalize(vNw);gUn=dot(cameraPosition-vW,N0)<0.?-1.:1.;
 vec2 t=normalize(vec2(-N0.z,N0.x)+1e-5);float sl=max(.3,sqrt(max(1.-N0.y*N0.y,0.)));vec2 uv=vec2(dot(q.xz,t),-q.y/sl);
 // the last term is stretched down the slope: melt-water and sliding snow leave long tongues, not round spots
 float n=.52*vn(q.xz*.16+vR.x*50.)+.18*vn(q.xz*.7)+.09*vn(q.xz*3.1)+.21*vn(vec2(uv.x*1.5,uv.y*.33)+vR.x*30.);
 float hg=0.,cov=0.;
 if(fl>1.5){ // chimneys, vents, the dark fronts of dormers
   if(N0.y<.2){float b=texture(uTC,vec3(uv*.62,5.)).g/.18;rc*=.45+.5*b;rc*=1.-.35*smoothstep(.4,.9,vn(uv*vec2(5.,1.2)));}
   else cov=0.;
 }else if(gUn<0.){ // seen from below: the boards under the eaves
   float bd=abs(fract(uv.x*6.5)-.5);rc=mix(vec3(.27,.23,.19),vec3(.42,.40,.36),step(.5,fract(vR.x*9.7)))*(.8+.3*vn(vec2(uv.x*26.,uv.y*2.)))*(1.-.45*smoothstep(.44,.49,bd));
 }else if(fl>.8){ // eave: gutter below, the cut edge of the snow above it, uneven along the wall
   float h=clamp((fl-1.)*2.5,0.,1.),e=.30+.38*vn(vec2(uv.x*1.3,vR.x*40.))+.14*vn(vec2(uv.x*7.,2.));float w=fwidth(h)+.03;cov=smoothstep(e-w,e+w,h)*uSnowAmt;
   rc=mix(vec3(.30,.31,.32),vec3(.16,.105,.085),step(.55,fract(vR.x*17.3)))*(.55+.6*smoothstep(.0,.25,h));gWR=vec3(0.,.25+1.1*h,0.)*cov;
 }else{
   if(N0.y<.965&&N0.y>.15){if(fl<.2){vec3 tc=texture(uTC,vec3(uv/2.4,2.)).rgb,tn=texture(uTN,vec3(uv/2.4,2.)).rgb;float lm=dot(tc,vec3(.33));rc*=mix(vec3(lm/.128),tc/vec3(.29,.092,.05),.55);float ag=vn(q.xz*.8+7.);rc=mix(rc*(.62+.45*ag),vec3(.17,.165,.14)*(lm/.128),.34*smoothstep(.45,.85,vn(uv*vec2(1.1,.7)+3.)));
       float row=uv.y/2.4*16.,hf=clamp(1.4-fwidth(row)*2.4,0.,1.);hg=mix(.05,(1.-fract(row))*.10,hf);vec2 nn=tn.xy*2.-1.;gWR=(vec3(t.x,0.,t.y)*nn.x+normalize(N0*N0.y-vec3(0.,1.,0.))*nn.y)*hf;}
     else{float fx=uv.x*1.8,sm=abs(fract(fx)-.5),hf=clamp(1.4-fwidth(fx)*2.4,0.,1.);rc*=.8+.35*vn(vec2(uv.x*2.,uv.y*.4));rc=mix(rc,vec3(.23,.13,.085),smoothstep(.62,.85,vn(uv*vec2(1.7,.4)))*.5);gWR=vec3(t.x,0.,t.y)*(fract(fx)-.5>0.?1.:-1.)*smoothstep(.44,.49,sm)*.5*hf;}}
   float steep=smoothstep(.5,.93,N0.y);// snow goes first from slopes that face the sun, and from the roofs of heated houses
   float sun=smoothstep(-.1,.65,N0.z)*.22,warm=fract(vR.x*7.31),melt=.10+sun+.20*warm*warm*warm-.20*steep-.16*smoothstep(1.1,.15,vR.z);
   cov=N0.y<.2?0.:smoothstep(melt-.05,melt+.19,n-hg);cov=max(cov,.16*(1.-hg*8.));cov=min(cov*uSnowAmt,mix(.95,.99,steep));
   gWR*=1.-cov*.88;vec3 sn=texture(uTN,vec3(q.xz*.21,4.)).rgb;gWR+=vec3(sn.x*2.-1.,0.,sn.y*2.-1.)*cov*.7;}
 if(cov>0.)rc=mix(rc,texture(uTC,vec3(q.xz*.25,4.)).rgb*(fl>.8?.90:.80+.14*n),cov);gRS=cov;diffuseColor.rgb=rc;}
`;
const old=c=>{const l=c[0]*.21+c[1]*.72+c[2]*.07;if(l<=.46)return c;const k=(.46+(l-.46)*.42)/l;return c.map(v=>v*k)},HOUSE=['#d3c49c','#c98f7e','#d8d1c2','#a9b98f','#cfa95e','#a3b7c4','#d6c7a8','#c9a48f','#b7c2a4','#e0dacb','#c7b06f','#b98a74'].map(c=>old(col(c)));
/* Apartment blocks: every stairway has paid for its own insulation and picked its own colour, so a long block changes colour along its length
   (after aerial photographs of Vitrometan, 2023, and Gura Câmpului, 2026, in the local press) */
const SCARA=['#a9cbb0','#b5cf9c','#dfb95c','#d98c4a','#dcd0ac','#dcdcd6','#dca9a8','#d99c80','#c3b2c6','#9fbcd4','#b9b6ae','#dcdcd6','#d8c79a','#b5cbb8'].map(c=>{const v=col(c),l=v[0]*.21+v[1]*.72+v[2]*.07;return old(v.map(a=>l+(a-l)*.66))});
function stairs(o,wc){let A=0,B=0,m=0;for(const r of o.rings)for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>m){m=l;A=(q[0]-p[0])/l;B=(q[1]-p[1])/l}}
  let a=1e9,b=-1e9;for(const p of o.r){const t=p[0]*A+p[1]*B;a=Math.min(a,t);b=Math.max(b,t)}const n=Math.max(1,Math.round((b-a)/17)),c=[];let k=Math.floor(hash(o.id,61)*SCARA.length);
  for(let i=0;i<n;i++){if(i&&hash(o.id*7+i,62)<.5)k=Math.floor(hash(o.id*11+i,63)*SCARA.length);c.push(hash(o.id*5+i,64)<.12?wc:SCARA[k])}
  return(x,z)=>c[clamp(Math.floor((x*A+z*B-a)/(b-a)*n),0,n-1)]}
function row(o,p,q,L,n,ei,wc){
  if(o.s===2&&!o.k&&!look(o)){const f=o.sca??=stairs(o,wc),R=[];if(n<2)return[[0,1,f((p[0]+q[0])/2,(p[1]+q[1])/2)]];for(let i=0;i<n;i++){const t=(i+.5)/n,k=f(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t),l=R[R.length-1];if(l&&l[2]===k)l[1]=(i+1)/n;else R.push([i/n,(i+1)/n,k])}return R}
  if(house(o)||look(o))return[[0,1,wc]];if(o.k==='schuller')return[[0,1,ei>5&&ei<9?old(col('#d9a294')):wc]];
  if(o.s!==0||L<17||o.ed.length&&o.r.length<9||n<6)return[[0,1,wc]];
  const m=Math.max(2,Math.round(L/13)),R=[];let a=0;for(let i=1;i<=m;i++){const b=i===m?n:Math.round(n*(i+.35*(hash(o.id*7+i,ei)-.5))/m);if(b<=a)continue;R.push([a/n,b/n,i===1&&hash(o.id,ei)<.5?wc:HOUSE[Math.floor(hash(o.id*13+i,ei+5)*HOUSE.length)]]);a=b}return R}
export function buildBuildings(B,world,scene){
  const chunks=new Map(),CS=256;const get=(x,z)=>{const k=Math.floor(x/CS)+','+Math.floor(z/CS);let c=chunks.get(k);if(!c)chunks.set(k,c={wp:[],wn:[],wc:[],wf:[],wg:[],wi:[],rp:[],rn:[],rc:[],rr:[],ri:[]});return c};
  const wallMat=patch(new THREE.MeshLambertMaterial({vertexColors:true}),{facade:2,vDecl:'attribute vec4 aF;attribute vec4 aG;varying vec4 vF;varying vec4 vG;varying vec3 vNw;',vMain:'vF=aF;vG=aG;vNw=normal;',fDecl:FACADE,fColor:FMAIN,fNormal:'{vec3 Nn=normalize(vNw);normal=normalize((viewMatrix*vec4(normalize(Nn+vec3(-Nn.z,0.,Nn.x)*gWN.x+vec3(0.,gWN.y,0.)),0.)).xyz);}',fOut:WOUT+'if(vG.x>5.5&&vG.x<6.5){outgoingLight+=diffuseColor.rgb*vec3(1.,.6,.24)*uFlood*(1.-gSnow*.3)*(.10+.52*exp(-vF.y*.07));}'});
  const roofMat=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{roof:2,vDecl:'attribute vec3 aR;varying vec3 vR;varying vec3 vNw;',vMain:'vR=aR;vNw=normal;',fDecl:'varying vec3 vR;varying vec3 vNw;vec3 gWR;float gRS;float gUn;',fColor:ROOFM,fNormal:'normal=normalize((viewMatrix*vec4(normalize(normalize(vNw)*gUn+gWR),0.)).xyz);'});
  const chim=[];
  for(const o of B){if(o.s===9)continue;const c=get(o.x,o.z),sdi=Math.round(hash(o.id,3)*997),sd=sdi/997,dsq=Math.hypot(o.x,o.z),pal=PAL[o.s],rpal=ROOF[o.s];
    let wc=col(pal[Math.floor(hash(o.id,1)*pal.length)]),rc=col(rpal[Math.floor(hash(o.id,2)*rpal.length)]);
    if(o.cv&&o.s!==5){const P=COVER[o.cv];rc=col(P[Math.floor(hash(o.id,2)*P.length)])}
    const sq=house(o),lk=look(o);if(sq){wc=aged(sq.c);rc=col(sq.r)}if(o.k==='complex')wc=col('#b9b3a6');if(o.k==='schuller')wc=col('#f0ede4');if(o.k==='sinagoga')wc=col('#d8c48c');if(o.k==='primaria')wc=col('#cfcabd');if(o.k==='hotel')wc=col('#c9c8c4');if(o.s===0&&Math.hypot(o.x-40,o.z+83)<4)wc=col('#c9a765');if(o.k==='sinagoga')wc=col('#b29b6c');if(lk&&lk.wc){wc=aged(lk.wc);rc=col(lk.rc)}
    {const l=wc[0]*.21+wc[1]*.72+wc[2]*.07;if(l>.46){const k=(.46+(l-.46)*.42)/l;wc=[wc[0]*k,wc[1]*k,wc[2]*k]}} // old limewash is never as bright as snow
    const fhT={0:3.7,1:3,2:2.85,3:20,4:3.6,5:20,6:50}[o.s],fl=o.fx||(o.k==='complex')?o.fx||1:Math.max(1,Math.round(o.h/fhT)),shop=o.k==='schuller'?0:o.s===0&&dsq<175?1:0,sp={0:2.5,1:3,2:3.1,3:4.2,4:2.5,5:3,6:4.6}[o.s];
    let eN=0;o.all=o.rings.flat();o.sdi=sdi;o.fl=fl;o.wc=wc;o.rc=rc;o.ed=[];for(const r of o.rings)for(let i=0;i<r.length;i++){const ei=eN++;const p=r[i],q=r[(i+1)%r.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)continue;
      // rings run counter-clockwise in (x,z); the outward normal is (dz,-dx)
      const nx=(q[1]-p[1])/L,nz=-(q[0]-p[0])/L;const n=Math.min(63,Math.max(1,Math.round((L-.5)/sp)));let shp=o.k==='complex'&&L>9?1:shop;if(o.s===2&&L>18){const nr=world.near((p[0]+q[0])/2+nx*6,(p[1]+q[1])/2+nz*6,e=>e.c==='primary'||e.c==='secondary'||e.c==='tertiary');if(nr&&nr.d<16&&hash(o.id,31)<.75)shp=1}if(o.s===1)shp=mark(world,o,ei,p,q);const bl=L<1.7||(o.s===5&&L<2.4)||o.k==='schuller'||o.k==='hotel'||o.k==='primaria'||lk&&lk.blank.includes(ei)||sq&&(ei===0||o.rf&&ei!==2&&o.gb.some(g=>g[0]===ei||g[1]===ei&&g[0]===(ei+1)%4));const b=c.wp.length/3;const lo=o.y-.7-o.b;
      const top=o.rf?o.h:o.h+(o.s===5?.05:.55);
      o.ed.push({p,q,L,nx,nz,n:bl?0:n,ei,shp,top});const u0=bl?-3:ei*64,u1=bl?-2:ei*64+n,w=bl?L:L/n;
      /* a merged row of houses is painted house by house; the breaks fall between two windows */
      for(const[t0,t1,k]of row(o,p,q,L,bl?0:n,ei,wc)){const b=c.wp.length/3,x0=p[0]+(q[0]-p[0])*t0,z0=p[1]+(q[1]-p[1])*t0,x1=p[0]+(q[0]-p[0])*t1,z1=p[1]+(q[1]-p[1])*t1,a0=u0+(u1-u0)*t0,a1=u0+(u1-u0)*t1;
        c.wp.push(x0,o.y-.7,z0,x1,o.y-.7,z1,x1,o.b+top,z1,x0,o.b+top,z0);for(let m=0;m<4;m++){c.wn.push(nx,0,nz);c.wc.push(...k);c.wg.push(o.s,sd,fl+Math.min(63,n)*32,shp)}c.wf.push(a0,lo,o.h,w,a1,lo,o.h,w,a1,top,o.h,w,a0,top,o.h,w);c.wi.push(b,b+2,b+1,b,b+3,b+2)}}
    const rv=(x,y,z,nx,ny,nz,k,f,eh=9)=>{c.rp.push(x,y,z);c.rn.push(nx,ny,nz);c.rc.push(...k);c.rr.push(sd,f,eh);return c.rp.length/3-1};
    if(o.rf){const V=o.rv,nb=o.rings.reduce((a,r)=>a+r.length,0),all=o.rings.flat();
      for(const g of o.gb){const p=all[g[0]],q=all[g[1]],b=c.wp.length/3,L=Math.hypot(q[0]-p[0],q[1]-p[1]);const fw=g[1]===g[0]+1||g[0]>g[1]+1?1:-1,nx=(q[1]-p[1])/L*fw,nz=-(q[0]-p[0])/L*fw;c.wp.push(p[0],o.top,p[1],q[0],o.top,q[1],g[2],o.top+g[4],g[3]);for(let k=0;k<3;k++){c.wn.push(nx,0,nz);c.wc.push(...wc);c.wg.push(o.s,sd,fl+32,0)}c.wf.push(-3,o.h+.4,o.h,L,-2,o.h+.4,o.h,L,-2.5,o.h+g[4],o.h,L);
        // face the outward side whatever order the edge came in
        c.wi.push(b,b+1,b+2,b,b+2,b+1)}
      for(const f of o.rt){let nx=0,ny=0,nz=0;for(let i=0;i<f.length;i++){const a=V[f[i]],d=V[f[(i+1)%f.length]];nx+=(a[2]-d[2])*(a[1]+d[1]);ny+=(a[1]-d[1])*(a[0]+d[0]);nz+=(a[0]-d[0])*(a[2]+d[2])}
        const l=Math.hypot(nx,ny,nz)||1;const s=ny<0?-1:1;const id=f.map(i=>rv(V[i][0],o.top+V[i][2],V[i][1],nx/l*s,ny/l*s,nz/l*s,rc,o.s===3||o.s===5&&hash(o.id,44)<.45?.4:0,V[i][2]));
        const pts=f.map(i=>new THREE.Vector2(V[i][0],V[i][1]));if(f.length===3)c.ri.push(...(s>0?[id[0],id[1],id[2]]:[id[0],id[2],id[1]]));else for(const t of THREE.ShapeUtils.triangulateShape(pts,[]))c.ri.push(id[t[0]],id[t[1]],id[t[2]]);
        // eave edge: a lip of snow over a dark gutter
        for(let i=0;i<f.length;i++){const A=f[i],D=f[(i+1)%f.length],a=V[A],d=V[D];if(a[2]>=-1e-6||d[2]>=-1e-6||o.s===5)continue;const L=Math.hypot(d[0]-a[0],d[1]-a[1]);if(L<.4)continue;const ex=(d[1]-a[1])/L,ez=-(d[0]-a[0])/L,sg=(ex*(a[0]-o.x)+ez*(a[1]-o.z))>0?1:-1;const y=o.top;
          const t=.12+.06*hash(o.id,i);const v=[rv(a[0],y+a[2]-.05,a[1],ex*sg,.1,ez*sg,rc,1),rv(d[0],y+d[2]-.05,d[1],ex*sg,.1,ez*sg,rc,1),rv(d[0],y+d[2]+t,d[1],ex*sg,.1,ez*sg,rc,1.4),rv(a[0],y+a[2]+t,a[1],ex*sg,.1,ez*sg,rc,1.4)];c.ri.push(v[0],v[1],v[2],v[0],v[2],v[3]);
          // eyebrow dormers, the "eyes" of Transylvanian roofs
          if(o.s===0&&L>6.5&&l>0&&f.length>=4){const slope=-ny/ Math.hypot(nx,nz)*-1;const run=Math.hypot(nx,nz)/Math.abs(ny);const nD=Math.min(3,Math.floor(L/5.5));const maxh=Math.max(...f.map(i=>V[i][2]));if(maxh<3)continue;const ux=(d[0]-a[0])/L,uz=(d[1]-a[1])/L,inx=-ex*sg,inz=-ez*sg;
            for(let q=0;q<nD;q++){if(hash(o.id*3+q,i)>.72)continue;const tt=(q+.5)/nD*L,h0=maxh*.36,back=h0/run;const cx=a[0]+ux*tt+inx*back,cz=a[1]+uz*tt+inz*back;const W2=.95,HH=.42,dep=HH/run+.9;{let ok=1;for(const w of[-W2-.2,W2+.2])for(const dd of[-.2,dep]){const X=cx+ux*w+inx*dd,Z=cz+uz*w+inz*dd;let c=0;for(let i=0,j=f.length-1;i<f.length;j=i++){const A=V[f[i]],D=V[f[j]];if(A[1]>Z!==D[1]>Z&&X<(D[0]-A[0])*(Z-A[1])/(D[1]-A[1])+A[0])c^=1}if(!c)ok=0}if(!ok)continue}const arr=[],N=8;for(let k=0;k<=N;k++){const w=-1+2*k/N,e=Math.pow(Math.cos(w*Math.PI/2),1.4)*HH;arr.push([w*W2,e])}
              const P=(w,e,dd)=>[cx+ux*w+inx*dd,o.top+a[2]+h0+dd*run+e,cz+uz*w+inz*dd];const dk=[.05,.045,.045];
              for(let k=0;k<N;k++){const[w0,e0]=arr[k],[w1,e1]=arr[k+1];const A=P(w0,.0,-.02),B0=P(w1,.0,-.02),C0=P(w1,e1,-.02),D0=P(w0,e0,-.02);const fr=[A,B0,C0,D0].map(p=>rv(p[0],p[1],p[2],-inx,0,-inz,dk,2));c.ri.push(fr[0],fr[1],fr[2],fr[0],fr[2],fr[3]);
                // hood runs level from the brow back into the slope
                const E=e=>e/run;const Q=[P(w0,e0+.1,-.16),P(w1,e1+.1,-.16)].map(p=>[p[0],p[1],p[2]]);const bk=[[cx+ux*w1+inx*(E(e1)+.12),o.top+a[2]+h0+(E(e1)+.12)*run,cz+uz*w1+inz*(E(e1)+.12)],[cx+ux*w0+inx*(E(e0)+.12),o.top+a[2]+h0+(E(e0)+.12)*run,cz+uz*w0+inz*(E(e0)+.12)]];
                const hd=[Q[0],Q[1],bk[0],bk[1]].map(p=>rv(p[0],p[1],p[2],-inx*.4,.9,-inz*.4,rc,0));c.ri.push(hd[0],hd[1],hd[2],hd[0],hd[2],hd[3])}}}}
      }
      // chimneys sit just off the highest ridge point
      if((o.s<2&&o.k!=='franciscan')&&V.length>nb){let best=null;for(const v of V)if(!best||v[2]>best[2])best=v;const n=o.s===0&&o.r.length>6?2:1;for(let q=0;q<n;q++){const an=hash(o.id,9+q)*6.28,tx=o.x-best[0],tz=o.z-best[1],tl=Math.hypot(tx,tz)||1,cx=best[0]+(tl>1.6?tx/tl*(1.25+q*1.6):Math.cos(an)*.5)-(tl>1.6?tz/tl*.35:0),cz=best[1]+(tl>1.6?tz/tl*(1.25+q*1.6):Math.sin(an)*.5)+(tl>1.6?tx/tl*.35:0);const hh=o.top+best[2]+.75,w=.32,lo=o.top+best[2]-1.4;const br=col(hash(o.id,4)>.5?'#8d5a48':'#cbbfae');
          const X=[cx-w,cx+w],Z=[cz-w,cz+w];const Fq=(P,nx,ny,nz)=>{const v=P.map(p=>rv(p[0],p[1],p[2],nx,ny,nz,ny?[.9,.93,.98]:br,2));c.ri.push(v[0],v[1],v[2],v[0],v[2],v[3])};
          Fq([[X[0],lo,Z[1]],[X[1],lo,Z[1]],[X[1],hh,Z[1]],[X[0],hh,Z[1]]],0,0,1);Fq([[X[1],lo,Z[0]],[X[0],lo,Z[0]],[X[0],hh,Z[0]],[X[1],hh,Z[0]]],0,0,-1);Fq([[X[1],lo,Z[1]],[X[1],lo,Z[0]],[X[1],hh,Z[0]],[X[1],hh,Z[1]]],1,0,0);Fq([[X[0],lo,Z[0]],[X[0],lo,Z[1]],[X[0],hh,Z[1]],[X[0],hh,Z[0]]],-1,0,0);Fq([[X[0],hh,Z[1]],[X[1],hh,Z[1]],[X[1],hh,Z[0]],[X[0],hh,Z[0]]],0,1,0);
          if(q===0&&hash(o.id,6)<.6)chim.push([cx,hh,cz])}}
    }else{ // flat roof under snow
      const pts=o.r.map(p=>new THREE.Vector2(p[0],p[1])),hs=o.rings.slice(1).map(r=>r.map(p=>new THREE.Vector2(p[0],p[1])));const y=o.top+(o.s===5?.05:.3);const id=[...pts,...hs.flat()].map(p=>rv(p.x,y,p.y,0,1,0,rc,0));for(const t of THREE.ShapeUtils.triangulateShape(pts,hs))c.ri.push(id[t[0]],id[t[1]],id[t[2]]);
      if(o.s===2){const bx=(x,z,w,h)=>{const br=[.62,.6,.57];const X=[x-w,x+w],Z=[z-w,z+w],y0=y-.1,y1=y+h;const Fq=(P,nx,ny,nz)=>{const v=P.map(p=>rv(p[0],p[1],p[2],nx,ny,nz,ny?[.9,.93,.98]:br,2));c.ri.push(v[0],v[1],v[2],v[0],v[2],v[3])};Fq([[X[0],y0,Z[1]],[X[1],y0,Z[1]],[X[1],y1,Z[1]],[X[0],y1,Z[1]]],0,0,1);Fq([[X[1],y0,Z[0]],[X[0],y0,Z[0]],[X[0],y1,Z[0]],[X[1],y1,Z[0]]],0,0,-1);Fq([[X[1],y0,Z[1]],[X[1],y0,Z[0]],[X[1],y1,Z[0]],[X[1],y1,Z[1]]],1,0,0);Fq([[X[0],y0,Z[0]],[X[0],y0,Z[1]],[X[0],y1,Z[1]],[X[0],y1,Z[0]]],-1,0,0);Fq([[X[0],y1,Z[1]],[X[1],y1,Z[1]],[X[1],y1,Z[0]],[X[0],y1,Z[0]]],0,1,0)};bx(o.x,o.z,1.5,2);}
    }}
  const g=new THREE.Group();const F=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);
  const pack=(a)=>new THREE.BufferAttribute(Uint8Array.from(a,v=>clamp(Math.round(v*255),0,255)),3,true);
  const nr=a=>new THREE.BufferAttribute(Int8Array.from(a,v=>Math.round(v*127)),3,true);
  for(const c of chunks.values()){
    if(c.wp.length){const m=new THREE.BufferGeometry();m.setAttribute('position',F(c.wp,3));m.setAttribute('normal',nr(c.wn));m.setAttribute('color',pack(c.wc));m.setAttribute('aF',F(c.wf,4));m.setAttribute('aG',F(c.wg,4));m.setIndex(c.wi);const M=new THREE.Mesh(m,wallMat);M.castShadow=M.receiveShadow=true;g.add(M)}
    if(c.rp.length){const m=new THREE.BufferGeometry();m.setAttribute('position',F(c.rp,3));m.setAttribute('normal',nr(c.rn));m.setAttribute('color',pack(c.rc));m.setAttribute('aR',F(c.rr,3));m.setIndex(c.ri);const M=new THREE.Mesh(m,roofMat);M.castShadow=M.receiveShadow=true;g.add(M)}}
  scene.add(g);return{group:g,chim,wallMat,roofMat}}

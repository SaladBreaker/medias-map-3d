import * as THREE from 'three';
import {GB,clamp,rng,hash,col} from './util.js';
import {patch,lambert} from './shade.js';
/* Still water, frozen over for the winter: Lacul Ighiș behind its earth dam, and the fish ponds on the road to Moșna.
   The outlines are the mapped ones; the ice is flat at the measured level, so one can walk, skid and drive on it. */
export class Lakes{
  constructor(W){this.W=W;this.L=(W.D.lakes||[]).map(([n,y,f])=>{const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return{n,y,p,bb:[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]}})}
  at(x,z){for(const l of this.L){const b=l.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;const p=l.p;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;if(c)return l}return null}
  build(scene,opt){const W=this.W,p=[],ix=[];for(const l of this.L){const o=p.length/3;for(const q of l.p)p.push(q[0],l.y,q[1]);for(const t of THREE.ShapeUtils.triangulateShape(l.p.map(q=>new THREE.Vector2(q[0],q[1])),[])){const[a,b,c]=t.map(i=>l.p[i]),cr=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);ix.push(o+t[0],o+t[cr>0?2:1],o+t[cr>0?1:2])}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);
    const m=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({color:'#fff',roughness:.3,metalness:0}),{lake:1,fDecl:'float gBare;vec3 gLn;',
      fColor:`{vec2 q=vW.xz;float px=fwidth(q.x)+fwidth(q.y);
        // the wind sweeps the snow into long banks and leaves lanes of bare ice between them
        vec2 w=vec2(dot(q,vec2(.86,.51)),dot(q,vec2(-.51,.86)));float f=vn(w*vec2(.011,.034)+3.)*.5+vn(w*vec2(.045,.13))*.32+vn(q*.45)*.18*clamp(1.4-px,0.,1.);
        gBare=1.-smoothstep(.40,.53,f);
        // long cracks, milky in the dark ice, and shorter ones that run off them
        vec2 k=q+vec2(vn(q*.05)*9.,vn(q.yx*.05+7.)*9.);float c1=abs(vn(k*.022+11.)-.5),c2=abs(vn(k*.075+2.)-.5);float cw=.0016+px*.004;float cr=max(1.-smoothstep(cw,cw*2.6,c1),(1.-smoothstep(cw*1.6,cw*4.,c2))*.55)*clamp(1.5-px*.8,0.,1.);
        float bub=smoothstep(.80,.9,vn(q*3.7))*clamp(1.-px*4.,0.,1.);
        vec3 ice=mix(vec3(.052,.080,.086),vec3(.115,.155,.165),vn(q*.09+5.));ice=mix(ice,vec3(.42,.50,.53),cr*.75);ice+=bub*.05;
        vec3 sn=vec3(.77,.79,.83)*(.90+.12*vn(w*vec2(.5,1.7)))*(.96+.06*vn(q*6.));diffuseColor.rgb=mix(sn,ice,gBare);}`,
      fNormal:`{vec2 q=vW.xz;float d=length(vViewPosition),k=(1.-gBare)*.10/(1.+d*.02);gLn=normalize(vec3((vn(q*1.1)-.5)*k*2.,1.,(vn(q*1.1+9.)-.5)*k*2.));normal=normalize((viewMatrix*vec4(gLn,0.)).xyz);roughnessFactor=mix(.9,.16,gBare);gSnow=0.;}`,
      fOut:`{vec3 V=normalize(vW-cameraPosition),R=reflect(V,gLn);float ry=abs(R.y),fr=.03+.97*pow(1.-clamp(dot(-V,gLn),0.,1.),5.);vec3 sk=mix(uHor,uZen,pow(ry,.5));sk=mix(uHor*.35,sk,smoothstep(.02,.11,ry));outgoingLight=mix(outgoingLight,sk,fr*gBare*.8);}`}));
    m.receiveShadow=true;scene.add(m);this.reeds(scene,opt);this.dam(scene)}
  /* the earth dam of Lacul Ighiș: stones on the water side, a rail along the crest, the round valve tower standing in the lake */
  dam(scene){const D=this.W.D.dam;if(!D?.v)return;const W=this.W,b=new GB(),CO=col('#8d8b86'),RA=col('#59646a'),DK=col('#3c4246');const[ax,az]=D.a,[bx,bz]=D.b,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,[vx,vz]=D.v;
    const at=(t,s)=>[ax+ux*t+vx*s,az+uz*t+vz*s];
    /* rough blocks of stone laid on the water side */
    const st=1.35,s1=-(D.y-D.lake+.6)/D.up-3,cols=Math.floor(L/st),rows=Math.ceil(24/st);for(let i=5;i<cols-5;i++)for(let k=0;k<rows;k++){const j=(a,c,q)=>(hash(i*7+a,k*5+c+q)-.5)*.42,s=s1+k*st,o=(k%2)*.6,lift=.06+.24*hash(i,k+90),q=[[0,0],[1,0],[1,1],[0,1]].map(([a,c],m)=>{const[x,z]=at((i+a*.92)*st+o+j(a,c,1),s+c*st*.92+j(a,c,2));return[x,Math.max(W.h(x,z),D.lake-.3)+lift+j(m,k,3)*.3,z]});const c=CO.map((v,e)=>v*(.62+.55*hash(i,k))*(1+.05*(e-1)*(hash(k,i)-.5)));const n=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[2][0]-q[0][0])*(q[1][2]-q[0][2]);b.poly(n<0?q:q.slice().reverse(),c);const e=q.map(p=>[p[0],p[1]-.4,p[2]]);b.poly([q[0],e[0],e[1],q[1]],c.map(v=>v*.6));b.poly([q[1],q[0],e[0],e[1]].reverse(),c.map(v=>v*.6))}
    for(const s of[-4.1,4.1]){let p=null;for(let t=4;t<=L-4;t+=3){const[x,z]=at(t,s),y=W.h(x,z);b.tube([x,y-.3,z],[x,y+1.02,z],.032,.032,6,RA);if(p){b.tube([p[0],p[1]+1,p[2]],[x,y+1,z],.028,.028,5,RA);b.tube([p[0],p[1]+.55,p[2]],[x,y+.55,z],.02,.02,5,RA);W.col.addSeg(p[0],p[2],x,z,.05,1)}p=[x,y,z];}}
    {const[x,z]=at(L*.5,s1-7),y=D.y+1.2,l=D.lake;b.at(x,0,z);b.lathe([[2.9,l-3],[2.6,l+.6],[2.45,l+(y-l)*.6],[2.6,y-.6],[3.0,y],[3.0,y+.5],[2.8,y+.6]],24,CO);b.lathe([[2.8,y+.6],[.05,y+1.1]],24,CO);b.box(0,l+1.2,2.52,.9,1.9,.12,DK);b.box(0,y+.9,0,.9,.8,.9,DK);b.pop();W.col.addPost(x,z,2.9)}
    const m=b.mesh(lambert({dam:1,snow:.6}));scene.add(m)}
  /* dry reeds along the shallow edges of the fish ponds, a few beds round the reservoir */
  reeds(scene,opt){const R=rng(77),ST=[col('#b79a62'),col('#a48852'),col('#c4a873')],HD=col('#5b4229');
    for(const l of this.L){const big=l.p.length>60&&l.bb[1]-l.bb[0]>500,b=new GB();let n=0;for(let i=0;i<l.p.length;i++){const a=l.p[i],c=l.p[(i+1)%l.p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let s=0;s<L;s+=opt.low?.9:.5){const x=a[0]+(c[0]-a[0])*s/L,z=a[1]+(c[1]-a[1])*s/L;const den=Math.sin(x*.043+l.y)+Math.sin(z*.051)+.7*Math.sin((x+z)*.017);if(den<(big?1.35:.1)||R()<.2)continue;
          for(let q=0;q<3;q++){const X=x+(R()-.5)*3.4,Z=z+(R()-.5)*3.4,y=this.at(X,Z)?l.y-.1:this.W.h(X,Z)-.05;if(y>l.y+.7)continue;const h=1.3+R()*1.15,an=R()*6.28,w=.02+R()*.012,lx=(R()-.5)*.35+.12,lz=(R()-.5)*.3,cs=Math.cos(an)*w,sn=Math.sin(an)*w,C=ST[R()*3|0];const t=[X+lx*h*.5,y+h,Z+lz*h*.5];const A=[X-cs,y,Z-sn],B=[X+cs,y,Z+sn];b.poly([A,B,t],C);b.poly([B,A,t],C);
            const e=.55+R()*.3,k=[X+lx*h*.5*e,y+h*e,Z+lz*h*.5*e],u=[k[0]+Math.cos(an+1.5)*.42,k[1]+.16-R()*.4,k[2]+Math.sin(an+1.5)*.42],d=[k[0],k[1]-.05,k[2]];b.poly([d,k,u],C);b.poly([k,d,u],C);if(q===0){const v=.025;b.poly([[t[0]-cs*2.2,t[1]-.24,t[2]-sn*2.2],[t[0]+cs*2.2,t[1]-.24,t[2]+sn*2.2],[t[0],t[1]+.05,t[2]]],HD);b.poly([[t[0]+cs*2.2,t[1]-.24,t[2]+sn*2.2],[t[0]-cs*2.2,t[1]-.24,t[2]-sn*2.2],[t[0],t[1]+.05,t[2]]],HD)}n++}}}
      if(!n)continue;const m=b.mesh(lambert({reed:1,fNormal:'gSnow*=.25;'}));m.castShadow=false;m.geometry.computeBoundingSphere();m.boundingSphere=m.geometry.boundingSphere;scene.add(m);this.W.thin.push({m,d:big?900:520})}}
}

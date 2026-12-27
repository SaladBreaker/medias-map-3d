import * as THREE from 'three';
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export const ih=(a,b)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263))>>>0;h=Math.imul(h^h>>>13,1274126177)>>>0;return((h^h>>>16)&1023)/1023};
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const _v=new THREE.Vector3(),_n=new THREE.Vector3(),_nm=new THREE.Matrix3(),_c=new THREE.Color();
export const col=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};

/* GB: a small geometry builder. Push shapes through the current matrix M, then build one mesh. */
export class GB{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.x=[];this.slot=0;this.q=1;this.M=new THREE.Matrix4();this.st=[]}
  push(m){this.st.push(this.M.clone());this.M.multiply(m);return this}
  at(x,y,z,ry=0,rx=0,rz=0,s=1){return this.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s)))}
  pop(){this.M=this.st.pop();return this}
  v(x,y,z,nx,ny,nz,c){_v.set(x,y,z).applyMatrix4(this.M);_n.set(nx,ny,nz).applyMatrix3(_nm.getNormalMatrix(this.M)).normalize();
    this.p.push(_v.x,_v.y,_v.z);this.n.push(_n.x,_n.y,_n.z);this.c.push(c[0],c[1],c[2]);this.x.push(this.slot);return this.p.length/3-1}
  poly(pts,c){ // flat convex polygon, counter-clockwise from outside
    const[a,b,d]=pts;let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2];
    const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz)||1;
    const k=pts.map(p=>this.v(p[0],p[1],p[2],nx/l,ny/l,nz/l,c));for(let i=1;i<k.length-1;i++)this.i.push(k[0],k[i],k[i+1]);return this}
  box(x,y,z,w,h,d,c){ // y is the bottom
    const a=w/2,b=d/2,X=[x-a,x+a],Y=[y,y+h],Z=[z-b,z+b];
    this.poly([[X[0],Y[0],Z[1]],[X[1],Y[0],Z[1]],[X[1],Y[1],Z[1]],[X[0],Y[1],Z[1]]],c);
    this.poly([[X[1],Y[0],Z[0]],[X[0],Y[0],Z[0]],[X[0],Y[1],Z[0]],[X[1],Y[1],Z[0]]],c);
    this.poly([[X[1],Y[0],Z[1]],[X[1],Y[0],Z[0]],[X[1],Y[1],Z[0]],[X[1],Y[1],Z[1]]],c);
    this.poly([[X[0],Y[0],Z[0]],[X[0],Y[0],Z[1]],[X[0],Y[1],Z[1]],[X[0],Y[1],Z[0]]],c);
    this.poly([[X[0],Y[1],Z[1]],[X[1],Y[1],Z[1]],[X[1],Y[1],Z[0]],[X[0],Y[1],Z[0]]],c);
    this.poly([[X[0],Y[0],Z[0]],[X[1],Y[0],Z[0]],[X[1],Y[0],Z[1]],[X[0],Y[0],Z[1]]],c);return this}
  /* stack of rectangular rings: [[y,halfW,halfD],...] */
  taper(rings,c,cap=true){for(let k=0;k<rings.length-1;k++){const[y0,a0,b0]=rings[k],[y1,a1,b1]=rings[k+1];const cc=Array.isArray(c[0])?c[k]:c;
      const A=[[-a0,y0,b0],[a0,y0,b0],[a0,y0,-b0],[-a0,y0,-b0]],B=[[-a1,y1,b1],[a1,y1,b1],[a1,y1,-b1],[-a1,y1,-b1]];
      for(let i=0;i<4;i++){const j=(i+1)%4;if(a1<1e-3&&b1<1e-3)this.poly([A[i],A[j],B[i]],cc);else this.poly([A[i],A[j],B[j],B[i]],cc)}}
    const[y,a,b]=rings[rings.length-1];if(cap&&a>.01)this.poly([[-a,y,b],[a,y,b],[a,y,-b],[-a,y,-b]],Array.isArray(c[0])?c[c.length-1]:c);return this}
  /* surface of revolution: [[r,y],...] */
  lathe(pr,seg,c,smooth=true,arc0=0){seg=Math.max(4,Math.round(seg*this.q));for(let k=0;k<pr.length-1;k++){const[r0,y0]=pr[k],[r1,y1]=pr[k+1];const cc=Array.isArray(c[0])?c[k]:c;const dy=y1-y0,dr=r0-r1,l=Math.hypot(dy,dr)||1;
      if(l<1e-6)continue;
      if(smooth){const row=[];for(let i=0;i<=seg;i++){const a=arc0+i/seg*Math.PI*2,s=Math.sin(a),q=Math.cos(a);row.push([this.v(s*r0,y0,q*r0,s*dy/l,dr/l,q*dy/l,cc),this.v(s*r1,y1,q*r1,s*dy/l,dr/l,q*dy/l,cc)])}
        for(let i=0;i<seg;i++)this.i.push(row[i][0],row[i+1][0],row[i+1][1],row[i][0],row[i+1][1],row[i][1])}
      else for(let i=0;i<seg;i++){const a=arc0+i/seg*Math.PI*2,b=arc0+(i+1)/seg*Math.PI*2;const P=[[Math.sin(a)*r0,y0,Math.cos(a)*r0],[Math.sin(b)*r0,y0,Math.cos(b)*r0],[Math.sin(b)*r1,y1,Math.cos(b)*r1],[Math.sin(a)*r1,y1,Math.cos(a)*r1]];
        this.poly(r1<1e-3?[P[0],P[1],P[2]]:r0<1e-3?[P[0],P[2],P[3]]:P,cc)}}return this}
  ball(x,y,z,rx,ry,rz,c,seg=12,rows=8,y0=0,y1=1){seg=Math.max(4,Math.round(seg*this.q));rows=Math.max(3,Math.round(rows*this.q));const g=[];for(let j=0;j<=rows;j++){const t=(y0+(y1-y0)*j/rows)*Math.PI,R=[];for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,nx=Math.sin(t)*Math.sin(a),ny=-Math.cos(t),nz=Math.sin(t)*Math.cos(a);R.push(this.v(x+nx*rx,y+ny*ry,z+nz*rz,nx/rx,ny/ry,nz/rz,c))}g.push(R)}
    for(let j=0;j<rows;j++)for(let i=0;i<seg;i++)this.i.push(g[j][i],g[j][i+1],g[j+1][i+1],g[j][i],g[j+1][i+1],g[j+1][i]);return this}
  tube(a,b,r0,r1,seg,c){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0]/L,d[1]/L,d[2]/L));
    this.push(new THREE.Matrix4().compose(new THREE.Vector3(...a),q,new THREE.Vector3(1,1,1)));this.lathe([[r0,0],[r1,L]],seg,c);return this.pop()}
  /* smooth closed surface: f(u,v) gives a point, u runs round it (0..1), v along it */
  surf(f,nu,nv,c,cap=true){nu=Math.max(5,Math.round(nu*this.q));nv=Math.max(2,Math.round(nv*this.q));const g=[],e=.004;let vol=0;const P=[],N=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=f(u+e,v),b=f(u-e,v),d=f(u,Math.min(v+e,1)),k=f(u,Math.max(v-e,0));const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],X=d[0]-k[0],Y=d[1]-k[1],Z=d[2]-k[2];let n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X];
      if(Math.hypot(...n)<1e-9){const w=v<.5?1:-1,m=f(0,v+w*.03),o=f(.5,v+w*.03);n=[p[0]-(m[0]+o[0])/2,p[1]-(m[1]+o[1])/2,p[2]-(m[2]+o[2])/2];n.end=1}P.push(p);N.push(n)}
    const W=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const[a,b,d,k]=[P[j*W+i],P[j*W+i+1],P[(j+1)*W+i+1],P[(j+1)*W+i]];for(const[q,r,t]of[[a,b,d],[a,d,k]])vol+=q[0]*(r[1]*t[2]-r[2]*t[1])+q[1]*(r[2]*t[0]-r[0]*t[2])+q[2]*(r[0]*t[1]-r[1]*t[0])}
    // an open tube still has a volume sign once measured from its own middle
    if(cap===false){vol=0;const m=[0,0,0];for(const p of P)for(let k=0;k<3;k++)m[k]+=p[k]/P.length;for(let i=0;i<P.length;i++)if(!N[i].end)vol+=N[i][0]*(P[i][0]-m[0])+N[i][2]*(P[i][2]-m[2])}
    const s=vol<0?-1:1;for(let i=0;i<P.length;i++){const n=N[i],t=n.end?1:s;g.push(this.v(...P[i],n[0]*t,n[1]*t,n[2]*t,typeof c==='function'?c(P[i]):c))}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=g[j*W+i],b=g[j*W+i+1],d=g[(j+1)*W+i+1],k=g[(j+1)*W+i];s>0?this.i.push(a,b,d,a,d,k):this.i.push(a,d,b,a,k,d)}return this}
  /* limb or garment: rings [y,halfW,halfD,cx,cz], smoothly joined; pw>2 squares the section, wob(a,y) wrinkles it */
  limb(R,nu,nv,c,pw=2,wob=null){const cr=(k,t)=>{const m=R.length-1,x=Math.min(t*m,m-1e-6),i=x|0,f=x-i,g=q=>R[clamp(q,0,m)][k]||0,a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);if(k===0)return b+(d-b)*f;return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))};
    return this.surf((u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),q=Math.cos(a),l=pw===2?1:Math.pow(Math.pow(Math.abs(s),pw)+Math.pow(Math.abs(q),pw),-1/pw),y=cr(0,v),w=wob?wob(a,y):0;return[cr(3,v)+s*l*Math.max(cr(1,v)+w,0),y,cr(4,v)+q*l*Math.max(cr(2,v)+w,0)]},nu,nv,c,false)}
  geo(slotName){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(slotName)g.setAttribute(slotName,new THREE.Float32BufferAttribute(this.x,1));g.setIndex(this.i);return g}
  mesh(mat,shadow=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=shadow;return m}
}
/* oriented box of a footprint: centre, axis angle, half sizes (u is the long side) */
export function obb(r){let best=null;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.5)continue;const ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const t of r){const u=t[0]*ux+t[1]*uz,v=-t[0]*uz+t[1]*ux;a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)}const A=(b-a)*(d-c);if(!best||A<best.A){const mu=(a+b)/2,mv=(c+d)/2;best={A,x:mu*ux-mv*uz,z:mu*uz+mv*ux,hu:(b-a)/2,hv:(d-c)/2,ry:-Math.atan2(uz,ux)}}}return best}

/* Collision: a grid of wall segments and round posts, plus point-in-building tests. */
export class Collider{
  constructor(){this.c=12;this.seg=new Map();this.post=new Map();this.bg=new Map();this.pass=[];this.B=32}
  key(i,j){return (i+4096)*8192+(j+4096)}
  put(m,k,v){const a=m.get(k);a?a.push(v):m.set(k,[v])}
  addSeg(ax,az,bx,bz,t=0,low=0){const s=[ax,az,bx,bz,t,low],L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/6)||1,seen=new Set();for(let i=0;i<=n;i++){const k=this.key(Math.floor((ax+(bx-ax)*i/n)/this.c),Math.floor((az+(bz-az)*i/n)/this.c));if(!seen.has(k)){seen.add(k);this.put(this.seg,k,s)}}}
  addPost(x,z,r){this.put(this.post,this.key(Math.floor(x/this.c),Math.floor(z/this.c)),[x,z,r])}
  dropPost(x,z){const k=this.key(Math.floor(x/this.c),Math.floor(z/this.c)),a=this.post.get(k),i=a?a.findIndex(p=>Math.abs(p[0]-x)<.01&&Math.abs(p[1]-z)<.01):-1;if(i>=0)a.splice(i,1)}
  addRing(r,id){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];this.addSeg(p[0],p[1],q[0],q[1]);a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}
    const o={r,id};for(let i=Math.floor(a/this.B);i<=Math.floor(b/this.B);i++)for(let j=Math.floor(c/this.B);j<=Math.floor(d/this.B);j++)this.put(this.bg,this.key(i,j),o)}
  inside(x,z){const a=this.bg.get(this.key(Math.floor(x/this.B),Math.floor(z/this.B)));if(!a)return null;for(const o of a){const r=o.r;let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const p=r[i],q=r[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}if(c)return o}return null}
  inPass(x,z){for(const p of this.pass){const dx=p[2]-p[0],dz=p[3]-p[1];if(Math.abs(x-p[0])+Math.abs(z-p[1])>2*(Math.abs(dx)+Math.abs(dz))+9)continue;const l=dx*dx+dz*dz;let t=((x-p[0])*dx+(z-p[1])*dz)/l;const L=Math.sqrt(l);if(t<-1.2/L||t>1+1.2/L)continue;const ex=x-p[0]-dx*t,ez=z-p[1]-dz*t;if(ex*ex+ez*ez<p[4]*p[4]/4)return true}return false}
  /* push a circle out of everything; returns [x,z,nx,nz,hit] */
  resolve(x,z,r,posts=true){let nx=0,nz=0,hit=0;if(this.inPass(x,z))return[x,z,0,0,0];
    for(let it=0;it<2;it++){const i=Math.floor(x/this.c),j=Math.floor(z/this.c);
      for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const k=this.key(a,b);const S=this.seg.get(k);
        if(S)for(const s of S){const dx=s[2]-s[0],dz=s[3]-s[1];let t=((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const ex=x-s[0]-dx*t,ez=z-s[1]-dz*t,d=Math.hypot(ex,ez),R=r+s[4];if(d<R&&d>1e-5){const p=(R-d)/d;x+=ex*p;z+=ez*p;nx+=ex/d;nz+=ez/d;hit=1}}
        if(posts){const P=this.post.get(k);if(P)for(const s of P){const ex=x-s[0],ez=z-s[1],d=Math.hypot(ex,ez),R=r+s[2];if(d<R&&d>1e-5){const p=(R-d)/d;x+=ex*p;z+=ez*p;nx+=ex/d;nz+=ez/d;hit=2}}}}}
    const l=Math.hypot(nx,nz)||1;return[x,z,nx/l,nz/l,hit]}
  /* camera ray in plan: how far from a to b before a wall */
  ray(ax,az,bx,bz,cam=false){let best=1;const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),n=Math.ceil(L/this.c*2)+1,seen=new Set();for(let i=0;i<=n;i++){const x=ax+dx*i/n,z=az+dz*i/n,I=Math.floor(x/this.c),J=Math.floor(z/this.c);for(let a=I-1;a<=I+1;a++)for(let b=J-1;b<=J+1;b++){const k=this.key(a,b);if(seen.has(k))continue;seen.add(k);const S=this.seg.get(k);if(!S)continue;for(const s of S){if(cam&&s[5])continue;const ex=s[2]-s[0],ez=s[3]-s[1],det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;const t=((s[0]-ax)*ez-(s[1]-az)*ex)/det,u=((s[0]-ax)*dz-(s[1]-az)*dx)/det;if(t>0&&t<best&&u>=0&&u<=1)best=t}}}return best}
}

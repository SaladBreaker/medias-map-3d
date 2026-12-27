import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
/* What happens to the picture between the scene and the screen.
   1. contact shade: horizon-based ambient occlusion at half size, coloured by what stands near, smoothed along surfaces;
   2. light in the air: the sun's shadow map is walked along every line of sight at a quarter of the size;
   3. the eye: exposure that follows the brightness of the view, slowly into the dark and quickly out of it;
   4. all of it laid over the picture, with a faint lens flare and, for photographs, a depth of field. */
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LIN='uniform vec2 uN;float lin(float d){float z=d*2.-1.;return 2.*uN.x*uN.y/(uN.y+uN.x-z*(uN.y-uN.x));}';
const AT='uniform highp sampler2D tZ;uniform vec4 uP;vec3 at(vec2 u){float z=texture2D(tZ,u).r;return vec3((u*2.-1.)*uP.xy*z,-z);}';
const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
export class ContactShade extends Pass{
  constructor(cam,sky){super();this.cam=cam;this.sky=sky;const mk=(fs,un)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}),V=v=>({value:v});
    const P=V(new THREE.Vector4()),N=V(new THREE.Vector2()),S=V(new THREE.Vector2()),Z=V(null);this.un={P,N,S,Z};
    this.zp=mk(`varying vec2 u;uniform highp sampler2D tD;${LIN}void main(){gl_FragColor=vec4(min(lin(texture2D(tD,u).r),6e4),0.,0.,1.);}`,{tD:V(null),uN:N});
    this.ao=mk(`varying vec2 u;uniform vec2 uS;uniform sampler2D tC;uniform int uK;${AT}${IGN}
    void main(){vec3 p=at(u);float z=-p.z;if(z>170.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
      vec2 e=1./uS;vec3 r=at(u+vec2(e.x,0.))-p,l=p-at(u-vec2(e.x,0.)),t=at(u+vec2(0.,e.y))-p,b=p-at(u-vec2(0.,e.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b,n=cross(dx,dy);float nl=dot(n,n);vec3 v=normalize(-p);n=nl>1e-16?n/sqrt(nl):v;
      p*=.998;float g=ign(gl_FragCoord.xy),g2=ign(gl_FragCoord.yx+17.),R=mix(1.5,4.5,smoothstep(3.,40.,z)),sr=min(R/(z*uP.y)*.5,.22),vis=0.,cw=0.;vec3 co=vec3(0.);
      if(sr*uS.y<1.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
      for(int i=0;i<uK;i++){float f=(float(i)+g)/float(uK)*3.14159265;vec2 w=vec2(cos(f),sin(f)),so=w*vec2(uS.y/uS.x,1.)*sr;vec3 d=vec3(w,0.),o=d-dot(d,v)*v,ax=cross(o,v);ax/=max(length(ax),1e-4);vec3 pn=n-ax*dot(n,ax);float pl=max(length(pn),1e-4),cn=clamp(dot(pn,v)/pl,-1.,1.),na=sign(dot(o,pn))*acos(cn);
        float lo0=cos(na+1.5707963),lo1=cos(na-1.5707963),h0=lo0,h1=lo1;
        for(int j=0;j<4;j++){float s=(float(j)+g2)*.25;s=s*s*.94+.06*s+1.2/(sr*uS.y)*.25;vec2 k=so*s;
          vec3 a=at(u+k)-p,c=at(u-k)-p;float la=length(a),lc=length(c),wa=clamp(1.6-la/R*1.6,0.,1.),wc=clamp(1.6-lc/R*1.6,0.,1.);
          float ha=mix(lo0,dot(a/la,v),wa),hc=mix(lo1,dot(c/lc,v),wc);
          float ga=max(ha-h0,0.),gc=max(hc-h1,0.);if(ga>0.){co+=min(texture2D(tC,u+k).rgb,vec3(1.6))*ga;cw+=ga;}if(gc>0.){co+=min(texture2D(tC,u-k).rgb,vec3(1.6))*gc;cw+=gc;}h0=max(h0,ha);h1=max(h1,hc);}
        float A=-acos(clamp(h1,-1.,1.)),B=acos(clamp(h0,-1.,1.)),sn=sin(na);vis+=pl*.25*(cn+2.*A*sn-cos(2.*A-na)+cn+2.*B*sn-cos(2.*B-na));}
      float ao=clamp(vis/float(uK),.04,1.);ao=mix(ao,1.,smoothstep(80.,165.,z));{float q=min(abs(dx.z),abs(dy.z));ao=mix(ao,1.,smoothstep(.006*z+.03,.016*z+.12,q)*.8);}gl_FragColor=vec4(cw>1e-3?co/cw:vec3(0.),ao);}`,{tZ:Z,tC:V(null),uP:P,uS:S,uK:V(2)});
    this.bl=mk(`varying vec2 u;uniform sampler2D tA;uniform highp sampler2D tZ;uniform vec2 uD;void main(){float z=texture2D(tZ,u).r,z1=texture2D(tZ,u+uD).r-z,z0=z-texture2D(tZ,u-uD).r,g=abs(z1)<abs(z0)?z1:z0;vec4 s=texture2D(tA,u)*1.0;float w=1.;for(int i=1;i<4;i++){float f=float(i),q=1.-f*.2;for(int m=-1;m<2;m+=2){vec2 a=u+uD*f*float(m);float k=q*exp(-abs(texture2D(tZ,a).r-z-g*f*float(m))*26./(z*.35+1.));s+=texture2D(tA,a)*k;w+=k;}}gl_FragColor=s/w;}`,{tA:V(null),tZ:Z,uD:V(new THREE.Vector2())});
    /* light in the air */
    this.vo=mk(`varying vec2 u;uniform highp sampler2DShadow tS;uniform mat4 uSM,uCW;uniform vec3 uC,uL;uniform float uH;${AT}${IGN}
    void main(){vec3 p=at(u);float z=min(-p.z,150.);p*=z/-p.z;vec3 o=uCW[3].xyz,w=(uCW*vec4(p,1.)).xyz-o;float L=length(w);vec3 d=w/L;float g=ign(gl_FragCoord.xy),s=0.,a=dot(d,uL);
      for(int i=0;i<14;i++){float t=(float(i)+g)/14.;t*=t;vec3 q=o+w*t;vec4 c=uSM*vec4(q,1.);vec3 h=c.xyz/c.w;float in1=step(0.,h.x)*step(h.x,1.)*step(0.,h.y)*step(h.y,1.);float lit=mix(1.,texture(tS,vec3(h.xy,min(h.z,1.)-.0012)),in1);s+=lit*exp(-max(q.y-uH,0.)*.022)*2.*(float(i)+.5)/196.;}
      float ph=.035+.9*(1.-.5*.5)/pow(1.+.5*.5-2.*.5*a,1.5)*.25;ph=min(ph,.62);L=min(L,95.);gl_FragColor=vec4(uC*s*L*ph,1.);}`,{tS:V(null),uSM:V(new THREE.Matrix4()),uCW:V(new THREE.Matrix4()),uC:V(new THREE.Vector3()),uL:V(new THREE.Vector3()),uH:V(0),tZ:Z,uP:P});
    this.vb=mk(`varying vec2 u;uniform sampler2D tA;uniform highp sampler2D tZ;uniform vec2 uS;void main(){float z=min(texture2D(tZ,u).r,150.),w=.0001;vec3 s=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 a=u+vec2(i,j)/uS;float k=exp(-abs(min(texture2D(tZ,a).r,150.)-z)/(z*.12+.6));s+=texture2D(tA,a).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{tA:V(null),tZ:Z,uS:V(new THREE.Vector2())});
    /* the eye */
    this.ex=mk(`varying vec2 u;uniform sampler2D tC,tE;uniform float uDt;void main(){float s=0.,w=0.;for(int i=0;i<8;i++)for(int j=0;j<6;j++){vec2 q=(vec2(i,j)+.5)/vec2(8.,6.);float k=1.2-length(q-.5);vec3 c=texture2D(tC,q).rgb;float l=clamp(dot(c,vec3(.25,.65,.1)),.004,6.);if(!(l<=6.))l=.3;s+=log(l)*k;w+=k;}float t=exp(s/w),o=texture2D(tE,vec2(.5)).r;if(!(o>.0001&&o<50.))o=t;float r=t>o?2.2:.9;gl_FragColor=vec4(mix(o,t,1.-exp(-uDt*r)),0.,0.,1.);}`,{tC:V(null),tE:V(null),uDt:V(1)});
    /* the reading of the bits keeps one overflowed pixel from being spread by the glow; some drivers optimise isnan() away */
    this.mix=mk(`uniform highp sampler2D tC,tZ,tD;uniform sampler2D tA,tV,tE;uniform float k,kv,ke,uKey;uniform vec4 uF;uniform vec3 uFC;uniform vec2 uB,uS;varying vec2 u;bool bad(vec3 c){uvec3 b=floatBitsToUint(c)&uvec3(0x7f800000u);return b.x==0x7f800000u||b.y==0x7f800000u||b.z==0x7f800000u;}
    vec3 px(ivec2 p){vec3 c=texelFetch(tC,p,0).rgb;if(bad(c))c=texelFetch(tC,max(p-ivec2(2,2),ivec2(0)),0).rgb;if(bad(c))c=vec3(.05);return clamp(c,0.,30.);}
    ${LIN}
    vec4 up(){float z=lin(texture2D(tD,u).r);if(z>170.)return vec4(0.,0.,0.,1.);vec2 g=u*uS-.5,f=fract(g);g=(floor(g)+.5)/uS;vec4 s=vec4(0.);float w=1e-5;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1),q=g+o/uS;float k=(o.x>0.?f.x:1.-f.x)*(o.y>0.?f.y:1.-f.y)+.02;k*=1./(.002+abs(texture2D(tZ,q).r-z)/z);s+=texture2D(tA,q)*k;w+=k;}return s/w;}
    float coc(float z){return clamp((z-uB.x)/z*uB.y,-1.,1.);}
    void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=px(p);
      if(uB.y>0.){float z0=texture2D(tZ,u).r,r=abs(coc(z0)),w=1.;vec2 as=vec2(uS.y/uS.x,1.)*.014;for(int i=1;i<40;i++){float f=sqrt(float(i)/40.),a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*f*as;float z=texture2D(tZ,u+o).r,q=abs(coc(z));if(z>z0)q=min(q,r);float m=smoothstep(f-.12,f+.05,q);if(m>0.){vec3 s=texture2D(tC,u+o).rgb;if(!bad(s)){c+=min(s,vec3(12.))*m;w+=m;}}}c/=w;}
      if(k>0.){vec4 a=up();float l=dot(c,vec3(.3,.6,.1)),o=pow(a.a,1.35);o=mix(o,1.,smoothstep(.55,2.2,l)*.45);vec3 t=a.rgb/(dot(a.rgb,vec3(.3,.6,.1))+.12);c*=mix(vec3(1.),o+(1.-o)*o*.55*mix(vec3(.93,.97,1.),t,.75),k);}
      if(kv>0.)c+=texture2D(tV,u).rgb*kv;
      if(uF.w>0.){vec2 as=vec2(uS.x/uS.y,1.),q=(u-.5)*as,s=(uF.xy-.5)*as;float f=0.;vec3 g=vec3(0.);for(int i=0;i<4;i++){float a=i==0?-.35:i==1?-.8:i==2?.45:-1.3,r=i==0?.05:i==1?.11:i==2?.035:.2,d=length(q-s*a);g+=smoothstep(r,r*.82,d)*(i==0?vec3(.5,.8,1.):i==1?vec3(1.,.7,.4):i==2?vec3(.6,1.,.7):vec3(.8,.6,1.))*(i==3?.35:.7);}
        vec2 e=q-s;f=exp(-abs(e.y)*95.)*exp(-abs(e.x)*3.)*.9+.09/(1.+dot(e,e)*50.);c+=(g*.045+f*.35)*uFC*uF.w;}
      float ev=clamp(pow(uKey/max(texture2D(tE,vec2(.5)).r,.002),.42),.78,1.45);c*=mix(1.,ev,ke);
      vec2 q=u-.5;c*=1.-dot(q,q)*.30;gl_FragColor=vec4(c,1.);}`,{tC:V(null),tD:V(null),uN:N,tZ:Z,tA:V(null),tV:V(null),tE:V(null),k:V(1),kv:V(0),ke:V(1),uKey:V(.36),uF:V(new THREE.Vector4()),uFC:V(new THREE.Vector3()),uB:V(new THREE.Vector2()),uS:S});
    const RT=(type,format,f)=>new THREE.WebGLRenderTarget(4,4,{type,format,depthBuffer:false,minFilter:f,magFilter:f}),HF=THREE.HalfFloatType,LI=THREE.LinearFilter;this.z=RT(THREE.FloatType,THREE.RedFormat,THREE.NearestFilter);this.a=RT(HF,THREE.RGBAFormat,LI);this.b=RT(HF,THREE.RGBAFormat,LI);this.v=RT(HF,THREE.RGBAFormat,LI);this.w=RT(HF,THREE.RGBAFormat,LI);this.e=[0,1].map(()=>{const t=RT(HF,THREE.RedFormat,THREE.NearestFilter);t.setSize(1,1);return t});this.q=new FullScreenQuad();
    this.on=true;this.rays=true;this.fine=2;this.eye=true;this.air=1;this.focus=0;this.blur=0;this.flare=0;this.tm=0;this.t3=new THREE.Vector3()}
  setSize(w,h){const a=Math.max(2,w>>1),b=Math.max(2,h>>1);this.z.setSize(a,b);this.a.setSize(a,b);this.b.setSize(a,b);const c=Math.max(2,w>>2),d=Math.max(2,h>>2);this.v.setSize(c,d);this.w.setSize(c,d);this.vb.uniforms.uS.value.set(c,d);this.un.S.value.set(a,b)}
  draw(r,m,t){this.q.material=m;r.setRenderTarget(t);this.q.render(r)}
  render(r,wb,rb){const c=this.cam,D=rb.depthTexture,u=this.mix.uniforms,un=this.un,s=this.sky,ok=!!D,on=this.on&&ok;let rays=false,fl=0;
    const t=Math.tan(c.fov*Math.PI/360);un.N.value.set(c.near,c.far);un.P.value.set(t*c.aspect,t,0,0);un.Z.value=this.z.texture;
    if(ok){this.zp.uniforms.tD.value=D;this.draw(r,this.zp,this.z)}
    if(on){const A=this.ao.uniforms,B=this.bl.uniforms,S=un.S.value;A.tC.value=rb.texture;A.uK.value=this.fine;this.draw(r,this.ao,this.a);B.tA.value=this.a.texture;B.uD.value.set(1/S.x,0);this.draw(r,this.bl,this.b);B.tA.value=this.b.texture;B.uD.value.set(0,1/S.y);this.draw(r,this.bl,this.a)}
    const sh=s?.dir.shadow,dt=sh?.map?.depthTexture;
    if(ok&&this.rays&&this.air>0&&dt&&s.dir.castShadow){const V=this.vo.uniforms;V.tS.value=dt;V.uSM.value.copy(sh.matrix);V.uCW.value.copy(c.matrixWorld);const k=.0011*s.dir.intensity;V.uC.value.set(s.dir.color.r*k,s.dir.color.g*k,s.dir.color.b*k);V.uL.value.copy(s.L);V.uH.value=s.dir.target.position.y;this.draw(r,this.vo,this.v);this.vb.uniforms.tA.value=this.v.texture;this.draw(r,this.vb,this.w);rays=true}
    /* the flare goes out when something covers the sun: the light at its place in the picture says so */
    if(s&&this.rays&&s.sun.y>-.02&&s.u.sunA.value>.3){const v=this.t3.copy(s.sun).multiplyScalar(1000).add(c.position).project(c);if(v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.15){const f=s.sun,q=new THREE.Vector3();c.getWorldDirection(q);if(q.dot(f)>0){fl=this.seen?this.seen(f)*s.u.sunA.value:0;u.uF.value.set(v.x*.5+.5,v.y*.5+.5,0,0);u.uFC.value.set(s.dir.color.r,s.dir.color.g,s.dir.color.b)}}}
    this.flare+=(fl-this.flare)*.2;u.uF.value.w=this.flare>.01?this.flare:0;
    const now=performance.now(),E=this.ex.uniforms;E.uDt.value=this.tm?Math.min(.5,(now-this.tm)/1000):9;this.tm=now;E.tC.value=rb.texture;E.tE.value=this.e[0].texture;this.draw(r,this.ex,this.e[1]);this.e.reverse();
    u.tC.value=rb.texture;u.tD.value=D;u.tA.value=this.a.texture;u.tV.value=this.w.texture;u.tE.value=this.e[0].texture;u.k.value=on?1:0;u.kv.value=rays?this.air:0;u.ke.value=this.eye?1:0;u.uB.value.set(this.focus,ok?this.blur:0);this.draw(r,this.mix,this.renderToScreen?null:wb)}
  dispose(){for(const t of[this.z,this.a,this.b,this.v,this.w,...this.e])t.dispose();for(const m of[this.zp,this.ao,this.bl,this.vo,this.vb,this.ex,this.mix])m.dispose();this.q.dispose()}
}
/* The finished picture: jagged edges smoothed (after the tone curve, where the eye sees them), a touch of sharpness, film grain,
   and the grey, blurred look of a bad moment. */
export class Finish extends Pass{
  constructor(){super();this.m=new THREE.ShaderMaterial({vertexShader:VS,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{tC:{value:null},e:{value:new THREE.Vector2()},uT:{value:0},uG:{value:0},uX:{value:0}},fragmentShader:`uniform sampler2D tC;uniform vec2 e;uniform float uT,uG,uX;varying vec2 u;
    float L(vec3 c){return dot(c,vec3(.299,.587,.114));}vec3 T(vec2 p){return texture2D(tC,p).rgb;}
    void main(){vec3 m=T(u),a=T(u+vec2(-e.x,-e.y)),b=T(u+vec2(e.x,-e.y)),c=T(u+vec2(-e.x,e.y)),d=T(u+vec2(e.x,e.y));float lm=L(m),la=L(a),lb=L(b),lc=L(c),ld=L(d),mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld))),rg=mx-mn;vec3 o=m;
      if(rg>max(.035,mx*.12)){vec2 D=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float rd=max((la+lb+lc+ld)*.03125,.0078),k=1./(min(abs(D.x),abs(D.y))+rd);D=clamp(D*k,-8.,8.)*e;vec3 A=.5*(T(u+D*-.16667)+T(u+D*.16667)),B=A*.5+.25*(T(u+D*-.5)+T(u+D*.5));float lB=L(B);o=lB<mn||lB>mx?A:B;}
      else o=m+(m-(a+b+c+d)*.25)*.32;
      if(uX>0.){vec2 q=u-.5;vec3 s=vec3(0.);for(int i=0;i<8;i++){float t=float(i)/7.-.5;s+=T(u+q*t*.05*uX);}s/=8.;s.r=mix(s.r,T(u+q*.012*uX).r,.5);s.b=mix(s.b,T(u-q*.012*uX).b,.5);float l=L(s);o=mix(o,mix(vec3(l),s,.12)*(1.05-dot(q,q)*1.5),uX);}
      float n=fract(sin(dot(gl_FragCoord.xy+vec2(uT*61.,uT*37.),vec2(12.9898,78.233)))*43758.5453)-.5;o+=n*(uG+uX*.05)*(1.-L(o)*.6);gl_FragColor=vec4(o,1.);}`});this.q=new FullScreenQuad(this.m);this.n=0}
  setSize(w,h){this.m.uniforms.e.value.set(1/w,1/h)}
  render(r,wb,rb){const u=this.m.uniforms;u.tC.value=rb.texture;u.uT.value=(this.n=(this.n+1)%53)/53;r.setRenderTarget(this.renderToScreen?null:wb);this.q.render(r)}
  dispose(){this.m.dispose();this.q.dispose()}
}

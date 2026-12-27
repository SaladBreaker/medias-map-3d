import * as THREE from 'three';
import {U} from './shade.js';
import {clamp,lerp,sstep} from './util.js';
const c=h=>new THREE.Color(h);
/* palette stops by the sun's height in degrees */
const STOPS=[[-16,'#070c1a','#1a2136','#1a2136','#46557c',.2],[-7,'#0b1329','#2c3354','#4b3b52','#4c5a86',.27],[-2,'#1c2b56','#6b6791','#d9825a','#6675a8',.36],[2,'#36538c','#a9a3b8','#ffb072','#8c9ac4',.62],[8,'#5684bd','#c3cfdf','#f7dcb8','#c3cee0',.72],[24,'#6097cf','#d2dfeb','#e9ecec','#d5dde9',.74]].map(s=>[s[0],c(s[1]),c(s[2]),c(s[3]),c(s[4]),s[5]]);
export class Sky{
  constructor(scene,renderer,opt){this.scene=scene;this.r=renderer;this.sun=new THREE.Vector3();this.moon=new THREE.Vector3(-.45,.62,.5).normalize();
    this.u={zen:{value:c('#fff')},hor:{value:c('#fff')},glow:{value:c('#fff')},sun:{value:this.sun},moon:{value:this.moon},night:U.uNight,uTime:U.uTime,sunA:{value:1}};
    const mat=this.mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:this.u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader:`varying vec3 d;uniform vec3 zen,hor,glow,sun,moon;uniform float night,uTime,sunA;
      float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.37+p.y*7.13);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);float sd=max(dot(v,normalize(sun)),0.);vec2 sh=normalize(sun.xz+1e-4),vh=normalize(v.xz+1e-5);float side=.5+.5*dot(sh,vh);
      vec3 col=mix(hor,zen,pow(y,.48));col=mix(col,glow,pow(side,3.)*exp(-y*5.5)*.9);
      vec2 q=v.xz/(y+.16)*1.1+uTime*.004;float f=n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3)*.15+n(q*9.)*.08;float cl=smoothstep(.46,.78,f)*smoothstep(.0,.22,y);vec3 cc=mix(hor*1.08,glow*1.1,pow(side,2.)*.55);cc=mix(cc,vec3(.09,.1,.15),night*.92);col=mix(col,cc,cl*.72);
      col+=glow*(pow(sd,900.)*9.+pow(sd,60.)*.35)*sunA*(1.-cl*.8);
      if(night>.02){float md=dot(v,moon);col+=vec3(.95,.97,1.)*(smoothstep(.99965,.99975,md)*(.75+.25*n(v.xy*160.))+pow(max(md,0.),500.)*.16+pow(max(md,0.),24.)*.035)*night*(1.-cl*.75);
        vec3 a=abs(v);vec2 s=(a.y>a.x&&a.y>a.z?v.xz/a.y:a.x>a.z?v.yz/a.x:v.xy/a.z)*190.;float st=h(floor(s));vec2 o=fract(s)-.5;col+=vec3(.8,.88,1.)*step(.9965,st)*smoothstep(.42,.05,length(o))*night*smoothstep(.02,.3,v.y)*(1.-cl)*(.5+.5*sin(uTime*2.+st*4000.))*1.1;}
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
    this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),mat);this.dome.frustumCulled=false;this.dome.renderOrder=-10;scene.add(this.dome);
    this.dir=new THREE.DirectionalLight('#fff',3);this.dir.castShadow=true;const s=this.dir.shadow;s.mapSize.set(opt.shadow,opt.shadow);const R=this.R=opt.shadowR;Object.assign(s.camera,{left:-R,right:R,top:R,bottom:-R,near:10,far:520});s.bias=-.0004;s.normalBias=.055;scene.add(this.dir,this.dir.target);
    this.hemi=new THREE.HemisphereLight('#fff','#ccd',1);scene.add(this.hemi);scene.fog=new THREE.FogExp2('#ccc',.00042);
    this.pm=new THREE.PMREMGenerator(renderer);this.envS=new THREE.Scene();this.envS.add(new THREE.Mesh(this.dome.geometry,mat));this.lastE=-99}
  set(h,snowing){const ph=46.164*Math.PI/180,de=-23.4*Math.PI/180,H=(h-12.38)*15*Math.PI/180;this.sun.set(-Math.cos(de)*Math.sin(H),Math.sin(ph)*Math.sin(de)+Math.cos(ph)*Math.cos(de)*Math.cos(H),Math.sin(ph)*Math.cos(de)*Math.cos(H)-Math.cos(ph)*Math.sin(de)).normalize();
    const el=Math.asin(this.sun.y)*180/Math.PI;this.el=el;let i=0;while(i<STOPS.length-2&&el>STOPS[i+1][0])i++;const a=STOPS[i],b=STOPS[i+1],t=clamp((el-a[0])/(b[0]-a[0]),0,1);const L=k=>a[k].clone().lerp(b[k],t);
    const zen=L(1),hor=L(2),glow=L(3),amb=L(4),ai=lerp(a[5],b[5],t);const night=1-sstep(-6,3,el);U.uNight.value=night;U.uFlood.value=1-sstep(-5,0,el);
    const g=snowing*.55;if(g){const m=(hor.r+hor.g+hor.b)/3;zen.lerp(c('#fff').setRGB(m*.86,m*.9,m),g);glow.lerp(hor,g*.6)}
    this.u.zen.value.copy(zen);this.u.hor.value.copy(hor);this.u.glow.value.copy(glow);this.u.sunA.value=sstep(-2,1,el)*(1-snowing*.75);
    // light: the sun while it is up, the moon afterwards
    const day=sstep(-1.5,5,el);const D=this.dir;if(day>.02){this.L=this.sun.clone();this.L.y=Math.max(this.L.y,.2);this.L.normalize();D.color.set('#ff9a55').lerp(c('#fff0dc'),sstep(1,16,el));D.intensity=5.6*day*(1-snowing*.6)}else{this.L=this.moon;D.color.set('#8fa8e0');D.intensity=.7*(1-day/.02*1)*(1-snowing*.4)}
    this.hemi.color.copy(amb);this.hemi.groundColor.copy(amb).multiplyScalar(.62);this.hemi.intensity=1.5*ai+.1;
    U.uZen.value.copy(zen);U.uHor.value.copy(hor);U.uSunD.value.copy(this.L);U.uSunC.value.copy(D.color).multiplyScalar(day>.02?day*(1-snowing*.8):.12);
    this.scene.fog.color.copy(hor).lerp(glow,.18);this.scene.fog.density=lerp(.00013,.00115,snowing);
    if(Math.abs(el-this.lastE)>3){this.lastE=el;const rt=this.pm.fromScene(this.envS,0,.1,10);this.env?.dispose();this.env=rt;this.scene.environment=rt.texture}this.scene.environmentIntensity=.35+.1*day;return night}
  follow(p){const R=this.R,step=R*2/1024*4;const x=Math.round(p.x/step)*step,z=Math.round(p.z/step)*step;this.dir.target.position.set(x,p.y,z);this.dir.position.set(x,p.y,z).addScaledVector(this.L,240)}
}

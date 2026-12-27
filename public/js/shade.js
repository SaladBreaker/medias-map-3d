import * as THREE from 'three';
/* Uniforms shared by every material in the town. */
export const U={uTime:{value:0},uNight:{value:0},uLit:{value:.5},uFlood:{value:0},uFl:{value:new THREE.Vector4()},uFlC:{value:new THREE.Color(0)},uLamp:{value:null},uWorld:{value:new THREE.Vector4(-2000,-2000,4224,4096)},uLampCol:{value:new THREE.Color(1,.62,.28)},uSnowCol:{value:new THREE.Color(.76,.80,.87)},uSnowAmt:{value:1},uTC:{value:null},uLand:{value:null},uTN:{value:null},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uSunD:{value:new THREE.Vector3(0,1,0)},
  /* the room the player is in: centre and turn, half size and height, its lamps (w 1 = daylight from a window) and its ambient light */
  uRA:{value:new THREE.Vector4(0,0,1,0)},uRB:{value:new THREE.Vector4(0,0,0,0)},uRL:{value:Array.from({length:8},()=>new THREE.Vector4())},uRC:{value:Array.from({length:8},()=>new THREE.Color(0,0,0))},uRM:{value:new THREE.Color(0,0,0)},uRF:{value:new THREE.Vector2(.7,.62)}};
const NOISE=`
uniform sampler2DArray uTC,uTN;uniform sampler2D uLand;uniform vec3 uZen,uHor,uSunC,uSunD;uniform vec4 uRA,uRB,uRL[8];uniform vec3 uRC[8],uRM;uniform vec2 uRF;float gSp;bool gIn;
vec3 roomL(vec3 w){vec2 d=w.xz-uRA.xy;return vec3(d.x*uRA.z-d.y*uRA.w,w.y-uRB.z-.05,d.x*uRA.w+d.y*uRA.z+uRB.y-.02);}
bool inRm(vec3 w){if(uRB.x<=0.)return false;vec3 l=roomL(w);return abs(l.x)<uRB.x&&l.z>-.3&&l.z<uRB.y*2.&&w.y>uRB.z&&w.y<uRB.w;}
vec3 roomLit(vec3 p,vec3 n,vec3 V,out vec3 sp){vec3 s=uRM*(.82+.18*n.y);sp=vec3(0.);for(int i=0;i<8;i++){vec3 d=uRL[i].xyz-p;float r2=dot(d,d);vec3 l=d*inversesqrt(r2);float k=uRL[i].w>.9?.25+.75*max(dot(n,l),0.):.18+.82*max(dot(n,l),0.);s+=uRC[i]*k/(uRF.x+r2*uRF.y);sp+=uRC[i]*pow(max(dot(reflect(V,n),l),0.),46.)/(uRF.x+.2+r2*uRF.y*.5);}return s;}
/* whole-number hash, bit for bit the same as ih() in util.js, so geometry and shader agree on every window */
float ih(int a,int b){uint h=uint(a)*374761393u+uint(b)*668265263u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&1023u)/1023.;}
/* what a pane of glass mirrors: sky above a broken line of roofs, snow below */
vec3 mirror(vec3 R){float az=atan(R.z,R.x)*9.,ho=.10+.09*fract(sin(floor(az))*43.7)+.05*fract(sin(floor(az*2.7))*91.3);vec3 c=mix(uHor,uZen,pow(clamp(R.y,0.,1.),.55));c=mix(uHor*.30,c,smoothstep(ho-.03,ho+.03,R.y));c=mix(uHor*.62,c,smoothstep(-.12,0.,R.y));return c+uSunC*pow(max(dot(R,uSunD),0.),260.)*6.;}
float h21(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.37+p.y*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
/* patch(): adds world position, settled snow and street-lamp light to a three.js material. */
export function patch(mat,o={}){
  const key=JSON.stringify(o);
  mat.onBeforeCompile=s=>{
    for(const k in U)s.uniforms[k]=U[k];
    if(o.uniforms)Object.assign(s.uniforms,o.uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+(o.vDecl||''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vMain||''))
      .replace('#include <fog_vertex>',`#include <fog_vertex>
      {vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;
      #endif
      vW=(modelMatrix*wp).xyz;}`);
    if(o.vNormal)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.vNormal);
    let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uTime,uNight,uLit,uFlood,uSnowAmt;uniform sampler2D uLamp;uniform vec4 uWorld;uniform vec3 uLampCol,uSnowCol,uFlC;uniform vec4 uFl;vec3 gGlow;float gSnow;'+NOISE+(o.fDecl||''))
      .replace('#include <color_fragment>','#include <color_fragment>\ngGlow=vec3(0.);gSnow=0.;gSp=0.;gIn=inRm(vW);\n'+(o.room||o.lab||o.pug||o.pane||o.pic||o.ppl||o.head?'':'if(gIn)discard;\n')+(o.fColor||''))
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 wN=inverseTransformDirection(normal,viewMatrix);${o.fNormal||''}
      ${o.snow?`float sn=smoothstep(.45,.8,wN.y+.35*(vn(vW.xz*1.7)-.5))*${(+o.snow).toFixed(2)}*uSnowAmt;gSnow=max(gSnow,sn);`:''}
      if(gIn)gSnow=0.;diffuseColor.rgb=mix(diffuseColor.rgb,uSnowCol,gSnow);}`)
      .replace('#include <aomap_fragment>',`
      {vec2 lu=(vW.xz-uWorld.xy)/uWorld.zw;if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){vec4 lt=texture2D(uLamp,lu);float hh=max(vW.y-lt.g,0.);float ao=mix(1.,lt.b,exp(-hh*.13))*mix(1.,lt.a,exp(-hh*1.1));reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;}}
      if(gIn){vec3 sp,V=normalize(vW-cameraPosition);vec3 li=roomLit(vW,inverseTransformDirection(normal,viewMatrix),V,sp);reflectedLight.directDiffuse=reflectedLight.directSpecular=reflectedLight.indirectSpecular=vec3(0.);reflectedLight.indirectDiffuse=diffuseColor.rgb*li;gGlow+=sp*gSp;}`)
      .replace('#include <opaque_fragment>',`
      {vec2 lu=(vW.xz-uWorld.xy)/uWorld.zw;vec4 lt=texture2D(uLamp,lu);float hh=vW.y-lt.g;float lg=lt.r*exp(-max(hh-1.5,0.)*.26)*(gIn?0.:uNight)*step(0.,lu.x)*step(lu.x,1.)*step(0.,lu.y)*step(lu.y,1.);
      outgoingLight+=diffuseColor.rgb*uLampCol*lg*1.15+gGlow;
      if(uFl.w>0.&&!gIn){vec3 fd=uFl.xyz-vW;float d2=dot(fd,fd);outgoingLight+=diffuseColor.rgb*uFlC*(uFl.w*uNight*2600./(d2+4000.)*max(dot(inverseTransformDirection(normal,viewMatrix),fd)/sqrt(d2),0.));}${o.fOut||''}}
      {uvec3 eb=floatBitsToUint(outgoingLight)&uvec3(0x7f800000u);if(eb.x==0x7f800000u||eb.y==0x7f800000u||eb.z==0x7f800000u)outgoingLight=diffuseColor.rgb*.3;outgoingLight=clamp(outgoingLight,0.,12.);}
      #include <opaque_fragment>`);
    s.fragmentShader=f;
  };
  mat.customProgramCacheKey=()=>key;return mat}
export const lambert=(o={},p={})=>patch(new THREE.MeshLambertMaterial({vertexColors:true,...p}),o);
export const standard=(o={},p={})=>patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,...p}),o);

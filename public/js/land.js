import * as THREE from 'three';
import {U} from './shade.js';
/* The land for 9 km round the square, ten metres to the pixel: how much snow lay on it in a satellite picture of a clear
   snowy day (R), how high the trees stand in metres x 7 (G), and what the ground is (B: 40 grass, 110 pines, 180 ploughed, 255 water). */
export const LAND_R=9000;let D=null,N=0;
export async function loadLand(){const r=await fetch('tex/teren.webp');if(!r.ok)throw Error('nu am putut încărca harta terenului');const im=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  const n=N=im.width,c=document.createElement('canvas');c.width=n;c.height=n*3;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);im.close();D=new Uint8Array(n*n*4);
  for(let k=0;k<3;k++){const d=g.getImageData(0,k*n,n,n).data;for(let i=0;i<n*n;i++)D[i*4+k]=d[i*4]}for(let i=0;i<n*n;i++)D[i*4+3]=255;c.width=c.height=1;
  const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.uLand.value=t}
const S=()=>N/2/LAND_R;
/* mean height of the trees at a place, in metres */
export function canopy(x,z){const u=Math.min(Math.max((x+LAND_R)*S()-.5,0),N-1.001),v=Math.min(Math.max((z+LAND_R)*S()-.5,0),N-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=(j*N+i)*4+1,w=N*4;return((D[k]*(1-f)+D[k+4]*f)*(1-g)+(D[k+w]*(1-f)+D[k+w+4]*f)*g)/7}
export function ground(x,z){const i=Math.min(N-1,Math.max(0,(x+LAND_R)*S()|0)),j=Math.min(N-1,Math.max(0,(z+LAND_R)*S()|0)),k=(j*N+i)*4;return[D[k]/255,D[k+2]]}
/* the woods drawn over a picture of the town, for the maps */
export function drawWoods(g,x0,z0,s,n,col){const C=10,m=Math.ceil(n/s/C);g.fillStyle=col;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const h=canopy(x0+(i+.5)*C,z0+(j+.5)*C);if(h>4){g.globalAlpha=Math.min(.75,h/16);g.fillRect(i*C*s,j*C*s,C*s+.6,C*s+.6)}}g.globalAlpha=1}

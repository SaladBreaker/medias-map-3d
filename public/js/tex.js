import * as THREE from 'three';
import {U} from './shade.js';
/* Eight tileable materials held in two texture arrays: colour, and normal.xy + roughness.
   Layers: 0 asphalt, 1 plaster, 2 clay tiles, 3 granite setts, 4 snow, 5 brick, 6 concrete, 7 pavers */
export const LAYERS=['asfalt','tencuiala','tigla','piatra','zapada','caramida','beton','pavele'];
export async function loadTextures(size,aniso,tick){
  const N=LAYERS.length,A=[new Uint8Array(size*size*4*N),new Uint8Array(size*size*4*N)];const cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d',{willReadFrequently:true});let done=0;
  const blobs=await Promise.all(LAYERS.flatMap((n,i)=>['c','n'].map(async k=>{const r=await fetch(`tex/${i}_${n}_${k}.webp`);if(!r.ok)throw Error('nu am putut încărca materialul '+n);const b=await r.blob();tick(++done/N/2);return b})));
  for(let i=0;i<blobs.length;i++){const im=await createImageBitmap(blobs[i],{colorSpaceConversion:'none',premultiplyAlpha:'none'});g.drawImage(im,0,0,size,size);im.close();A[i%2].set(g.getImageData(0,0,size,size).data,(i>>1)*size*size*4)}
  const T=A.map((d,k)=>{const t=new THREE.DataArrayTexture(d,size,size,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.colorSpace=k?THREE.NoColorSpace:THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return t});
  U.uTC.value=T[0];U.uTN.value=T[1]}

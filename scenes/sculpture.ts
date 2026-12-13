import * as THREE from 'three';
import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js';
type Ellipsoid=[number,number,number,number,number,number];
type Bone=[number,number,number,number,number,number,number,number?];
/** Smooth implicit sculpture, built once. No facial, age or gender markers. */
export function sculpture(material:THREE.MeshPhysicalMaterial){
 const res=52,extent=1.85;const mc=new MarchingCubes(res,material,false,false,40000);mc.isolation=0;
 const ellipsoids:Ellipsoid[]=[
 [0,1.27,.02,.143,.203,.16],[0,1.01,-.015,.092,.16,.093],
 [0,.73,-.025,.276,.23,.145],[0,.43,-.038,.214,.31,.13],[0,.05,-.025,.217,.21,.14],
 [-.135,-1.00,-.012,.066,.23,.07],[.145,-1.00,-.032,.066,.23,.07],
 [-.12,-1.47,.09,.071,.071,.172],[.13,-1.47,.065,.071,.071,.17]
 ];
 const bones:Bone[]=[
 [-.118,-.06,-.012,-.14,-.74,.012,.11,.055],[-.14,-.74,.012,-.12,-1.42,.005,.050],
 [.118,-.06,-.012,.15,-.74,-.014,.11,.055],[.15,-.74,-.014,.13,-1.42,-.015,.050],
 [-.235,.77,-.015,-.405,.27,.095,.072],[-.405,.27,.095,-.22,.29,.52,.058],[-.22,.29,.52,-.17,.34,.655,.041],
 [.235,.77,-.015,.405,.27,.095,.072],[.405,.27,.095,.22,.29,.52,.058],[.22,.29,.52,.17,.34,.655,.041]
 ];
 const smooth=(a:number,b:number)=>{const h=Math.max(.065-Math.abs(a-b),0)/.065;return Math.min(a,b)-h*h*.065*.25};
 for(let z=0;z<res;z++)for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const px=(x/res*2-1)*extent,py=(y/res*2-1)*extent,pz=(z/res*2-1)*extent;let d=10;
  for(const [cx,cy,cz,rx,ry,rz] of ellipsoids){const ax=px-cx,ay=py-cy,az=pz-cz;const k0=Math.sqrt((ax/rx)**2+(ay/ry)**2+(az/rz)**2),k1=Math.sqrt((ax/(rx*rx))**2+(ay/(ry*ry))**2+(az/(rz*rz))**2);d=smooth(d,k1>0?k0*(k0-1)/k1:-Math.min(rx,ry,rz))}
  for(const [ax,ay,az,bx,by,bz,r,endRadius] of bones){const vx=bx-ax,vy=by-ay,vz=bz-az;const t=THREE.MathUtils.clamp(((px-ax)*vx+(py-ay)*vy+(pz-az)*vz)/(vx*vx+vy*vy+vz*vz),0,1);const dd=Math.hypot(px-ax-t*vx,py-ay-t*vy,pz-az-t*vz)-THREE.MathUtils.lerp(r,endRadius??r,t);d=smooth(d,dd)}
  mc.field[z*res*res+y*res+x]=-d;
 }
 mc.update();const count=mc.geometry.drawRange.count;const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute((mc.geometry.attributes.position.array as Float32Array).slice(0,count*3),3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute((mc.geometry.attributes.normal.array as Float32Array).slice(0,count*3),3));geometry.scale(extent,extent,extent);const position=geometry.getAttribute('position');const uv=new Float32Array(position.count*2);for(let i=0;i<position.count;i++){uv[i*2]=position.getX(i)*.5+.5;uv[i*2+1]=position.getY(i)*.25+.5}geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));mc.geometry.dispose();return new THREE.Mesh(geometry,material);
}

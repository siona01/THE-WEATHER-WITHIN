import * as THREE from 'three';
/** Reusable surface particles: assembly, soft edge dissolve, later body/network/scale scenes. */
export class ParticleSystem {
 readonly object:THREE.Points;private targets:Float32Array;private origins:Float32Array;private values:Float32Array;private seeds:Float32Array;
 constructor(surface:THREE.BufferGeometry,count=1500){
  const source=surface.getAttribute('position');this.targets=new Float32Array(count*3);this.origins=new Float32Array(count*3);this.values=new Float32Array(count*3);this.seeds=new Float32Array(count);
  let seed=7913;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<count;i++){const n=Math.floor(random()*source.count);this.seeds[i]=random();for(let k=0;k<3;k++){const v=k===0?source.getX(n):k===1?source.getY(n):source.getZ(n);this.targets[i*3+k]=v;this.origins[i*3+k]=v+(random()-.5)*4.5;this.values[i*3+k]=this.origins[i*3+k]}}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(this.values,3));this.object=new THREE.Points(geometry,new THREE.PointsMaterial({color:0x9cafb8,size:.012,transparent:true,opacity:0,depthWrite:false}));this.object.frustumCulled=false;
 }
 update(time:number,assembly:number,active:number,reduced:boolean){const a=reduced?1:THREE.MathUtils.smoothstep(assembly,0,1);for(let i=0;i<this.seeds.length;i++){const seed=this.seeds[i],drift=((time*.065+seed)%1);for(let k=0;k<3;k++){const idx=i*3+k;const edge=a>.99?Math.pow(drift,3)*(k===1?.22:.09)*Math.sin(seed*70+k)*(1+active):0;this.values[idx]=THREE.MathUtils.lerp(this.origins[idx],this.targets[idx],a)+ (reduced?0:edge)}}this.object.geometry.attributes.position.needsUpdate=true;(this.object.material as THREE.PointsMaterial).opacity=assembly<1?.48:.15+active*.08;}
 dispose(){this.object.geometry.dispose();(this.object.material as THREE.Material).dispose()}
}

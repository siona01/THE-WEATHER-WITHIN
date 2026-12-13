import * as THREE from 'three';
import {sculpture} from './sculpture';
import {disposeGroup,type SceneContext,type Study} from './types';

export function createSelf({scene,camera}:SceneContext):Study{
 const root=new THREE.Group();scene.add(root);camera.position.set(0,0,5.1);camera.lookAt(0,0,0);
 // The supplied sculpture remains visually exact; a tessellated relief adds subtle depth.
 const texture=new THREE.TextureLoader().load('/reference/figure-8.jpg');texture.colorSpace=THREE.SRGBColorSpace;
 const uniforms={uMap:{value:texture},uTime:{value:0},uAttention:{value:new THREE.Vector2()}};
 const material=new THREE.ShaderMaterial({transparent:true,uniforms,vertexShader:`varying vec2 vUv;uniform float uTime;uniform vec2 uAttention;void main(){vUv=uv;vec3 p=position;float oval=max(0.,1.-length((uv-.5)*vec2(1.8,1.6)));p.z=oval*.17+sin(uv.y*16.+uTime*.4)*.009;float near=exp(-length(uv-uAttention)*6.);p.z+=near*.045;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec2 vUv;uniform sampler2D uMap;void main(){vec3 c=texture2D(uMap,vUv).rgb;float gray=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(gray),.65);c=mix(c,vec3(.72,.82,.87),.12);float edge=smoothstep(0.,.12,vUv.x)*smoothstep(0.,.12,1.-vUv.x)*smoothstep(0.,.1,vUv.y)*smoothstep(0.,.1,1.-vUv.y);gl_FragColor=vec4(c,edge);}`});
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(2.08,2.6,80,100),material);root.add(plane);
 const points=new Float32Array(1000*3);for(let i=0;i<1000;i++){const a=i/1000*Math.PI*2,r=1.15+Math.random()*.2;points.set([Math.cos(a)*r*.85,Math.sin(a)*r*1.1,(Math.random()-.5)*.3],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(points,3));const dust=new THREE.Points(g,new THREE.PointsMaterial({color:0x7295a5,size:.009,transparent:true,opacity:.3,depthWrite:false}));root.add(dust);
 let angle=0;return{update:({time,delta,pointer,reduced})=>{angle+=(pointer.x*.19-angle)*(1-Math.exp(-delta*2));root.rotation.y=reduced?0:angle;root.rotation.x=reduced?0:pointer.y*.065;uniforms.uTime.value=reduced?0:time;uniforms.uAttention.value.set(pointer.x*.5+.5,.5-pointer.y*.5);dust.rotation.z=reduced?0:Math.sin(time*.2)*.05;},dispose:()=>{texture.dispose();disposeGroup(root)}};
}
export function createBody({scene,camera}:SceneContext):Study{
 const root=new THREE.Group();scene.add(root);camera.position.set(0,0,5.9);camera.lookAt(0,0,0);
 const mat=new THREE.MeshPhysicalMaterial({color:0xadc7d4,transparent:true,opacity:.35,roughness:.3,metalness:.12,side:THREE.DoubleSide,depthWrite:false});const human=sculpture(mat);root.add(human);
 const bones=new THREE.Group();root.add(bones);const boneMat=new THREE.MeshStandardMaterial({color:0x507b91,emissive:0x3f718a,emissiveIntensity:.2,transparent:true,opacity:.85});
 function bone(a:number[],b:number[],radius=.026){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),g=new THREE.CylinderGeometry(radius,radius*.8,start.distanceTo(end),8);const mesh=new THREE.Mesh(g,boneMat);mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize());bones.add(mesh)}
 for(let i=0;i<16;i++){const v=new THREE.Mesh(new THREE.SphereGeometry(.046,10,8),boneMat);v.scale.set(1,.55,.8);v.position.set(0,.88-i*.059,0);bones.add(v)}
 const skull=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),boneMat);skull.scale.set(.117,.168,.13);skull.position.set(0,1.27,.02);bones.add(skull);
 for(const side of [-1,1]){bone([0,.8,0],[side*.24,.76,0]);bone([side*.24,.76,0],[side*.40,.28,.1]);bone([side*.40,.28,.1],[side*.17,.34,.65]);bone([0,.02,0],[side*.12,-.1,0],.04);bone([side*.12,-.1,0],[side*.14,-.74,0],.034);bone([side*.14,-.74,0],[side*.13,-1.42,0],.025);
  for(let i=0;i<7;i++){const y=.8-i*.065,r=.24-i*.014;const points=[];for(let j=0;j<=28;j++){const a=j/28*Math.PI;points.push(new THREE.Vector3(side*Math.sin(a)*r,y-j/28*.1,Math.cos(a)*.1))}bones.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),28,.009,5,false),boneMat))}
 }
 const scanUniform={value:.2};mat.onBeforeCompile=s=>{s.uniforms.uScan=scanUniform;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStudy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStudy=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uScan; varying vec3 vStudy;').replace('#include <color_fragment>','#include <color_fragment>\nfloat band=1.0-smoothstep(0.18,0.65,abs(vStudy.y-uScan)); diffuseColor.a=mix(0.55,0.06,band);')};
 const scan=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.025),new THREE.MeshBasicMaterial({color:0x6ea6bd,transparent:true,opacity:.65,depthWrite:false}));scan.position.z=.74;root.add(scan);
 return{update:({pointer,time,reduced})=>{root.rotation.y=reduced?0:pointer.x*.25;scanUniform.value=reduced?.3:-pointer.y*1.5;scan.position.y=scanUniform.value;boneMat.emissiveIntensity=reduced?.2:.2+Math.sin(time)*.07},dispose:()=>disposeGroup(root)};
}

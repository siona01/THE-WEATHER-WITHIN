import * as THREE from 'three';
import gsap from 'gsap';
import {mountainHeight} from './Nature';
import {disposeGroup,type SceneContext,type Study} from './types';
export function createTechnology({scene,camera,mobile}:SceneContext):Study{
 const root=new THREE.Group();scene.add(root);camera.position.set(0,0,5.8);camera.lookAt(0,0,0);
 const count=mobile?6500:15000,shapes=[new Float32Array(count*3),new Float32Array(count*3),new Float32Array(count*3)];
 for(let i=0;i<count;i++){
  const a=Math.floor(Math.random()*6)*Math.PI/3,r=Math.random()*1.45,branch=Math.random()<.65?0:(Math.random()-.5)*(1.45-r)*.8;shapes[0].set([Math.sin(a)*r+Math.cos(a)*branch,Math.cos(a)*r-Math.sin(a)*branch,(Math.random()-.5)*.07],i*3);
  const x=(Math.random()-.5)*3,z=(Math.random()-.5)*2.6;shapes[1].set([x,mountainHeight(x*4+7,z*4)*.95-1.25,z],i*3);
  const ball=i%10<5?0:i%10<8?1:2,radius=[.67,.47,.32][ball],y=[-.62,.35,1.02][ball],theta=Math.random()*Math.PI*2,u=Math.random()*2-1,s=Math.sqrt(1-u*u);shapes[2].set([Math.cos(theta)*s*radius,y+u*radius,Math.sin(theta)*s*radius],i*3);
 }
 const from=shapes[0].slice(),to=shapes[0].slice(),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(from,3));g.setAttribute('aTarget',new THREE.BufferAttribute(to,3));
 const uniform={value:1};const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uMorph:uniform,uTime:{value:0}},vertexShader:`attribute vec3 aTarget;uniform float uMorph;uniform float uTime;varying float vLight;void main(){vec3 p=mix(position,aTarget,uMorph);float arc=sin(uMorph*3.14159);p+=normalize(position+vec3(.001))*arc*.35;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(9./-mv.z,1.,4.);vLight=.6+.4*sin(p.y*3.+p.z);}`,fragmentShader:`varying float vLight;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.24,.39,.47),vec3(.57,.75,.82),vLight),.85*(1.-smoothstep(.25,.5,d)));}`});
 const points=new THREE.Points(g,m);points.frustumCulled=false;root.add(points);let chosen=0;let tween:gsap.core.Tween|undefined;
 return{update:({model,time,pointer,reduced})=>{if(model!==chosen){for(let i=0;i<from.length;i++)from[i]=THREE.MathUtils.lerp(from[i],to[i],uniform.value);to.set(shapes[model]);g.attributes.position.needsUpdate=true;g.attributes.aTarget.needsUpdate=true;uniform.value=0;tween?.kill();tween=gsap.to(uniform,{value:1,duration:reduced?0:1.8,ease:'power2.inOut'});chosen=model}root.rotation.y=reduced?0:pointer.x*.4+Math.sin(time*.2)*.1;root.rotation.x=reduced?0:pointer.y*.1;},dispose:()=>{tween?.kill();disposeGroup(root)}};
}

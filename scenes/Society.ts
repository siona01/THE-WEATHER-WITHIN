import * as THREE from 'three';
import {disposeGroup,type SceneContext,type Study} from './types';
/** Smooth union signed-distance field, evaluated per pixel. */
export function createSociety({scene,camera,mobile}:SceneContext):Study{
 const root=new THREE.Group();scene.add(root);camera.position.set(0,0,5);camera.lookAt(0,0,0);
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uConnect:{value:0},uPointer:{value:new THREE.Vector2()},uAspect:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:`
 precision highp float; varying vec2 vUv; uniform float uTime;uniform float uConnect;uniform vec2 uPointer;uniform float uAspect;
 float join(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
 float field(vec3 p){float d=20.;for(int i=0;i<7;i++){float f=float(i),a=f*6.283185/7.;vec3 c=vec3(cos(a)*(1.25-uConnect*.22),sin(a)*(1.2-uConnect*.22),sin(a*2.)*.22);c+=vec3(sin(uTime*.5+f)*.13,cos(uTime*.42+f)*.13,0.);vec2 pull=uPointer-c.xy;float attention=exp(-dot(pull,pull)*1.3);c.xy+=pull*attention*.48;float radius=.4+.06*sin(f*3.);d=join(d,length(p-c)-radius,.42);}d=join(d,length(p-vec3(uPointer,0.2))-.24,.5);return d;}
 vec3 normalAt(vec3 p){vec2 e=vec2(.001,0);return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));}
 void main(){vec2 uv=(vUv-.5)*2.;uv.x*=uAspect;vec3 ro=vec3(uv*2.65,5.),rd=vec3(0,0,-1);float travel=0.;bool hit=false;
 for(int j=0;j<${mobile?48:72};j++){float d=field(ro+rd*travel);if(d<.002){hit=true;break;}travel+=d*.85;if(travel>8.)break;}
 if(!hit)discard;vec3 p=ro+rd*travel,n=normalAt(p),l=normalize(vec3(-2.,3.,4.));float light=max(dot(n,l),0.);float rim=pow(1.-max(n.z,0.),3.);float spec=pow(max(dot(reflect(-l,n),-rd),0.),60.);vec3 col=mix(vec3(.30,.41,.48),vec3(.83,.91,.95),light);col+=spec*.55+rim*vec3(.34,.42,.46);col*=.87+.13*sin(n.y*8.+n.x*4.);gl_FragColor=vec4(col,1.);}`});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);mesh.frustumCulled=false;root.add(mesh);
 return{update:({time,pointer,reduced,aspect,delta,activity})=>{material.uniforms.uTime.value=reduced?0:time;material.uniforms.uConnect.value=activity;material.uniforms.uAspect.value=aspect;material.uniforms.uPointer.value.lerp(new THREE.Vector2(pointer.x*aspect*2.65,-pointer.y*2.65),1-Math.exp(-delta*5))},dispose:()=>disposeGroup(root)};
}

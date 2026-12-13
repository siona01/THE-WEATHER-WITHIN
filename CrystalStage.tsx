'use client';
import {useEffect,useRef,type RefObject} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {CrystalSnowflake} from './CrystalSnowflake';
export default function CrystalStage({nodes,reduced,onReady,onFallback}:{nodes:RefObject<(HTMLButtonElement|null)[]>;reduced:boolean;onReady:()=>void;onFallback:()=>void}){
 const host=useRef<HTMLDivElement>(null),state=useRef(reduced),callbacks=useRef({onReady,onFallback});state.current=reduced;callbacks.current={onReady,onFallback};
 useEffect(()=>{const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{callbacks.current.onFallback();return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));root.appendChild(renderer.domElement);renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,30);camera.position.z=6;
  const env=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),target=pmrem.fromScene(env);scene.environment=target.texture;env.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x789aa9,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-3,4,5);scene.add(light);
  const crystal=new CrystalSnowflake();crystal.object.scale.setScalar(2.25);scene.add(crystal.object);
  // Opaque icy facets deliberately occlude the separate title canvas behind WebGL.
  crystal.object.traverse(o=>{if(o instanceof THREE.Mesh){const m=o.material as THREE.MeshPhysicalMaterial;m.transmission=.16;m.opacity=1;m.color.setHex(0xb7d1dc);m.roughness=.19;}});
  let width=1,height=1,frame=0,last=0;const point=new THREE.Vector3(),pointer=new THREE.Vector2();
  const resize=()=>{width=root.clientWidth;height=root.clientHeight;renderer.setSize(width,height);camera.aspect=width/height;camera.position.z=width<700?9.2:6;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(root);resize();
  const move=(e:PointerEvent)=>{pointer.set(e.clientX/width*2-1,e.clientY/height*2-1)};window.addEventListener('pointermove',move,{passive:true});
  const lost=(e:Event)=>{e.preventDefault();callbacks.current.onFallback()};renderer.domElement.addEventListener('webglcontextlost',lost);
  function tick(now:number){frame=requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;if(document.hidden)return;
   const r=state.current,t=r?0:now*.00013;crystal.object.rotation.set(r?0:pointer.y*.13,r?0:pointer.x*.2,Math.sin(t)*.055);
   crystal.update(10,true,true);scene.updateMatrixWorld(true);
   for(let i=0;i<6;i++){point.copy(crystal.tips[i]).multiplyScalar(1.17);crystal.object.localToWorld(point);point.project(camera);const n=nodes.current[i];if(n){n.style.left=(point.x*.5+.5)*width+'px';n.style.top=(-point.y*.5+.5)*height+'px'}}
   renderer.render(scene,camera);void dt;
  }frame=requestAnimationFrame(tick);callbacks.current.onReady();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('webglcontextlost',lost);crystal.dispose();target.dispose();renderer.dispose();renderer.domElement.remove()};
 },[nodes]);return <div className="human-canvas" ref={host} aria-hidden="true"/>;
}

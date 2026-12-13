'use client';
import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createSelf,createBody} from './scenes/SelfBody';
import {createNature} from './scenes/Nature';
import {createSociety} from './scenes/Society';
import {createTechnology} from './scenes/Technology';
import {createCosmos} from './scenes/Cosmos';
import {CrystalSnowflake} from './CrystalSnowflake';
import {TraceSnowflake} from './TraceSnowflake';
import type {Study} from './scenes/types';
const factories=[createSelf,createBody,createNature,createSociety,createTechnology,createCosmos];
export default function WorldVisual({mode,activity,reduced,model,params}:{mode:number;activity:number;reduced:boolean;model:number;params:number[]}){
 const host=useRef<HTMLDivElement>(null),state=useRef({activity,reduced,model}),[failed,setFailed]=useState(false);state.current={activity,reduced,model};
 useEffect(()=>{
  if(mode>6)return;const root=host.current;if(!root)return;setFailed(false);let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch{setFailed(true);return}
  const mobile=matchMedia('(max-width:700px)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio,mode===3?1.2:1.5));renderer.setClearColor(0xf4f6f6,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;root.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);scene.add(new THREE.HemisphereLight(0xffffff,0x7c98a8,mode===2?.6:1.5));const key=new THREE.DirectionalLight(0xffffff,2.8);key.position.set(mode===2?-10:-3,5,mode===2?0:4);scene.add(key);const rim=new THREE.DirectionalLight(0xb6d9e8,mode===2?.3:1.8);rim.position.set(3,2,-2);scene.add(rim);
  const env=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),target=pmrem.fromScene(env,.025);scene.environment=target.texture;scene.environmentIntensity=.5;env.dispose();pmrem.dispose();
  let study:Study;
  if(mode===6){const c=new CrystalSnowflake(params);c.object.scale.setScalar(2.6);scene.add(c.object);camera.position.set(0,0,5);study={update:({time,reduced})=>{c.update(10,true,true);c.object.rotation.y=reduced?0:Math.sin(time*.3)*.2},dispose:()=>c.dispose()}}
  else study=factories[Math.max(0,mode)]({scene,camera,renderer,mobile});
  let frame=0,last=0,time=0,width=1,height=1;const pointer=new THREE.Vector2();
  function resize(){width=Math.max(1,root!.clientWidth);height=Math.max(1,root!.clientHeight);renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(root);resize();
  const move=(e:PointerEvent)=>{const rect=root.getBoundingClientRect();pointer.set(THREE.MathUtils.clamp((e.clientX-rect.left)/width*2-1,-1,1),THREE.MathUtils.clamp((e.clientY-rect.top)/height*2-1,-1,1))};window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',move,{passive:true});
  const keyMove=(e:KeyboardEvent)=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;if(e.key.startsWith('Arrow')){pointer.x=THREE.MathUtils.clamp(pointer.x+(e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0),-1,1);pointer.y=THREE.MathUtils.clamp(pointer.y+(e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0),-1,1)}};window.addEventListener('keydown',keyMove);
  let lost=false;const contextLost=(e:Event)=>{e.preventDefault();lost=true;setFailed(true)};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  function tick(now:number){frame=requestAnimationFrame(tick);const delta=Math.min((now-last)/1000,.04);last=now;if(document.hidden||lost)return;time+=delta;study.update({time,delta,pointer,...state.current,aspect:width/height});renderer.render(scene,camera)}frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',move);window.removeEventListener('keydown',keyMove);renderer.domElement.removeEventListener('webglcontextlost',contextLost);study.dispose();target.dispose();renderer.dispose();renderer.domElement.remove()};
 // Only a dimension change allocates a new scene; interaction updates stay in refs.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[mode]);
 return <><div ref={host} className={`world-visual visual-${mode}`} aria-hidden="true"/>{failed&&<div className="visual-fallback"><TraceSnowflake params={params}/><p>3D is unavailable on this device. Your journey and choices remain available.</p></div>}{mode===5&&<div className="cosmos-poem"><span>EVERY CRYSTAL, A WORLD.</span><p>Unique in form.<br/>Connected in becoming.</p></div>}</>;
}
